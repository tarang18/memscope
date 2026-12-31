import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = Number(process.env.PORT || 4188);
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);
const MAX_BODY_BYTES = 128 * 1024;
const MAX_CODE_CHARS = 16000;

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
].join('; ');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function isLoopbackHost(hostHeader) {
  if (!hostHeader || typeof hostHeader !== 'string') return true;
  const trimmed = hostHeader.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith('[')) {
    const end = trimmed.indexOf(']');
    return end !== -1 && LOOPBACK_HOSTS.has(trimmed.slice(0, end + 1));
  }
  return LOOPBACK_HOSTS.has(trimmed.split(':')[0]);
}

function isLoopbackOrigin(originHeader) {
  if (!originHeader || typeof originHeader !== 'string') return true;
  try {
    const u = new URL(originHeader);
    return (u.protocol === 'http:' || u.protocol === 'https:') && LOOPBACK_HOSTS.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function setHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', CSP_HEADER);
}

function sendJson(res, status, data) {
  setHeaders(res);
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        req.destroy();
        reject(Object.assign(new Error('Request body too large'), { status: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

async function compileAndDisassemble(code, opt = 'O0', syntax = 'intel') {
  if (typeof code !== 'string' || !code.trim()) {
    throw Object.assign(new Error('C source code is required'), { status: 400 });
  }
  if (code.length > MAX_CODE_CHARS) {
    throw Object.assign(new Error(`Source exceeds ${MAX_CODE_CHARS} characters`), { status: 400 });
  }
  const safeOpt = opt === 'O2' || opt === 'O1' || opt === 'Os' ? opt : 'O0';
  const safeSyntax = syntax === 'att' ? 'att' : 'intel';

  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'memscope-gcc-'));
  const srcPath = path.join(tmpDir, 'snippet.c');
  const objPath = path.join(tmpDir, 'snippet.o');

  try {
    await fsp.writeFile(srcPath, code, 'utf8');
    // Static compile-only (-c): user code is NEVER executed!
    let stderr = '';
    try {
      const comp = await execFileAsync(
        'gcc',
        ['-std=c11', `-${safeOpt}`, '-Wall', '-Wextra', '-fno-asynchronous-unwind-tables', '-c', srcPath, '-o', objPath],
        { timeout: 10000, maxBuffer: 2 * 1024 * 1024 }
      );
      stderr = comp.stderr || '';
    } catch (err) {
      return {
        ok: false,
        opt: safeOpt,
        syntax: safeSyntax,
        diagnostics: (err.stderr || err.message || 'Compilation failed').replaceAll(tmpDir, '<sandbox>'),
        assembly: '',
        bytes: 0,
      };
    }

    const stat = await fsp.stat(objPath);
    const dump = await execFileAsync(
      'objdump',
      ['-d', '-M', safeSyntax, objPath],
      { timeout: 8000, maxBuffer: 4 * 1024 * 1024 }
    );

    return {
      ok: true,
      opt: safeOpt,
      syntax: safeSyntax,
      diagnostics: stderr.replaceAll(tmpDir, '<sandbox>').trim(),
      assembly: (dump.stdout || '').replaceAll(objPath, 'snippet.o').trim(),
      bytes: stat.size,
      note: 'Compiled statically with -c only; binary was never executed.',
    };
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

export function createServer({ labRoot = __dirname } = {}) {
  const appDir = path.join(labRoot, 'app');
  const dataDir = path.join(labRoot, 'data');

  return http.createServer(async (req, res) => {
    try {
      if (!isLoopbackHost(req.headers.host)) {
        sendJson(res, 403, { ok: false, error: 'Loopback Host required' });
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD' && !isLoopbackOrigin(req.headers.origin)) {
        sendJson(res, 403, { ok: false, error: 'Cross-origin request rejected' });
        return;
      }

      const urlObj = new URL(req.url || '/', `http://${DEFAULT_HOST}`);
      const rawPath = (req.url || '/').split('?')[0];
      if (rawPath.includes('..') || rawPath.includes('\\') || rawPath.includes('\0')) {
        sendJson(res, 403, { ok: false, error: 'Path traversal rejected' });
        return;
      }

      let pathname;
      try {
        pathname = decodeURIComponent(urlObj.pathname);
      } catch {
        sendJson(res, 400, { ok: false, error: 'Malformed URL' });
        return;
      }
      if (pathname.includes('..') || pathname.includes('\\') || pathname.includes('\0')) {
        sendJson(res, 403, { ok: false, error: 'Path traversal rejected' });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/health') {
        let gccAvailable = false;
        try {
          await execFileAsync('gcc', ['--version'], { timeout: 3000 });
          gccAvailable = true;
        } catch {
          gccAvailable = false;
        }
        sendJson(res, 200, { ok: true, name: 'memscope', gccAvailable, node: process.version });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/lessons') {
        const disasmPath = path.join(dataDir, 'disasm.json');
        const ghidraPath = path.join(dataDir, 'ghidra-evidence.json');
        const disasm = fs.existsSync(disasmPath) ? JSON.parse(await fsp.readFile(disasmPath, 'utf8')) : { lessons: {} };
        const ghidra = fs.existsSync(ghidraPath) ? JSON.parse(await fsp.readFile(ghidraPath, 'utf8')) : { lessons: {} };
        sendJson(res, 200, { ok: true, compiler: disasm.compiler || 'GCC', disasm: disasm.lessons, ghidra: ghidra.lessons });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/compile-inspect') {
        const body = await readJsonBody(req);
        const result = await compileAndDisassemble(body.code, body.opt, body.syntax);
        sendJson(res, 200, result);
        return;
      }

      if (pathname.startsWith('/api/')) {
        sendJson(res, 404, { ok: false, error: 'Not found' });
        return;
      }

      const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const fullPath = path.resolve(appDir, rel);
      if (fullPath !== appDir && !fullPath.startsWith(appDir + path.sep)) {
        sendJson(res, 403, { ok: false, error: 'Forbidden' });
        return;
      }

      let data;
      try {
        data = await fsp.readFile(fullPath);
      } catch (err) {
        if (err.code === 'ENOENT') {
          sendJson(res, 404, { ok: false, error: 'File not found' });
          return;
        }
        throw err;
      }

      setHeaders(res);
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': data.length,
        'Cache-Control': 'no-cache',
      });
      res.end(data);
    } catch (err) {
      sendJson(res, err.status || 500, { ok: false, error: err.message || 'Server error' });
    }
  });
}

const isDirect =
  Boolean(process.argv[1]) && path.resolve(__filename).toLowerCase() === path.resolve(process.argv[1]).toLowerCase();
if (isDirect) {
  const srv = createServer();
  srv.listen(DEFAULT_PORT, DEFAULT_HOST, () => {
    console.log(`MemScope listening on http://${DEFAULT_HOST}:${srv.address().port}`);
  });
}

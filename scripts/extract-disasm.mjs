import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LAB_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(LAB_ROOT, 'c-lessons');
const BUILD_DIR = path.join(LAB_ROOT, 'build');
const DATA_DIR = path.join(LAB_ROOT, 'data');

const LESSONS = [
  { id: '01_arrays_stride', symbols: ['sum_array', 'main'] },
  { id: '02_pointers_double', symbols: ['swap_ints', 'retarget', 'main'] },
  { id: '03_structs_unions', symbols: ['inspect_float_bits', 'main'] },
  { id: '04_recursion_heap', symbols: ['factorial', 'alloc_sequence', 'main'] },
];

function extractSymbolBlock(objdumpText, sym) {
  const escaped = sym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^[0-9a-fA-F]+ <${escaped}>:\\r?\\n([\\s\\S]*?)(?=\\r?\\n[0-9a-fA-F]+ <|$)`, 'm');
  const m = objdumpText.match(re);
  if (!m) return null;
  const header = objdumpText.match(new RegExp(`^([0-9a-fA-F]+ <${escaped}>:)`, 'm'))?.[1] || `${sym}:`;
  return `${header}\n${m[1].trimEnd()}`;
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function runObjdump(exePath, syntax) {
  const args = ['-d', '-M', syntax, exePath];
  return execFileSync('objdump', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}

function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const gccVersion = execFileSync('gcc', ['--version'], { encoding: 'utf8' }).split(/\r?\n/)[0].trim();
  const out = {
    generatedAt: new Date().toISOString(),
    compiler: gccVersion,
    lessons: {},
  };

  for (const lesson of LESSONS) {
    const cSource = fs.readFileSync(path.join(SRC_DIR, `${lesson.id}.c`), 'utf8');
    const entry = { id: lesson.id, source: cSource, builds: {} };

    for (const opt of ['O0', 'O2']) {
      const exePath = path.join(BUILD_DIR, `${lesson.id}_${opt}.exe`);
      const sha256 = sha256File(exePath);
      const bytes = fs.statSync(exePath).size;
      const intelAll = runObjdump(exePath, 'intel');
      const attAll = runObjdump(exePath, 'att');
      const stdout = execFileSync(exePath, [], { encoding: 'utf8' }).trim();

      const symbols = {};
      for (const sym of lesson.symbols) {
        symbols[sym] = {
          intel: extractSymbolBlock(intelAll, sym) || `(symbol "${sym}" inlined or optimized away at -${opt})`,
          att: extractSymbolBlock(attAll, sym) || `(symbol "${sym}" inlined or optimized away at -${opt})`,
        };
      }
      entry.builds[opt] = {
        file: `build/${lesson.id}_${opt}.exe`,
        bytes,
        sha256,
        stdout,
        symbols,
      };
    }

    out.lessons[lesson.id] = entry;
  }

  const dest = path.join(DATA_DIR, 'disasm.json');
  fs.writeFileSync(dest, JSON.stringify(out, null, 2), 'utf8');
  console.log(`Wrote ${dest} (${Object.keys(out.lessons).length} lessons)`);
}

main();

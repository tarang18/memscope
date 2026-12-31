import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { LESSONS, ASM_GLOSSARY } from '../app/src/lessons.js';
import { computeStructLayout } from '../app/src/main.js';
import { createServer } from '../server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LAB_ROOT = path.resolve(__dirname, '..');

test('lessons.js: 4 lessons with accurate lines, arrows, and quizzes', () => {
  assert.equal(LESSONS.length, 4);
  assert.ok(Object.keys(ASM_GLOSSARY).length >= 25);

  for (const lesson of LESSONS) {
    const src = fs.readFileSync(path.join(LAB_ROOT, 'c-lessons', `${lesson.id}.c`), 'utf8');
    const lineCount = src.split(/\r?\n/).length;
    assert.ok(lesson.steps.length >= 6);
    for (const step of lesson.steps) {
      assert.ok(step.line >= 1 && step.line <= lineCount, `${lesson.id}: invalid line ${step.line}`);
      const slotIds = new Set(step.frames.flatMap((f) => f.slots.map((s) => s.id)));
      const heapIds = new Set((step.heap || []).map((h) => h.id));
      for (const arr of step.arrows || []) {
        assert.ok(slotIds.has(arr.fromSlotId), `missing fromSlotId ${arr.fromSlotId}`);
        if (arr.toSlotId) assert.ok(slotIds.has(arr.toSlotId), `missing toSlotId ${arr.toSlotId}`);
        if (arr.toHeapId) assert.ok(heapIds.has(arr.toHeapId), `missing toHeapId ${arr.toHeapId}`);
      }
    }
    assert.ok(lesson.quiz.options.length >= 3);
    assert.ok(lesson.quiz.answerIndex >= 0 && lesson.quiz.answerIndex < lesson.quiz.options.length);
  }
});

test('computeStructLayout: matches GCC sizeof(PaddedRecord)=24 and sizeof(CompactRecord)=16', () => {
  const padded = computeStructLayout([
    { name: 'tag', type: 'char' },
    { name: 'id', type: 'int' },
    { name: 'flag', type: 'char' },
    { name: 'score', type: 'double' },
  ]);
  assert.equal(padded.totalBytes, 24);
  assert.equal(padded.dataBytes, 14);
  assert.equal(padded.padBytes, 10);

  const compact = computeStructLayout([
    { name: 'score', type: 'double' },
    { name: 'id', type: 'int' },
    { name: 'tag', type: 'char' },
    { name: 'flag', type: 'char' },
  ]);
  assert.equal(compact.totalBytes, 16);
  assert.equal(compact.dataBytes, 14);
  assert.equal(compact.padBytes, 2);
});

test('data: real GCC disassembly and Ghidra 12.2 evidence files exist and match', () => {
  const disasm = JSON.parse(fs.readFileSync(path.join(LAB_ROOT, 'data', 'disasm.json'), 'utf8'));
  const ghidra = JSON.parse(fs.readFileSync(path.join(LAB_ROOT, 'data', 'ghidra-evidence.json'), 'utf8'));
  assert.ok(disasm.compiler.includes('16.2'));
  assert.equal(Object.keys(disasm.lessons).length, 4);
  assert.equal(Object.keys(ghidra.lessons).length, 4);
  for (const id of Object.keys(ghidra.lessons)) {
    assert.equal(ghidra.lessons[id].sha256, disasm.lessons[id].builds.O0.sha256);
  }
});

test('server.mjs: health, lessons, traversal guard, CSRF guard, and live static GCC compile', async () => {
  const srv = createServer({ labRoot: LAB_ROOT });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.gccAvailable, true);

    const html = await fetch(`${base}/`);
    assert.equal(html.status, 200);
    assert.ok((await html.text()).includes('MemScope'));

    const traversalStatus = await new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port: srv.address().port, path: '/../server.mjs', method: 'GET' }, (res) => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on('error', reject);
      req.end();
    });
    assert.equal(traversalStatus, 403);

    const csrf = await fetch(`${base}/api/compile-inspect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
      body: JSON.stringify({ code: 'int f(void){return 1;}' }),
    });
    assert.equal(csrf.status, 403);

    const lessons = await (await fetch(`${base}/api/lessons`)).json();
    assert.equal(lessons.ok, true);
    assert.ok(lessons.disasm['01_arrays_stride'].builds.O0.symbols.sum_array.intel.includes('sum_array'));

    const compiled = await (await fetch(`${base}/api/compile-inspect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'int double_it(int x) { return x * 2; }', opt: 'O0', syntax: 'intel' }),
    })).json();
    assert.equal(compiled.ok, true);
    assert.ok(compiled.assembly.includes('double_it'));
    assert.ok(compiled.note.includes('never executed'));
  } finally {
    await new Promise((r) => srv.close(r));
  }
});

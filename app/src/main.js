import { LESSONS, ASM_GLOSSARY } from './lessons.js';

const TYPE_SPECS = [
  { id: 'char', label: 'char', size: 1, align: 1, cls: 'field-a' },
  { id: 'short', label: 'short', size: 2, align: 2, cls: 'field-b' },
  { id: 'int', label: 'int', size: 4, align: 4, cls: 'field-c' },
  { id: 'float', label: 'float', size: 4, align: 4, cls: 'field-b' },
  { id: 'double', label: 'double', size: 8, align: 8, cls: 'field-d' },
  { id: 'ptr', label: 'void *', size: 8, align: 8, cls: 'field-d' },
];

const C_KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'return', 'struct', 'union', 'const', 'sizeof', 'void',
]);
const C_TYPES = new Set([
  'int', 'char', 'short', 'long', 'float', 'double', 'uint32_t', 'uint8_t', 'size_t',
  'undefined4', 'undefined8', 'longlong', 'FloatBits', 'PaddedRecord', 'CompactRecord',
]);

const DEFAULT_STRUCT_FIELDS = [
  { id: 'f1', name: 'tag', type: 'char' },
  { id: 'f2', name: 'id', type: 'int' },
  { id: 'f3', name: 'flag', type: 'char' },
  { id: 'f4', name: 'score', type: 'double' },
];

const DEFAULT_GCC_SNIPPET = `#include <stdint.h>

int add_scaled(const int *arr, int i) {
    return arr[i] + i * 4;
}

uint32_t float_as_bits(float x) {
    union { float f; uint32_t u; } v;
    v.f = x;
    return v.u;
}
`;

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInlineCode(text) {
  return esc(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function highlightC(line) {
  // Handle single-line comments cleanly without breaking escaped tokens
  let codePart = line;
  let commentPart = '';
  const blockIdx = line.indexOf('/*');
  if (blockIdx !== -1) {
    codePart = line.slice(0, blockIdx);
    commentPart = line.slice(blockIdx);
  }
  const escaped = esc(codePart).replace(
    /(&quot;[^&]*&quot;|&#39;[^&]*&#39;|\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?f?)\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g,
    (tok) => {
      if (tok.startsWith('&quot;') || tok.startsWith('&#39;')) return `<span class="tk-str">${tok}</span>`;
      if (/^(?:0x|\d)/.test(tok)) return `<span class="tk-num">${tok}</span>`;
      if (C_KEYWORDS.has(tok)) return `<span class="tk-kw">${tok}</span>`;
      if (C_TYPES.has(tok)) return `<span class="tk-type">${tok}</span>`;
      return tok;
    }
  );
  const cmt = commentPart ? `<span class="tk-cmt">${esc(commentPart)}</span>` : '';
  return escaped + cmt;
}

function highlightAsm(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => {
      const m = line.match(/^(\s*[0-9a-fA-F]+:\s+)([0-9a-fA-F ]{2,}\t|\s*)?([a-zA-Z][a-zA-Z0-9.]*)(.*)$/);
      if (m) {
        const [, addr, , op, rest] = m;
        const tip = ASM_GLOSSARY[op.toLowerCase()] || '';
        const opHtml = tip
          ? `<span class="tk-asm-op" title="${esc(op)}: ${esc(tip)}">${esc(op)}</span>`
          : `<span class="tk-asm-op">${esc(op)}</span>`;
        const restHtml = esc(rest).replace(
          /\b(r[abcd]x|r[sd]i|r[bs]p|r\d{1,2}[dwb]?|e[abcd]x|e[sd]i|e[bs]p|xmm\d+|DWORD|QWORD|BYTE|WORD|PTR)\b/gi,
          '<span class="tk-asm-reg">$1</span>'
        );
        return `<div class="ms-line"><span class="tk-asm-addr">${esc(addr.trim())}</span>  ${opHtml}${restHtml}</div>`;
      }
      if (/^[0-9a-fA-F]+ <[^>]+>:/.test(line)) {
        return `<div class="ms-line"><span class="tk-fn">${esc(line)}</span></div>`;
      }
      return `<div class="ms-line">${esc(line)}</div>`;
    })
    .join('');
}

export function computeStructLayout(fields) {
  const bytes = [];
  const rows = [];
  let offset = 0;
  let maxAlign = 1;
  let dataBytes = 0;

  for (const field of fields) {
    const spec = TYPE_SPECS.find((t) => t.id === field.type) || TYPE_SPECS[2];
    maxAlign = Math.max(maxAlign, spec.align);
    const rem = offset % spec.align;
    const padBefore = rem === 0 ? 0 : spec.align - rem;
    for (let i = 0; i < padBefore; i++) {
      bytes.push({ kind: 'pad', label: 'PAD', fieldName: `align→${spec.align}`, cls: 'pad', offset: offset + i });
    }
    offset += padBefore;
    rows.push({ ...field, label: spec.label, size: spec.size, align: spec.align, offset, padBefore, cls: spec.cls });
    for (let i = 0; i < spec.size; i++) {
      bytes.push({ kind: 'field', label: field.name.slice(0, 4), fieldName: field.name, cls: spec.cls, offset: offset + i });
    }
    offset += spec.size;
    dataBytes += spec.size;
  }

  const tailRem = offset % maxAlign;
  const tailPad = tailRem === 0 ? 0 : maxAlign - tailRem;
  for (let i = 0; i < tailPad; i++) {
    bytes.push({ kind: 'pad', label: 'PAD', fieldName: 'tail padding', cls: 'pad', offset: offset + i });
  }
  const totalBytes = offset + tailPad;
  const padBytes = totalBytes - dataBytes;
  const efficiency = totalBytes > 0 ? Math.round((dataBytes / totalBytes) * 100) : 100;

  return { rows, bytes, totalBytes, dataBytes, padBytes, maxAlign, efficiency };
}

function initApp() {
  const state = {
    tab: 'lab',
    theme: 'dark',
    lessonId: LESSONS[0].id,
    stepIndex: 0,
    playing: false,
    playTimer: null,
    opt: 'O0',
    syntax: 'intel',
    selectedSymbol: null,
    quizChoice: null,
    apiData: { compiler: 'MinGW GCC 16.2.0', disasm: {}, ghidra: {} },
    structFields: structuredClone(DEFAULT_STRUCT_FIELDS),
    bitValue: '1.5',
    bitMode: 'float',
    gccCode: DEFAULT_GCC_SNIPPET,
    gccOpt: 'O0',
    gccSyntax: 'intel',
    gccResult: null,
    gccLoading: false,
  };

  const els = {
    tabs: document.getElementById('ms-tabs'),
    lessonList: document.getElementById('ms-lesson-list'),
    themeBtn: document.getElementById('ms-theme-toggle'),
    views: {
      lab: document.getElementById('view-lab'),
      struct: document.getElementById('view-struct'),
      bits: document.getElementById('view-bits'),
      gcc: document.getElementById('view-gcc'),
    },
  };

  const currentLesson = () => LESSONS.find((l) => l.id === state.lessonId) || LESSONS[0];

  const stopPlay = () => {
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    state.playing = false;
  };

  const drawArrows = (container, arrows = []) => {
    const stage = container.querySelector('.ms-mem-stage');
    const svg = container.querySelector('.ms-arrow-layer');
    if (!stage || !svg) return;
    const stageRect = stage.getBoundingClientRect();
    svg.setAttribute('width', String(Math.max(1, Math.round(stageRect.width))));
    svg.setAttribute('height', String(Math.max(1, Math.round(stageRect.height))));

    const palette = ['#4f8cff', '#22c55e', '#f59e0b', '#a78bfa', '#f43f5e'];
    const paths = [];

    arrows.forEach((a, idx) => {
      const fromEl = stage.querySelector(`[data-slot-id="${CSS.escape(a.fromSlotId)}"]`);
      const toEl = a.toSlotId
        ? stage.querySelector(`[data-slot-id="${CSS.escape(a.toSlotId)}"]`)
        : a.toHeapId
          ? stage.querySelector(`[data-heap-id="${CSS.escape(a.toHeapId)}"]`)
          : null;
      if (!fromEl || !toEl) return;

      const fr = fromEl.getBoundingClientRect();
      const tr = toEl.getBoundingClientRect();
      const x1 = fr.right - stageRect.left - 4;
      const y1 = fr.top - stageRect.top + fr.height / 2;
      const x2 = tr.right - stageRect.left - 4;
      const y2 = tr.top - stageRect.top + tr.height / 2;
      const curveX = Math.max(x1, x2) + 28 + (idx % 3) * 14;
      const color = a.color || palette[idx % palette.length];
      const d = `M ${x1} ${y1} C ${curveX} ${y1}, ${curveX} ${y2}, ${x2} ${y2}`;
      paths.push(`<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="2" marker-end="url(#ms-ah-${idx})" />`);
      paths.push(`<circle cx="${x1}" cy="${y1}" r="3.5" fill="${esc(color)}" />`);
      if (a.label) {
        paths.push(`<text x="${curveX - 6}" y="${(y1 + y2) / 2 - 4}" fill="${esc(color)}" font-size="10.5" font-weight="600" text-anchor="end">${esc(a.label)}</text>`);
      }
    });

    const defs = arrows
      .map((a, idx) => {
        const color = a.color || palette[idx % palette.length];
        return `<marker id="ms-ah-${idx}" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto"><polygon points="0 0, 7 3.5, 0 7" fill="${esc(color)}"/></marker>`;
      })
      .join('');
    svg.innerHTML = `<defs>${defs}</defs>${paths.join('')}`;
  };

  const renderSidebar = () => {
    els.lessonList.innerHTML = LESSONS.map(
      (l) => `
      <button type="button" class="ms-lesson-btn ${l.id === state.lessonId && state.tab === 'lab' ? 'active' : ''}" data-lesson="${esc(l.id)}">
        <div class="ms-lesson-title">${esc(l.number)} · ${esc(l.title)}</div>
        <div class="ms-lesson-sub">${esc(l.subtitle)}</div>
      </button>
    `
    ).join('');

    els.lessonList.querySelectorAll('[data-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopPlay();
        state.tab = 'lab';
        state.lessonId = btn.dataset.lesson;
        state.stepIndex = 0;
        state.selectedSymbol = null;
        state.quizChoice = null;
        renderAll();
      });
    });
  };

  const renderLab = () => {
    const lesson = currentLesson();
    const step = lesson.steps[state.stepIndex] || lesson.steps[0];
    const disasmEntry = state.apiData.disasm?.[lesson.id];
    const ghidraEntry = state.apiData.ghidra?.[lesson.id];
    const buildData = disasmEntry?.builds?.[state.opt];
    const symbols = Object.keys(buildData?.symbols || { [lesson.primarySymbol]: {} });
    const activeSym = state.selectedSymbol && symbols.includes(state.selectedSymbol)
      ? state.selectedSymbol
      : (symbols.includes(lesson.primarySymbol) ? lesson.primarySymbol : symbols[0]);
    const asmText = buildData?.symbols?.[activeSym]?.[state.syntax] || '(Loading disassembly from local server…)';
    const ghidraSymObj = ghidraEntry?.symbols?.[activeSym] || ghidraEntry?.symbols?.[lesson.primarySymbol];
    const cSrc = disasmEntry?.source || '';
    const cLines = cSrc.split(/\r?\n/);
    const maxStep = lesson.steps.length - 1;
    const pct = maxStep > 0 ? Math.round((state.stepIndex / maxStep) * 100) : 100;

    const el = els.views.lab;
    el.innerHTML = `
      <div class="ms-controls">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="ms-btn" data-act="reset" ${state.stepIndex === 0 ? 'disabled' : ''}>⏮</button>
          <button type="button" class="ms-btn" data-act="prev" ${state.stepIndex === 0 ? 'disabled' : ''}>← Back</button>
          <button type="button" class="ms-btn ms-btn-primary" data-act="play">${state.playing ? '⏸ Pause' : '▶ Play'}</button>
          <button type="button" class="ms-btn" data-act="next" ${state.stepIndex >= maxStep ? 'disabled' : ''}>Next →</button>
          <span class="ms-step-info">Step ${state.stepIndex + 1} / ${lesson.steps.length}</span>
        </div>
        <div class="ms-progress" aria-label="Step progress"><div style="width:${pct}%;"></div></div>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="ms-seg">
            <button type="button" class="ms-seg-btn ${state.opt === 'O0' ? 'active' : ''}" data-opt="O0">-O0</button>
            <button type="button" class="ms-seg-btn ${state.opt === 'O2' ? 'active' : ''}" data-opt="O2">-O2</button>
          </div>
          <div class="ms-seg">
            <button type="button" class="ms-seg-btn ${state.syntax === 'intel' ? 'active' : ''}" data-syn="intel">Intel</button>
            <button type="button" class="ms-seg-btn ${state.syntax === 'att' ? 'active' : ''}" data-syn="att">AT&amp;T</button>
          </div>
        </div>
      </div>

      <div class="ms-caption">
        <div>
          <strong>${esc(step.title)}</strong>
          <p>${renderInlineCode(step.explain)}</p>
        </div>
        ${step.stdout ? `<span class="ms-badge ms-badge-green">stdout: ${esc(step.stdout)}</span>` : `<span class="ms-badge ms-badge-blue">Line ${step.line}</span>`}
      </div>

      <div class="ms-lab-grid">
        <div class="ms-card">
          <div class="ms-card-head">
            <span>C Source · ${esc(lesson.id)}.c</span>
            <span class="ms-badge ms-badge-blue">C11</span>
          </div>
          <div class="ms-card-body ms-code">
            ${cLines.map((ln, idx) => `<div class="ms-line ${idx + 1 === step.line ? 'active' : ''}"><span class="ms-ln">${idx + 1}</span><span>${highlightC(ln)}</span></div>`).join('')}
          </div>
        </div>

        <div class="ms-card">
          <div class="ms-card-head">
            <span>Visual Memory Map (Stack &amp; Heap)</span>
            <span class="ms-badge ms-badge-purple">64-bit Addresses</span>
          </div>
          <div class="ms-card-body">
            <div class="ms-mem-stage">
              <svg class="ms-arrow-layer" aria-hidden="true"></svg>
              <div class="ms-frames">
                ${(step.frames || [])
                  .map(
                    (f) => `
                  <div class="ms-frame">
                    <div class="ms-frame-head">
                      <strong>${esc(f.name)}</strong>
                      <span>${esc(f.note || '')}</span>
                    </div>
                    <div class="ms-slots">
                      ${(f.slots || [])
                        .map(
                          (s) => `
                        <div class="ms-slot ${s.changed ? 'changed' : ''} ${s.isPadding ? 'pad' : ''}" data-slot-id="${esc(s.id)}">
                          <span class="ms-slot-addr">${esc(s.addr)}</span>
                          <span class="ms-slot-name">${esc(s.name)}</span>
                          <span class="ms-slot-type">${esc(s.type)}</span>
                          <span class="ms-slot-val">${esc(s.value)}${s.bytes ? ` <small class="ms-bytes">[${esc(s.bytes)}]</small>` : ''}</span>
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                `
                  )
                  .join('')}

                ${
                  step.heap && step.heap.length
                    ? `
                  <div class="ms-heap-box">
                    <div class="ms-frame-head"><strong>Heap (malloc / free)</strong><span>Dynamic lifetime</span></div>
                    ${step.heap
                      .map(
                        (h) => `
                      <div class="ms-heap-block ${h.freed ? 'freed' : ''} ${h.changed ? 'changed' : ''}" data-heap-id="${esc(h.id)}">
                        <div style="display:flex;justify-content:space-between;gap:8px;">
                          <strong>${esc(h.label)}</strong>
                          <span class="ms-slot-addr">${esc(h.addr)} · ${h.freed ? 'FREED' : 'ALLOCATED'}</span>
                        </div>
                        <div class="ms-heap-vals">${(h.values || []).map((v) => `<span>${esc(v)}</span>`).join('')}</div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="ms-bottom-grid">
        <div class="ms-card">
          <div class="ms-card-head">
            <span>Real x86-64 Assembly (GCC -${esc(state.opt)}, ${state.syntax.toUpperCase()})</span>
            <select class="ms-select" data-sym style="width:auto;height:26px;font-size:11.5px;">
              ${symbols.map((s) => `<option value="${esc(s)}" ${s === activeSym ? 'selected' : ''}>${esc(s)}()</option>`).join('')}
            </select>
          </div>
          <div class="ms-card-body ms-code">${highlightAsm(asmText)}</div>
        </div>

        <div class="ms-card">
          <div class="ms-card-head">
            <span>Real Ghidra 12.2 Decompiled C</span>
            <span class="ms-badge ms-badge-green">${esc(ghidraSymObj ? 'Verified Evidence' : 'Decompiled -O0')}</span>
          </div>
          <div class="ms-card-body ms-code">
            ${(ghidraSymObj?.pseudocode || '// Select primary function symbol to inspect Ghidra 12.2 output.')
              .split(/\r?\n/)
              .map((ln, idx) => `<div class="ms-line"><span class="ms-ln">${idx + 1}</span><span>${highlightC(ln)}</span></div>`)
              .join('')}
          </div>
        </div>
      </div>

      <div class="ms-quiz">
        <div>
          <strong>Check Your Understanding</strong>
          <p>${esc(lesson.quiz.question)}</p>
        </div>
        <div class="ms-quiz-opts">
          ${lesson.quiz.options
            .map((opt, idx) => {
              let cls = '';
              if (state.quizChoice !== null) {
                if (idx === lesson.quiz.answerIndex) cls = 'correct';
                else if (idx === state.quizChoice) cls = 'wrong';
              }
              return `<button type="button" class="ms-quiz-opt ${cls}" data-quiz="${idx}">${esc(opt)}</button>`;
            })
            .join('')}
        </div>
        ${state.quizChoice !== null ? `<div class="ms-quiz-explain">${renderInlineCode(lesson.quiz.explanation)}</div>` : ''}
      </div>

      <div class="ms-provenance">
        <span><strong>Compiler:</strong> ${esc(state.apiData.compiler || 'GCC 16.2')}</span>
        <span><strong>Binary SHA-256:</strong> <code>${esc((buildData?.sha256 || '').slice(0, 16) || 'n/a')}…</code></span>
        <span><strong>Ghidra Evidence:</strong> <code>${esc((ghidraSymObj?.evidenceId || 'ev_pending').slice(0, 18))}…</code></span>
      </div>
    `;

    el.querySelector('[data-act="reset"]')?.addEventListener('click', () => { stopPlay(); state.stepIndex = 0; renderLab(); });
    el.querySelector('[data-act="prev"]')?.addEventListener('click', () => { stopPlay(); state.stepIndex = Math.max(0, state.stepIndex - 1); renderLab(); });
    el.querySelector('[data-act="next"]')?.addEventListener('click', () => { stopPlay(); state.stepIndex = Math.min(maxStep, state.stepIndex + 1); renderLab(); });
    el.querySelector('[data-act="play"]')?.addEventListener('click', () => {
      if (state.playing) {
        stopPlay();
        renderLab();
        return;
      }
      if (state.stepIndex >= maxStep) state.stepIndex = 0;
      state.playing = true;
      renderLab();
      state.playTimer = setInterval(() => {
        if (state.stepIndex >= maxStep) {
          stopPlay();
          renderLab();
          return;
        }
        state.stepIndex++;
        renderLab();
      }, 1500);
    });
    el.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => { state.opt = b.dataset.opt; renderLab(); }));
    el.querySelectorAll('[data-syn]').forEach((b) => b.addEventListener('click', () => { state.syntax = b.dataset.syn; renderLab(); }));
    el.querySelector('[data-sym]')?.addEventListener('change', (e) => { state.selectedSymbol = e.target.value; renderLab(); });
    el.querySelectorAll('[data-quiz]').forEach((b) => b.addEventListener('click', () => { state.quizChoice = Number(b.dataset.quiz); renderLab(); }));

    requestAnimationFrame(() => drawArrows(el, step.arrows || []));
  };

  const renderStructPacker = () => {
    const layout = computeStructLayout(state.structFields);
    const structCode = `struct Custom {\n${layout.rows.map((r) => `    ${r.label} ${r.name};  /* offset ${r.offset}, size ${r.size}${r.padBefore ? `, +${r.padBefore}B pad before` : ''} */`).join('\n')}\n}; /* sizeof = ${layout.totalBytes} bytes */`;

    const el = els.views.struct;
    el.innerHTML = `
      <div class="ms-caption">
        <div>
          <strong>Struct Alignment &amp; Padding Packer</strong>
          <p>Reorder fields or click <strong>Auto-Pack</strong> (largest alignment first) to eliminate wasted CPU alignment padding bytes.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="ms-btn ms-btn-primary" data-st-pack>⚡ Auto-Pack</button>
          <button type="button" class="ms-btn" data-st-reset>Reset</button>
        </div>
      </div>

      <div class="ms-metric-row">
        <div class="ms-metric-card"><span>Total Size</span><strong>${layout.totalBytes} B</strong></div>
        <div class="ms-metric-card"><span>Useful Data</span><strong>${layout.dataBytes} B</strong></div>
        <div class="ms-metric-card"><span>Wasted Padding</span><strong style="color:${layout.padBytes ? 'var(--ms-amber)' : 'var(--ms-green)'};">${layout.padBytes} B</strong></div>
        <div class="ms-metric-card"><span>Efficiency</span><strong>${layout.efficiency}%</strong></div>
      </div>

      <div class="ms-lab-grid">
        <div class="ms-card">
          <div class="ms-card-head">
            <span>Fields</span>
            <button type="button" class="ms-btn ms-btn-ghost" data-st-add>+ Add Field</button>
          </div>
          <div class="ms-card-body ms-struct-builder">
            ${state.structFields
              .map(
                (f, i) => `
              <div class="ms-field-row">
                <select class="ms-select" data-st-type="${i}">
                  ${TYPE_SPECS.map((t) => `<option value="${esc(t.id)}" ${f.type === t.id ? 'selected' : ''}>${esc(t.label)} (${t.size}B)</option>`).join('')}
                </select>
                <input class="ms-input" data-st-name="${i}" value="${esc(f.name)}" />
                <button type="button" class="ms-btn" data-st-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="ms-btn" data-st-dn="${i}" ${i === state.structFields.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="ms-btn" data-st-del="${i}" ${state.structFields.length <= 1 ? 'disabled' : ''}>✕</button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="ms-card">
          <div class="ms-card-head">
            <span>Byte Layout (8 bytes per row)</span>
            <span class="ms-badge ms-badge-amber">Alignment: ${layout.maxAlign}B</span>
          </div>
          <div class="ms-card-body">
            <div class="ms-byte-grid">
              ${layout.bytes
                .map(
                  (b) => `<div class="ms-byte ${esc(b.cls)}" title="offset ${b.offset}: ${esc(b.fieldName)}"><small>${b.offset}</small><span>${esc(b.label)}</span></div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="ms-card">
        <div class="ms-card-head"><span>Generated C Struct</span></div>
        <div class="ms-card-body ms-code">${structCode.split('\n').map((ln, idx) => `<div class="ms-line"><span class="ms-ln">${idx + 1}</span><span>${highlightC(ln)}</span></div>`).join('')}</div>
      </div>
    `;

    el.querySelector('[data-st-pack]')?.addEventListener('click', () => {
      state.structFields = [...state.structFields].sort((a, b) => {
        const aa = TYPE_SPECS.find((t) => t.id === a.type)?.align || 1;
        const ab = TYPE_SPECS.find((t) => t.id === b.type)?.align || 1;
        return ab - aa;
      });
      renderStructPacker();
    });
    el.querySelector('[data-st-reset]')?.addEventListener('click', () => {
      state.structFields = structuredClone(DEFAULT_STRUCT_FIELDS);
      renderStructPacker();
    });
    el.querySelector('[data-st-add]')?.addEventListener('click', () => {
      state.structFields.push({ id: `f_${Date.now()}`, name: `field${state.structFields.length + 1}`, type: 'char' });
      renderStructPacker();
    });
    el.querySelectorAll('[data-st-type]').forEach((s) => s.addEventListener('change', () => {
      state.structFields[Number(s.dataset.stType)].type = s.value;
      renderStructPacker();
    }));
    el.querySelectorAll('[data-st-name]').forEach((inp) => inp.addEventListener('input', () => {
      state.structFields[Number(inp.dataset.stName)].name = inp.value.replace(/[^A-Za-z0-9_]/g, '') || 'x';
    }));
    el.querySelectorAll('[data-st-up]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.stUp);
      if (i > 0) [state.structFields[i - 1], state.structFields[i]] = [state.structFields[i], state.structFields[i - 1]];
      renderStructPacker();
    }));
    el.querySelectorAll('[data-st-dn]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.stDn);
      if (i < state.structFields.length - 1) [state.structFields[i + 1], state.structFields[i]] = [state.structFields[i], state.structFields[i + 1]];
      renderStructPacker();
    }));
    el.querySelectorAll('[data-st-del]').forEach((b) => b.addEventListener('click', () => {
      state.structFields.splice(Number(b.dataset.stDel), 1);
      renderStructPacker();
    }));
  };

  const renderBitInspector = () => {
    const buf = new ArrayBuffer(4);
    const dv = new DataView(buf);
    if (state.bitMode === 'float') {
      const num = Number(state.bitValue);
      dv.setFloat32(0, Number.isFinite(num) ? num : 0, false);
    } else {
      const num = parseInt(state.bitValue, 10);
      dv.setInt32(0, Number.isFinite(num) ? num : 0, false);
    }
    const u32 = dv.getUint32(0, false);
    const bits = u32.toString(2).padStart(32, '0');
    const hex = `0x${u32.toString(16).padStart(8, '0')}`;
    const beBytes = [0, 1, 2, 3].map((i) => dv.getUint8(i).toString(16).padStart(2, '0').toUpperCase());
    const leBytes = [...beBytes].reverse();
    const expVal = parseInt(bits.slice(1, 9), 2) - 127;

    const el = els.views.bits;
    el.innerHTML = `
      <div class="ms-caption">
        <div>
          <strong>IEEE-754 Float &amp; Int32 Bit Inspector</strong>
          <p>See exact bits and endianness byte order—try <code>1.5</code> (<code>0x3fc00000</code> from Lesson 3!) or click any bit to flip it.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="ms-seg">
            <button type="button" class="ms-seg-btn ${state.bitMode === 'float' ? 'active' : ''}" data-bm="float">float32</button>
            <button type="button" class="ms-seg-btn ${state.bitMode === 'int' ? 'active' : ''}" data-bm="int">int32</button>
          </div>
          <input class="ms-input" style="width:140px;" data-bit-input value="${esc(state.bitValue)}" />
        </div>
      </div>

      <div class="ms-metric-row">
        <div class="ms-metric-card"><span>Hex (uint32)</span><strong>${esc(hex)}</strong></div>
        <div class="ms-metric-card"><span>As float32</span><strong>${esc(dv.getFloat32(0, false))}</strong></div>
        <div class="ms-metric-card"><span>As int32</span><strong>${esc(dv.getInt32(0, false))}</strong></div>
        <div class="ms-metric-card"><span>Exponent (unbiased)</span><strong>${expVal}</strong></div>
      </div>

      <div class="ms-card">
        <div class="ms-card-head">
          <span>32-Bit Layout (Click a bit to toggle)</span>
          <div style="display:flex;gap:8px;">
            <span class="ms-badge ms-badge-red">Sign (1)</span>
            <span class="ms-badge ms-badge-amber">Exponent (8)</span>
            <span class="ms-badge ms-badge-blue">Mantissa (23)</span>
          </div>
        </div>
        <div class="ms-card-body">
          <div class="ms-bit-grid">
            ${bits
              .split('')
              .map((b, i) => {
                const role = i === 0 ? 'ms-bit-sign' : i <= 8 ? 'ms-bit-exp' : 'ms-bit-mant';
                return `<button type="button" class="ms-bit-cell ${role}" data-bit-flip="${i}" title="Bit ${31 - i}">${b}</button>`;
              })
              .join('')}
          </div>
        </div>
      </div>

      <div class="ms-lab-grid">
        <div class="ms-card">
          <div class="ms-card-head"><span>Little-Endian (x86-64 Memory Order)</span><span class="ms-badge ms-badge-green">LSB first</span></div>
          <div class="ms-card-body ms-endian-row">
            ${leBytes.map((b, i) => `<div class="ms-endian-byte"><small>+${i}</small><strong>0x${b}</strong></div>`).join('')}
          </div>
        </div>
        <div class="ms-card">
          <div class="ms-card-head"><span>Big-Endian (Human / Network Order)</span><span class="ms-badge ms-badge-blue">MSB first</span></div>
          <div class="ms-card-body ms-endian-row">
            ${beBytes.map((b, i) => `<div class="ms-endian-byte"><small>+${i}</small><strong>0x${b}</strong></div>`).join('')}
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('[data-bm]').forEach((b) => b.addEventListener('click', () => {
      state.bitMode = b.dataset.bm;
      state.bitValue = state.bitMode === 'float' ? String(dv.getFloat32(0, false)) : String(dv.getInt32(0, false));
      renderBitInspector();
    }));
    el.querySelector('[data-bit-input]')?.addEventListener('change', (e) => {
      state.bitValue = e.target.value;
      renderBitInspector();
    });
    el.querySelectorAll('[data-bit-flip]').forEach((b) => b.addEventListener('click', () => {
      const idx = Number(b.dataset.bitFlip);
      const mask = (1 << (31 - idx)) >>> 0;
      const flipped = (u32 ^ mask) >>> 0;
      dv.setUint32(0, flipped, false);
      state.bitValue = state.bitMode === 'float' ? String(dv.getFloat32(0, false)) : String(dv.getInt32(0, false));
      renderBitInspector();
    }));
  };

  const renderGcc = () => {
    const el = els.views.gcc;
    const res = state.gccResult;
    el.innerHTML = `
      <div class="ms-caption">
        <div>
          <strong>Live GCC Compile-to-Assembly Sandbox</strong>
          <p>Compiles statically with <code>gcc -c</code> and disassembles via <code>objdump</code>—your code is <strong>never executed</strong>.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="ms-seg">
            <button type="button" class="ms-seg-btn ${state.gccOpt === 'O0' ? 'active' : ''}" data-gopt="O0">-O0</button>
            <button type="button" class="ms-seg-btn ${state.gccOpt === 'O2' ? 'active' : ''}" data-gopt="O2">-O2</button>
          </div>
          <div class="ms-seg">
            <button type="button" class="ms-seg-btn ${state.gccSyntax === 'intel' ? 'active' : ''}" data-gsyn="intel">Intel</button>
            <button type="button" class="ms-seg-btn ${state.gccSyntax === 'att' ? 'active' : ''}" data-gsyn="att">AT&amp;T</button>
          </div>
          <button type="button" class="ms-btn ms-btn-primary" data-gcompile ${state.gccLoading ? 'disabled' : ''}>${state.gccLoading ? 'Compiling…' : '⚙ Compile &amp; Disassemble'}</button>
        </div>
      </div>

      <div class="ms-lab-grid">
        <div class="ms-card">
          <div class="ms-card-head"><span>snippet.c</span><span class="ms-badge ms-badge-blue">C11</span></div>
          <div class="ms-card-body">
            <textarea class="ms-editor-textarea" data-gcode spellcheck="false">${esc(state.gccCode)}</textarea>
          </div>
        </div>

        <div class="ms-card">
          <div class="ms-card-head">
            <span>x86-64 Disassembly (objdump -M ${esc(state.gccSyntax)})</span>
            ${res?.ok ? `<span class="ms-badge ms-badge-green">${res.bytes} bytes (.o)</span>` : ''}
          </div>
          <div class="ms-card-body ms-code">
            ${res ? (res.ok ? highlightAsm(res.assembly) : `<div class="ms-diag">${esc(res.diagnostics)}</div>`) : '<div style="padding:12px;color:var(--ms-muted);">Click <strong>Compile &amp; Disassemble</strong> to inspect real GCC 16.2 output.</div>'}
          </div>
        </div>
      </div>
      ${res?.ok && res.diagnostics ? `<div class="ms-diag">${esc(res.diagnostics)}</div>` : ''}
    `;

    el.querySelector('[data-gcode]')?.addEventListener('input', (e) => { state.gccCode = e.target.value; });
    el.querySelectorAll('[data-gopt]').forEach((b) => b.addEventListener('click', () => { state.gccOpt = b.dataset.gopt; renderGcc(); }));
    el.querySelectorAll('[data-gsyn]').forEach((b) => b.addEventListener('click', () => { state.gccSyntax = b.dataset.gsyn; renderGcc(); }));
    el.querySelector('[data-gcompile]')?.addEventListener('click', async () => {
      state.gccLoading = true;
      renderGcc();
      try {
        const r = await fetch('/api/compile-inspect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: state.gccCode, opt: state.gccOpt, syntax: state.gccSyntax }),
        });
        state.gccResult = await r.json();
      } catch (err) {
        state.gccResult = { ok: false, diagnostics: err.message };
      } finally {
        state.gccLoading = false;
        renderGcc();
      }
    });
  };

  const renderAll = () => {
    document.documentElement.dataset.theme = state.theme;
    els.tabs.querySelectorAll('.ms-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.tab === state.tab);
    });
    Object.entries(els.views).forEach(([k, v]) => {
      v.hidden = k !== state.tab;
    });
    renderSidebar();
    if (state.tab === 'lab') renderLab();
    else if (state.tab === 'struct') renderStructPacker();
    else if (state.tab === 'bits') renderBitInspector();
    else if (state.tab === 'gcc') renderGcc();
  };

  els.tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.ms-tab');
    if (!btn?.dataset.tab) return;
    stopPlay();
    state.tab = btn.dataset.tab;
    renderAll();
  });

  els.themeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
  });

  window.addEventListener('resize', () => {
    if (state.tab === 'lab') {
      const lesson = currentLesson();
      drawArrows(els.views.lab, (lesson.steps[state.stepIndex] || lesson.steps[0]).arrows || []);
    }
  });

  renderAll();
  fetch('/api/lessons')
    .then((r) => r.json())
    .then((d) => {
      if (d.ok) {
        state.apiData = d;
        if (state.tab === 'lab') renderLab();
      }
    })
    .catch(() => {});
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initApp);
}

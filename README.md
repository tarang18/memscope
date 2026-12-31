# MemScope — Interactive C Memory & x86-64 Assembly Lab

> A zero-dependency, offline-first visual debugger and binary-inspection lab for learning **C pointers, stack/heap memory, struct alignment, IEEE-754 bit representation, and real x86-64 assembly**—backed by real **MinGW GCC 16.2** builds and **Ghidra 12.2** decompilation evidence extracted with [REA](https://github.com/morluto/rea).

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-success.svg)
![Toolchain](https://img.shields.io/badge/toolchain-GCC%2016.2%20%2B%20Ghidra%2012.2-informational.svg)

## Prototype Preview

![MemScope interactive C memory and x86-64 assembly lab](docs/images/prototype-memscope.png)

## Features
- **Interactive Memory Lab (4 Verified C11 Lessons):**
  1. `01_arrays_stride.c` — Contiguous stack arrays, pointer decay, and `+4`-byte `int` stride
  2. `02_pointers_double.c` — Pass-by-pointer `swap_ints`, double pointers (`int **`), and caller-frame mutation
  3. `03_structs_unions.c` — Struct padding (`24B` vs `16B` reordered) & overlapping union bytes (`1.5f` → `0x3fc00000`)
  4. `04_recursion_heap.c` — Recursive stack frames (`factorial(4)`) + dynamic `malloc`/`free` heap blocks
- **Real x86-64 Assembly (`-O0` vs `-O2`, Intel vs AT&T):** extracted directly via `objdump` from compiled binaries, with hover explanations for 37 common mnemonics (`mov`, `lea`, `imul`, `movsxd`, `movss`, `call`, `ret`, etc.).
- **Real Ghidra 12.2 Decompiled C:** anchored with SHA-256 digests and REA Evidence IDs (`data/ghidra-evidence.json`).
- **Animated SVG Pointer Arrows & Step Playback:** Step Back / Play / Step Forward / Reset with stdout preview and per-lesson self-check quiz.
- **Struct Alignment Packer:** Add, remove, and reorder fields (`char`, `short`, `int`, `float`, `double`, `void *`) or click **Auto-Pack** to watch padding bytes disappear, with live efficiency metrics and generated C code.
- **IEEE-754 Float / Int32 Bit & Endianness Inspector:** Edit any float or integer and inspect all 32 bits (`1 sign | 8 exponent | 23 mantissa`), hex, and little-endian vs big-endian byte layout in real time.
- **Safe Live GCC Sandbox:** Compile any C11 snippet statically (`gcc -c -O0/-O2` + `objdump`) without executing untrusted binaries, bound strictly to `127.0.0.1`.

## Quick Start
```bash
npm start
```
Open **http://127.0.0.1:4188**.

## Rebuilding Disassembly from Source
Requires MinGW-W64 `gcc` and `objdump` on `PATH`:
```bash
npm run build:disasm
```

## Running Tests
```bash
npm test
```

## Resume / Portfolio Highlights
- Built a zero-dependency full-stack educational lab (`Node.js` HTTP + ES Modules + SVG renderer) visualizing x86-64 Windows ABI calling conventions (`RCX`/`RDX`/`XMM0`), stack frames, double indirection, struct padding, and IEEE-754 bit layout.
- Automated multi-optimization (`-O0`/`-O2`) GCC 16.2 compilation and `objdump` symbol extraction paired with SHA-256-verified Ghidra 12.2 decompilation artifacts via REA.
- Designed a sandboxed static-only compile-and-disassemble endpoint (`gcc -c`, no binary execution, loopback `Host`/`Origin` CSRF/DNS-rebinding guards, strict CSP).

## License
[MIT](LICENSE)

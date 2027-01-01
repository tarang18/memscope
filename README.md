# MemScope

Local C11 memory and x86-64 disassembly lab built with Node.js (zero npm dependencies), ES modules, and SVG rendering. Lessons compile with MinGW GCC 16.2 (`-O0` and `-O2`), extract real disassembly with `objdump`, and include Ghidra 12.2 decompiler output verified by SHA-256 via [REA](https://github.com/morluto/rea).

![MemScope running locally showing struct alignment and x86-64 assembly](docs/images/prototype-memscope.png)

## What is included

- **Four C11 lessons** (`c-lessons/`):
  1. `01_arrays_stride.c` - contiguous stack arrays, pointer decay, and `sizeof(int)` stride
  2. `02_pointers_double.c` - pass-by-pointer `swap_ints`, `int **`, and caller stack mutation
  3. `03_structs_unions.c` - struct padding (`24 B` vs `16 B` reordered) and overlapping union bytes (`1.5f` = `0x3fc00000`)
  4. `04_recursion_heap.c` - recursive stack frames (`factorial(4)`) and `malloc`/`free` heap blocks
- **Real disassembly (`-O0` vs `-O2`, Intel / AT&T):** extracted from compiled binaries with `objdump`, with inline explanations for 37 common x86-64 mnemonics.
- **Ghidra 12.2 decompilation:** checked-in evidence in `data/ghidra-evidence.json` anchored with binary SHA-256 digests and REA Evidence IDs.
- **Step debugger & pointer arrows:** step forward/back, play, reset, stdout preview, and short quiz per lesson.
- **Struct Packer:** add, remove, and reorder fields (`char`, `short`, `int`, `float`, `double`, `void *`) or auto-pack to compare padding bytes and emit C definitions.
- **IEEE-754 Inspector:** inspect sign, exponent, mantissa bits, hex, and little- vs big-endian byte layout for any 32-bit float or int.
- **Static-only GCC sandbox:** runs `gcc -c` (`-O0` / `-O2`) + `objdump` on user snippets without executing output binaries, bound to `127.0.0.1` with `Host`/`Origin` checks and a strict CSP.

## Run locally

Requires Node.js 20+:

```bash
npm start
```

Open `http://127.0.0.1:4188`.

## Rebuild disassembly

Requires MinGW-W64 `gcc` and `objdump` on `PATH`:

```bash
npm run build:disasm
```

## Tests

```bash
npm test
```

Runs `node --test tests/lab.test.mjs`.

## License

[MIT](LICENSE)

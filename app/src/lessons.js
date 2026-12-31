export const ASM_GLOSSARY = {
  endbr64: 'Control-flow enforcement landing pad marking a valid indirect branch target.',
  push: 'Saves a register onto the top of the stack and decrements RSP by 8 bytes.',
  pop: 'Loads the top 8 bytes from the stack into a register and increments RSP by 8.',
  mov: 'Copies data from source to destination (register, memory, or immediate).',
  movsxd: 'Moves a 32-bit signed integer into a 64-bit register with sign extension.',
  movsx: 'Moves a smaller signed value into a wider register with sign extension.',
  movzx: 'Moves a smaller unsigned value into a wider register with zero extension.',
  movss: 'Moves a 32-bit single-precision IEEE-754 float to/from an XMM register.',
  movsd: 'Moves a 64-bit double-precision IEEE-754 float to/from an XMM register.',
  movabs: 'Loads a full 64-bit immediate constant into a general-purpose register.',
  lea: 'Load Effective Address: computes a memory address without dereferencing it.',
  sub: 'Subtracts source from destination (often used to allocate stack space on RSP).',
  add: 'Adds source to destination (often used to free stack space or advance pointers).',
  imul: 'Signed integer multiplication.',
  xor: 'Bitwise exclusive-OR; `xor reg, reg` zeroes a register in one fast instruction.',
  pxor: 'Bitwise XOR on packed XMM vector registers (commonly used to zero a float register).',
  and: 'Bitwise AND, often used for alignment masking or testing bitflags.',
  or: 'Bitwise OR, combining bitmasks or setting specific bits.',
  shl: 'Logical shift left (multiplies unsigned integers by powers of two).',
  shr: 'Logical shift right (divides unsigned integers by powers of two).',
  sar: 'Arithmetic shift right (preserves the sign bit for signed division).',
  cmp: 'Subtracts two operands to update CPU flags (ZF, SF, OF) without storing the result.',
  test: 'Computes bitwise AND of two operands to update CPU flags without modifying them.',
  jmp: 'Unconditional jump to a target instruction address or label.',
  je: 'Jump if equal (ZF == 1), typically after a `cmp` or `test` instruction.',
  jne: 'Jump if not equal (ZF == 0).',
  jz: 'Jump if zero (alias for `je`, ZF == 1).',
  jnz: 'Jump if not zero (alias for `jne`, ZF == 0).',
  jl: 'Jump if signed less than (SF != OF).',
  jle: 'Jump if signed less than or equal (ZF == 1 or SF != OF).',
  jg: 'Jump if signed greater than (ZF == 0 and SF == OF).',
  jge: 'Jump if signed greater than or equal (SF == OF).',
  call: 'Pushes the return address onto the stack and jumps to the called function.',
  ret: 'Pops the return address from the stack and jumps back to the caller.',
  leave: 'Tears down the stack frame (`mov rsp, rbp` followed by `pop rbp`).',
  cdqe: 'Sign-extends 32-bit EAX into 64-bit RAX before 64-bit pointer arithmetic.',
  nop: 'No operation: consumes alignment bytes without changing registers or memory.',
};

export const LESSONS = [
  {
    id: '01_arrays_stride',
    number: '01',
    title: 'Contiguous Arrays & Pointer Stride',
    subtitle: 'Stack layout, array-to-pointer decay, and sizeof(T) scaling',
    summary:
      'See how C places array elements back-to-back in stack RAM and why adding an integer N to an int* advances the memory address by N * 4 bytes.',
    primarySymbol: 'sum_array',
    secondarySymbol: 'main',
    keyTakeaway:
      'In C, `p + N` computes `address(p) + N * sizeof(*p)` — for 4-byte `int` elements, `p + 2` steps forward by 8 bytes, not 2.',
    steps: [
      {
        line: 14,
        title: 'Allocate contiguous int[4] on stack',
        explain:
          '`main()` reserves 16 consecutive bytes for `nums[0..3]`. Each `int` occupies 4 bytes in little-endian order, stepping by `+4` per index.',
        frames: [
          {
            name: 'main()',
            note: '16 bytes allocated for nums[4]',
            slots: [
              { id: 'm-nums-0', name: 'nums[0]', type: 'int', addr: '0x7fffffffe000', value: '10', changed: true, bytes: '0a 00 00 00' },
              { id: 'm-nums-1', name: 'nums[1]', type: 'int', addr: '0x7fffffffe004', value: '20', changed: true, bytes: '14 00 00 00' },
              { id: 'm-nums-2', name: 'nums[2]', type: 'int', addr: '0x7fffffffe008', value: '30', changed: true, bytes: '1e 00 00 00' },
              { id: 'm-nums-3', name: 'nums[3]', type: 'int', addr: '0x7fffffffe00c', value: '40', changed: true, bytes: '28 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe010', value: '<uninit>' },
              { id: 'm-third', name: 'third', type: 'int', addr: '0x7fffffffe018', value: '<uninit>' },
              { id: 'm-total', name: 'total', type: 'int', addr: '0x7fffffffe01c', value: '<uninit>' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 15,
        title: 'Array decays to pointer &nums[0]',
        explain:
          'Assigning `nums` to `int *p` stores the 8-byte base address `0x7fffffffe000` inside `p`. No elements are copied.',
        frames: [
          {
            name: 'main()',
            note: 'p holds &nums[0]',
            slots: [
              { id: 'm-nums-0', name: 'nums[0]', type: 'int', addr: '0x7fffffffe000', value: '10', bytes: '0a 00 00 00' },
              { id: 'm-nums-1', name: 'nums[1]', type: 'int', addr: '0x7fffffffe004', value: '20', bytes: '14 00 00 00' },
              { id: 'm-nums-2', name: 'nums[2]', type: 'int', addr: '0x7fffffffe008', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-nums-3', name: 'nums[3]', type: 'int', addr: '0x7fffffffe00c', value: '40', bytes: '28 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe010', value: '0x7fffffffe000', changed: true },
              { id: 'm-third', name: 'third', type: 'int', addr: '0x7fffffffe018', value: '<uninit>' },
              { id: 'm-total', name: 'total', type: 'int', addr: '0x7fffffffe01c', value: '<uninit>' },
            ],
          },
        ],
        heap: [],
        arrows: [{ fromSlotId: 'm-p', toSlotId: 'm-nums-0', label: 'p = &nums[0]', color: '#38bdf8' }],
        stdout: '',
      },
      {
        line: 16,
        title: 'Scaled pointer stride: *(p + 2)',
        explain:
          'Because `p` has type `int *`, `p + 2` adds `2 * sizeof(int) = 8` bytes (`0x7fffffffe000 + 8 = 0x7fffffffe008`), dereferencing `nums[2]` (`30`).',
        frames: [
          {
            name: 'main()',
            note: 'p + 2 == 0x7fffffffe008 (+8 bytes)',
            slots: [
              { id: 'm-nums-0', name: 'nums[0]', type: 'int', addr: '0x7fffffffe000', value: '10', bytes: '0a 00 00 00' },
              { id: 'm-nums-1', name: 'nums[1]', type: 'int', addr: '0x7fffffffe004', value: '20', bytes: '14 00 00 00' },
              { id: 'm-nums-2', name: 'nums[2]', type: 'int', addr: '0x7fffffffe008', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-nums-3', name: 'nums[3]', type: 'int', addr: '0x7fffffffe00c', value: '40', bytes: '28 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe010', value: '0x7fffffffe000' },
              { id: 'm-third', name: 'third', type: 'int', addr: '0x7fffffffe018', value: '30', changed: true, bytes: '1e 00 00 00' },
              { id: 'm-total', name: 'total', type: 'int', addr: '0x7fffffffe01c', value: '<uninit>' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-nums-0', label: 'p', color: '#38bdf8' },
          { fromSlotId: 'm-third', toSlotId: 'm-nums-2', label: 'read *(p+2)', color: '#a78bfa' },
        ],
        stdout: '',
      },
      {
        line: 6,
        title: 'Call sum_array(nums, 4) — push callee frame',
        explain:
          'Calling `sum_array` pushes a new stack frame below `main()`. Only the 8-byte pointer `arr` (`0x7fffffffe000`) and `count = 4` are passed; `total` starts at `0`.',
        frames: [
          {
            name: 'main()',
            note: 'Caller frame paused at line 17',
            slots: [
              { id: 'm-nums-0', name: 'nums[0]', type: 'int', addr: '0x7fffffffe000', value: '10', bytes: '0a 00 00 00' },
              { id: 'm-nums-1', name: 'nums[1]', type: 'int', addr: '0x7fffffffe004', value: '20', bytes: '14 00 00 00' },
              { id: 'm-nums-2', name: 'nums[2]', type: 'int', addr: '0x7fffffffe008', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-nums-3', name: 'nums[3]', type: 'int', addr: '0x7fffffffe00c', value: '40', bytes: '28 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe010', value: '0x7fffffffe000' },
              { id: 'm-third', name: 'third', type: 'int', addr: '0x7fffffffe018', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-total', name: 'total', type: 'int', addr: '0x7fffffffe01c', value: '<uninit>' },
            ],
          },
          {
            name: 'sum_array()',
            note: 'Callee frame receives pointer + length',
            slots: [
              { id: 's-arr', name: 'arr', type: 'const int *', addr: '0x7fffffffdfc0', value: '0x7fffffffe000', changed: true },
              { id: 's-count', name: 'count', type: 'int', addr: '0x7fffffffdfc8', value: '4', changed: true, bytes: '04 00 00 00' },
              { id: 's-total', name: 'total', type: 'int', addr: '0x7fffffffdfcc', value: '0', changed: true, bytes: '00 00 00 00' },
              { id: 's-i', name: 'i', type: 'int', addr: '0x7fffffffdfd0', value: '<uninit>' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-nums-0', label: 'p', color: '#38bdf8' },
          { fromSlotId: 's-arr', toSlotId: 'm-nums-0', label: 'arr', color: '#34d399' },
        ],
        stdout: '',
      },
      {
        line: 8,
        title: 'Loop accumulation at i = 2',
        explain:
          'After `i = 0` (`+10`) and `i = 1` (`+20`), `i = 2` computes `arr + 2` (`0x7fffffffe008`) in `main()`\'s frame, adding `30` so `total` reaches `60`.',
        frames: [
          {
            name: 'main()',
            note: 'nums[2] read across frames via arr + 2',
            slots: [
              { id: 'm-nums-0', name: 'nums[0]', type: 'int', addr: '0x7fffffffe000', value: '10', bytes: '0a 00 00 00' },
              { id: 'm-nums-1', name: 'nums[1]', type: 'int', addr: '0x7fffffffe004', value: '20', bytes: '14 00 00 00' },
              { id: 'm-nums-2', name: 'nums[2]', type: 'int', addr: '0x7fffffffe008', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-nums-3', name: 'nums[3]', type: 'int', addr: '0x7fffffffe00c', value: '40', bytes: '28 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe010', value: '0x7fffffffe000' },
              { id: 'm-third', name: 'third', type: 'int', addr: '0x7fffffffe018', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-total', name: 'total', type: 'int', addr: '0x7fffffffe01c', value: '<uninit>' },
            ],
          },
          {
            name: 'sum_array()',
            note: '*(arr + 2) == 30 -> total = 60',
            slots: [
              { id: 's-arr', name: 'arr', type: 'const int *', addr: '0x7fffffffdfc0', value: '0x7fffffffe000' },
              { id: 's-count', name: 'count', type: 'int', addr: '0x7fffffffdfc8', value: '4' },
              { id: 's-total', name: 'total', type: 'int', addr: '0x7fffffffdfcc', value: '60', changed: true, bytes: '3c 00 00 00' },
              { id: 's-i', name: 'i', type: 'int', addr: '0x7fffffffdfd0', value: '2', changed: true, bytes: '02 00 00 00' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-nums-0', label: 'p', color: '#38bdf8' },
          { fromSlotId: 's-arr', toSlotId: 'm-nums-2', label: 'arr + 2 (+8B)', color: '#34d399' },
        ],
        stdout: '',
      },
      {
        line: 10,
        title: 'Finish loop and return total (100)',
        explain:
          'Iteration `i = 3` adds `nums[3]` (`40`), then `i` becomes `4` (`4 < 4` is false). `sum_array()` returns `100` in register `EAX`.',
        frames: [
          {
            name: 'main()',
            note: 'Awaiting return value in EAX',
            slots: [
              { id: 'm-nums-0', name: 'nums[0]', type: 'int', addr: '0x7fffffffe000', value: '10', bytes: '0a 00 00 00' },
              { id: 'm-nums-1', name: 'nums[1]', type: 'int', addr: '0x7fffffffe004', value: '20', bytes: '14 00 00 00' },
              { id: 'm-nums-2', name: 'nums[2]', type: 'int', addr: '0x7fffffffe008', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-nums-3', name: 'nums[3]', type: 'int', addr: '0x7fffffffe00c', value: '40', bytes: '28 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe010', value: '0x7fffffffe000' },
              { id: 'm-third', name: 'third', type: 'int', addr: '0x7fffffffe018', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-total', name: 'total', type: 'int', addr: '0x7fffffffe01c', value: '<uninit>' },
            ],
          },
          {
            name: 'sum_array()',
            note: 'Returning total = 100',
            slots: [
              { id: 's-arr', name: 'arr', type: 'const int *', addr: '0x7fffffffdfc0', value: '0x7fffffffe000' },
              { id: 's-count', name: 'count', type: 'int', addr: '0x7fffffffdfc8', value: '4' },
              { id: 's-total', name: 'total', type: 'int', addr: '0x7fffffffdfcc', value: '100', changed: true, bytes: '64 00 00 00' },
              { id: 's-i', name: 'i', type: 'int', addr: '0x7fffffffdfd0', value: '4', changed: true, bytes: '04 00 00 00' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-nums-0', label: 'p', color: '#38bdf8' },
          { fromSlotId: 's-arr', toSlotId: 'm-nums-0', label: 'arr', color: '#34d399' },
        ],
        stdout: '',
      },
      {
        line: 18,
        title: 'Pop callee frame and print result',
        explain:
          '`sum_array()` is popped off the stack. `main()` stores the returned `100` in `total` (`0x7fffffffe01c`) and prints both values.',
        frames: [
          {
            name: 'main()',
            note: 'sum_array() popped; total = 100',
            slots: [
              { id: 'm-nums-0', name: 'nums[0]', type: 'int', addr: '0x7fffffffe000', value: '10', bytes: '0a 00 00 00' },
              { id: 'm-nums-1', name: 'nums[1]', type: 'int', addr: '0x7fffffffe004', value: '20', bytes: '14 00 00 00' },
              { id: 'm-nums-2', name: 'nums[2]', type: 'int', addr: '0x7fffffffe008', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-nums-3', name: 'nums[3]', type: 'int', addr: '0x7fffffffe00c', value: '40', bytes: '28 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe010', value: '0x7fffffffe000' },
              { id: 'm-third', name: 'third', type: 'int', addr: '0x7fffffffe018', value: '30', bytes: '1e 00 00 00' },
              { id: 'm-total', name: 'total', type: 'int', addr: '0x7fffffffe01c', value: '100', changed: true, bytes: '64 00 00 00' },
            ],
          },
        ],
        heap: [],
        arrows: [{ fromSlotId: 'm-p', toSlotId: 'm-nums-0', label: 'p', color: '#38bdf8' }],
        stdout: 'third=30 total=100\n',
      },
    ],
    quiz: {
      question:
        'If `p` is an `int *` holding `0x7fffffffe000` and `sizeof(int)` is 4, what address does `p + 2` evaluate to?',
      options: [
        '0x7fffffffe002',
        '0x7fffffffe004',
        '0x7fffffffe008',
        '0x7fffffffe010',
      ],
      answerIndex: 2,
      explanation:
        'Pointer arithmetic scales by `sizeof(*p)`. Adding 2 to an `int *` advances by `2 * 4 = 8` bytes: `0x7fffffffe000 + 0x8 = 0x7fffffffe008`.',
    },
  },
  {
    id: '02_pointers_double',
    number: '02',
    title: 'Pointers & Double Indirection',
    subtitle: 'Mutating caller variables and retargeting pointers via int **',
    summary:
      'Trace how `int *` lets a callee swap integers inside `main()` and how `int **` lets a callee rewrite which variable `p` points to.',
    primarySymbol: 'swap_ints',
    secondarySymbol: 'retarget',
    keyTakeaway:
      'Pass `T *` to mutate a `T` in the caller; pass `T **` to mutate which address a `T *` pointer itself holds.',
    steps: [
      {
        line: 18,
        title: 'Build pointer chain pp -> p -> a',
        explain:
          '`main()` allocates two 4-byte ints (`a = 12`, `b = 99`), an 8-byte pointer `p = &a` (`0x7fffffffe000`), and an 8-byte double pointer `pp = &p` (`0x7fffffffe008`).',
        frames: [
          {
            name: 'main()',
            note: 'pp points to p; p points to a',
            slots: [
              { id: 'm-a', name: 'a', type: 'int', addr: '0x7fffffffe000', value: '12', changed: true, bytes: '0c 00 00 00' },
              { id: 'm-b', name: 'b', type: 'int', addr: '0x7fffffffe004', value: '99', changed: true, bytes: '63 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe008', value: '0x7fffffffe000', changed: true },
              { id: 'm-pp', name: 'pp', type: 'int **', addr: '0x7fffffffe010', value: '0x7fffffffe008', changed: true },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-a', label: 'p -> a', color: '#38bdf8' },
          { fromSlotId: 'm-pp', toSlotId: 'm-p', label: 'pp -> p', color: '#f59e0b' },
        ],
        stdout: '',
      },
      {
        line: 5,
        title: 'Enter swap_ints(&a, &b) and save *left',
        explain:
          '`swap_ints` receives copies of `&a` and `&b` in `left` and `right`. `int tmp = *left` reads `12` from `main()`\'s `a` into `tmp`.',
        frames: [
          {
            name: 'main()',
            note: 'Caller paused at line 20',
            slots: [
              { id: 'm-a', name: 'a', type: 'int', addr: '0x7fffffffe000', value: '12', bytes: '0c 00 00 00' },
              { id: 'm-b', name: 'b', type: 'int', addr: '0x7fffffffe004', value: '99', bytes: '63 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe008', value: '0x7fffffffe000' },
              { id: 'm-pp', name: 'pp', type: 'int **', addr: '0x7fffffffe010', value: '0x7fffffffe008' },
            ],
          },
          {
            name: 'swap_ints()',
            note: 'tmp caches *left (12)',
            slots: [
              { id: 'sw-left', name: 'left', type: 'int *', addr: '0x7fffffffdfc0', value: '0x7fffffffe000', changed: true },
              { id: 'sw-right', name: 'right', type: 'int *', addr: '0x7fffffffdfc8', value: '0x7fffffffe004', changed: true },
              { id: 'sw-tmp', name: 'tmp', type: 'int', addr: '0x7fffffffdfd0', value: '12', changed: true, bytes: '0c 00 00 00' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-a', label: 'p', color: '#38bdf8' },
          { fromSlotId: 'm-pp', toSlotId: 'm-p', label: 'pp', color: '#f59e0b' },
          { fromSlotId: 'sw-left', toSlotId: 'm-a', label: 'left', color: '#34d399' },
          { fromSlotId: 'sw-right', toSlotId: 'm-b', label: 'right', color: '#a78bfa' },
        ],
        stdout: '',
      },
      {
        line: 7,
        title: 'Complete cross-frame swap of a and b',
        explain:
          '`*left = *right` writes `99` into `0x7fffffffe000` (`a`), and `*right = tmp` writes `12` into `0x7fffffffe004` (`b`).',
        frames: [
          {
            name: 'main()',
            note: 'a and b swapped in caller stack',
            slots: [
              { id: 'm-a', name: 'a', type: 'int', addr: '0x7fffffffe000', value: '99', changed: true, bytes: '63 00 00 00' },
              { id: 'm-b', name: 'b', type: 'int', addr: '0x7fffffffe004', value: '12', changed: true, bytes: '0c 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe008', value: '0x7fffffffe000' },
              { id: 'm-pp', name: 'pp', type: 'int **', addr: '0x7fffffffe010', value: '0x7fffffffe008' },
            ],
          },
          {
            name: 'swap_ints()',
            note: 'About to return',
            slots: [
              { id: 'sw-left', name: 'left', type: 'int *', addr: '0x7fffffffdfc0', value: '0x7fffffffe000' },
              { id: 'sw-right', name: 'right', type: 'int *', addr: '0x7fffffffdfc8', value: '0x7fffffffe004' },
              { id: 'sw-tmp', name: 'tmp', type: 'int', addr: '0x7fffffffdfd0', value: '12', bytes: '0c 00 00 00' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-a', label: 'p', color: '#38bdf8' },
          { fromSlotId: 'm-pp', toSlotId: 'm-p', label: 'pp', color: '#f59e0b' },
          { fromSlotId: 'sw-left', toSlotId: 'm-a', label: 'left', color: '#34d399' },
          { fromSlotId: 'sw-right', toSlotId: 'm-b', label: 'right', color: '#a78bfa' },
        ],
        stdout: '',
      },
      {
        line: 10,
        title: 'Call retarget(pp, &b) — pass address of p',
        explain:
          '`swap_ints()` popped. Now `retarget()` receives `slot = 0x7fffffffe008` (`&p`) and `new_target = 0x7fffffffe004` (`&b`). `p` still points to `a`.',
        frames: [
          {
            name: 'main()',
            note: 'Caller paused at line 21',
            slots: [
              { id: 'm-a', name: 'a', type: 'int', addr: '0x7fffffffe000', value: '99', bytes: '63 00 00 00' },
              { id: 'm-b', name: 'b', type: 'int', addr: '0x7fffffffe004', value: '12', bytes: '0c 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe008', value: '0x7fffffffe000' },
              { id: 'm-pp', name: 'pp', type: 'int **', addr: '0x7fffffffe010', value: '0x7fffffffe008' },
            ],
          },
          {
            name: 'retarget()',
            note: 'slot points to main()\'s p',
            slots: [
              { id: 'rt-slot', name: 'slot', type: 'int **', addr: '0x7fffffffdfc0', value: '0x7fffffffe008', changed: true },
              { id: 'rt-new', name: 'new_target', type: 'int *', addr: '0x7fffffffdfc8', value: '0x7fffffffe004', changed: true },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-a', label: 'p -> a', color: '#38bdf8' },
          { fromSlotId: 'm-pp', toSlotId: 'm-p', label: 'pp -> p', color: '#f59e0b' },
          { fromSlotId: 'rt-slot', toSlotId: 'm-p', label: 'slot', color: '#fb7185' },
          { fromSlotId: 'rt-new', toSlotId: 'm-b', label: 'new_target', color: '#a78bfa' },
        ],
        stdout: '',
      },
      {
        line: 11,
        title: 'Redirect p via *slot = new_target',
        explain:
          'Writing to `*slot` overwrites `main()`\'s `p` at `0x7fffffffe008` with `0x7fffffffe004`. Now `p` points to `b`, while `pp` still points to `p`.',
        frames: [
          {
            name: 'main()',
            note: 'p retargeted from &a to &b',
            slots: [
              { id: 'm-a', name: 'a', type: 'int', addr: '0x7fffffffe000', value: '99', bytes: '63 00 00 00' },
              { id: 'm-b', name: 'b', type: 'int', addr: '0x7fffffffe004', value: '12', bytes: '0c 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe008', value: '0x7fffffffe004', changed: true },
              { id: 'm-pp', name: 'pp', type: 'int **', addr: '0x7fffffffe010', value: '0x7fffffffe008' },
            ],
          },
          {
            name: 'retarget()',
            note: '*slot updated caller\'s p',
            slots: [
              { id: 'rt-slot', name: 'slot', type: 'int **', addr: '0x7fffffffdfc0', value: '0x7fffffffe008' },
              { id: 'rt-new', name: 'new_target', type: 'int *', addr: '0x7fffffffdfc8', value: '0x7fffffffe004' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-b', label: 'p -> b', color: '#38bdf8' },
          { fromSlotId: 'm-pp', toSlotId: 'm-p', label: 'pp -> p', color: '#f59e0b' },
          { fromSlotId: 'rt-slot', toSlotId: 'm-p', label: 'slot', color: '#fb7185' },
          { fromSlotId: 'rt-new', toSlotId: 'm-b', label: 'new_target', color: '#a78bfa' },
        ],
        stdout: '',
      },
      {
        line: 22,
        title: 'Double dereference write: **pp = 77',
        explain:
          '`retarget()` returned. Following `pp` (`&p`) -> `p` (`&b`) -> `b` (`0x7fffffffe004`) writes `77` into `b`, leaving `a = 99` untouched.',
        frames: [
          {
            name: 'main()',
            note: 'pp -> p -> b mutated to 77',
            slots: [
              { id: 'm-a', name: 'a', type: 'int', addr: '0x7fffffffe000', value: '99', bytes: '63 00 00 00' },
              { id: 'm-b', name: 'b', type: 'int', addr: '0x7fffffffe004', value: '77', changed: true, bytes: '4d 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe008', value: '0x7fffffffe004' },
              { id: 'm-pp', name: 'pp', type: 'int **', addr: '0x7fffffffe010', value: '0x7fffffffe008' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-b', label: 'p -> b', color: '#38bdf8' },
          { fromSlotId: 'm-pp', toSlotId: 'm-p', label: 'pp -> p', color: '#f59e0b' },
        ],
        stdout: '',
      },
      {
        line: 24,
        title: 'Print final values of a, b, and *p',
        explain:
          'Because `p` now holds `0x7fffffffe004`, `*p` reads `77` from `b`, printing `a=99 b=77 *p=77`.',
        frames: [
          {
            name: 'main()',
            note: 'Final stack state',
            slots: [
              { id: 'm-a', name: 'a', type: 'int', addr: '0x7fffffffe000', value: '99', bytes: '63 00 00 00' },
              { id: 'm-b', name: 'b', type: 'int', addr: '0x7fffffffe004', value: '77', bytes: '4d 00 00 00' },
              { id: 'm-p', name: 'p', type: 'int *', addr: '0x7fffffffe008', value: '0x7fffffffe004' },
              { id: 'm-pp', name: 'pp', type: 'int **', addr: '0x7fffffffe010', value: '0x7fffffffe008' },
            ],
          },
        ],
        heap: [],
        arrows: [
          { fromSlotId: 'm-p', toSlotId: 'm-b', label: 'p -> b', color: '#38bdf8' },
          { fromSlotId: 'm-pp', toSlotId: 'm-p', label: 'pp -> p', color: '#f59e0b' },
        ],
        stdout: 'a=99 b=77 *p=77\n',
      },
    ],
    quiz: {
      question:
        'Why did `retarget` require `int **slot` instead of `int *slot` to change where `p` points in `main()`?',
      options: [
        'Because `int *` cannot store stack addresses in 64-bit C',
        'Because C passes arguments by value, so mutating `p` itself requires a pointer to `p` (`&p`, type `int **`)',
        'Because `double` pointers bypass CPU cache alignment',
        'Because `swap_ints` already locked `p` as read-only',
      ],
      answerIndex: 1,
      explanation:
        'Passing `p` (`int *`) only copies the address inside `p` into the callee; changing the callee copy would not affect `p` in `main()`. Passing `&p` (`int **`) lets `*slot = new_target` overwrite `main()`\'s `p`.',
    },
  },
  {
    id: '03_structs_unions',
    number: '03',
    title: 'Struct Padding & Overlapping Unions',
    subtitle: 'Alignment gaps (24B vs 16B) and IEEE-754 float bit inspection',
    summary:
      'Compare how field order inserts 10 bytes of internal padding in `PaddedRecord` vs. 2 tail bytes in `CompactRecord`, then inspect `1.5f` as raw `0x3fc00000` bytes inside a `union`.',
    primarySymbol: 'inspect_float_bits',
    secondarySymbol: 'main',
    keyTakeaway:
      'Structs insert alignment padding between fields (order largest-to-smallest to shrink size), whereas union members overlap at the exact same address.',
    steps: [
      {
        line: 32,
        title: 'Initialize PaddedRecord p (24 bytes)',
        explain:
          'To keep `id` (4B) at a 4-byte boundary and `score` (8B) at an 8-byte boundary, the compiler inserts 3 padding bytes after `tag` and 7 padding bytes after `flag` — 10 wasted bytes out of 24.',
        frames: [
          {
            name: 'main()',
            note: 'sizeof(struct PaddedRecord) = 24',
            slots: [
              { id: 'm-p-tag', name: 'p.tag', type: 'char (1B)', addr: '0x7fffffffe000', value: "'A' (65)", changed: true, bytes: '41' },
              { id: 'm-p-pad1', name: '[pad 3B]', type: 'padding', addr: '0x7fffffffe001', value: '3B align gap', isPadding: true, bytes: '?? ?? ??' },
              { id: 'm-p-id', name: 'p.id', type: 'int (4B)', addr: '0x7fffffffe004', value: '42', changed: true, bytes: '2a 00 00 00' },
              { id: 'm-p-flag', name: 'p.flag', type: 'char (1B)', addr: '0x7fffffffe008', value: '1', changed: true, bytes: '01' },
              { id: 'm-p-pad2', name: '[pad 7B]', type: 'padding', addr: '0x7fffffffe009', value: '7B align gap', isPadding: true, bytes: '?? ?? ?? ?? ?? ?? ??' },
              { id: 'm-p-score', name: 'p.score', type: 'double (8B)', addr: '0x7fffffffe010', value: '9.5', changed: true, bytes: '00 00 00 00 00 00 23 40' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 33,
        title: 'Initialize CompactRecord c (16 bytes)',
        explain:
          'Ordering fields largest-to-smallest (`double`, `int`, `char`, `char`) eliminates all internal gaps, leaving only 2 tail-padding bytes so `sizeof(c)` is 16 (a multiple of 8).',
        frames: [
          {
            name: 'main()',
            note: 'Same 4 fields packed into 16 bytes (saves 8B)',
            slots: [
              { id: 'm-p-tag', name: 'p.tag', type: 'char (1B)', addr: '0x7fffffffe000', value: "'A' (65)", bytes: '41' },
              { id: 'm-p-pad1', name: '[pad 3B]', type: 'padding', addr: '0x7fffffffe001', value: '3B align gap', isPadding: true, bytes: '?? ?? ??' },
              { id: 'm-p-id', name: 'p.id', type: 'int (4B)', addr: '0x7fffffffe004', value: '42', bytes: '2a 00 00 00' },
              { id: 'm-p-flag', name: 'p.flag', type: 'char (1B)', addr: '0x7fffffffe008', value: '1', bytes: '01' },
              { id: 'm-p-pad2', name: '[pad 7B]', type: 'padding', addr: '0x7fffffffe009', value: '7B align gap', isPadding: true, bytes: '?? ?? ?? ?? ?? ?? ??' },
              { id: 'm-p-score', name: 'p.score', type: 'double (8B)', addr: '0x7fffffffe010', value: '9.5', bytes: '00 00 00 00 00 00 23 40' },
              { id: 'm-c-score', name: 'c.score', type: 'double (8B)', addr: '0x7fffffffe018', value: '9.5', changed: true, bytes: '00 00 00 00 00 00 23 40' },
              { id: 'm-c-id', name: 'c.id', type: 'int (4B)', addr: '0x7fffffffe020', value: '42', changed: true, bytes: '2a 00 00 00' },
              { id: 'm-c-tag', name: 'c.tag', type: 'char (1B)', addr: '0x7fffffffe024', value: "'A' (65)", changed: true, bytes: '41' },
              { id: 'm-c-flag', name: 'c.flag', type: 'char (1B)', addr: '0x7fffffffe025', value: '1', changed: true, bytes: '01' },
              { id: 'm-c-pad', name: '[tail pad 2B]', type: 'padding', addr: '0x7fffffffe026', value: '2B tail align', isPadding: true, bytes: '?? ??' },
              { id: 'm-bits', name: 'bits', type: 'uint32_t (4B)', addr: '0x7fffffffe028', value: '<uninit>' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 26,
        title: 'Enter inspect_float_bits(1.5f) — allocate union box',
        explain:
          'Unlike a struct, `union FloatBits box` reserves just 4 bytes (`0x7fffffffdfc4`). All three members (`f`, `u32`, `bytes[4]`) start at that exact same address.',
        frames: [
          {
            name: 'main()',
            note: 'Caller paused at line 34',
            slots: [
              { id: 'm-p-summary', name: 'p (PaddedRecord)', type: '24B struct', addr: '0x7fffffffe000', value: "{'A', 42, 1, 9.5}" },
              { id: 'm-c-summary', name: 'c (CompactRecord)', type: '16B struct', addr: '0x7fffffffe018', value: "{9.5, 42, 'A', 1}" },
              { id: 'm-bits', name: 'bits', type: 'uint32_t (4B)', addr: '0x7fffffffe028', value: '<uninit>' },
            ],
          },
          {
            name: 'inspect_float_bits()',
            note: 'box.f, box.u32, box.bytes share 0x7fffffffdfc4',
            slots: [
              { id: 'u-val', name: 'value', type: 'float (4B)', addr: '0x7fffffffdfc0', value: '1.5f', changed: true, bytes: '00 00 c0 3f' },
              { id: 'u-f', name: 'box.f (alias)', type: 'float @ +0', addr: '0x7fffffffdfc4', value: '<uninit>' },
              { id: 'u-u32', name: 'box.u32 (alias)', type: 'uint32_t @ +0', addr: '0x7fffffffdfc4', value: '<uninit>' },
              { id: 'u-bytes', name: 'box.bytes[4] (alias)', type: 'uint8_t[4] @ +0', addr: '0x7fffffffdfc4', value: '[??, ??, ??, ??]' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 27,
        title: 'Store 1.5f into union: IEEE-754 bytes 00 00 c0 3f',
        explain:
          'Writing `box.f = 1.5f` encodes sign=0, exponent=127 (`0x7f`), mantissa=0.5 (`1.5 = 0x3fc00000`), stored in little-endian RAM as `00 00 c0 3f`.',
        frames: [
          {
            name: 'main()',
            note: 'Caller paused at line 34',
            slots: [
              { id: 'm-p-summary', name: 'p (PaddedRecord)', type: '24B struct', addr: '0x7fffffffe000', value: "{'A', 42, 1, 9.5}" },
              { id: 'm-c-summary', name: 'c (CompactRecord)', type: '16B struct', addr: '0x7fffffffe018', value: "{9.5, 42, 'A', 1}" },
              { id: 'm-bits', name: 'bits', type: 'uint32_t (4B)', addr: '0x7fffffffe028', value: '<uninit>' },
            ],
          },
          {
            name: 'inspect_float_bits()',
            note: 'All 3 union views read the same 4 bytes',
            slots: [
              { id: 'u-val', name: 'value', type: 'float (4B)', addr: '0x7fffffffdfc0', value: '1.5f', bytes: '00 00 c0 3f' },
              { id: 'u-f', name: 'box.f (alias)', type: 'float @ +0', addr: '0x7fffffffdfc4', value: '1.5f', changed: true, bytes: '00 00 c0 3f' },
              { id: 'u-u32', name: 'box.u32 (alias)', type: 'uint32_t @ +0', addr: '0x7fffffffdfc4', value: '0x3fc00000 (1069547520)', changed: true, bytes: '00 00 c0 3f' },
              { id: 'u-bytes', name: 'box.bytes[4] (alias)', type: 'uint8_t[4] @ +0', addr: '0x7fffffffdfc4', value: '[0x00, 0x00, 0xc0, 0x3f]', changed: true, bytes: '00 00 c0 3f' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 28,
        title: 'Return box.u32 without value conversion',
        explain:
          'Reading `box.u32` interprets the exact same 4 bytes (`00 00 c0 3f`) as an unsigned 32-bit integer (`0x3fc00000`), not converting `1.5` to `1`.',
        frames: [
          {
            name: 'main()',
            note: 'Awaiting 32-bit return in EAX',
            slots: [
              { id: 'm-p-summary', name: 'p (PaddedRecord)', type: '24B struct', addr: '0x7fffffffe000', value: "{'A', 42, 1, 9.5}" },
              { id: 'm-c-summary', name: 'c (CompactRecord)', type: '16B struct', addr: '0x7fffffffe018', value: "{9.5, 42, 'A', 1}" },
              { id: 'm-bits', name: 'bits', type: 'uint32_t (4B)', addr: '0x7fffffffe028', value: '<uninit>' },
            ],
          },
          {
            name: 'inspect_float_bits()',
            note: 'Returning 0x3fc00000',
            slots: [
              { id: 'u-val', name: 'value', type: 'float (4B)', addr: '0x7fffffffdfc0', value: '1.5f', bytes: '00 00 c0 3f' },
              { id: 'u-f', name: 'box.f (alias)', type: 'float @ +0', addr: '0x7fffffffdfc4', value: '1.5f', bytes: '00 00 c0 3f' },
              { id: 'u-u32', name: 'box.u32 (alias)', type: 'uint32_t @ +0', addr: '0x7fffffffdfc4', value: '0x3fc00000', bytes: '00 00 c0 3f' },
              { id: 'u-bytes', name: 'box.bytes[4] (alias)', type: 'uint8_t[4] @ +0', addr: '0x7fffffffdfc4', value: '[0x00, 0x00, 0xc0, 0x3f]', bytes: '00 00 c0 3f' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 34,
        title: 'Store returned bit pattern in main()::bits',
        explain:
          '`inspect_float_bits()` pops off the stack. `main()` stores `0x3fc00000` in `bits` at `0x7fffffffe028`.',
        frames: [
          {
            name: 'main()',
            note: 'bits = 0x3fc00000',
            slots: [
              { id: 'm-p-tag', name: 'p.tag', type: 'char (1B)', addr: '0x7fffffffe000', value: "'A' (65)", bytes: '41' },
              { id: 'm-p-pad1', name: '[pad 3B]', type: 'padding', addr: '0x7fffffffe001', value: '3B align gap', isPadding: true, bytes: '?? ?? ??' },
              { id: 'm-p-id', name: 'p.id', type: 'int (4B)', addr: '0x7fffffffe004', value: '42', bytes: '2a 00 00 00' },
              { id: 'm-p-flag', name: 'p.flag', type: 'char (1B)', addr: '0x7fffffffe008', value: '1', bytes: '01' },
              { id: 'm-p-pad2', name: '[pad 7B]', type: 'padding', addr: '0x7fffffffe009', value: '7B align gap', isPadding: true, bytes: '?? ?? ?? ?? ?? ?? ??' },
              { id: 'm-p-score', name: 'p.score', type: 'double (8B)', addr: '0x7fffffffe010', value: '9.5', bytes: '00 00 00 00 00 00 23 40' },
              { id: 'm-c-score', name: 'c.score', type: 'double (8B)', addr: '0x7fffffffe018', value: '9.5', bytes: '00 00 00 00 00 00 23 40' },
              { id: 'm-c-id', name: 'c.id', type: 'int (4B)', addr: '0x7fffffffe020', value: '42', bytes: '2a 00 00 00' },
              { id: 'm-c-tag', name: 'c.tag', type: 'char (1B)', addr: '0x7fffffffe024', value: "'A' (65)", bytes: '41' },
              { id: 'm-c-flag', name: 'c.flag', type: 'char (1B)', addr: '0x7fffffffe025', value: '1', bytes: '01' },
              { id: 'm-c-pad', name: '[tail pad 2B]', type: 'padding', addr: '0x7fffffffe026', value: '2B tail align', isPadding: true, bytes: '?? ??' },
              { id: 'm-bits', name: 'bits', type: 'uint32_t (4B)', addr: '0x7fffffffe028', value: '0x3fc00000', changed: true, bytes: '00 00 c0 3f' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 35,
        title: 'Print struct sizes and float bit pattern',
        explain:
          '`printf` outputs `padded=24 compact=16 bits=0x3fc00000 id=42/42`, proving field order alters size while values remain identical.',
        frames: [
          {
            name: 'main()',
            note: 'Output flushed to stdout',
            slots: [
              { id: 'm-p-summary', name: 'p (PaddedRecord)', type: '24B struct', addr: '0x7fffffffe000', value: "{'A', 42, 1, 9.5}" },
              { id: 'm-c-summary', name: 'c (CompactRecord)', type: '16B struct', addr: '0x7fffffffe018', value: "{9.5, 42, 'A', 1}" },
              { id: 'm-bits', name: 'bits', type: 'uint32_t (4B)', addr: '0x7fffffffe028', value: '0x3fc00000', bytes: '00 00 c0 3f' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: 'padded=24 compact=16 bits=0x3fc00000 id=42/42\n',
      },
    ],
    quiz: {
      question:
        'Why is `sizeof(struct PaddedRecord)` equal to 24 bytes even though `char + int + char + double` only sums to 14 bytes?',
      options: [
        'Every struct automatically doubles its field sizes on 64-bit CPUs',
        '3 bytes of padding follow `tag` (for 4-byte `int` alignment) and 7 bytes follow `flag` (for 8-byte `double` alignment)',
        'A union inside the same file adds 10 bytes to every struct',
        'C strings add a null terminator after every `char` field',
      ],
      answerIndex: 1,
      explanation:
        'Each field must start at an offset divisible by its alignment: `id` (4B) requires offset 4 (+3B pad), and `score` (8B) requires offset 16 (+7B pad), totaling 24 bytes.',
    },
  },
  {
    id: '04_recursion_heap',
    number: '04',
    title: 'Recursive Stack Frames vs. Heap Lifetime',
    subtitle: 'Stack frame multiplication in factorial() vs. malloc()/free() persistence',
    summary:
      'Watch `factorial(4)` push four independent stack frames that vanish on return, contrasted with `alloc_sequence(3)` whose `malloc` block outlives the callee until `free()`.',
    primarySymbol: 'factorial',
    secondarySymbol: 'alloc_sequence',
    keyTakeaway:
      'Stack frames are created per call and destroyed on `return`; heap blocks live until `free()`, so returning a heap pointer to `main()` stays valid.',
    steps: [
      {
        line: 9,
        title: 'Recursive calls stack distinct frames (n = 4, 3, 2)',
        explain:
          'Each call `factorial(n - 1)` pushes a brand-new stack frame at a lower address with its own `n`, waiting on the recursive result before multiplying.',
        frames: [
          {
            name: 'main()',
            note: 'Waiting for factorial(4)',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '<uninit>' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: '<uninit>' },
            ],
          },
          {
            name: 'factorial(4)',
            note: 'Waiting to compute 4 * factorial(3)',
            slots: [{ id: 'f4-n', name: 'n', type: 'int', addr: '0x7fffffffdfe0', value: '4', bytes: '04 00 00 00' }],
          },
          {
            name: 'factorial(3)',
            note: 'Waiting to compute 3 * factorial(2)',
            slots: [{ id: 'f3-n', name: 'n', type: 'int', addr: '0x7fffffffdfc0', value: '3', bytes: '03 00 00 00' }],
          },
          {
            name: 'factorial(2)',
            note: 'Calling factorial(1)...',
            slots: [{ id: 'f2-n', name: 'n', type: 'int', addr: '0x7fffffffdfa0', value: '2', changed: true, bytes: '02 00 00 00' }],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 7,
        title: 'Base case factorial(1) hits return 1',
        explain:
          'At `n = 1`, `n <= 1` is true. Five frames sit on the stack simultaneously; returning `1` unwinds `2*1=2`, `3*2=6`, and `4*6=24`.',
        frames: [
          {
            name: 'main()',
            note: 'Bottom of active call chain',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '<uninit>' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: '<uninit>' },
            ],
          },
          {
            name: 'factorial(4)',
            note: '4 * 6 = 24 on unwind',
            slots: [{ id: 'f4-n', name: 'n', type: 'int', addr: '0x7fffffffdfe0', value: '4', bytes: '04 00 00 00' }],
          },
          {
            name: 'factorial(3)',
            note: '3 * 2 = 6 on unwind',
            slots: [{ id: 'f3-n', name: 'n', type: 'int', addr: '0x7fffffffdfc0', value: '3', bytes: '03 00 00 00' }],
          },
          {
            name: 'factorial(2)',
            note: '2 * 1 = 2 on unwind',
            slots: [{ id: 'f2-n', name: 'n', type: 'int', addr: '0x7fffffffdfa0', value: '2', bytes: '02 00 00 00' }],
          },
          {
            name: 'factorial(1)',
            note: 'Base case: returns 1',
            slots: [{ id: 'f1-n', name: 'n', type: 'int', addr: '0x7fffffffdf80', value: '1', changed: true, bytes: '01 00 00 00' }],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 24,
        title: 'Stack unwound — f receives 24',
        explain:
          'All four `factorial` frames have been popped off the stack. `main()` stores the returned product `24` (`0x18`) in `f`.',
        frames: [
          {
            name: 'main()',
            note: 'All recursive frames popped; f = 24',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '24', changed: true, bytes: '18 00 00 00' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: '<uninit>' },
            ],
          },
        ],
        heap: [],
        arrows: [],
        stdout: '',
      },
      {
        line: 13,
        title: 'malloc(12) allocates 3 ints on the heap',
        explain:
          '`alloc_sequence(3)` calls `malloc(3 * 4)`, reserving 12 uninitialized bytes in the heap at `0x5555555592a0` and storing that address in local `buf`.',
        frames: [
          {
            name: 'main()',
            note: 'Caller paused at line 25',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '24', bytes: '18 00 00 00' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: '<uninit>' },
            ],
          },
          {
            name: 'alloc_sequence()',
            note: 'buf points to new heap block',
            slots: [
              { id: 'as-count', name: 'count', type: 'int', addr: '0x7fffffffdfe0', value: '3', changed: true, bytes: '03 00 00 00' },
              { id: 'as-buf', name: 'buf', type: 'int *', addr: '0x7fffffffdfe8', value: '0x5555555592a0', changed: true },
              { id: 'as-i', name: 'i', type: 'int', addr: '0x7fffffffdff0', value: '<uninit>' },
            ],
          },
        ],
        heap: [
          {
            id: 'heap-seq',
            addr: '0x5555555592a0',
            label: 'malloc(12B) -> int[3]',
            values: ['??', '??', '??'],
            changed: true,
          },
        ],
        arrows: [{ fromSlotId: 'as-buf', toHeapId: 'heap-seq', label: 'buf -> heap', color: '#34d399' }],
        stdout: '',
      },
      {
        line: 18,
        title: 'Fill heap array: [10, 20, 30]',
        explain:
          'The loop writes `(i + 1) * 10` for `i = 0, 1, 2` through `buf`, populating `0x5555555592a0`, `0x5555555592a4`, and `0x5555555592a8` in heap memory.',
        frames: [
          {
            name: 'main()',
            note: 'Caller paused at line 25',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '24', bytes: '18 00 00 00' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: '<uninit>' },
            ],
          },
          {
            name: 'alloc_sequence()',
            note: 'Finished writing buf[0..2]',
            slots: [
              { id: 'as-count', name: 'count', type: 'int', addr: '0x7fffffffdfe0', value: '3', bytes: '03 00 00 00' },
              { id: 'as-buf', name: 'buf', type: 'int *', addr: '0x7fffffffdfe8', value: '0x5555555592a0' },
              { id: 'as-i', name: 'i', type: 'int', addr: '0x7fffffffdff0', value: '2', changed: true, bytes: '02 00 00 00' },
            ],
          },
        ],
        heap: [
          {
            id: 'heap-seq',
            addr: '0x5555555592a0',
            label: 'malloc(12B) -> int[3]',
            values: ['10', '20', '30'],
            changed: true,
          },
        ],
        arrows: [{ fromSlotId: 'as-buf', toHeapId: 'heap-seq', label: 'buf -> heap', color: '#34d399' }],
        stdout: '',
      },
      {
        line: 25,
        title: 'Return heap address — block outlives callee',
        explain:
          '`alloc_sequence()` returns `0x5555555592a0` and its stack frame disappears, yet the heap block remains alive because `malloc` memory persists until `free()`.',
        frames: [
          {
            name: 'main()',
            note: 'alloc_sequence() popped; heap pointer transferred',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '24', bytes: '18 00 00 00' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: '0x5555555592a0', changed: true },
            ],
          },
        ],
        heap: [
          {
            id: 'heap-seq',
            addr: '0x5555555592a0',
            label: 'malloc(12B) -> int[3]',
            values: ['10', '20', '30'],
          },
        ],
        arrows: [{ fromSlotId: 'm-heap', toHeapId: 'heap-seq', label: 'heap -> 0x5555555592a0', color: '#38bdf8' }],
        stdout: '',
      },
      {
        line: 29,
        title: 'Read f and heap[2] for printf',
        explain:
          '`heap[2]` (`*(heap + 2)`) reads `30` from `0x5555555592a8` on the heap, printing `fact=24 heap[2]=30`.',
        frames: [
          {
            name: 'main()',
            note: 'f = 24, heap[2] = 30',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '24', bytes: '18 00 00 00' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: '0x5555555592a0' },
            ],
          },
        ],
        heap: [
          {
            id: 'heap-seq',
            addr: '0x5555555592a0',
            label: 'malloc(12B) -> int[3]',
            values: ['10', '20', '30'],
          },
        ],
        arrows: [{ fromSlotId: 'm-heap', toHeapId: 'heap-seq', label: 'heap', color: '#38bdf8' }],
        stdout: 'fact=24 heap[2]=30\n',
      },
      {
        line: 31,
        title: 'free(heap) and zero pointer to NULL',
        explain:
          '`free(heap)` releases `0x5555555592a0` back to the allocator. Setting `heap = NULL` (`0x0`) removes the dangling address so accidental dereferences fail cleanly.',
        frames: [
          {
            name: 'main()',
            note: 'Heap freed; pointer safely cleared to NULL',
            slots: [
              { id: 'm-f', name: 'f', type: 'int', addr: '0x7fffffffe000', value: '24', bytes: '18 00 00 00' },
              { id: 'm-heap', name: 'heap', type: 'int *', addr: '0x7fffffffe008', value: 'NULL (0x0)', changed: true },
            ],
          },
        ],
        heap: [
          {
            id: 'heap-seq',
            addr: '0x5555555592a0',
            label: 'freed (was 12B int[3])',
            values: ['10', '20', '30'],
            freed: true,
            changed: true,
          },
        ],
        arrows: [],
        stdout: 'fact=24 heap[2]=30\n',
      },
    ],
    quiz: {
      question:
        'Why is it safe for `alloc_sequence` to `return buf;`, whereas returning `&local_array[0]` would cause undefined behavior?',
      options: [
        '`malloc` memory lives on the heap and persists after `alloc_sequence` returns until `free()` is called',
        '`buf` automatically moves to a CPU register forever',
        'Local stack arrays are always copied into `main()` on `return`',
        '`malloc` marks the stack frame as permanent',
      ],
      answerIndex: 0,
      explanation:
        'A local stack array is reclaimed as soon as its function returns, leaving a dangling pointer. Heap memory allocated with `malloc` remains valid across function returns until `free()` releases it.',
    },
  },
];

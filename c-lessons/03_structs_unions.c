#include <stdio.h>
#include <stdint.h>

/* Lesson 3: Struct alignment/padding and overlapping union bytes */
struct PaddedRecord {
    char tag;      /* offset 0, size 1 (+3 padding) */
    int id;        /* offset 4, size 4 */
    char flag;     /* offset 8, size 1 (+7 padding) */
    double score;  /* offset 16, size 8 -> total 24 bytes */
};

struct CompactRecord {
    double score;  /* offset 0, size 8 */
    int id;        /* offset 8, size 4 */
    char tag;      /* offset 12, size 1 */
    char flag;     /* offset 13, size 1 (+2 tail padding) -> total 16 bytes */
};

union FloatBits {
    float f;
    uint32_t u32;
    uint8_t bytes[4];
};

uint32_t inspect_float_bits(float value) {
    union FloatBits box;
    box.f = value;
    return box.u32;
}

int main(void) {
    struct PaddedRecord p = {'A', 42, 1, 9.5};
    struct CompactRecord c = {9.5, 42, 'A', 1};
    uint32_t bits = inspect_float_bits(1.5f);
    printf("padded=%zu compact=%zu bits=0x%08x id=%d/%d\n",
           sizeof(p), sizeof(c), bits, p.id, c.id);
    return 0;
}

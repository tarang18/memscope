#include <stdio.h>
#include <stdlib.h>

/* Lesson 4: Recursive stack frames vs heap allocation (malloc/free) */
int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}

int *alloc_sequence(int count) {
    int *buf = (int *)malloc((size_t)count * sizeof(int));
    if (!buf) {
        return NULL;
    }
    for (int i = 0; i < count; i++) {
        buf[i] = (i + 1) * 10;
    }
    return buf;
}

int main(void) {
    int f = factorial(4);
    int *heap = alloc_sequence(3);
    if (!heap) {
        return 1;
    }
    printf("fact=%d heap[2]=%d\n", f, heap[2]);
    free(heap);
    heap = NULL;
    return 0;
}

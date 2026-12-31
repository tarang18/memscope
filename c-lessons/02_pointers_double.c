#include <stdio.h>

/* Lesson 2: Pointers, double pointers, and mutating a caller's stack frame */
void swap_ints(int *left, int *right) {
    int tmp = *left;
    *left = *right;
    *right = tmp;
}

void retarget(int **slot, int *new_target) {
    *slot = new_target;
}

int main(void) {
    int a = 12;
    int b = 99;
    int *p = &a;
    int **pp = &p;

    swap_ints(&a, &b);   /* a becomes 99, b becomes 12 */
    retarget(pp, &b);    /* p now points to b (12) */
    **pp = 77;           /* mutates b through double indirection */

    printf("a=%d b=%d *p=%d\n", a, b, *p);
    return 0;
}

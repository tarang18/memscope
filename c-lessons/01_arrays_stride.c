#include <stdio.h>
#include <stddef.h>

/* Lesson 1: Contiguous stack arrays, pointer arithmetic, and byte stride */
int sum_array(const int *arr, int count) {
    int total = 0;
    for (int i = 0; i < count; i++) {
        total += *(arr + i);
    }
    return total;
}

int main(void) {
    int nums[4] = {10, 20, 30, 40};
    int *p = nums;          /* decays to &nums[0] */
    int third = *(p + 2);   /* address = p + 2 * sizeof(int) = p + 8 */
    int total = sum_array(nums, 4);
    printf("third=%d total=%d\n", third, total);
    return 0;
}

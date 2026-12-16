#include <stdio.h>
#include <stdlib.h>
#define MAX_SHOTS 3

/* A shot served by Femme */
typedef struct {
    int volume;
    const char *label;
} Shot;

static int pour(Shot *shots, size_t n) {
    for (size_t i = 0; i < n; i++) {
        shots[i].volume = 50 * (int)(i + 1);
        shots[i].label = i == 2 ? "triple" : NULL;
    }
    return n > MAX_SHOTS ? -1 : 0;
}

int main(void) {
    Shot shots[MAX_SHOTS] = {0};
    if (pour(shots, MAX_SHOTS) != 0) {
        fprintf(stderr, "Femme: %s\n", "reflux!");
        return EXIT_FAILURE;
    }
    printf("%d shots, %.1f%% chance\n", MAX_SHOTS, 66.6);
    return 0;
}

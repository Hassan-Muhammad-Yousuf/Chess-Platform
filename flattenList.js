function flatten(list) {
    const result = [];

    for (const item of list) {
        if (Array.isArray(item)) {
            result.push(...flatten(item));
        } else {
            result.push(item);
        }
    }

    return result;
}

console.log(flatten([1, [2, 3], [4, [5, 6]]]));
// [1, 2, 3, 4, 5, 6]

console.log(flatten([1, 2, 3]));
// [1, 2, 3]

console.log(flatten([]));
// []

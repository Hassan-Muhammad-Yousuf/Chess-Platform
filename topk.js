function topK(list, k) {
    const sorted = list.sort((a, b) => b - a);
    const result = sorted.slice(0, k);
    return result;
}

console.log(topK([3, 8, 1, 9, 4], 2));
console.log(topK([5, 2, 10, 7], 3));
console.log(topK([4, 6, 2], 1));

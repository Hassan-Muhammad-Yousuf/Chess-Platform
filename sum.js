function sum(start, end) {
    let result = 0;
    for (let i = start; i <= end; i++) {
        result = result + i;
    }
    return result;
}

console.log(sum(1, 5)); // Expected: 15
console.log(sum(3, 6)); // Expected: 18
console.log(sum(5, 5)); // Expected: 5
console.log(sum(1, 10));

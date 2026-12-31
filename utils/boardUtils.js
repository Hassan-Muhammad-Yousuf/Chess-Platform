function isValidSquare(square) {
    const files = "abcdefgh";
    const ranks = "12345678";

    if (typeof square !== "string" || square.length !== 2) {
        return false;
    }

    return files.includes(square[0]) && ranks.includes(square[1]);
}

module.exports = {
    isValidSquare,
};

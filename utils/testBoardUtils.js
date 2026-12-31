const boardUtils = require("./boardUtils.js");

const validSquareResult = boardUtils.isValidSquare("e4");
const invalidSquareResult = boardUtils.isValidSquare("z4");
const invalidLengthResult = boardUtils.isValidSquare("e44");

console.log("Valid square:", validSquareResult);
console.log("Invalid file:", invalidSquareResult);
console.log("Invalid length:", invalidLengthResult);

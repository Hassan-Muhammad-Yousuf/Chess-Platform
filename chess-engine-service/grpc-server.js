const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const { error } = require("console");
const path = require("path");

// Load the Protocol Buffers definition
const PROTO_PATH = path.join(__dirname, "proto", "chess.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: false,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});

const chessProto = grpc.loadPackageDefinition(packageDefinition);

// Create the gRPC server
const server = new grpc.Server();

// Implement the CalculateSum remote procedure
function calculateSum(call, callback) {
    const a = call.request.a;
    const b = call.request.b;

    const result = a + b;

    callback(null, { result: result });
}

function add(call, callback) {
    const { a, b } = call.request;
    callback(null, {
        result: a + b,
        error: "",
    });
}

function subtract(call, callback) {
    const { a, b } = call.request;
    callback(null, {
        result: a - b,
        error: "",
    });
}

function multiply(call, callback) {
    const { a, b } = call.request;
    callback(null, {
        result: a * b,
        error: "",
    });
}

function divide(call, callback) {
    const { a, b } = call.request;

    if (b === 0) {
        return callback(null, {
            result: 0,
            error: "Division by zero is not allowed.",
        });
    }

    callback(null, {
        result: a / b,
        error: "",
    });
}

function unaryMinus(call, callback) {
    const { value } = call.request;
    callback(null, {
        result: -value,
        error: "",
    });
}

// AST Calculator
function evaluateExpression(expression) {
    // Case 1: The expression is a number (leaf node)
    if (!expression) {
        throw new Error("Missing expression node.");
    }

    if (expression.number !== undefined) {
        return expression.number;
    }

    // Case 2: The expression is a binary operation
    if (expression.binary) {
        const left = evaluateExpression(expression.binary.left);
        const right = evaluateExpression(expression.binary.right);

        switch (expression.binary.operator) {
            case "ADD":
                return left + right;

            case "SUBTRACT":
                return left - right;

            case "MULTIPLY":
                return left * right;

            case "DIVIDE":
                if (right === 0) {
                    throw new Error("Division by zero is not allowed.");
                }
                return left / right;
            default:
                throw new Error("Unknown Operator");
        }
    }
    throw new Error("Invalid expression");
}

function calculateExpression(call, callback) {
    // console.log("Received AST:", JSON.stringify(call.request, null, 2))
    try {
        const result = evaluateExpression(call.request.expression);
        callback(null, {
            result: result,
            error: "",
        });
    } catch (error) {
        callback(null, {
            result: 0,
            error: error.message,
        });
    }
}

function getPossibleMoves(call, callback) {
    const square = call.request.square;

    // Temporary test implementation
    let possibleMoves = [];

    if (square === "E2") {
        possibleMoves = ["E3", "E4"];
    }

    callback(null, {
        possibleMoves: possibleMoves,
    });
}

function validateMove(call, callback) {
    const from = call.request.from;
    const to = call.request.to;
    // Temporary test implementation
    const valid = from === "E2" && to === "E4";

    callback(null, {
        valid: valid,
        resultingBoard: valid ? "TEST_BOARD_AFTER_E2_E4" : "",
        gameStatus: valid ? "in progress" : "",
        error: valid ? "" : "Invalid move.",
    });
}

function makeMove(call, callback) {
    const color = call.request.color;

    // Temporary test implementation
    if (color !== "white" && color !== "black") {
        return callback(null, {
            from: "",
            to: "",
            resultingBoard: "",
            error: "Invalid color.",
        });
    }

    callback(null, {
        from: "E2",
        to: "E4",
        resultingBoard: "TEST_BOARD_AFTER_E2_E4",
        error: "",
    });
}

// Register the service implementation
server.addService(chessProto.ChessEngine.service, {
    CalculateSum: calculateSum,
    Add: add,
    Subtract: subtract,
    Multiply: multiply,
    Divide: divide,
    UnaryMinus: unaryMinus,
    CalculateExpression: calculateExpression,
    GetPossibleMoves: getPossibleMoves,
    ValidateMove: validateMove,
    MakeMove: makeMove,
});

// Start listening
server.bindAsync(
    "localhost:50051",
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
        if (error) {
            console.error("gRPC server failed:", error);
            return;
        }

        console.log(`gRPC server running on port ${port}`);
    },
);

const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");
const { Chess } = require("chess.js");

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
    const { square, board } = call.request;

    if (!square || !/^[a-h][1-8]$/i.test(square)) {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: "Invalid chess square. Use a1 through h8.",
        });
    }

    if (!board) {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: "A chess board position (FEN) is required.",
        });
    }

    try {
        const chess = new Chess(board);

        const moves = chess.moves({
            square: square.toLowerCase(),
            verbose: true,
        });

        const possibleMoves = [
            ...new Set(moves.map(move => move.to.toUpperCase())),
        ];

        callback(null, {
            possibleMoves: possibleMoves,
        });
    } catch (error) {
        callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: error.message,
        });
    }
}


function validateMove(call, callback) {
    const { from, to, board, promotion } = call.request;

    if (!from || !/^[a-h][1-8]$/i.test(from)) {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: "Invalid starting square.",
        });
    }

    if (!to || !/^[a-h][1-8]$/i.test(to)) {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: "Invalid destination square.",
        });
    }

    if (!board) {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: "A chess board position (FEN) is required.",
        });
    }

    try {
        const chess = new Chess(board);

        const moveOptions = {
            from: from.toLowerCase(),
            to: to.toLowerCase(),
        };

        if (promotion) {
            const piece = promotion.toLowerCase();

            if (!["q", "r", "b", "n"].includes(piece)) {
                return callback(null, {
                    valid: false,
                    resultingBoard: "",
                    gameStatus: "",
                    error: "Invalid promotion piece. Use q, r, b, or n.",
                });
            }

            moveOptions.promotion = piece;
        }

        const move = chess.move(moveOptions);

        if (!move) {
            return callback(null, {
                valid: false,
                resultingBoard: "",
                gameStatus: "",
                error: "Invalid chess move.",
            });
        }

        let gameStatus = "in progress";

        if (chess.isCheckmate()) {
            gameStatus = "checkmate";
        } else if (chess.isStalemate()) {
            gameStatus = "stalemate";
        } else if (chess.isDraw()) {
            gameStatus = "draw";
        } else if (chess.isCheck()) {
            gameStatus = "check";
        }

        callback(null, {
            valid: true,
            resultingBoard: chess.fen(),
            gameStatus: gameStatus,
            error: "",
        });
    } catch (error) {
        callback(null, {
            valid: false,
            resultingBoard: "",
            gameStatus: "",
            error: error.message,
        });
    }
}


function makeMove(call, callback) {
    const { board, color } = call.request;

    if (!board) {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: "A chess board position (FEN) is required.",
        });
    }

    if (color !== "white" && color !== "black") {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: "Color must be white or black.",
        });
    }

    try {
        const chess = new Chess(board);

        const expectedTurn = color === "white" ? "w" : "b";

        if (chess.turn() !== expectedTurn) {
            return callback(null, {
                from: "",
                to: "",
                resultingBoard: "",
                error: "It is not this player's turn.",
            });
        }

        const moves = chess.moves({ verbose: true });

        if (moves.length === 0) {
            return callback(null, {
                from: "",
                to: "",
                resultingBoard: "",
                error: "No legal moves available.",
            });
        }

        const selectedMove = moves[
            Math.floor(Math.random() * moves.length)
        ];

        const move = chess.move({
            from: selectedMove.from,
            to: selectedMove.to,
            promotion: "q",
        });

        callback(null, {
            from: move.from.toUpperCase(),
            to: move.to.toUpperCase(),
            resultingBoard: chess.fen(),
            error: "",
        });
    } catch (error) {
        return callback({
            code: grpc.status.INVALID_ARGUMENT,
            message: error.message,
        });
    }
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

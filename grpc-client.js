const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const { error } = require("console");
const { response } = require("express");
const path = require("path");

const PROTO_PATH = path.join(
    __dirname,
    "chess-engine-service",
    "proto",
    "chess.proto"
);

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: false,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const chessProto = grpc.loadPackageDefinition(packageDefinition);

const client = new chessProto.ChessEngine(
    "localhost:50051",
    grpc.credentials.createInsecure()
);

function testCalculation(operation, request) {
    client[operation](request, (error, response) => {
        if (error) {
            console.log(`${operation} failed:`, error.message)
            return;
        }
        if (response.error) {
            console.log(`${operation}: ${response.error}`);
            return;
        }
        console.log(`${operation} result:`, response.result);
    });
}

testCalculation("Add", { a: 10, b: 5 });
testCalculation("Subtract", { a: 10, b: 5 });
testCalculation("Multiply", { a: 10, b: 5 });
testCalculation("Divide", { a: 10, b: 5 });

// Test unary operation
testCalculation("UnaryMinus", { value: 10 });

// Test division by zero
testCalculation("Divide", { a: 10, b: 0 });

const expression = {
    binary: {
        operator: "MULTIPLY",

        left: {
            binary: {
                operator: "ADD",
                left: { number: 5 },
                right: { number: 3 }
            }
        },

        right: {
            binary: {
                operator: "SUBTRACT",
                left: { number: 10 },
                right: { number: 2 }
            }
        }
    }
};

client.CalculateExpression(
    { expression: expression },
    (error, response) => {
        if (error) {
            console.error("gRPC error:", error.message);
            return;
        }

        if (response.error) {
            console.error("Calculation error:", response.error);
            return;
        }

        console.log("Nested expression result:", response.result);
    }
);

const invalidExpression = {
    binary: {
        operator: "ADD",
        left: {
            binary: {
                operator: "DIVIDE",
                left: { number: 10 },
                right: { number: 0 }
            }
        },
        right: { number: 5 }
    }
};

client.CalculateExpression(
    { expression: invalidExpression },
    (error, response) => {
        if (error) {
            console.error("gRPC error:", error.message);
            return;
        }

        console.log("Invalid expression test:", response.error);
    }
);

client.GetPossibleMoves(
    {
        square: "E2",
        board: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    },
    (error, response) => {
        if (error) {
            console.error("gRPC error:", error.message);
            return;
        }

        console.log("Possible moves:", response.possibleMoves);
    }
);

client.ValidateMove({
        from: "E2",
        to: "E4",
        board: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    },
    (error, response) => {
        if (error) {
            console.error("gRPC error:", error.message);
            return;
        }

        console.log("Move valid:", response.valid);
        console.log("Game status:", response.gameStatus);
        console.log("Error:", response.error);
    }
);

client.MakeMove(
    {
        board: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        color: "white"
    },
    (error, response) => {
        if (error) {
            console.error("gRPC error:", error.message);
            return;
        }

        console.log("Selected move:", response.from, "to", response.to);
        console.log("Resulting board:", response.resultingBoard);
        console.log("Error:", response.error);
    }
);
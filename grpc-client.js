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

const packageDefinition = protoLoader.loadSync(PROTO_PATH);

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
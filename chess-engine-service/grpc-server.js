const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const { error } = require("console");
const path = require("path");

// Load the Protocol Buffers definition
const PROTO_PATH = path.join(__dirname, "proto", "chess.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH);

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
    const{a,b} = call.request;
    callback(null, {
        result: a+b,
        error: ""
    });
}

function subtract(call, callback) {
    const{a,b} = call.request;
    callback(null, {
        result: a-b,
        error: ""
    });
}

function multiply(call, callback) {
    const{a,b} = call.request;
    callback(null, {
        result: a*b,
        error: ""
    });
}

function divide(call, callback) {
    const{a,b} = call.request;

    if(b===0){
        return callback(null, {
            result: 0,
            error: "Division by zero is not allowed." 
        });
    }

    callback(null, {
        result: a/b,
        error: ""
    });
}

function unaryMinus(call, callback) {
    const{value} = call.request;
    callback(null, {
        result: -value,
        error: ""
    });
}

// Register the service implementation
server.addService(chessProto.ChessEngine.service, {
    CalculateSum: calculateSum,
    Add: add,
    Subtract: subtract,
    Multiply: multiply,
    Divide: divide,
    UnaryMinus: unaryMinus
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
    }
);
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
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

// Register the service implementation
server.addService(chessProto.ChessEngine.service, {
    CalculateSum: calculateSum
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
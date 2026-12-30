const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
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

client.CalculateSum(
    {a:5,b:3},
    (error, response) => {
        if (error) {
            console.error("gRPC error:", error);
            return;
        }
        console.log("Result received from Chess Engine:", response.result);
    }
);
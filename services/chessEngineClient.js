const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const PROTO_PATH = path.join(
    __dirname,
    "..",
    "chess-engine-service",
    "proto",
    "chess.proto",
);

const packageDefinition = protoLoader.loadSync(PROTO_PATH);
const chessProto = grpc.loadPackageDefinition(packageDefinition);

const chessClient = new chessProto.ChessEngine(
    "localhost:50051",
    grpc.credentials.createInsecure(),
);

module.exports = chessClient;

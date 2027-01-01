
const WebSocket = require("ws");
const gameService = require("./services/gameServices");

function initializeWebSocket(server) {
    const wss = new WebSocket.Server({ server });

    let clientCounter = 0;
    const gameRooms = new Map();

    wss.on("connection", function (socket) {
        clientCounter++;
        const clientId = clientCounter;

        socket.clientId = clientId;
        socket.gameId = null;

        console.log("WebSocket client connected:", clientId);

        socket.send(JSON.stringify({
            type: "welcome",
            clientId: clientId,
        }));

        socket.on("message", function (message) {
            let data;

            try {
                data = JSON.parse(message.toString());
            } catch (error) {
                socket.send(JSON.stringify({
                    type: "error",
                    message: "Invalid JSON message",
                }));
                return;
            }

            if (data.type === "join") {
                const gameId = Number(data.gameId);
                const game = gameService.getGameById(gameId);

                if (!Number.isInteger(gameId) || !game) {
                    socket.send(JSON.stringify({
                        type: "error",
                        message: "Game not found",
                    }));
                    return;
                }

                if (socket.gameId !== null) {
                    const previousRoom = gameRooms.get(socket.gameId);

                    if (previousRoom) {
                        previousRoom.delete(socket);

                        if (previousRoom.size === 0) {
                            gameRooms.delete(socket.gameId);
                        }
                    }
                }

                if (!gameRooms.has(gameId)) {
                    gameRooms.set(gameId, new Set());
                }

                gameRooms.get(gameId).add(socket);
                socket.gameId = gameId;

                socket.send(JSON.stringify({
                    type: "joined",
                    gameId: gameId,
                    game: game,
                }));

                return;
            }

            if (data.type === "chat") {
                const room = gameRooms.get(socket.gameId);

                if (!room) {
                    socket.send(JSON.stringify({
                        type: "error",
                        message: "Join a game before sending messages",
                    }));
                    return;
                }

                room.forEach(function (client) {
                    if (client.readyState === WebSocket.OPEN) {
                        client.send(JSON.stringify({
                            type: "chat",
                            gameId: socket.gameId,
                            clientId: clientId,
                            message: data.message,
                        }));
                    }
                });

                return;
            }

            if (data.type === "move") {
                socket.send(JSON.stringify({
                    type: "error",
                    message: "Move validation is not implemented yet",
                }));
                return;
            }

            socket.send(JSON.stringify({
                type: "error",
                message: "Unsupported message type",
            }));
        });

        socket.on("close", function () {
            console.log("WebSocket client disconnected:", clientId);

            if (socket.gameId !== null) {
                const room = gameRooms.get(socket.gameId);

                if (room) {
                    room.delete(socket);

                    if (room.size === 0) {
                        gameRooms.delete(socket.gameId);
                    }
                }
            }
        });
    });

    console.log("WebSocket server attached to HTTP server");

    return wss;
}

module.exports = initializeWebSocket;

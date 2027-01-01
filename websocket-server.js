
const WebSocket = require("ws");

const wss = new WebSocket.Server({
    port: 3001,
});

let clientCounter = 0;

// Stores connected clients by game ID
const gameRooms = new Map();

wss.on("connection", function (socket) {
    clientCounter++;

    const clientId = clientCounter;

    // Remember this client's identity and game
    socket.clientId = clientId;
    socket.gameId = null;

    console.log("Client connected:", clientId);

    socket.send(
        JSON.stringify({
            type: "welcome",
            clientId: clientId,
        }),
    );

    socket.on("message", function (message) {
        const data = JSON.parse(message.toString());

        console.log("Message from client", clientId, ":", data);

        // A client joins a game room
        if (data.type === "join") {
            const gameId = data.gameId;

            if (!gameId) {
                socket.send(JSON.stringify({
                    type: "error",
                    message: "A game ID is required",
                }));
                return;
            }

            // Remove client from previous room, if any
            if (socket.gameId !== null) {
                const previousRoom = gameRooms.get(socket.gameId);

                if (previousRoom) {
                    previousRoom.delete(socket);

                    if (previousRoom.size === 0) {
                        gameRooms.delete(socket.gameId);
                    }
                }
            }

            // Create room if it doesn't exist
            if (!gameRooms.has(gameId)) {
                gameRooms.set(gameId, new Set());
            }

            // Add client to the room
            gameRooms.get(gameId).add(socket);
            socket.gameId = gameId;

            socket.send(JSON.stringify({
                type: "joined",
                gameId: gameId,
            }));
        }

        // Broadcast only within the client's game room
        else if (data.type === "chat" || data.type === "move") {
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
                        type: data.type,
                        gameId: socket.gameId,
                        clientId: clientId,
                        message: data.message,
                        from: data.from,
                        to: data.to,
                    }));
                }
            });
        }
    });

    socket.on("close", function () {
        console.log("Client disconnected:", clientId);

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

console.log("WebSocket server running on port 3001");

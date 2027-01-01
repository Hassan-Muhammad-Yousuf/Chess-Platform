
const WebSocket = require("ws");
const gameService = require("./services/gameServices");
const chessClient = require("./services/chessEngineClient");

function initializeWebSocket(server) {
    const wss = new WebSocket.Server({ server });

    let clientCounter = 0;
    const gameRooms = new Map();

    const gameMoveQueues = new Map();

    function enqueueGameMove(gameId, moveHandler) {
        const previousMove =
            gameMoveQueues.get(gameId) || Promise.resolve();

        const currentMove = previousMove.then(function () {
            return new Promise(function (resolve) {
                moveHandler(resolve);
            });
        });

        gameMoveQueues.set(gameId, currentMove);

        currentMove.then(function () {
            if (gameMoveQueues.get(gameId) === currentMove) {
                gameMoveQueues.delete(gameId);
            }
        });
    }

    wss.on("connection", function (socket) {
        clientCounter++;
        const clientId = clientCounter;

        socket.clientId = clientId;
        socket.gameId = null;
        socket.playerColor = null;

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

                socket.playerColor = null;

                if (!gameRooms.has(gameId)) {
                    gameRooms.set(gameId, new Set());
                }

                const room = gameRooms.get(gameId);

                const occupiedColors = new Set(
                    Array.from(room)
                        .map(function (client) {
                            return client.playerColor;
                        })
                        .filter(Boolean),
                );

                const requestedColor =
                    data.color === "white" || data.color === "black"
                        ? data.color
                        : null;

                let assignedColor = null;

                if (requestedColor && !occupiedColors.has(requestedColor)) {
                    assignedColor = requestedColor;
                } else if (!occupiedColors.has("white")) {
                    assignedColor = "white";
                } else if (!occupiedColors.has("black")) {
                    assignedColor = "black";
                }

                socket.playerColor = assignedColor;
                room.add(socket);
                socket.gameId = gameId;

                socket.send(JSON.stringify({
                    type: "joined",
                    gameId: gameId,
                    playerColor: socket.playerColor,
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
                const gameId = socket.gameId;

                enqueueGameMove(gameId, function (done) {
                    const room = gameRooms.get(gameId);
                    const game = gameService.getGameById(gameId);

                    if (!room || !game) {
                        socket.send(JSON.stringify({
                            type: "error",
                            message: "Join an existing game before making a move.",
                        }));
                        done();
                        return;
                    }

                    if (!socket.playerColor) {
                        socket.send(JSON.stringify({
                            type: "error",
                            message: "Spectators cannot make moves.",
                        }));
                        done();
                        return;
                    }

                    if (socket.playerColor !== game.currentPlayer) {
                        socket.send(JSON.stringify({
                            type: "error",
                            message: "It is " + game.currentPlayer + "'s turn.",
                        }));
                        done();
                        return;
                    }

                    if (!data.from || !data.to) {
                        socket.send(JSON.stringify({
                            type: "error",
                            message: "Starting and destination squares are required.",
                        }));
                        done();
                        return;
                    }

                    if (
                        game.status === "checkmate" ||
                        game.status === "stalemate" ||
                        game.status === "draw"
                    ) {
                        socket.send(JSON.stringify({
                            type: "error",
                            message: "This game has already ended.",
                        }));
                        done();
                        return;
                    }

                    chessClient.ValidateMove({
                        from: data.from,
                        to: data.to,
                        board: game.board,
                        promotion: data.promotion || "",
                    }, function (error, response) {
                        if (error) {
                            socket.send(JSON.stringify({
                                type: "error",
                                message: "Chess engine is unavailable or the request is invalid.",
                            }));
                            done();
                            return;
                        }

                        if (!response.valid) {
                            socket.send(JSON.stringify({
                                type: "error",
                                message: response.error || "Illegal chess move.",
                            }));
                            done();
                            return;
                        }

                        const movingPlayer = game.currentPlayer;

                        game.board = response.resultingBoard;
                        game.currentPlayer =
                            movingPlayer === "white" ? "black" : "white";

                        game.status = response.gameStatus;

                        game.moveHistory.push({
                            from: data.from.toUpperCase(),
                            to: data.to.toUpperCase(),
                            promotion: data.promotion || null,
                            player: movingPlayer,
                        });

                        room.forEach(function (client) {
                            if (client.readyState === WebSocket.OPEN) {
                                client.send(JSON.stringify({
                                    type: "move",
                                    gameId: gameId,
                                    from: data.from.toUpperCase(),
                                    to: data.to.toUpperCase(),
                                    promotion: data.promotion || null,
                                    board: game.board,
                                    currentPlayer: game.currentPlayer,
                                    status: game.status,
                                    moveHistory: game.moveHistory,
                                }));
                            }
                        });

                        done();
                    });
                });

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

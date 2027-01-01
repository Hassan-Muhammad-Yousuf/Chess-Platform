const WebSocket = require("ws");

const wss = new WebSocket.Server({
    port: 3001,
});

let clientCounter = 0;

wss.on("connection", function (socket) {
    clientCounter++;

    const clientId = clientCounter;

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

        wss.clients.forEach(function(client){
            if (client.readyState === WebSocket.OPEN) {
                client.send(
                    JSON.stringify({
                        type: "broadcast",
                        message: "A client sent a message",
                        clientId: clientId,
                    })
                )
            }
        })
    });

    socket.on("close", function () {
        console.log("Client disconnected:", clientId);
    });
});

console.log("WebSocket server running on port 3001");
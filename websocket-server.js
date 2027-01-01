const WebSocket = require("ws")

const wss = new WebSocket.Server({
    port: 3001
})

wss.on("connection", function (socket) {
    console.log("Client connected")

    socket.send("Welcome to chess platform!")

    socket.on("message", function (message) {
        console.log("Received:", message.toString())

        socket.send("Server received" + message)
    })

    socket.on("Close", function () {
        console.log("Client disconnected")
    })
})

console.log("WebSocket server is running on port 3001")
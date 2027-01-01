const WebSocket = require("ws")

const wss = new WebSocket.Server({
    port: 3001
})

wss.on("connection", function (socket) {
    console.log("Client connected")

    socket.send(JSON.stringify({
        type: "Welcome",
        message: "Welcome to Chess Platform!"
    }))

    socket.on("message", function (message) {
        const data = JSON.parse(message.toString())
        
        console.log("Received:", data)

        socket.send(JSON.stringify({
            type: "confirmation",
            message: "Your message was received ",
            receivedData: data
        }))
    })

    socket.on("Close", function () {
        console.log("Client disconnected")
    })
})

console.log("WebSocket server is running on port 3001")
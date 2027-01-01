const socket = new WebSocket("ws://localhost:3001")

socket.addEventListener("open", function () {
    console.log("Connected to WebSocket server")

    socket.send("Hello from the browser!")
})

socket.addEventListener("message", function (event) {
console.log("Server Says: ", event.data)
})

socket.addEventListener("close", function () {
console.log("Connection Closed")
})

socket.addEventListener("error", function (error) {
console.log("WebSocket Error:", error)
})


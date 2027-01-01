const socket = new WebSocket("ws://localhost:3001");

// Connection established
socket.addEventListener("open", function () {
    console.log("Connected to Chess Platform");

    sendMessage({
        type: "join",
        gameId: 12,
    });
});

// Receive messages
socket.addEventListener("message", function (event) {
    const message = JSON.parse(event.data);

    console.log("Received message:", message);
});

// Handle errors
socket.addEventListener("error", function (error) {
    console.log("WebSocket error:", error);
});

// Handle connection closing
socket.addEventListener("close", function () {
    console.log("Disconnected from server");
});

// Send JSON messages safely
function sendMessage(data) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(data));
    } else {
        console.log("Cannot send: WebSocket is not open");
    }
}
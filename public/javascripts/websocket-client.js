
const socket = new WebSocket("ws://localhost:3000");

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messagesList = document.getElementById("messages");

// Connection established
socket.addEventListener("open", function () {
    console.log("Connected to Chess Platform");

    sendMessage({
        type: "join",
        gameId: new URLSearchParams(window.location.search).get("gameId") || "12",
    });
});

// Receive messages
socket.addEventListener("message", function (event) {
    const message = JSON.parse(event.data);

    console.log("Received message:", message);
    displayMessage(message);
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

// Send button
sendButton.addEventListener("click", function () {
    const message = messageInput.value.trim();

    if (message === "") {
        return;
    }

    sendMessage({
        type: "chat",
        message: message,
    });

    messageInput.value = "";
});

// Display received messages
function displayMessage(data) {
    const item = document.createElement("li");
    item.textContent = JSON.stringify(data);
    messagesList.appendChild(item);
}

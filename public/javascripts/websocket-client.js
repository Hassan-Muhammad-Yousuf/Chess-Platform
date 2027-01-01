const socket = new WebSocket("ws://localhost:3000");

const connectionStatus = document.getElementById("connectionStatus");
const playerStatus = document.getElementById("playerStatus");
const gameStatus = document.getElementById("gameStatus");
const chessboard = document.getElementById("chessboard");
const moveError = document.getElementById("moveError");
const moveHistory = document.getElementById("moveHistory");

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messagesList = document.getElementById("messages");

let game = null;
let playerColor = null;
let selectedSquare = null;

const pieces = {
    K: "♔",
    Q: "♕",
    R: "♖",
    B: "♗",
    N: "♘",
    P: "♙",
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟",
};

socket.addEventListener("open", function () {
    connectionStatus.textContent = "Connected to server";

    const gameId =
        new URLSearchParams(window.location.search).get("gameId") || "1";

    sendMessage({
        type: "join",
        gameId: gameId,
    });
});

socket.addEventListener("message", function (event) {
    const message = JSON.parse(event.data);

    console.log("Received:", message);

    if (message.type === "welcome") {
        return;
    }

    if (message.type === "joined") {
        game = message.game;
        playerColor = message.playerColor;

        playerStatus.textContent = playerColor
            ? "You are playing as " + playerColor
            : "You are a spectator";

        updateGameDisplay();
        return;
    }

    if (message.type === "move") {
        game.board = message.board;
        game.currentPlayer = message.currentPlayer;
        game.status = message.status;
        game.moveHistory = message.moveHistory;

        selectedSquare = null;
        moveError.textContent = "";

        updateGameDisplay();
        return;
    }

    if (message.type === "error") {
        moveError.textContent = message.message;
        return;
    }

    if (message.type === "chat") {
        displayMessage(message);
        return;
    }
});

socket.addEventListener("error", function (error) {
    connectionStatus.textContent = "WebSocket connection error";
    console.error(error);
});

socket.addEventListener("close", function () {
    connectionStatus.textContent = "Disconnected from server";
});

function sendMessage(data) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(data));
    } else {
        console.log("WebSocket is not connected");
    }
}

// Render the chessboard from the server's FEN position.
function renderChessboard(fen) {
    chessboard.innerHTML = "";

    const placement = fen.split(" ")[0];
    const rows = placement.split("/");

    chessboard.style.display = "grid";
    chessboard.style.gridTemplateColumns = "repeat(8, 1fr)";
    chessboard.style.width = "min(90vw, 480px)";
    chessboard.style.aspectRatio = "1 / 1";
    chessboard.style.border = "2px solid #333";

    rows.forEach(function (row, rowIndex) {
        const cells = [];

        for (const character of row) {
            if (/[1-8]/.test(character)) {
                for (let i = 0; i < Number(character); i++) {
                    cells.push(".");
                }
            } else {
                cells.push(character);
            }
        }

        for (let fileIndex = 0; fileIndex < 8; fileIndex++) {
            const file = "abcdefgh"[fileIndex];
            const rank = 8 - rowIndex;
            const squareName = file + rank;
            const piece = cells[fileIndex];

            const square = document.createElement("button");

            square.type = "button";
            square.dataset.square = squareName;
            square.style.aspectRatio = "1 / 1";
            square.style.border = "none";
            square.style.padding = "0";
            square.style.fontSize = "clamp(24px, 7vw, 48px)";
            square.style.cursor = "pointer";

            const isLight = (rowIndex + fileIndex) % 2 === 0;

            square.style.backgroundColor = isLight
                ? "#f0d9b5"
                : "#b58863";

            square.textContent = piece === "." ? "" : pieces[piece];

            if (selectedSquare === squareName) {
                square.style.backgroundColor = "#facc15";
            }

            square.addEventListener("click", function () {
                handleSquareClick(squareName);
            });

            chessboard.appendChild(square);
        }
    });
}

function handleSquareClick(square) {
    if (!game || !playerColor) {
        moveError.textContent = "You cannot move as a spectator.";
        return;
    }

    if (game.currentPlayer !== playerColor) {
        moveError.textContent = "Wait for your turn.";
        return;
    }

    const files = "abcdefgh";
    const rank = Number(square[1]);
    const file = files.indexOf(square[0]);

    const fenRows = game.board.split(" ")[0].split("/");
    const row = fenRows[8 - rank];

    let position = 0;
    let piece = null;

    for (const character of row) {
        if (/[1-8]/.test(character)) {
            position += Number(character);
        } else {
            if (position === file) {
                piece = character;
                break;
            }
            position++;
        }
    }

    if (selectedSquare === null) {
        if (!piece) {
            return;
        }

        const isOwnPiece =
            playerColor === "white"
                ? piece === piece.toUpperCase()
                : piece === piece.toLowerCase();

        if (!isOwnPiece) {
            moveError.textContent = "Select one of your own pieces.";
            return;
        }

        selectedSquare = square;
        renderChessboard(game.board);
        return;
    }

    if (selectedSquare === square) {
        selectedSquare = null;
        renderChessboard(game.board);
        return;
    }

    const move = {
        type: "move",
        from: selectedSquare,
        to: square,
    };

    if (
        selectedSquare[1] === "7" &&
        square[1] === "8" &&
        playerColor === "white" ||
        selectedSquare[1] === "2" &&
        square[1] === "1" &&
        playerColor === "black"
    ) {
        const promotion = prompt(
            "Promote to queen, rook, bishop or knight? (q/r/b/n)",
            "q",
        );

        if (!promotion || !["q", "r", "b", "n"].includes(promotion.toLowerCase())) {
            selectedSquare = null;
            renderChessboard(game.board);
            return;
        }

        move.promotion = promotion.toLowerCase();
    }

    sendMessage(move);

    selectedSquare = null;
    renderChessboard(game.board);
}

function updateGameDisplay() {
    if (!game) {
        return;
    }

    renderChessboard(game.board);

    gameStatus.textContent =
        "Status: " + game.status +
        " | " + game.currentPlayer + "'s turn";

    moveHistory.innerHTML = "";

    game.moveHistory.forEach(function (move) {
        const item = document.createElement("li");

        item.textContent =
            move.player + ": " +
            move.from + " → " +
            move.to +
            (move.promotion ? " =" + move.promotion : "");

        moveHistory.appendChild(item);
    });
}

sendButton.addEventListener("click", function () {
    const message = messageInput.value.trim();

    if (!message) {
        return;
    }

    sendMessage({
        type: "chat",
        message: message,
    });

    messageInput.value = "";
});

function displayMessage(data) {
    const item = document.createElement("li");

    item.textContent =
        "Client " + data.clientId + ": " + data.message;

    messagesList.appendChild(item);
}
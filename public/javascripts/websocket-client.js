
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

    const resumeToken = sessionStorage.getItem("chess-resume-" + gameId);

    sendMessage({
        type: "join",
        gameId: gameId,
        resumeToken: resumeToken,
    });
});

socket.addEventListener("message", function (event) {
    const message = JSON.parse(event.data);

    console.log("Received:", message);

    if (message.type === "welcome") {
        return;
    }

    if (message.type === "joined") {
        if (message.resumeToken) {
            sessionStorage.setItem(
                "chess-resume-" + message.gameId,
                message.resumeToken,
            );
        }

        game = message.game;
        playerColor = message.playerColor;
        selectedSquare = null;

        playerStatus.textContent = playerColor
            ? "You are playing as " + playerColor
            : "You are a spectator";

        moveError.textContent = "";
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

// Read the piece at a given square from the current FEN.
function getPieceAtSquare(square) {
    if (!game) {
        return null;
    }

    const file = "abcdefgh".indexOf(square[0]);
    const rank = Number(square[1]);

    if (file < 0 || rank < 1 || rank > 8) {
        return null;
    }

    const rows = game.board.split(" ")[0].split("/");
    const row = rows[8 - rank];

    let currentFile = 0;

    for (const character of row) {
        if (/[1-8]/.test(character)) {
            currentFile += Number(character);
        } else {
            if (currentFile === file) {
                return character;
            }

            currentFile++;
        }
    }

    return null;
}

// Render all 64 squares using the server's FEN.
function renderChessboard(fen) {
    chessboard.innerHTML = "";

    const rows = fen.split(" ")[0].split("/");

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

    const piece = getPieceAtSquare(square);

    // Select a piece.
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
        moveError.textContent = "";
        renderChessboard(game.board);
        return;
    }

    // Deselect the currently selected piece.
    if (selectedSquare === square) {
        selectedSquare = null;
        renderChessboard(game.board);
        return;
    }

    // Allow selecting another one of your own pieces.
    if (piece) {
        const isOwnPiece =
            playerColor === "white"
                ? piece === piece.toUpperCase()
                : piece === piece.toLowerCase();

        if (isOwnPiece) {
            selectedSquare = square;
            moveError.textContent = "";
            renderChessboard(game.board);
            return;
        }
    }

    const movingPiece = getPieceAtSquare(selectedSquare);

    const move = {
        type: "move",
        from: selectedSquare,
        to: square,
    };

    // Pawn promotion only.
    const isWhitePromotion =
        movingPiece === "P" &&
        playerColor === "white" &&
        selectedSquare[1] === "7" &&
        square[1] === "8";

    const isBlackPromotion =
        movingPiece === "p" &&
        playerColor === "black" &&
        selectedSquare[1] === "2" &&
        square[1] === "1";

    if (isWhitePromotion || isBlackPromotion) {
        const promotion = prompt(
            "Promote to queen, rook, bishop or knight? (q/r/b/n)",
            "q",
        );

        if (
            !promotion ||
            !["q", "r", "b", "n"].includes(promotion.toLowerCase())
        ) {
            selectedSquare = null;
            renderChessboard(game.board);
            return;
        }

        move.promotion = promotion.toLowerCase();
    }

    sendMessage(move);

    selectedSquare = null;
    moveError.textContent = "";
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

// Send chat messages.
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

// Display received chat messages.
function displayMessage(data) {
    const item = document.createElement("li");

    item.textContent =
        "Client " + data.clientId + ": " + data.message;

    messagesList.appendChild(item);
}

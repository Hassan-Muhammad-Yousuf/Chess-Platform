function renderChessboard(fen, pov) {
    const chessboard = document.getElementById("chessboard");

    chessboard.innerHTML = "";
    const board = parseFEN(fen);

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const visualRow = pov === "white" ? row : 7 - row;
            const visualCol = pov === "white" ? col : 7 - col;
            const boardIndex = visualRow * 8 + visualCol;
            const piece = board[boardIndex];

            const square = document.createElement("div");
            const file = String.fromCharCode(65 + visualCol);
            const rank = 8 - visualRow;

            square.id = file + rank;
            square.className =
                (visualRow + visualCol) % 2 === 0
                    ? "square light"
                    : "square dark";

            const pieceElement = document.createElement("span");
            pieceElement.className = "piece";
            pieceElement.textContent = piece ? pieces[piece] : "";

            const coordinateElement = document.createElement("span");
            coordinateElement.className = "coordinate";
            coordinateElement.textContent = square.id;

            square.appendChild(pieceElement);
            square.appendChild(coordinateElement);

            chessboard.appendChild(square);
        }
    }
}

function parseFEN(fen) {
    const ranks = fen.split("/");
    const board = [];

    for (const rank of ranks) {
        const squares = rank.split("");

        for (const square of squares) {
            if (Number.isInteger(Number(square))) {
                const emptyCount = Number(square);

                for (let i = 0; i < emptyCount; i++) {
                    board.push(null);
                }
            } else {
                board.push(square);
            }
        }
    }
    return board;
}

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

const startFEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

renderChessboard(startFEN, " black");

const testFEN = "3p4/8/8/8/8/8/8/8";
console.log(parseFEN(testFEN));

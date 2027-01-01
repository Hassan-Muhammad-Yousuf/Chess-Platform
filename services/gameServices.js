
const INITIAL_BOARD =
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

let games = [
    {
        id: 1,
        whitePlayer: "Alice",
        blackPlayer: "Bob",
        board: INITIAL_BOARD,
        currentPlayer: "white",
        status: "active",
        moveHistory: [],
    },
];

let nextGameId = 2;

function getAllGames() {
    return games;
}

function getGameById(gameId) {
    return games.find(function (game) {
        return game.id === gameId;
    });
}

function createGame(whitePlayer, blackPlayer) {
    const newGame = {
        id: nextGameId++,
        whitePlayer: whitePlayer,
        blackPlayer: blackPlayer,
        board: INITIAL_BOARD,
        currentPlayer: "white",
        status: "active",
        moveHistory: [],
    };

    games.push(newGame);
    return newGame;
}

function updateGame(gameId, whitePlayer, blackPlayer) {
    const game = getGameById(gameId);

    if (!game) {
        return null;
    }

    game.whitePlayer = whitePlayer;
    game.blackPlayer = blackPlayer;

    return game;
}

function deleteGame(gameId) {
    const index = games.findIndex(function (game) {
        return game.id === gameId;
    });

    if (index === -1) {
        return false;
    }

    games.splice(index, 1);
    return true;
}

module.exports = {
    getAllGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame,
};

let games = [
    {
        id: 1,
        whitePlayer: "Alice",
        blackPlayer: "Bob",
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
    };
    games.push(newGame);
    return newGame;
}

function updateGame(gameId, whitePlayer, blackPlayer) {
    const index = games.findIndex(function (game) {
        return game.id === gameId;
    });

    if (index === -1) {
        return null;
    }

    games[index] = {
        id: gameId,
        whitePlayer: whitePlayer,
        blackPlayer: blackPlayer,
    };
    return games[index];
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

const gameService = require("../services/gameServices");

function getAllGames(req, res) {
    const games = gameService.getAllGames();
    res.json(games);
}

function getGameById(req, res) {
    const gameId = Number(req.params.id);
    const game = gameService.getGameById(gameId);

    if (!game) {
        return res.status(404).json({
            error: "Game not Found",
        });
    }
    res.json(game);
}

function createGame(req, res) {
    if (!req.body.whitePlayer || !req.body.blackPlayer) {
        return res.status(400).json({
            error: "Both player names are required",
        });
    }

    const newGame = gameService.createGame(
        req.body.whitePlayer,
        req.body.blackPlayer,
    );

    res.status(201).json(newGame);
}

function updateGame(req, res) {
    if (!req.body.whitePlayer || !req.body.blackPlayer) {
        return res.status(400).json({
            error: "Both player names are required",
        });
    }
    const gameId = Number(req.params.id);
    const updatedGame = gameService.updateGame(
        gameId,
        req.body.whitePlayer,
        req.body.blackPlayer,
    );
    if (!updatedGame) {
        return res.status(404).json({
            error: "Game not found",
        });
    }

    res.json(updatedGame);
}

function deleteGame(req, res) {
    const gameId = Number(req.params.id);
    const deleted = gameService.deleteGame(gameId);

    if (!deleted) {
        return res.status(404).json({
            error: "Game not found",
        });
    }
    res.json({ message: "game deleted successfully" });
}

module.exports = {
    getAllGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame,
};

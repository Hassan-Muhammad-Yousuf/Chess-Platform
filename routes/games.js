var express = require("express");
var router = express.Router();

const gamesController = require("../controllers/gamesController");

// Get all games
router.get("/", gamesController.getAllGames);

// Get one game
router.get("/:id", gamesController.getGameById);

// Create a game
router.post("/", gamesController.createGame);

// Update a game
router.put("/:id", gamesController.updateGame);

// Delete a game
router.delete("/:id", gamesController.deleteGame);

module.exports = router;

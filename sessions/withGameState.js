const sessionStore = require("./sessionStore");

function withGameState(req, onGameState) {
    const sessionId = req.cookies.sessionId;

    if (!sessionId) {
        return {
            error: "No Session ID Provided",
        };
    }

    const gameState = sessionStore.getSession(sessionId);

    if (!gameState) {
        return {
            error: "Session not found or expired",
        };
    }
    return onGameState(gameState);
}

module.exports = withGameState;

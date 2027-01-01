const sessionStore = require("./sessionStore");

const sessionId = sessionStore.createSession({
    gameId: 12,
    currentPlayer: "white",
    status: "active",
});

console.log("Created Session", sessionId);

const session = sessionStore.getSession(sessionId);
console.log("Retrieved Session", session);

sessionStore.updateSession(sessionId, {
    currentPlayer: "black",
});

console.log("Updated Session", sessionStore.getSession(sessionId));

sessionStore.deleteSession(sessionId);

console.log("After deletion", sessionStore.getSession(sessionId));

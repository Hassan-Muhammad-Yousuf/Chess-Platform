const crypto = require("crypto");

// Stores session data in memory.
const sessions = new Map();

// Creates a new session.
function createSession(initialData = {}) {
    const sessionId = crypto.randomUUID();

    const sessionData = {
        ...initialData,
        createdAt: Date.now(),
        expiresAt: Date.now() + 60 * 60 * 1000,
    };

    sessions.set(sessionId, sessionData);

    return sessionId;
}

// Retrieves an existing session.
function getSession(sessionId) {
    const session = sessions.get(sessionId);

    if (!session) {
        return null;
    }

    if (Date.now() > session.expiresAt) {
        sessions.delete(sessionId);
        return null;
    }

    return session;
}

// Updates an existing session.
function updateSession(sessionId, updatedData) {
    const session = getSession(sessionId);

    if (!session) {
        return false;
    }

    Object.assign(session, updatedData);

    return true;
}

// Deletes a session.
function deleteSession(sessionId) {
    return sessions.delete(sessionId);
}

module.exports = {
    createSession,
    getSession,
    updateSession,
    deleteSession,
};

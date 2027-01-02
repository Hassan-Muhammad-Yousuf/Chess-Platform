PRAGMA foreign_keys = ON;

CREATE TABLE Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE
);

CREATE TABLE Games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    whitePlayerId INTEGER NOT NULL,
    blackPlayerId INTEGER,
    opponentType TEXT NOT NULL,
    board TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',

    FOREIGN KEY (whitePlayerId) REFERENCES Users(id),
    FOREIGN KEY (blackPlayerId) REFERENCES Users(id),

    CHECK (opponentType IN ('human', 'computer'))
);
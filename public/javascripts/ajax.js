async function loadData() {
    try {
        const response = await fetch("/ajax-test");

        if (!response.ok) {
            throw new Error("HTTP error:" + response.status);
        }

        const data = await response.json();
        console.log("Response from server: ", data);
    } catch (error) {
        console.error("AJAX error:", error.message);
    }
}

loadData();

async function createGame(params) {
    try {
        const response = await fetch("/games", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                whitePlayer: "Charlie",
                blackPlayer: "David",
            }),
        });
        if (!response.ok) {
            throw new Error("HTTP error:" + response.status);
        }
        const newGame = await response.json();
        console.log("Created Game:", newGame);
    } catch (error) {
        console.error("POST error: ", error.message);
    }
}

async function updateGame(params) {
    try {
        const response = await fetch("/games/1", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                whitePlayer: "Alice Upated",
                blackPlayer: "Bob Updated",
            }),
        });
        if (!response.ok) {
            throw new Error("HTTP error:" + response.status);
        }
        const updatedGame = await response.json();
        console.log("Updated Game:", updatedGame);
    } catch (error) {
        console.error("POST error: ", error.message);
    }
}

async function deleteGame(params) {
    try {
        const response = await fetch("/games/1", {
            method: "DELETE",
        });

        if (!response.ok) {
            throw new Error("HTTP error:" + response.status);
        }

        const result = await response.json();
        console.log("Delete result:", result);
    } catch (error) {
        console.error("DELETE error: ", error.message);
    }
}

async function loadGames() {
    const container = document.getElementById("games");
    try {
        container.textContent = "Loading games...";

        const response = await fetch("/games");

        if (!response.ok) {
            throw new Error("HTTP error: " + response.status);
        }

        const games = await response.json();

        container.innerHTML = "";

        games.forEach(function (game) {
            const gameElement = document.createElement("p");

            gameElement.textContent =
                game.whitePlayer + " vs " + game.blackPlayer;

            container.appendChild(gameElement);
        });
    } catch (error) {
        container.textContent = "Could not load games:" + error.message;
        container.error("AJAX error", error);
    }
}

const loadGamesButton = document.getElementById("load-games");

if (loadGamesButton) {
    loadGamesButton.addEventListener("click", loadGames);
}

const { error } = require("console");
const http = require("http");

const PORT = 4000;

const server = http.createServer((req, res) => {
    if (req.url === "/") {
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("Chess Engine Service is running!");
    } else if (req.url === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
            JSON.stringify({
                service: "Chess Engine",
                status: "healthy",
            }),
        );
    } else if (req.method === "POST" && req.url === "/rpc") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                const request = JSON.parse(body);
                if (request.procedure === "calculateSum") {
                    const { a, b } = request.params;

                    if (typeof a !== "number" || typeof b !== "number") {
                        res.writeHead(400, {
                            "Content-Type": "application/json",
                        });
                        res.end(
                            JSON.stringify({
                                error: "Parameter must be. numbers",
                            }),
                        );
                        return;
                    }
                    const result = a + b;
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ result: result }));
                } else {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(
                        JSON.stringify({
                            error: "Unknown procedure",
                        }),
                    );
                }
            } catch (error) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        error: "Invalid JSON request",
                    }),
                );
            }
        });
    } else if (req.method === "GET" && req.url === "/games/15") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
            JSON.stringify({
                gameID: 15,
                white: "Alice",
                black: "Bob",
                black: "Bob",
                status: "In Progress",
            }),
        );
    } else {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Route not found");
    }
});

server.listen(PORT, () => {
    console.log(`Chess Engine Service running at http://localhost:${PORT}`);
});

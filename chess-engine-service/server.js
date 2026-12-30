const http = require("http");

const PORT = 4000;

const server = http.createServer((req, res) => {

    if (req.url === "/") {
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("Chess Engine Service is running!");
    }

    else if (req.url === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            service: "Chess Engine",
            status: "healthy"
        }));
    }

    else {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Route not found");
    }

});

server.listen(PORT, () => {
    console.log(`Chess Engine Service running at http://localhost:${PORT}`);
});
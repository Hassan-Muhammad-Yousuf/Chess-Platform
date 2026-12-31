var express = require('express');
var router = express.Router();

const chessClient = require("../services/chessEngineClient");

/* GET home page. */
router.get('/', function(req, res, next) {
    const rows = [];

    for (let row = 0; row < 8; row++) {
        const squares = [];

        for (let col = 0; col < 8; col++) {
            const file = String.fromCharCode(65 + col);
            const rank = 8 - row;

            squares.push({
                id: file + rank,
                color: (row + col) % 2 === 0 ? 'light' : 'dark'
            });
        }

        rows.push(squares);
    }

    res.render('index', {
        title: 'Chess Platform',
        description: 'Play chess against the computer or other players.',
        rows: rows
    });
});

router.get('/rpc-test', async function(req, res) {
    try {
        const response = await fetch("http://localhost:4000/rpc", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                procedure: "calculateSum",
                params: {
                    a: 5,
                    b: 3
                }
            })
        });

        const responseText = await response.text();

        if (!response.ok) {
            return res.status(502).json({
                    error: "Chess Engine Service returned an error",
                    remoteStatus: response.status,
                    remoteResponse: responseText
                });
        }

        const data = JSON.parse(responseText);

        res.json({
            client: "Express Application",
            remoteService: "Chess Engine Service",
            operation: "calculateSum",
            result: data.result
        });

    } catch (error) {
        res.status(503).json({
            error: "Chess Engine Service is unavailable"
        });
    }
});

router.get("/grpc-test", function(req,res){
    chessClient.CalculateSum(
        {a:5, b:3},
        (error, response) => {
            if (error){
                return res.status(503).json({
                    error: "Chess Engine gRPC service is unavailable",
                    details: error.message
                });
            }
            res.json({
                client: "Express Application",
                remoteService: "Chess Engine gRPC Service",
                operation: "CalculateSum",
                result: response.result
            });
        }
    );
})

module.exports = router;

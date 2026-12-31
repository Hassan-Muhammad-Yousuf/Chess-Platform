var express = require('express');
var router = express.Router();

const chessClient = require("../services/chessEngineClient");

let games= [
    {
        id: 1,
        whitePlayer: "Alice",
        blackPlayer: "Bob"
    }
];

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

router.get("/validate-test", function(req, res) {
    chessClient.ValidateMove(
        {
            from: "E2",
            to: "E5",
            board: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        },
        (error, response) => {
            if (error) {
                return res.status(503).json({
                    error: "Chess Engine is unavailable",
                    details: error.message
                });
            }
            if(!response.valid){
                return res.status(400).json({
                    error: response.error || "Invalid chess move"
                });
            }
            res.status(200).json({
                message: "Move is valid",
                resultingBoard: response.resultingBoard
            });
        }
    )
})

router.get("/ajax-test", function(req, res) {
    res.json({
        message: "Hello from the Express server!",
        course: "Introduction to Web Engineering",
        topic: "AJAX"
    })
})

router.get("/games", function(req, res){
    res.json(games)
})

router.get("/games/:id", function(req, res) {
    const gameId = Number(req.params.id);

    const game = games.find(function(game) {
        return game.id === gameId;
    })

    if(!game) {
        return res.status(404).json({
            error: "Game not found"
        })
    }
    res.json(game);
})

router.post("/games", function(req, res){
    const newGame = {
        id: games.length+1,
        whitePlayer: req.body.whitePlayer,
        blackPlayer: req.body.blackPlayer
    };

    games.push(newGame);

    res.status(201).json(newGame);
})

router.put("/games/:id", function(req, res){
    const gameId = Number(req.params.id);

    const index = games.findIndex(function(game) {
        return game.id === gameId;
    })

    if (index === -1){
        return res.status(404).json({
            error: "Game not found"
        })
    }
    games[index] = {
        id: gameId,
        whitePlayer: req.body.whitePlayer,
        blackPlayer: req.body.blackPlayer
    }
    res.json(games[index]);
})

router.delete("/games/:id", function(req, res){
    const gameId = Number(req.params.id);

    const index = games.findIndex(function(game) {
        return game.id === gameId;
    })

    if (index === -1){
        return res.status(404).json({
            error: "Game not found"
        })
    }

    games.splice(index,1)
    res.json({
        message: "Game deleted successfully"
    })
})

router.get("/possible-moves", function(req, res) {
    const square = req.query.square;
    const board = req.query.board;

    chessClient.GetPossibleMoves(
        {
            square: square,
            board: board
        },
        function(error, response) {
            if (error) {
                return res.status(503).json({
                    error: "Chess Engine unavailable"
                });
            }
            res.json(response);
        }
    )
});


module.exports = router;

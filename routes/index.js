var express = require('express');
var router = express.Router();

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

module.exports = router;

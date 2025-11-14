// Canvas Setup
const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('nextPiece');
const nextCtx = nextCanvas.getContext('2d');

// Game Constants
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const LINES_PER_LEVEL = 10;
const MAX_LEVEL = 10;

// Colors for Tetrominoes
const COLORS = [
    null,
    '#FF0D72', // I - Pink
    '#0DC2FF', // O - Cyan
    '#0DFF72', // T - Green
    '#F538FF', // S - Purple
    '#FF8E0D', // Z - Orange
    '#FFE138', // J - Yellow
    '#3877FF', // L - Blue
];

// Tetromino Shapes
const SHAPES = [
    [],
    [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]], // I
    [[2,2], [2,2]], // O
    [[0,3,0], [3,3,3], [0,0,0]], // T
    [[0,4,4], [4,4,0], [0,0,0]], // S
    [[5,5,0], [0,5,5], [0,0,0]], // Z
    [[6,0,0], [6,6,6], [0,0,0]], // J
    [[0,0,7], [7,7,7], [0,0,0]], // L
];

// Game State
let board = [];
let currentPiece = null;
let nextPiece = null;
let score = 0;
let lines = 0;
let level = 1;
let highScore = 0;
let gameRunning = false;
let gamePaused = false;
let dropCounter = 0;
let lastTime = 0;
let dropInterval = 1000;

// Initialize Board
function createBoard() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

// Create a New Piece
function createPiece(type) {
    return {
        shape: SHAPES[type],
        color: type,
        x: Math.floor(COLS / 2) - Math.floor(SHAPES[type][0].length / 2),
        y: 0
    };
}

// Get Random Piece Type
function randomPieceType() {
    return Math.floor(Math.random() * 7) + 1;
}

// Draw a Block
function drawBlock(ctx, x, y, color) {
    ctx.fillStyle = COLORS[color];
    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);

    // Add gradient for 3D effect
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE / 2, BLOCK_SIZE / 2);
}

// Draw Board
function drawBoard() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x]) {
                drawBlock(ctx, x, y, board[y][x]);
            }
        }
    }
}

// Draw Current Piece
function drawPiece(piece = currentPiece) {
    if (!piece) return;

    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                drawBlock(ctx, piece.x + x, piece.y + y, piece.color);
            }
        });
    });
}

// Draw Next Piece
function drawNextPiece() {
    nextCtx.fillStyle = '#000';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

    if (!nextPiece) return;

    const offsetX = (4 - nextPiece.shape[0].length) / 2;
    const offsetY = (4 - nextPiece.shape.length) / 2;

    nextPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                const blockSize = 30;
                nextCtx.fillStyle = COLORS[nextPiece.color];
                nextCtx.fillRect(
                    (offsetX + x) * blockSize,
                    (offsetY + y) * blockSize,
                    blockSize,
                    blockSize
                );
                nextCtx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
                nextCtx.strokeRect(
                    (offsetX + x) * blockSize,
                    (offsetY + y) * blockSize,
                    blockSize,
                    blockSize
                );
            }
        });
    });
}

// Collision Detection
function collide(piece, offsetX = 0, offsetY = 0) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const newX = piece.x + x + offsetX;
                const newY = piece.y + y + offsetY;

                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return true;
                }

                if (newY >= 0 && board[newY][newX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Merge Piece to Board
function mergePiece() {
    currentPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                const boardY = currentPiece.y + y;
                const boardX = currentPiece.x + x;
                if (boardY >= 0) {
                    board[boardY][boardX] = currentPiece.color;
                }
            }
        });
    });
}

// Rotate Piece
function rotate(piece) {
    const newShape = piece.shape[0].map((_, i) =>
        piece.shape.map(row => row[i]).reverse()
    );

    const previousShape = piece.shape;
    piece.shape = newShape;

    // Wall kick
    let offset = 1;
    while (collide(piece)) {
        piece.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > piece.shape[0].length) {
            piece.shape = previousShape;
            return;
        }
    }
}

// Clear Lines
function clearLines() {
    let linesCleared = 0;

    outer: for (let y = ROWS - 1; y >= 0; y--) {
        for (let x = 0; x < COLS; x++) {
            if (!board[y][x]) {
                continue outer;
            }
        }

        // Remove filled line
        board.splice(y, 1);
        board.unshift(Array(COLS).fill(0));
        linesCleared++;
        y++; // Check the same row again
    }

    if (linesCleared > 0) {
        lines += linesCleared;

        // Scoring system
        const linePoints = [0, 40, 100, 300, 1200];
        score += linePoints[linesCleared] * level;

        updateLevel();
        updateUI();
    }
}

// Update Level
function updateLevel() {
    const newLevel = Math.min(Math.floor(lines / LINES_PER_LEVEL) + 1, MAX_LEVEL);

    if (newLevel !== level) {
        level = newLevel;
        // Increase speed with level (faster drop)
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
    }
}

// Update UI
function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('lines').textContent = lines;
    document.getElementById('level').textContent = level;
    document.getElementById('highScore').textContent = highScore;

    // Update progress bar
    const linesInLevel = lines % LINES_PER_LEVEL;
    const progress = (linesInLevel / LINES_PER_LEVEL) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    document.getElementById('linesProgress').textContent = linesInLevel;
    document.getElementById('linesNeeded').textContent = LINES_PER_LEVEL;
}

// Move Piece
function movePiece(dir) {
    if (!gameRunning || gamePaused) return;

    currentPiece.x += dir;
    if (collide(currentPiece)) {
        currentPiece.x -= dir;
    }
}

// Drop Piece
function dropPiece() {
    if (!gameRunning || gamePaused) return;

    currentPiece.y++;
    if (collide(currentPiece)) {
        currentPiece.y--;
        mergePiece();
        clearLines();
        spawnPiece();
    }
    dropCounter = 0;
}

// Hard Drop
function hardDrop() {
    if (!gameRunning || gamePaused) return;

    while (!collide(currentPiece, 0, 1)) {
        currentPiece.y++;
        score += 2; // Bonus points for hard drop
    }
    mergePiece();
    clearLines();
    spawnPiece();
    updateUI();
}

// Spawn New Piece
function spawnPiece() {
    if (!nextPiece) {
        nextPiece = createPiece(randomPieceType());
    }

    currentPiece = nextPiece;
    currentPiece.x = Math.floor(COLS / 2) - Math.floor(currentPiece.shape[0].length / 2);
    currentPiece.y = 0;

    nextPiece = createPiece(randomPieceType());
    drawNextPiece();

    if (collide(currentPiece)) {
        gameOver();
    }
}

// Game Over
function gameOver() {
    gameRunning = false;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('tetrisHighScore', highScore);
        updateUI();
    }

    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalLevel').textContent = level;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Start Game
function startGame() {
    createBoard();
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 1000;
    gameRunning = true;
    gamePaused = false;

    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOver').classList.add('hidden');

    spawnPiece();
    updateUI();
    requestAnimationFrame(gameLoop);
}

// Pause Game
function togglePause() {
    if (!gameRunning) return;
    gamePaused = !gamePaused;

    if (!gamePaused) {
        lastTime = performance.now();
        requestAnimationFrame(gameLoop);
    }
}

// Game Loop
function gameLoop(time = 0) {
    if (!gameRunning || gamePaused) return;

    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;

    if (dropCounter > dropInterval) {
        dropPiece();
    }

    drawBoard();
    drawPiece();

    requestAnimationFrame(gameLoop);
}

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) {
        if (e.key === 'p' || e.key === 'P') {
            togglePause();
        }
        return;
    }

    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            movePiece(-1);
            break;
        case 'ArrowRight':
            e.preventDefault();
            movePiece(1);
            break;
        case 'ArrowDown':
            e.preventDefault();
            dropPiece();
            break;
        case 'ArrowUp':
            e.preventDefault();
            rotate(currentPiece);
            break;
        case ' ':
            e.preventDefault();
            hardDrop();
            break;
        case 'p':
        case 'P':
            e.preventDefault();
            togglePause();
            break;
    }

    drawBoard();
    drawPiece();
});

// Touch Controls
document.getElementById('leftBtn').addEventListener('click', () => movePiece(-1));
document.getElementById('rightBtn').addEventListener('click', () => movePiece(1));
document.getElementById('downBtn').addEventListener('click', () => dropPiece());
document.getElementById('rotateBtn').addEventListener('click', () => {
    if (gameRunning && !gamePaused) {
        rotate(currentPiece);
        drawBoard();
        drawPiece();
    }
});
document.getElementById('dropBtn').addEventListener('click', () => hardDrop());
document.getElementById('pauseBtn').addEventListener('click', () => togglePause());

// Prevent scroll on arrow keys and space
window.addEventListener('keydown', (e) => {
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
});

// Touch event handlers for better mobile experience
const touchButtons = document.querySelectorAll('.touch-btn');
touchButtons.forEach(btn => {
    btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        btn.click();
    });
});

// Start/Restart Buttons
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);

// Load High Score
function loadHighScore() {
    const saved = localStorage.getItem('tetrisHighScore');
    if (saved) {
        highScore = parseInt(saved);
        updateUI();
    }
}

// Responsive Canvas
function resizeCanvas() {
    const width = window.innerWidth;

    if (width <= 480) {
        canvas.width = 200;
        canvas.height = 400;
    } else if (width <= 768) {
        canvas.width = 250;
        canvas.height = 500;
    } else {
        canvas.width = 300;
        canvas.height = 600;
    }

    // Redraw
    if (gameRunning) {
        drawBoard();
        drawPiece();
    }
}

// Initialize
window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', () => {
    resizeCanvas();
    loadHighScore();
    drawBoard();
});

// Prevent context menu on canvas
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
nextCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

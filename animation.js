const GRID_SIZE = 20;
const CELL_SIZE = 20;
const GAME_SPEED = 150; // milliseconds

let gameState = {
    snake: [{ x: 10, y: 10 }],
    food: { x: 15, y: 15 },
    direction: 'right',
    nextDirection: 'right',
    score: 0,
    gameOver: false,
    gameStarted: false,
    gamePaused: false,
};

let gameLoop = null;

// DOM Elements
const gameBoard = document.getElementById('gameBoard');
const scoreDisplay = document.getElementById('score');
const gameOverMessage = document.getElementById('gameOverMessage');
const finalScoreDisplay = document.getElementById('finalScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resumeBtn = document.getElementById('resumeBtn');
const restartBtn = document.getElementById('restartBtn');

// Initialize game
function initGame() {
    gameState = {
        snake: [{ x: 10, y: 10 }],
        food: generateFoodPosition(),
        direction: 'right',
        nextDirection: 'right',
        score: 0,
        gameOver: false,
        gameStarted: false,
        gamePaused: false,
    };
    updateUI();
}

// Generate random food position
function generateFoodPosition() {
    return {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
    };
}

// Update game board display
function updateGameBoard() {
    gameBoard.innerHTML = '';

    // Draw food
    const foodElement = document.createElement('div');
    foodElement.className = 'food';
    foodElement.style.left = gameState.food.x * CELL_SIZE + 'px';
    foodElement.style.top = gameState.food.y * CELL_SIZE + 'px';
    gameBoard.appendChild(foodElement);

    // Draw snake
    gameState.snake.forEach((segment, index) => {
        const segmentElement = document.createElement('div');
        segmentElement.className = 'snake-segment' + (index === 0 ? ' snake-head' : '');
        segmentElement.style.left = segment.x * CELL_SIZE + 'px';
        segmentElement.style.top = segment.y * CELL_SIZE + 'px';
        gameBoard.appendChild(segmentElement);
    });
}

// Update UI elements
function updateUI() {
    scoreDisplay.textContent = gameState.score;
    updateGameBoard();

    // Update button visibility
    if (!gameState.gameStarted && !gameState.gameOver) {
        startBtn.style.display = 'block';
        pauseBtn.style.display = 'none';
        resumeBtn.style.display = 'none';
        restartBtn.style.display = 'none';
        gameOverMessage.classList.remove('show');
    } else if (gameState.gameStarted && !gameState.gamePaused && !gameState.gameOver) {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'block';
        resumeBtn.style.display = 'none';
        restartBtn.style.display = 'none';
        gameOverMessage.classList.remove('show');
    } else if (gameState.gamePaused && !gameState.gameOver) {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'none';
        resumeBtn.style.display = 'block';
        restartBtn.style.display = 'none';
        gameOverMessage.classList.remove('show');
    } else if (gameState.gameOver) {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'none';
        resumeBtn.style.display = 'none';
        restartBtn.style.display = 'block';
        finalScoreDisplay.textContent = gameState.score;
        gameOverMessage.classList.add('show');
    }
}

// Game update logic
function updateGame() {
    if (gameState.gamePaused || gameState.gameOver) return;

    const head = gameState.snake[0];
    let newX = head.x;
    let newY = head.y;

    // Calculate new head position
    switch (gameState.nextDirection) {
        case 'up':
            newY = (newY - 1 + GRID_SIZE) % GRID_SIZE;
            break;
        case 'down':
            newY = (newY + 1) % GRID_SIZE;
            break;
        case 'left':
            newX = (newX - 1 + GRID_SIZE) % GRID_SIZE;
            break;
        case 'right':
            newX = (newX + 1) % GRID_SIZE;
            break;
    }

    const newHead = { x: newX, y: newY };

    // Check self collision
    if (gameState.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        gameState.gameOver = true;
        updateUI();
        return;
    }

    // Check food collision
    const ateFood = newHead.x === gameState.food.x && newHead.y === gameState.food.y;

    gameState.snake.unshift(newHead);
    gameState.direction = gameState.nextDirection;

    if (ateFood) {
        gameState.score += 10;
        gameState.food = generateFoodPosition();
    } else {
        gameState.snake.pop();
    }

    updateUI();
}

// Start game
function startGame() {
    gameState.gameStarted = true;
    gameState.gamePaused = false;
    updateUI();
    startGameLoop();
}

// Pause game
function pauseGame() {
    gameState.gamePaused = true;
    updateUI();
}

// Resume game
function resumeGame() {
    gameState.gamePaused = false;
    updateUI();
}

// Restart game
function restartGame() {
    if (gameLoop) clearInterval(gameLoop);
    initGame();
}

// Game loop
function startGameLoop() {
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(updateGame, GAME_SPEED);
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();

    switch (key) {
        case 'arrowup':
        case 'w':
            if (gameState.direction !== 'down') {
                gameState.nextDirection = 'up';
            }
            break;
        case 'arrowdown':
        case 's':
            if (gameState.direction !== 'up') {
                gameState.nextDirection = 'down';
            }
            break;
        case 'arrowleft':
        case 'a':
            if (gameState.direction !== 'right') {
                gameState.nextDirection = 'left';
            }
            break;
        case 'arrowright':
        case 'd':
            if (gameState.direction !== 'left') {
                gameState.nextDirection = 'right';
            }
            break;
    }
});

// Button event listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resumeBtn.addEventListener('click', resumeGame);
restartBtn.addEventListener('click', restartGame);

// Initialize on load
window.addEventListener('load', initGame);

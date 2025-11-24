const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const levelElement = document.getElementById('level');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const levelUpScreen = document.getElementById('level-up-screen');
const victoryScreen = document.getElementById('victory-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const nextLevelBtn = document.getElementById('next-level-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const finalScoreElement = document.getElementById('final-score');
const victoryScoreElement = document.getElementById('victory-score');

// Mobile Controls
const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

// Game Constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const POINTS_PER_LEVEL = 100;
const MAX_LEVEL = 10;
const BASE_SPEED = 200; // Slower start (was 150)
const SPEED_DECREMENT = 15; // Larger step (was 12)

// Game State
let score = 0;
let levelScore = 0;
let currentLevel = 1;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop;
let isGameRunning = false;
let gameSpeed = BASE_SPEED;
let particles = [];
let animationFrameId;

// Snake
let snake = [];
let dx = 0;
let dy = 0;

// Food
let food = { x: 0, y: 0 };

// Initialize High Score
highScoreElement.textContent = highScore;

// Event Listeners
document.addEventListener('keydown', changeDirection);
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
nextLevelBtn.addEventListener('click', startNextLevel);
playAgainBtn.addEventListener('click', startGame);

// Mobile Control Listeners
btnUp.addEventListener('click', () => setDirection(0, -1));
btnDown.addEventListener('click', () => setDirection(0, 1));
btnLeft.addEventListener('click', () => setDirection(-1, 0));
btnRight.addEventListener('click', () => setDirection(1, 0));

// Touch support (prevent double firing if both click and touch exist, but simple click is usually enough)
// Adding touchstart for faster response
btnUp.addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(0, -1); });
btnDown.addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(0, 1); });
btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(-1, 0); });
btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); setDirection(1, 0); });

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    dx = 1;
    dy = 0;
    score = 0;
    levelScore = 0;
    currentLevel = 1;
    gameSpeed = BASE_SPEED;

    updateUI();
    createFood();
}

function updateUI() {
    scoreElement.textContent = score;
    levelElement.textContent = currentLevel;
}

function startGame() {
    initGame();
    isGameRunning = true;
    hideAllOverlays();
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(gameStep, gameSpeed);
}

function startNextLevel() {
    isGameRunning = true;
    hideAllOverlays();

    // Reset snake position for safety
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    dx = 1;
    dy = 0;
    createFood();

    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(gameStep, gameSpeed);
}

function hideAllOverlays() {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    levelUpScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    cancelAnimationFrame(animationFrameId); // Stop any particle animations
}

function gameStep() {
    if (!isGameRunning) return;

    moveSnake();
    if (checkGameOver()) {
        endGame();
        return;
    }

    clearCanvas();
    drawFood();
    drawSnake();
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((segment, index) => {
        if (index === 0) {
            ctx.fillStyle = '#10b981';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#10b981';
        } else {
            ctx.fillStyle = '#34d399';
            ctx.shadowBlur = 0;
        }

        ctx.fillRect(
            segment.x * GRID_SIZE,
            segment.y * GRID_SIZE,
            GRID_SIZE - 2,
            GRID_SIZE - 2
        );
        ctx.shadowBlur = 0;
    });
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        levelScore += 10;
        updateUI();
        createFood();
        checkLevelProgress();
    } else {
        snake.pop();
    }
}

function checkLevelProgress() {
    if (levelScore >= POINTS_PER_LEVEL) {
        isGameRunning = false;
        clearInterval(gameLoop);

        if (currentLevel < MAX_LEVEL) {
            currentLevel++;
            levelScore = 0;
            gameSpeed -= SPEED_DECREMENT;
            levelUpScreen.classList.remove('hidden');
            startConfetti();
        } else {
            victory();
        }
    }
}

function createFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };
    snake.forEach(segment => {
        if (segment.x === food.x && segment.y === food.y) {
            createFood();
        }
    });
}

function drawFood() {
    ctx.fillStyle = '#8b5cf6';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#8b5cf6';

    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 2,
        0,
        2 * Math.PI
    );
    ctx.fill();
    ctx.shadowBlur = 0;
}

function changeDirection(event) {
    if (!isGameRunning) return;

    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;
    const W_KEY = 87;
    const A_KEY = 65;
    const S_KEY = 83;
    const D_KEY = 68;

    const keyPressed = event.keyCode;

    if (keyPressed === LEFT_KEY || keyPressed === A_KEY) {
        setDirection(-1, 0);
    }
    if (keyPressed === UP_KEY || keyPressed === W_KEY) {
        setDirection(0, -1);
    }
    if (keyPressed === RIGHT_KEY || keyPressed === D_KEY) {
        setDirection(1, 0);
    }
    if (keyPressed === DOWN_KEY || keyPressed === S_KEY) {
        setDirection(0, 1);
    }
}

function setDirection(newDx, newDy) {
    if (!isGameRunning) return;

    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    if (newDx === -1 && !goingRight) {
        dx = -1;
        dy = 0;
    }
    if (newDy === -1 && !goingDown) {
        dx = 0;
        dy = -1;
    }
    if (newDx === 1 && !goingLeft) {
        dx = 1;
        dy = 0;
    }
    if (newDy === 1 && !goingUp) {
        dx = 0;
        dy = 1;
    }
}

function checkGameOver() {
    const head = snake[0];
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        return true;
    }
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    return false;
}

function endGame() {
    isGameRunning = false;
    clearInterval(gameLoop);

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }

    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function victory() {
    isGameRunning = false;
    clearInterval(gameLoop);

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }

    victoryScoreElement.textContent = score;
    victoryScreen.classList.remove('hidden');
    startFireworks();
}

// --- Particle Effects ---

function startConfetti() {
    particles = [];
    for (let i = 0; i < 100; i++) {
        particles.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            color: `hsl(${Math.random() * 360}, 100%, 50%)`,
            life: 100
        });
    }
    animateParticles();
}

function startFireworks() {
    particles = [];
    // Create multiple explosions
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const cx = Math.random() * canvas.width;
            const cy = Math.random() * canvas.height;
            for (let j = 0; j < 50; j++) {
                particles.push({
                    x: cx,
                    y: cy,
                    vx: (Math.random() - 0.5) * 8,
                    vy: (Math.random() - 0.5) * 8,
                    color: `hsl(${Math.random() * 360}, 100%, 70%)`,
                    life: 150
                });
            }
        }, i * 300);
    }
    animateParticles();
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background grid slightly visible
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        p.vy += 0.1; // Gravity

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);

        if (p.life <= 0) {
            particles.splice(index, 1);
        }
    });

    if (particles.length > 0 || !victoryScreen.classList.contains('hidden')) {
        animationFrameId = requestAnimationFrame(animateParticles);
    }
}

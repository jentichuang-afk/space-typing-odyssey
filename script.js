const EN_WORDS = [
    "star", "nebula", "galaxy", "planet", "moon", "orbit", "space", "comet", "alien", "rocket", 
    "solar", "earth", "mars", "venus", "jupiter", "saturn", "uranus", "neptune", "pluto", "astro",
    "void", "nova", "supernova", "blackhole", "cosmos", "gravity", "telescope", "shuttle", "launch"
];

const CN_WORDS = [
    "你好", "朋友", "星星", "太空", "月亮", "太陽", "練習", "打字", "高興", "學習",
    "銀河", "星球", "月球", "軌道", "慧星", "外星人", "火箭", "太陽系", "地球", "火星",
    "金星", "木星", "土星", "天王星", "海王星", "真空", "新星", "黑洞", "宇宙", "引力"
];

const landingScreen = document.getElementById('landing-screen');
const gameArea = document.getElementById('game-area');
const resultScreen = document.getElementById('result-screen');
const meteorField = document.getElementById('meteor-field');
const wordInput = document.getElementById('word-input');
const scoreVal = document.getElementById('score-val');
const levelVal = document.getElementById('level-val');
const accuracyVal = document.getElementById('accuracy-val');
const finalScore = document.getElementById('final-score');
const finalAccuracy = document.getElementById('final-accuracy');
const progressBar = document.getElementById('progress-bar');

let gameState = {
    score: 0,
    level: 1,
    accuracy: 100,
    totalTyped: 0,
    correctTyped: 0,
    activeMeteors: [],
    gameRunning: false,
    language: 'en',
    speed: 1,
    spawnRate: 2000
};

let gameLoop;
let spawnTimer;

// Sound effects (Simulated with console or visual cues for now)
function playHitEffect() {
    // Optional: add audio here
}

function initGame(lang) {
    gameState.language = lang;
    gameState.score = 0;
    gameState.level = 1;
    gameState.totalTyped = 0;
    gameState.correctTyped = 0;
    gameState.activeMeteors = [];
    gameState.gameRunning = true;
    gameState.speed = 1;
    gameState.spawnRate = 2000;

    scoreVal.textContent = '0';
    levelVal.textContent = '1';
    accuracyVal.textContent = '100%';
    progressBar.style.width = '0%';
    meteorField.innerHTML = '';

    landingScreen.classList.add('hidden');
    resultScreen.classList.add('hidden');
    gameArea.classList.remove('hidden');
    wordInput.value = '';
    wordInput.focus();

    startGameLoop();
}

function startGameLoop() {
    gameLoop = setInterval(update, 20);
    spawnMeteor();
    scheduleNextSpawn();
}

function scheduleNextSpawn() {
    if (!gameState.gameRunning) return;
    spawnTimer = setTimeout(() => {
        spawnMeteor();
        scheduleNextSpawn();
    }, gameState.spawnRate);
}

function spawnMeteor() {
    const words = gameState.language === 'en' ? EN_WORDS : CN_WORDS;
    const randomWord = words[Math.floor(Math.random() * words.length)];
    
    const meteor = document.createElement('div');
    meteor.className = 'meteor';
    meteor.textContent = randomWord;
    
    // Random horizontal position
    const fieldWidth = meteorField.offsetWidth;
    const meteorWidth = 100; // Expected width
    const left = Math.random() * (fieldWidth - meteorWidth);
    
    meteor.style.left = `${left}px`;
    meteor.style.top = `-50px`;
    meteorField.appendChild(meteor);
    
    gameState.activeMeteors.push({
        element: meteor,
        word: randomWord,
        top: -50
    });
}

function update() {
    if (!gameState.gameRunning) return;

    const fieldHeight = meteorField.offsetHeight;

    for (let i = gameState.activeMeteors.length - 1; i >= 0; i--) {
        const meteor = gameState.activeMeteors[i];
        meteor.top += gameState.speed;
        meteor.element.style.top = `${meteor.top}px`;

        if (meteor.top > fieldHeight) {
            // Meteor reached the bottom - lose score or health?
            // For now, just remove it and record a miss
            removeMeteor(i);
            updateAccuracy(false);
        }
    }
}

function removeMeteor(index) {
    const meteor = gameState.activeMeteors[index];
    if (meteor && meteor.element.parentNode) {
        meteor.element.remove();
    }
    gameState.activeMeteors.splice(index, 1);
}

function updateAccuracy(isCorrect) {
    gameState.totalTyped++;
    if (isCorrect) gameState.correctTyped++;
    
    const acc = Math.round((gameState.correctTyped / gameState.totalTyped) * 100);
    gameState.accuracy = acc;
    accuracyVal.textContent = `${acc}%`;
}

function checkInput() {
    const inputVal = wordInput.value.trim();
    if (!inputVal) return;

    for (let i = 0; i < gameState.activeMeteors.length; i++) {
        const meteor = gameState.activeMeteors[i];
        if (inputVal === meteor.word) {
            // Match found!
            createHitEffect(meteor.element.offsetLeft, meteor.top);
            removeMeteor(i);
            wordInput.value = '';
            gameState.score += 10;
            scoreVal.textContent = gameState.score;
            updateAccuracy(true);
            checkLevelUp();
            return;
        }
    }
}

function createHitEffect(x, y) {
    const effect = document.createElement('div');
    effect.className = 'success-hit';
    effect.textContent = '✨ BOOM!';
    effect.style.left = `${x}px`;
    effect.style.top = `${y}px`;
    meteorField.appendChild(effect);
    setTimeout(() => effect.remove(), 500);
}

function checkLevelUp() {
    const nextLevel = Math.floor(gameState.score / 100) + 1;
    if (nextLevel > gameState.level) {
        gameState.level = nextLevel;
        levelVal.textContent = gameState.level;
        gameState.speed += 0.2;
        gameState.spawnRate = Math.max(500, 2000 - (gameState.level * 100));
        
        // Visual indicator for level up
        progressBar.style.width = `${(gameState.level - 1) * 10}%`;
        if (gameState.level >= 10) {
            endGame();
        }
    }
}

function endGame() {
    gameState.gameRunning = false;
    clearInterval(gameLoop);
    clearTimeout(spawnTimer);
    
    gameArea.classList.add('hidden');
    resultScreen.classList.remove('hidden');
    
    finalScore.textContent = gameState.score;
    finalAccuracy.textContent = `${gameState.accuracy}%`;
}

// Event Listeners
document.getElementById('start-en').addEventListener('click', () => initGame('en'));
document.getElementById('start-cn').addEventListener('click', () => initGame('cn'));
document.getElementById('restart-btn').addEventListener('click', () => {
    resultScreen.classList.add('hidden');
    landingScreen.classList.remove('hidden');
});

// Real-time input checking (supports both EN and CN IME)
wordInput.addEventListener('input', checkInput);

// Handle Enter key for quick submission (though 'input' event covers it)
wordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        checkInput();
        wordInput.value = '';
    }
});

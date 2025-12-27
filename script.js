document.addEventListener('DOMContentLoaded', function() {
    // Game Variables
    let boxes = [];
    let keyIndex = -1;
    let gameActive = false;
    let timeLeft = 10;
    let attempts = 0;
    let timerInterval = null;
    let soundEnabled = true;
    let startTime = 0;

    // DOM Elements
    const grid = document.getElementById('grid');
    const timeDisplay = document.getElementById('time');
    const attemptsDisplay = document.getElementById('attempts');
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');
    const hintBtn = document.getElementById('hintBtn');
    const winPopup = document.getElementById('winPopup');
    const losePopup = document.getElementById('losePopup');
    const hintModal = document.getElementById('hintModal');
    const winTime = document.getElementById('winTime');
    const winAttempts = document.getElementById('winAttempts');
    const keyLocation = document.getElementById('keyLocation');
    const scoreDisplay = document.getElementById('score');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const tryAgainBtn = document.getElementById('tryAgainBtn');
    const closeHintBtn = document.getElementById('closeHintBtn');
    const soundToggle = document.getElementById('soundToggle');
    const soundIcon = document.getElementById('soundIcon');

    // Audio Elements
    const clickSound = document.getElementById('clickSound');
    const breakSound = document.getElementById('breakSound');
    const winSound = document.getElementById('winSound');
    const loseSound = document.getElementById('loseSound');
    const bgMusic = document.getElementById('bgMusic');

    // Initialize Game
    function initGame() {
        // Clear existing boxes
        grid.innerHTML = '';
        boxes = [];
        
        // Generate 20 boxes
        for (let i = 0; i < 20; i++) {
            const box = document.createElement('div');
            box.className = 'box';
            box.innerHTML = '<i class="fas fa-question"></i>';
            box.dataset.index = i;
            
            // Add click event
            box.addEventListener('click', () => handleBoxClick(i));
            
            grid.appendChild(box);
            boxes.push(box);
        }
        
        // Reset game state
        keyIndex = Math.floor(Math.random() * 20);
        gameActive = false;
        timeLeft = 20;
        attempts = 0;
        startTime = 0;
        
        // Update displays
        timeDisplay.textContent = timeLeft;
        attemptsDisplay.textContent = attempts;
        
        // Reset button states
        startBtn.innerHTML = '<i class="fas fa-play"></i> START GAME';
        startBtn.disabled = false;
        
        // Hide popups
        winPopup.style.display = 'none';
        losePopup.style.display = 'none';
        
        // Stop any running timer
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    // Start Game
    function startGame() {
        if (gameActive) return;
        
        gameActive = true;
        startTime = Date.now();
        startBtn.innerHTML = '<i class="fas fa-pause"></i> GAME RUNNING';
        startBtn.disabled = true;
        
        // Start timer
        timerInterval = setInterval(() => {
            timeLeft--;
            timeDisplay.textContent = timeLeft;
            
            // Time's up
            if (timeLeft <= 0) {
                endGame(false);
            }
            
            // Visual warning for low time
            if (timeLeft <= 5) {
                timeDisplay.style.color = '#ff6b6b';
                timeDisplay.style.animation = 'pulse 0.5s infinite alternate';
            }
        }, 1000);
        
        // Start background music
        if (soundEnabled) {
            bgMusic.currentTime = 0;
            bgMusic.play().catch(e => console.log("Audio play failed:", e));
        }
    }

    // Handle Box Click
    function handleBoxClick(index) {
        if (!gameActive || boxes[index].classList.contains('broken')) {
            return;
        }
        
        // Play click sound
        playSound(clickSound);
        
        attempts++;
        attemptsDisplay.textContent = attempts;
        
        // Check if this is the key
        if (index === keyIndex) {
            // Found the key!
            boxes[index].classList.add('has-key');
            boxes[index].innerHTML = '<i class="fas fa-key"></i>';
            endGame(true);
        } else {
            // Wrong box - break it
            boxes[index].classList.add('broken');
            playSound(breakSound);
            
            // Shake animation for wrong choice
            grid.style.animation = 'shake 0.5s ease';
            setTimeout(() => {
                grid.style.animation = '';
            }, 500);
        }
    }

    // End Game
    function endGame(win) {
        gameActive = false;
        
        // Stop timer and music
        clearInterval(timerInterval);
        timerInterval = null;
        bgMusic.pause();
        
        if (win) {
            // Calculate time taken and score
            const timeTaken = 10 - timeLeft;
            const score = Math.max(100, 1000 - (timeTaken * 50) - (attempts * 20));
            
            // Update win popup
            winTime.textContent = timeTaken;
            winAttempts.textContent = attempts;
            scoreDisplay.textContent = score;
            
            // Show win popup
            winPopup.style.display = 'flex';
            
            // Play win sound
            playSound(winSound);
            
            // Reveal all boxes
            boxes.forEach((box, index) => {
                if (index === keyIndex) return;
                box.classList.add('broken');
            });
        } else {
            // Update lose popup
            keyLocation.textContent = keyIndex + 1;
            
            // Show lose popup
            losePopup.style.display = 'flex';
            
            // Play lose sound
            playSound(loseSound);
            
            // Reveal the key
            boxes[keyIndex].classList.add('has-key');
            boxes[keyIndex].innerHTML = '<i class="fas fa-key"></i>';
        }
    }

    // Play Sound Helper
    function playSound(audioElement) {
        if (!soundEnabled) return;
        
        audioElement.currentTime = 0;
        audioElement.play().catch(e => console.log("Audio play failed:", e));
    }

    // Hint System
    function showHint() {
        if (!gameActive) {
            alert('Start the game first to get a hint!');
            return;
        }
        
        // Generate a hint
        const row = Math.floor(keyIndex / 5) + 1;
        const col = (keyIndex % 5) + 1;
        const hints = [
            `The key is in row ${row}`,
            `The key is in column ${col}`,
            `The key is not in the corners`,
            `Look for box number ${keyIndex + 1}`,
            `The key is ${keyIndex < 10 ? 'in the first half' : 'in the second half'}`,
            `The key is ${keyIndex % 2 === 0 ? 'in an even box' : 'in an odd box'}`
        ];
        
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        document.getElementById('hintText').textContent = randomHint;
        
        // Show hint modal
        hintModal.style.display = 'flex';
        playSound(clickSound);
    }

    // Event Listeners
    startBtn.addEventListener('click', startGame);
    
    resetBtn.addEventListener('click', () => {
        playSound(clickSound);
        initGame();
    });
    
    hintBtn.addEventListener('click', showHint);
    
    playAgainBtn.addEventListener('click', () => {
        playSound(clickSound);
        winPopup.style.display = 'none';
        initGame();
    });
    
    tryAgainBtn.addEventListener('click', () => {
        playSound(clickSound);
        losePopup.style.display = 'none';
        initGame();
    });
    
    closeHintBtn.addEventListener('click', () => {
        playSound(clickSound);
        hintModal.style.display = 'none';
    });
    
    // Sound toggle
    soundToggle.addEventListener('change', function() {
        soundEnabled = this.checked;
        if (soundEnabled) {
            soundIcon.className = 'fas fa-volume-up';
            if (gameActive) {
                bgMusic.play().catch(e => console.log("Audio play failed:", e));
            }
        } else {
            soundIcon.className = 'fas fa-volume-mute';
            bgMusic.pause();
        }
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === winPopup) {
            winPopup.style.display = 'none';
        }
        if (event.target === losePopup) {
            losePopup.style.display = 'none';
        }
        if (event.target === hintModal) {
            hintModal.style.display = 'none';
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (event) => {
        if (event.key === ' ' || event.key === 'Enter') {
            if (!gameActive) {
                startGame();
            }
        }
        if (event.key === 'r' || event.key === 'R') {
            initGame();
        }
        if (event.key === 'h' || event.key === 'H') {
            showHint();
        }
        if (event.key === 'Escape') {
            winPopup.style.display = 'none';
            losePopup.style.display = 'none';
            hintModal.style.display = 'none';
        }
    });
    
    // Initialize the game
    initGame();
    
    // Add custom shake animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(style);
});
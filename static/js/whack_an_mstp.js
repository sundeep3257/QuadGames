// Whack-an-MSTP Game Implementation
class WhackAnMSTP {
    constructor() {
        this.config = window.gameConfig;
        this.board = document.getElementById('whackBoard');
        this.scoreElement = document.getElementById('score');
        this.timerElement = document.getElementById('timer');
        this.restartBtn = document.getElementById('restartBtn');
        this.overlayRestartBtn = document.getElementById('overlayRestartBtn');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.finalScoreElement = document.getElementById('finalScore');
        
        // Game state
        this.gameRunning = false;
        this.timeRemaining = 30;
        this.score = 0;
        this.timerInterval = null;
        this.spawnInterval = null;
        
        // Grid configuration
        this.gridRows = 3;
        this.gridCols = 3;
        this.holes = [];
        this.activeHeads = new Map(); // Map of hole index to head data
        
        // Spawning configuration
        this.minSpawnInterval = 250; // 0.25 seconds
        this.maxSpawnInterval = 3000; // 3 seconds
        this.minVisibleTime = 500; // 0.5 seconds
        this.maxVisibleTime = 1000; // 1.0 seconds
        this.maxActiveHeads = 3;
        
        // Images
        this.characterImages = new Map();
        this.imagesLoaded = 0;
        this.totalImages = this.config.otherCharacters.length;
        
        // Initialize
        this.init();
    }
    
    init() {
        this.createBoard();
        this.loadImages();
        this.setupButtons();
    }
    
    createBoard() {
        this.board.innerHTML = '';
        this.holes = [];
        const totalHoles = this.gridRows * this.gridCols;
        
        for (let i = 0; i < totalHoles; i++) {
            const hole = document.createElement('div');
            hole.className = 'whack-hole';
            hole.dataset.index = i;
            hole.addEventListener('click', () => this.handleHoleClick(i));
            this.board.appendChild(hole);
            this.holes.push(hole);
        }
    }
    
    loadImages() {
        // Load images for all non-selected characters
        this.config.otherCharacters.forEach((char, index) => {
            const img = new Image();
            img.src = `${this.config.characterImagePath}${char}_head.png`;
            img.onload = () => {
                this.imagesLoaded++;
                if (this.imagesLoaded === this.totalImages) {
                    // All images loaded, ready to start
                }
            };
            img.onerror = () => {
                console.error(`Failed to load image: ${img.src}`);
                this.imagesLoaded++;
            };
            this.characterImages.set(char, img);
        });
    }
    
    setupButtons() {
        this.restartBtn.addEventListener('click', () => this.restart());
        this.overlayRestartBtn.addEventListener('click', () => this.restart());
    }
    
    startGame() {
        this.gameRunning = true;
        this.timeRemaining = 30;
        this.score = 0;
        this.activeHeads.clear();
        
        // Clear all holes
        this.holes.forEach(hole => {
            hole.innerHTML = '';
        });
        
        this.updateScore();
        this.updateTimer();
        this.gameOverlay.classList.remove('show');
        
        // Start timer
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimer();
            
            if (this.timeRemaining <= 0) {
                this.endGame();
            }
        }, 1000);
        
        // Start spawning heads
        this.scheduleNextSpawn();
    }
    
    scheduleNextSpawn() {
        if (!this.gameRunning) return;
        
        const interval = this.minSpawnInterval + 
                        Math.random() * (this.maxSpawnInterval - this.minSpawnInterval);
        
        this.spawnInterval = setTimeout(() => {
            if (this.gameRunning && this.activeHeads.size < this.maxActiveHeads) {
                this.spawnHead();
            }
            this.scheduleNextSpawn();
        }, interval);
    }
    
    spawnHead() {
        // Find available holes
        const availableHoles = [];
        for (let i = 0; i < this.holes.length; i++) {
            if (!this.activeHeads.has(i)) {
                availableHoles.push(i);
            }
        }
        
        if (availableHoles.length === 0) return;
        
        // Pick a random available hole
        const holeIndex = availableHoles[Math.floor(Math.random() * availableHoles.length)];
        const hole = this.holes[holeIndex];
        
        // Pick a random character
        const randomChar = this.config.otherCharacters[
            Math.floor(Math.random() * this.config.otherCharacters.length)
        ];
        const charImage = this.characterImages.get(randomChar);
        
        // Create head element
        const head = document.createElement('img');
        head.className = 'whack-head appearing';
        head.src = charImage.src;
        head.alt = randomChar;
        
        // Add to hole
        hole.appendChild(head);
        
        // Calculate visible duration
        const visibleTime = this.minVisibleTime + 
                           Math.random() * (this.maxVisibleTime - this.minVisibleTime);
        
        // Store head data
        this.activeHeads.set(holeIndex, {
            element: head,
            character: randomChar,
            disappearTimer: setTimeout(() => {
                this.removeHead(holeIndex, false);
            }, visibleTime)
        });
        
        // Remove appearing class after animation
        setTimeout(() => {
            head.classList.remove('appearing');
        }, 300);
    }
    
    handleHoleClick(holeIndex) {
        if (!this.gameRunning) return;
        
        const headData = this.activeHeads.get(holeIndex);
        if (headData) {
            // Hit!
            this.removeHead(holeIndex, true);
            this.score++;
            this.updateScore();
            this.showHitEffect(holeIndex);
        }
    }
    
    removeHead(holeIndex, wasHit) {
        const headData = this.activeHeads.get(holeIndex);
        if (!headData) return;
        
        // Clear disappear timer
        if (headData.disappearTimer) {
            clearTimeout(headData.disappearTimer);
        }
        
        // Animate out
        if (wasHit) {
            headData.element.classList.add('hit');
            // Remove after animation
            setTimeout(() => {
                if (headData.element.parentNode) {
                    headData.element.parentNode.removeChild(headData.element);
                }
            }, 500);
        } else {
            // Fade out if not hit
            headData.element.style.transition = 'opacity 0.3s, transform 0.3s';
            headData.element.style.opacity = '0';
            headData.element.style.transform = 'translateY(50%) scale(0.5)';
            setTimeout(() => {
                if (headData.element.parentNode) {
                    headData.element.parentNode.removeChild(headData.element);
                }
            }, 300);
        }
        
        this.activeHeads.delete(holeIndex);
    }
    
    showHitEffect(holeIndex) {
        const hole = this.holes[holeIndex];
        
        // Add whacked class to hole for bounce effect
        hole.classList.add('whacked');
        setTimeout(() => {
            hole.classList.remove('whacked');
        }, 300);
        
        // Create impact ring effect
        const impactRing = document.createElement('div');
        impactRing.className = 'whack-impact';
        hole.appendChild(impactRing);
        
        setTimeout(() => {
            if (impactRing.parentNode) {
                impactRing.parentNode.removeChild(impactRing);
            }
        }, 500);
        
        // Create enhanced flash effect
        const flash = document.createElement('div');
        flash.className = 'hit-flash';
        hole.appendChild(flash);
        
        setTimeout(() => {
            if (flash.parentNode) {
                flash.parentNode.removeChild(flash);
            }
        }, 400);
        
        // Create score indicator
        const indicator = document.createElement('div');
        indicator.className = 'hit-indicator';
        indicator.textContent = '+1';
        hole.appendChild(indicator);
        
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.parentNode.removeChild(indicator);
            }
        }, 800);
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        // Trigger animation
        this.scoreElement.style.animation = 'none';
        setTimeout(() => {
            this.scoreElement.style.animation = '';
        }, 10);
    }
    
    updateTimer() {
        this.timerElement.textContent = this.timeRemaining;
        
        // Add warning class when time is low
        if (this.timeRemaining <= 10) {
            this.timerElement.classList.add('warning');
        } else {
            this.timerElement.classList.remove('warning');
        }
    }
    
    endGame() {
        this.gameRunning = false;
        
        // Clear all timers
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        if (this.spawnInterval) {
            clearTimeout(this.spawnInterval);
            this.spawnInterval = null;
        }
        
        // Clear all active heads
        for (const [holeIndex, headData] of this.activeHeads.entries()) {
            if (headData.disappearTimer) {
                clearTimeout(headData.disappearTimer);
            }
            if (headData.element.parentNode) {
                headData.element.parentNode.removeChild(headData.element);
            }
        }
        this.activeHeads.clear();
        
        // Show game over overlay
        this.overlayTitle.textContent = "Time's Up!";
        this.overlayMessage.innerHTML = `Final Score: <span id="finalScore">${this.score}</span>`;
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverlay.classList.add('show');
    }
    
    restart() {
        this.gameRunning = false;
        
        // Clear all timers
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        if (this.spawnInterval) {
            clearTimeout(this.spawnInterval);
            this.spawnInterval = null;
        }
        
        // Clear all active heads
        for (const [holeIndex, headData] of this.activeHeads.entries()) {
            if (headData.disappearTimer) {
                clearTimeout(headData.disappearTimer);
            }
            if (headData.element.parentNode) {
                headData.element.parentNode.removeChild(headData.element);
            }
        }
        this.activeHeads.clear();
        
        // Start new game
        this.startGame();
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    if (window.gameConfig) {
        window.whackGame = new WhackAnMSTP();
        // Auto-start the game
        setTimeout(() => {
            window.whackGame.startGame();
        }, 500); // Small delay to ensure images are ready
    }
});

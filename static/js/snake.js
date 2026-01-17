// Snake Game Implementation
class SnakeGame {
    constructor() {
        this.config = window.gameConfig;
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.restartBtn = document.getElementById('restartBtn');
        this.overlayRestartBtn = document.getElementById('overlayRestartBtn');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.finalScoreElement = document.getElementById('finalScore');
        
        // Game state
        this.gridSize = 15;
        this.tileSize = 0;
        this.snake = [];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.food = null;
        this.score = 0;
        this.gameRunning = false;
        this.gameLoop = null;
        this.tickSpeed = 120;
        
        // Images
        this.headImage = new Image();
        this.foodImages = [];
        this.imagesLoaded = 0;
        this.totalImages = 4; // 1 head + 3 food
        
        // Visual effects
        this.foodPulse = 0;
        this.foodGlow = true;
        this.flashFrame = 0;
        
        // Initialize
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.loadImages();
        this.setupControls();
        this.setupButtons();
    }
    
    setupCanvas() {
        // Make canvas responsive
        const container = this.canvas.parentElement;
        const containerSize = Math.min(container.clientWidth - 32, 600);
        
        this.canvas.width = containerSize;
        this.canvas.height = containerSize;
        
        // Calculate tile size based on grid
        this.tileSize = Math.floor(this.canvas.width / this.gridSize);
        
        // Adjust canvas to fit grid exactly
        const actualSize = this.tileSize * this.gridSize;
        this.canvas.width = actualSize;
        this.canvas.height = actualSize;
    }
    
    loadImages() {
        // Load head image
        this.headImage.src = `${this.config.characterImagePath}${this.config.character}_head.png`;
        this.headImage.onload = () => this.imageLoaded();
        this.headImage.onerror = () => {
            console.error(`Failed to load head image: ${this.headImage.src}`);
            this.imageLoaded();
        };
        
        // Load food images (other characters)
        this.config.otherCharacters.forEach((char, index) => {
            const img = new Image();
            img.src = `${this.config.characterImagePath}${char}_head.png`;
            img.onload = () => this.imageLoaded();
            img.onerror = () => {
                console.error(`Failed to load food image: ${img.src}`);
                this.imageLoaded();
            };
            this.foodImages.push(img);
        });
    }
    
    imageLoaded() {
        this.imagesLoaded++;
        if (this.imagesLoaded === this.totalImages) {
            this.startGame();
        }
    }
    
    setupControls() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            
            // Prevent default behavior for arrow keys to stop page scrolling
            // This prevents the page from scrolling when arrow keys are pressed
            if (key === 'arrowup' || key === 'arrowdown' || key === 'arrowleft' || key === 'arrowright') {
                e.preventDefault();
                e.stopPropagation();
            }
            
            if (!this.gameRunning) return;
            
            let newDir = null;
            
            if (key === 'arrowup' || key === 'w') {
                newDir = { x: 0, y: -1 };
            } else if (key === 'arrowdown' || key === 's') {
                newDir = { x: 0, y: 1 };
            } else if (key === 'arrowleft' || key === 'a') {
                newDir = { x: -1, y: 0 };
            } else if (key === 'arrowright' || key === 'd') {
                newDir = { x: 1, y: 0 };
            }
            
            if (newDir && !this.isOppositeDirection(newDir)) {
                this.nextDirection = newDir;
            }
        });
        
        // Mobile D-pad controls
        const btnUp = document.getElementById('btnUp');
        const btnDown = document.getElementById('btnDown');
        const btnLeft = document.getElementById('btnLeft');
        const btnRight = document.getElementById('btnRight');
        
        btnUp.addEventListener('click', () => {
            if (this.gameRunning && !this.isOppositeDirection({ x: 0, y: -1 })) {
                this.nextDirection = { x: 0, y: -1 };
            }
        });
        
        btnDown.addEventListener('click', () => {
            if (this.gameRunning && !this.isOppositeDirection({ x: 0, y: 1 })) {
                this.nextDirection = { x: 0, y: 1 };
            }
        });
        
        btnLeft.addEventListener('click', () => {
            if (this.gameRunning && !this.isOppositeDirection({ x: -1, y: 0 })) {
                this.nextDirection = { x: -1, y: 0 };
            }
        });
        
        btnRight.addEventListener('click', () => {
            if (this.gameRunning && !this.isOppositeDirection({ x: 1, y: 0 })) {
                this.nextDirection = { x: 1, y: 0 };
            }
        });
        
        // Touch swipe support (optional enhancement)
        let touchStartX = 0;
        let touchStartY = 0;
        
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: false });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (!this.gameRunning) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const dx = touchEndX - touchStartX;
            const dy = touchEndY - touchStartY;
            
            const minSwipe = 30;
            let newDir = null;
            
            if (Math.abs(dx) > Math.abs(dy)) {
                // Horizontal swipe
                if (dx > minSwipe) {
                    newDir = { x: 1, y: 0 };
                } else if (dx < -minSwipe) {
                    newDir = { x: -1, y: 0 };
                }
            } else {
                // Vertical swipe
                if (dy > minSwipe) {
                    newDir = { x: 0, y: 1 };
                } else if (dy < -minSwipe) {
                    newDir = { x: 0, y: -1 };
                }
            }
            
            if (newDir && !this.isOppositeDirection(newDir)) {
                this.nextDirection = newDir;
            }
        }, { passive: false });
    }
    
    isOppositeDirection(newDir) {
        return newDir.x === -this.direction.x && newDir.y === -this.direction.y;
    }
    
    setupButtons() {
        this.restartBtn.addEventListener('click', () => this.restart());
        this.overlayRestartBtn.addEventListener('click', () => this.restart());
    }
    
    startGame() {
        // Initialize snake in center
        const centerX = Math.floor(this.gridSize / 2);
        const centerY = Math.floor(this.gridSize / 2);
        this.snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.score = 0;
        this.tickSpeed = 120;
        this.updateScore();
        this.spawnFood();
        this.gameRunning = true;
        this.gameOverlay.classList.remove('show');
        
        // Start game loop
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        this.gameLoop = setInterval(() => this.update(), this.tickSpeed);
        this.draw();
    }
    
    restart() {
        this.gameRunning = false;
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        this.startGame();
    }
    
    spawnFood() {
        // Get random character from other characters
        const randomCharIndex = Math.floor(Math.random() * this.foodImages.length);
        
        // Find empty position
        let foodPos;
        do {
            foodPos = {
                x: Math.floor(Math.random() * this.gridSize),
                y: Math.floor(Math.random() * this.gridSize)
            };
        } while (this.snake.some(segment => segment.x === foodPos.x && segment.y === foodPos.y));
        
        this.food = {
            position: foodPos,
            imageIndex: randomCharIndex
        };
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update direction
        this.direction = { ...this.nextDirection };
        
        // Calculate new head position with wrap-around
        const head = this.snake[0];
        let newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
        
        // Wrap around boundaries
        if (newHead.x < 0) newHead.x = this.gridSize - 1;
        if (newHead.x >= this.gridSize) newHead.x = 0;
        if (newHead.y < 0) newHead.y = this.gridSize - 1;
        if (newHead.y >= this.gridSize) newHead.y = 0;
        
        // Check collision with self
        if (this.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
            this.gameOver();
            return;
        }
        
        // Add new head
        this.snake.unshift(newHead);
        
        // Check if food eaten
        if (newHead.x === this.food.position.x && newHead.y === this.food.position.y) {
            this.score++;
            this.updateScore();
            
            // Visual feedback - flash effect
            this.flashFrame = 3; // Flash for 3 frames
            
            this.spawnFood();
            
            // Slightly increase speed (optional)
            if (this.score % 5 === 0 && this.tickSpeed > 80) {
                this.tickSpeed -= 5;
                clearInterval(this.gameLoop);
                this.gameLoop = setInterval(() => this.update(), this.tickSpeed);
            }
        } else {
            // Remove tail if no food eaten
            this.snake.pop();
        }
        
        this.draw();
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#0f172a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Flash effect when eating food
        if (this.flashFrame > 0) {
            const flashAlpha = this.flashFrame / 3 * 0.4;
            this.ctx.fillStyle = `rgba(236, 72, 153, ${flashAlpha})`;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.flashFrame--;
        }
        
        // Draw grid (optional, subtle)
        this.drawGrid();
        
        // Draw food with glow effect
        if (this.food && this.foodImages[this.food.imageIndex]) {
            const foodImg = this.foodImages[this.food.imageIndex];
            const x = this.food.position.x * this.tileSize;
            const y = this.food.position.y * this.tileSize;
            
            // Animated pulse effect
            this.foodPulse += 0.1;
            const pulseSize = Math.sin(this.foodPulse) * 3 + this.tileSize;
            const pulseOffset = (this.tileSize - pulseSize) / 2;
            
            // Draw glow
            if (this.foodGlow) {
                const glowIntensity = (Math.sin(this.foodPulse) + 1) / 2;
                this.ctx.shadowBlur = 15 + glowIntensity * 10;
                this.ctx.shadowColor = `rgba(236, 72, 153, ${0.6 + glowIntensity * 0.4})`;
            }
            
            this.ctx.drawImage(
                foodImg, 
                x + pulseOffset, 
                y + pulseOffset, 
                pulseSize, 
                pulseSize
            );
            
            this.ctx.shadowBlur = 0;
        }
        
        // Draw snake
        this.snake.forEach((segment, index) => {
            const x = segment.x * this.tileSize;
            const y = segment.y * this.tileSize;
            
            if (index === 0) {
                // Draw head as image
            if (this.headImage.complete) {
                // Add glow to head
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = 'rgba(99, 102, 241, 0.6)';
                this.ctx.drawImage(this.headImage, x, y, this.tileSize, this.tileSize);
                this.ctx.shadowBlur = 0;
            } else {
                // Fallback if image not loaded
                const gradient = this.ctx.createLinearGradient(x, y, x + this.tileSize, y + this.tileSize);
                gradient.addColorStop(0, '#10b981');
                gradient.addColorStop(1, '#059669');
                this.ctx.fillStyle = gradient;
                this.drawRoundedRect(x, y, this.tileSize, this.tileSize, 6);
                this.ctx.fill();
            }
            } else {
                // Draw body as rounded rectangles with gradient
                const gradient = this.ctx.createLinearGradient(x, y, x + this.tileSize, y + this.tileSize);
                const intensity = 1 - (index / this.snake.length) * 0.3;
                gradient.addColorStop(0, `rgba(16, 185, 129, ${intensity})`);
                gradient.addColorStop(1, `rgba(5, 150, 105, ${intensity})`);
                
                this.ctx.fillStyle = gradient;
                this.drawRoundedRect(x, y, this.tileSize, this.tileSize, 4);
                this.ctx.fill();
                
                // Add subtle glow to body segments
                this.ctx.shadowBlur = 5;
                this.ctx.shadowColor = 'rgba(16, 185, 129, 0.3)';
                this.ctx.strokeStyle = `rgba(16, 185, 129, ${intensity * 0.5})`;
                this.ctx.lineWidth = 1;
                this.drawRoundedRect(x, y, this.tileSize, this.tileSize, 4);
                this.ctx.stroke();
                this.ctx.shadowBlur = 0;
            }
        });
    }
    
    drawRoundedRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(99, 102, 241, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i <= this.gridSize; i++) {
            const pos = i * this.tileSize;
            this.ctx.beginPath();
            this.ctx.moveTo(pos, 0);
            this.ctx.lineTo(pos, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, pos);
            this.ctx.lineTo(this.canvas.width, pos);
            this.ctx.stroke();
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        // Trigger animation
        this.scoreElement.style.animation = 'none';
        setTimeout(() => {
            this.scoreElement.style.animation = '';
        }, 10);
    }
    
    gameOver() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        this.finalScoreElement.textContent = this.score;
        this.gameOverlay.classList.add('show');
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    if (window.gameConfig) {
        window.snakeGame = new SnakeGame();
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (window.snakeGame) {
        window.snakeGame.setupCanvas();
        window.snakeGame.draw();
    }
});

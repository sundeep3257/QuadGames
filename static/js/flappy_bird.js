// Flappy Bird Game Implementation
class FlappyBird {
    constructor() {
        this.config = window.gameConfig;
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.restartBtn = document.getElementById('restartBtn');
        this.overlayRestartBtn = document.getElementById('overlayRestartBtn');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.startScreen = document.getElementById('startScreen');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.finalScoreElement = document.getElementById('finalScore');
        
        // Game state
        this.gameState = 'start'; // 'start', 'playing', 'gameover'
        this.animationFrame = null;
        this.lastFrameTime = 0;
        
        // Physics constants
        this.gravity = 0.5;
        this.flapForce = -8;
        this.scrollSpeed = 3;
        this.scrollSpeedIncrease = 0.0001; // Gradual speed increase
        
        // Bird
        this.bird = {
            x: 0,
            y: 0,
            width: 40,
            height: 40,
            velocity: 0,
            rotation: 0,
            image: new Image()
        };
        
        // Pipes
        this.pipes = [];
        this.pipeWidth = 60;
        this.pipeGap = 130; // Reduced gap size
        this.pipeSpawnInterval = 2000; // 2 seconds
        this.lastPipeSpawn = 0;
        this.pipeImages = [];
        
        // Clouds for background
        this.clouds = [];
        this.cloudSpeed = 0.5;
        
        // Images loaded tracking
        this.imagesLoaded = 0;
        this.totalImages = 1 + this.config.otherCharacters.length; // 1 bird + pipe characters
        
        // Score tracking
        this.score = 0;
        this.passedPipes = new Set();
        
        // Input handling
        this.canFlap = true;
        this.flapCooldown = 100; // milliseconds
        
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
        // Make canvas responsive - fit to container height
        const container = this.canvas.parentElement;
        const containerWidth = Math.min(container.clientWidth - 16, 600);
        const containerHeight = container.clientHeight - 16;
        
        // Use container height to determine canvas size, maintaining aspect ratio
        const targetAspectRatio = 3 / 4;
        let canvasWidth = containerWidth;
        let canvasHeight = canvasWidth / targetAspectRatio;
        
        // If height is too large, scale based on height instead
        if (canvasHeight > containerHeight) {
            canvasHeight = containerHeight;
            canvasWidth = canvasHeight * targetAspectRatio;
        }
        
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        
        // Initialize bird position (left side, center vertically)
        this.bird.x = this.canvas.width * 0.2;
        this.bird.y = this.canvas.height / 2;
    }
    
    loadImages() {
        // Load bird image
        this.bird.image.src = `${this.config.characterImagePath}${this.config.character}_head.png`;
        this.bird.image.onload = () => {
            this.imagesLoaded++;
            if (this.imagesLoaded === this.totalImages) {
                // All images loaded
            }
        };
        this.bird.image.onerror = () => {
            console.error(`Failed to load bird image: ${this.bird.image.src}`);
            this.imagesLoaded++;
        };
        
        // Load pipe character images
        this.config.otherCharacters.forEach((char, index) => {
            const img = new Image();
            img.src = `${this.config.characterImagePath}${char}_head.png`;
            img.onload = () => {
                this.imagesLoaded++;
            };
            img.onerror = () => {
                console.error(`Failed to load pipe image: ${img.src}`);
                this.imagesLoaded++;
            };
            this.pipeImages.push(img);
        });
    }
    
    setupControls() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            
            if (key === ' ' || key === 'arrowup') {
                e.preventDefault();
                this.handleFlap();
            }
        });
        
        // Touch/Mouse controls on canvas
        this.canvas.addEventListener('click', (e) => {
            this.handleFlap();
        });
        
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleFlap();
        }, { passive: false });
        
        // Start screen click/touch handlers
        this.startScreen.addEventListener('click', (e) => {
            e.preventDefault();
            if (this.gameState === 'start') {
                this.startGame();
            }
        });
        
        this.startScreen.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.gameState === 'start') {
                this.startGame();
            }
        }, { passive: false });
    }
    
    setupButtons() {
        this.restartBtn.addEventListener('click', () => this.restart());
        this.overlayRestartBtn.addEventListener('click', () => this.restart());
    }
    
    handleFlap() {
        if (!this.canFlap) return;
        
        if (this.gameState === 'start') {
            this.startGame();
            return;
        }
        
        if (this.gameState === 'playing') {
            this.bird.velocity = this.flapForce;
            this.bird.rotation = -0.3; // Tilt up
            this.canFlap = false;
            
            setTimeout(() => {
                this.canFlap = true;
            }, this.flapCooldown);
        }
    }
    
    startGame() {
        this.gameState = 'playing';
        this.startScreen.classList.add('hidden');
        this.gameOverlay.classList.remove('show');
        
        // Reset game state
        this.bird.y = this.canvas.height / 2;
        this.bird.velocity = 0;
        this.bird.rotation = 0;
        this.pipes = [];
        this.score = 0;
        this.passedPipes.clear();
        this.lastPipeSpawn = 0;
        this.scrollSpeed = 3;
        this.clouds = [];
        this.initClouds();
        this.updateScore();
        
        // Start game loop
        this.lastFrameTime = performance.now();
        this.gameLoop();
    }
    
    restart() {
        this.gameState = 'start';
        this.startScreen.classList.remove('hidden');
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        // Reset game state
        this.bird.y = this.canvas.height / 2;
        this.bird.velocity = 0;
        this.bird.rotation = 0;
        this.pipes = [];
        this.score = 0;
        this.passedPipes.clear();
        this.lastPipeSpawn = 0;
        this.scrollSpeed = 3;
        this.clouds = [];
        this.initClouds();
        this.updateScore();
        
        // Redraw initial state
        this.draw();
    }
    
    initClouds() {
        // Create initial clouds
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * this.canvas.width,
                y: 50 + Math.random() * (this.canvas.height * 0.6),
                width: 60 + Math.random() * 80,
                height: 30 + Math.random() * 40,
                opacity: 0.3 + Math.random() * 0.3,
                speed: 0.3 + Math.random() * 0.4
            });
        }
    }
    
    updateClouds() {
        // Update cloud positions
        for (let i = this.clouds.length - 1; i >= 0; i--) {
            const cloud = this.clouds[i];
            cloud.x -= cloud.speed;
            
            // Reset cloud position when it goes off screen
            if (cloud.x + cloud.width < 0) {
                cloud.x = this.canvas.width;
                cloud.y = 50 + Math.random() * (this.canvas.height * 0.6);
            }
        }
        
        // Add more clouds if needed
        if (this.clouds.length < 5) {
            this.clouds.push({
                x: this.canvas.width,
                y: 50 + Math.random() * (this.canvas.height * 0.6),
                width: 60 + Math.random() * 80,
                height: 30 + Math.random() * 40,
                opacity: 0.3 + Math.random() * 0.3,
                speed: 0.3 + Math.random() * 0.4
            });
        }
    }
    
    drawClouds() {
        this.ctx.save();
        for (const cloud of this.clouds) {
            this.ctx.globalAlpha = cloud.opacity;
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            
            // Draw fluffy cloud shape
            this.ctx.beginPath();
            this.ctx.arc(cloud.x, cloud.y, cloud.height / 2, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.width * 0.3, cloud.y, cloud.height * 0.7, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.width * 0.6, cloud.y, cloud.height * 0.6, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.width, cloud.y, cloud.height / 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
        this.ctx.restore();
    }
    
    spawnPipe() {
        const gapY = 100 + Math.random() * (this.canvas.height - 200 - this.pipeGap);
        const pipePairId = Date.now();
        
        // Assign a random character to this pipe pair (same for top and bottom)
        const charIndex = Math.floor(Math.random() * this.pipeImages.length);
        const pipeImage = this.pipeImages[charIndex];
        
        const pipeTop = {
            x: this.canvas.width,
            y: 0,
            width: this.pipeWidth,
            height: gapY,
            id: pipePairId,
            characterIndex: charIndex,
            image: pipeImage
        };
        const pipeBottom = {
            x: this.canvas.width,
            y: gapY + this.pipeGap,
            width: this.pipeWidth,
            height: this.canvas.height - (gapY + this.pipeGap),
            id: pipePairId,
            characterIndex: charIndex,
            image: pipeImage
        };
        
        this.pipes.push(pipeTop, pipeBottom);
    }
    
    update(deltaTime) {
        if (this.gameState !== 'playing') return;
        
        // Update bird physics
        this.bird.velocity += this.gravity;
        this.bird.y += this.bird.velocity;
        
        // Update rotation based on velocity
        if (this.bird.velocity < 0) {
            this.bird.rotation = Math.max(-0.5, this.bird.rotation - 0.1);
        } else {
            this.bird.rotation = Math.min(0.5, this.bird.rotation + 0.05);
        }
        
        // Gradually increase scroll speed
        this.scrollSpeed += this.scrollSpeedIncrease;
        
        // Spawn pipes
        const currentTime = performance.now();
        if (currentTime - this.lastPipeSpawn > this.pipeSpawnInterval) {
            this.spawnPipe();
            this.lastPipeSpawn = currentTime;
        }
        
        // Update pipes
        for (let i = this.pipes.length - 1; i >= 0; i--) {
            const pipe = this.pipes[i];
            pipe.x -= this.scrollSpeed;
            
            // Remove pipes that are off screen
            if (pipe.x + pipe.width < 0) {
                this.pipes.splice(i, 1);
                continue;
            }
            
            // Check if bird passed pipe pair (for scoring)
            // Only check top pipes (even indices) to avoid double counting
            if (i % 2 === 0 && !this.passedPipes.has(pipe.id) && pipe.x + pipe.width < this.bird.x) {
                this.passedPipes.add(pipe.id);
                this.score++;
                this.updateScore();
            }
        }
        
        // Update clouds
        this.updateClouds();
        
        // Check collisions
        if (this.checkCollisions()) {
            this.gameOver();
            return;
        }
        
        // Check boundaries
        if (this.bird.y < 0 || this.bird.y + this.bird.height > this.canvas.height) {
            this.gameOver();
            return;
        }
    }
    
    checkCollisions() {
        // Check collision with pipes
        for (const pipe of this.pipes) {
            if (this.bird.x < pipe.x + pipe.width &&
                this.bird.x + this.bird.width > pipe.x &&
                this.bird.y < pipe.y + pipe.height &&
                this.bird.y + this.bird.height > pipe.y) {
                return true;
            }
        }
        return false;
    }
    
    draw() {
        // Draw sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#4A90E2');
        gradient.addColorStop(0.3, '#5BA3F5');
        gradient.addColorStop(0.6, '#87CEEB');
        gradient.addColorStop(1, '#B0E0E6');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw clouds (behind everything)
        this.drawClouds();
        
        // Draw pipes
        for (const pipe of this.pipes) {
            this.drawPipe(pipe);
        }
        
        // Draw bird
        this.drawBird();
    }
    
    drawPipe(pipe) {
        // Use the assigned character image for this pipe (static, no cycling)
        const pipeImage = pipe.image;
        
        // Calculate how many images fit in the pipe height
        const imageHeight = 40; // Approximate height of character image
        const numImages = Math.ceil(pipe.height / imageHeight);
        
        this.ctx.save();
        
        // Draw pipe segments using the same character image
        for (let i = 0; i < numImages; i++) {
            const y = pipe.y + (i * imageHeight);
            const segmentHeight = Math.min(imageHeight, pipe.height - (i * imageHeight));
            
            if (pipeImage && pipeImage.complete) {
                this.ctx.drawImage(
                    pipeImage,
                    pipe.x,
                    y,
                    pipe.width,
                    segmentHeight
                );
            } else {
                // Fallback rectangle
                this.ctx.fillStyle = '#10b981';
                this.ctx.fillRect(pipe.x, y, pipe.width, segmentHeight);
            }
        }
        
        // Add pipe border
        this.ctx.strokeStyle = '#0a5d2e';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(pipe.x, pipe.y, pipe.width, pipe.height);
        
        this.ctx.restore();
    }
    
    drawBird() {
        this.ctx.save();
        
        // Translate to bird center for rotation
        const centerX = this.bird.x + this.bird.width / 2;
        const centerY = this.bird.y + this.bird.height / 2;
        
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(this.bird.rotation);
        
        // Draw bird image
        if (this.bird.image.complete) {
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = 'rgba(99, 102, 241, 0.6)';
            this.ctx.drawImage(
                this.bird.image,
                -this.bird.width / 2,
                -this.bird.height / 2,
                this.bird.width,
                this.bird.height
            );
            this.ctx.shadowBlur = 0;
        } else {
            // Fallback rectangle
            const gradient = this.ctx.createLinearGradient(
                -this.bird.width / 2, -this.bird.height / 2,
                this.bird.width / 2, this.bird.height / 2
            );
            gradient.addColorStop(0, '#6366f1');
            gradient.addColorStop(1, '#4f46e5');
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(
                -this.bird.width / 2,
                -this.bird.height / 2,
                this.bird.width,
                this.bird.height
            );
        }
        
        this.ctx.restore();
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
        this.gameState = 'gameover';
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        this.overlayTitle.textContent = 'Game Over!';
        this.overlayMessage.innerHTML = `Final Score: <span id="finalScore">${this.score}</span>`;
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverlay.classList.add('show');
    }
    
    gameLoop() {
        if (this.gameState !== 'playing') return;
        
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;
        
        this.update(deltaTime);
        this.draw();
        
        this.animationFrame = requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    if (window.gameConfig) {
        window.flappyBirdGame = new FlappyBird();
        // Draw initial state
        window.flappyBirdGame.draw();
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (window.flappyBirdGame) {
        window.flappyBirdGame.setupCanvas();
        // Reposition bird
        window.flappyBirdGame.bird.y = Math.min(
            window.flappyBirdGame.bird.y,
            window.flappyBirdGame.canvas.height - window.flappyBirdGame.bird.height
        );
        window.flappyBirdGame.bird.y = Math.max(0, window.flappyBirdGame.bird.y);
    }
});

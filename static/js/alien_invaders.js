// Alien Invaders Game Implementation
class AlienInvaders {
    constructor() {
        this.config = window.gameConfig;
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.restartBtn = document.getElementById('restartBtn');
        this.overlayRestartBtn = document.getElementById('overlayRestartBtn');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.finalScoreElement = document.getElementById('finalScore');
        
        // Game state
        this.gameRunning = false;
        this.gameWon = false;
        this.animationFrame = null;
        this.startTime = 0;
        this.baseScore = 10000; // Base score that decreases over time
        
        // Player
        this.player = {
            x: 0,
            y: 0,
            width: 40,
            height: 40,
            speed: 5,
            image: new Image()
        };
        
        // Lasers
        this.lasers = [];
        this.laserSpeed = 8;
        this.lastShotTime = 0;
        this.shootCooldown = 150; // milliseconds between shots (auto-shooting)
        
        // Aliens
        this.aliens = [];
        this.alienRows = 4;
        this.alienCols = 8;
        this.alienWidth = 35;
        this.alienHeight = 35;
        this.alienSpacing = 10;
        this.alienSpeed = 0.5; // Base speed (will be scaled by canvas)
        this.alienDirection = 1; // 1 = right, -1 = left
        this.alienDropDistance = 20;
        this.alienImages = [];
        this.alienMoveTimer = 0;
        this.alienMoveInterval = 30; // Frames between alien movements (for consistent difficulty)
        
        // Images loaded tracking
        this.imagesLoaded = 0;
        this.totalImages = 4; // 1 player + 3 alien types
        
        // Input state
        this.keys = {
            left: false,
            right: false
        };
        
        // Hit effects
        this.hitEffects = []; // Array of hit animations
        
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
        // Make canvas responsive with taller aspect ratio for Alien Invaders
        const container = this.canvas.parentElement;
        const containerWidth = Math.min(container.clientWidth - 32, 600);
        
        this.canvas.width = containerWidth;
        this.canvas.height = Math.floor(containerWidth * 1.25); // 4:5 aspect ratio
        
        // Initialize player position (centered, near bottom)
        this.player.x = (this.canvas.width - this.player.width) / 2;
        this.player.y = this.canvas.height - this.player.height - 20;
    }
    
    loadImages() {
        // Load player image
        this.player.image.src = `${this.config.characterImagePath}${this.config.character}_head.png`;
        this.player.image.onload = () => this.imageLoaded();
        this.player.image.onerror = () => {
            console.error(`Failed to load player image: ${this.player.image.src}`);
            this.imageLoaded();
        };
        
        // Load alien images (other characters)
        this.config.otherCharacters.forEach((char, index) => {
            const img = new Image();
            img.src = `${this.config.characterImagePath}${char}_head.png`;
            img.onload = () => this.imageLoaded();
            img.onerror = () => {
                console.error(`Failed to load alien image: ${img.src}`);
                this.imageLoaded();
            };
            this.alienImages.push(img);
        });
    }
    
    imageLoaded() {
        this.imagesLoaded++;
        if (this.imagesLoaded === this.totalImages) {
            this.startGame();
        }
    }
    
    setupControls() {
        // Keyboard controls (only movement, shooting is automatic)
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            
            // Prevent default for arrow keys to stop scrolling
            if (key === 'arrowleft' || key === 'arrowright') {
                e.preventDefault();
                e.stopPropagation();
            }
            
            if (key === 'arrowleft' || key === 'a') {
                this.keys.left = true;
            } else if (key === 'arrowright' || key === 'd') {
                this.keys.right = true;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (key === 'arrowleft' || key === 'a') {
                this.keys.left = false;
            } else if (key === 'arrowright' || key === 'd') {
                this.keys.right = false;
            }
        });
        
        // Mobile controls (only movement, shooting is automatic)
        const btnLeft = document.getElementById('btnLeft');
        const btnRight = document.getElementById('btnRight');
        const btnShoot = document.getElementById('btnShoot');
        
        // Hide shoot button since we auto-shoot
        if (btnShoot) {
            btnShoot.style.display = 'none';
        }
        
        // Left button
        btnLeft.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys.left = true;
        }, { passive: false });
        btnLeft.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys.left = false;
        }, { passive: false });
        btnLeft.addEventListener('mousedown', () => {
            this.keys.left = true;
        });
        btnLeft.addEventListener('mouseup', () => {
            this.keys.left = false;
        });
        btnLeft.addEventListener('mouseleave', () => {
            this.keys.left = false;
        });
        
        // Right button
        btnRight.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys.right = true;
        }, { passive: false });
        btnRight.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys.right = false;
        }, { passive: false });
        btnRight.addEventListener('mousedown', () => {
            this.keys.right = true;
        });
        btnRight.addEventListener('mouseup', () => {
            this.keys.right = false;
        });
        btnRight.addEventListener('mouseleave', () => {
            this.keys.right = false;
        });
    }
    
    setupButtons() {
        this.restartBtn.addEventListener('click', () => this.restart());
        this.overlayRestartBtn.addEventListener('click', () => this.restart());
    }
    
    startGame() {
        this.gameRunning = true;
        this.gameWon = false;
        this.score = 0;
        this.lasers = [];
        this.hitEffects = [];
        this.alienDirection = 1;
        this.alienSpeed = 0.5;
        this.lastShotTime = 0;
        this.startTime = Date.now();
        this.alienMoveTimer = 0;
        
        this.updateScore();
        this.spawnAliens();
        this.gameOverlay.classList.remove('show');
        
        // Start game loop
        this.gameLoop();
    }
    
    restart() {
        this.gameRunning = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        this.startGame();
    }
    
    spawnAliens() {
        this.aliens = [];
        const startX = 50;
        const startY = 50;
        
        for (let row = 0; row < this.alienRows; row++) {
            for (let col = 0; col < this.alienCols; col++) {
                const x = startX + col * (this.alienWidth + this.alienSpacing);
                const y = startY + row * (this.alienHeight + this.alienSpacing);
                
                // Randomly assign one of the alien character images
                const imageIndex = Math.floor(Math.random() * this.alienImages.length);
                
                this.aliens.push({
                    x: x,
                    y: y,
                    width: this.alienWidth,
                    height: this.alienHeight,
                    imageIndex: imageIndex,
                    alive: true,
                    health: 3, // Takes 3 hits to kill
                    hitFlash: 0 // Animation counter for hit effect
                });
            }
        }
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update player movement
        if (this.keys.left && this.player.x > 0) {
            this.player.x -= this.player.speed;
        }
        if (this.keys.right && this.player.x < this.canvas.width - this.player.width) {
            this.player.x += this.player.speed;
        }
        
        // Auto-shooting (continuous)
        const currentTime = Date.now();
        if (currentTime - this.lastShotTime > this.shootCooldown) {
            this.shoot();
            this.lastShotTime = currentTime;
        }
        
        // Update lasers
        this.lasers = this.lasers.filter(laser => {
            laser.y -= this.laserSpeed;
            
            // Remove if off screen
            if (laser.y < 0) {
                return false;
            }
            
            // Check collision with aliens
            for (let i = 0; i < this.aliens.length; i++) {
                const alien = this.aliens[i];
                if (alien.alive && this.checkCollision(laser, alien)) {
                    // Hit the alien
                    alien.health--;
                    alien.hitFlash = 10; // Flash for 10 frames
                    
                    // Create hit effect
                    this.hitEffects.push({
                        x: alien.x + alien.width / 2,
                        y: alien.y + alien.height / 2,
                        life: 15,
                        maxLife: 15
                    });
                    
                    if (alien.health <= 0) {
                        alien.alive = false;
                    }
                    
                    return false; // Remove laser
                }
            }
            
            return true;
        });
        
        // Update hit effects
        this.hitEffects = this.hitEffects.filter(effect => {
            effect.life--;
            return effect.life > 0;
        });
        
        // Update alien hit flash animations
        for (const alien of this.aliens) {
            if (alien.hitFlash > 0) {
                alien.hitFlash--;
            }
        }
        
        // Update aliens movement (frame-based for consistent difficulty)
        this.alienMoveTimer++;
        if (this.alienMoveTimer >= this.alienMoveInterval) {
            this.alienMoveTimer = 0;
            
            let shouldDrop = false;
            
            // Check if any alien hit the edge
            for (const alien of this.aliens) {
                if (!alien.alive) continue;
                
                // Calculate movement distance based on canvas size for consistent difficulty
                const moveDistance = this.canvas.width * 0.01; // 1% of canvas width
                
                if ((alien.x <= 0 && this.alienDirection === -1) ||
                    (alien.x + alien.width >= this.canvas.width && this.alienDirection === 1)) {
                    shouldDrop = true;
                    break;
                }
            }
            
            if (shouldDrop) {
                this.alienDirection *= -1;
                for (const alien of this.aliens) {
                    if (alien.alive) {
                        alien.y += this.alienDropDistance;
                    }
                }
            } else {
                // Move aliens based on canvas size for consistent difficulty
                const moveDistance = this.canvas.width * 0.01;
                for (const alien of this.aliens) {
                    if (alien.alive) {
                        alien.x += moveDistance * this.alienDirection;
                    }
                }
            }
        }
        
        // Check win condition
        const aliveAliens = this.aliens.filter(a => a.alive);
        if (aliveAliens.length === 0) {
            this.gameWon = true;
            // Calculate time-based score
            const elapsedTime = Date.now() - this.startTime;
            const timeBonus = Math.max(0, this.baseScore - Math.floor(elapsedTime / 10));
            this.score = timeBonus;
            this.updateScore();
            this.gameOver('You Win!', `Final Score: ${this.score.toLocaleString()}`);
            return;
        }
        
        // Check lose conditions
        for (const alien of this.aliens) {
            if (!alien.alive) continue;
            
            // Check if alien reached player's row
            if (alien.y + alien.height >= this.player.y) {
                const elapsedTime = Date.now() - this.startTime;
                const timeBonus = Math.max(0, this.baseScore - Math.floor(elapsedTime / 10));
                this.score = timeBonus;
                this.updateScore();
                this.gameOver('Game Over!', `Aliens reached you! Final Score: ${this.score.toLocaleString()}`);
                return;
            }
            
            // Check collision with player
            if (this.checkCollision(alien, this.player)) {
                const elapsedTime = Date.now() - this.startTime;
                const timeBonus = Math.max(0, this.baseScore - Math.floor(elapsedTime / 10));
                this.score = timeBonus;
                this.updateScore();
                this.gameOver('Game Over!', `You were hit! Final Score: ${this.score.toLocaleString()}`);
                return;
            }
        }
        
        // Gradually decrease move interval (increase speed) based on remaining aliens
        const remainingRatio = aliveAliens.length / (this.alienRows * this.alienCols);
        this.alienMoveInterval = Math.max(15, 30 - (1 - remainingRatio) * 15);
    }
    
    shoot() {
        this.lasers.push({
            x: this.player.x + this.player.width / 2 - 2,
            y: this.player.y,
            width: 4,
            height: 10
        });
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#0a0e1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw stars background
        this.drawStars();
        
        // Draw aliens
        for (const alien of this.aliens) {
            if (!alien.alive) continue;
            
            // Hit flash effect
            if (alien.hitFlash > 0) {
                this.ctx.save();
                const flashIntensity = alien.hitFlash / 10;
                this.ctx.globalAlpha = 0.5 + flashIntensity * 0.5;
                this.ctx.fillStyle = '#ffffff';
                this.ctx.fillRect(alien.x - 2, alien.y - 2, alien.width + 4, alien.height + 4);
                this.ctx.globalAlpha = 1;
                this.ctx.restore();
            }
            
            // Scale effect when hit
            const scale = alien.hitFlash > 0 ? 1.1 - (alien.hitFlash / 10) * 0.1 : 1;
            const offsetX = (alien.width * (1 - scale)) / 2;
            const offsetY = (alien.height * (1 - scale)) / 2;
            
            const img = this.alienImages[alien.imageIndex];
            if (img && img.complete) {
                // Add glow effect (redder when damaged)
                this.ctx.shadowBlur = 8;
                const healthRatio = alien.health / 3;
                this.ctx.shadowColor = `rgba(236, ${72 + (1 - healthRatio) * 100}, ${153 - (1 - healthRatio) * 100}, 0.5)`;
                this.ctx.drawImage(
                    img, 
                    alien.x + offsetX, 
                    alien.y + offsetY, 
                    alien.width * scale, 
                    alien.height * scale
                );
                this.ctx.shadowBlur = 0;
            } else {
                // Fallback rectangle
                const healthRatio = alien.health / 3;
                this.ctx.fillStyle = `rgb(236, ${72 + (1 - healthRatio) * 100}, ${153 - (1 - healthRatio) * 100})`;
                this.ctx.fillRect(
                    alien.x + offsetX, 
                    alien.y + offsetY, 
                    alien.width * scale, 
                    alien.height * scale
                );
            }
            
            // Health indicator (small bars)
            const barWidth = alien.width;
            const barHeight = 3;
            const barX = alien.x;
            const barY = alien.y - 6;
            
            // Background bar
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(barX, barY, barWidth, barHeight);
            
            // Health bar
            const healthWidth = (alien.health / 3) * barWidth;
            this.ctx.fillStyle = alien.health === 3 ? '#10b981' : alien.health === 2 ? '#f59e0b' : '#ef4444';
            this.ctx.fillRect(barX, barY, healthWidth, barHeight);
        }
        
        // Draw hit effects
        for (const effect of this.hitEffects) {
            const lifeRatio = effect.life / effect.maxLife;
            const size = 20 * (1 - lifeRatio);
            const alpha = lifeRatio;
            
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(effect.x, effect.y, size, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
            this.ctx.restore();
        }
        
        // Draw lasers
        this.ctx.fillStyle = '#10b981';
        for (const laser of this.lasers) {
            this.ctx.shadowBlur = 5;
            this.ctx.shadowColor = 'rgba(16, 185, 129, 0.8)';
            this.ctx.fillRect(laser.x, laser.y, laser.width, laser.height);
            this.ctx.shadowBlur = 0;
        }
        
        // Draw player
        if (this.player.image.complete) {
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = 'rgba(99, 102, 241, 0.6)';
            this.ctx.drawImage(
                this.player.image,
                this.player.x,
                this.player.y,
                this.player.width,
                this.player.height
            );
            this.ctx.shadowBlur = 0;
        } else {
            // Fallback rectangle
            const gradient = this.ctx.createLinearGradient(
                this.player.x, this.player.y,
                this.player.x + this.player.width, this.player.y + this.player.height
            );
            gradient.addColorStop(0, '#6366f1');
            gradient.addColorStop(1, '#4f46e5');
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        }
    }
    
    drawStars() {
        // Simple starfield effect
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        for (let i = 0; i < 50; i++) {
            const x = (i * 37) % this.canvas.width;
            const y = (i * 53) % this.canvas.height;
            const size = (i % 3) + 1;
            this.ctx.fillRect(x, y, size, size);
        }
    }
    
    updateScore() {
        // Calculate current score based on time elapsed
        if (this.gameRunning) {
            const elapsedTime = Date.now() - this.startTime;
            this.score = Math.max(0, this.baseScore - Math.floor(elapsedTime / 10));
        }
        
        this.scoreElement.textContent = this.score.toLocaleString();
        // Trigger animation
        this.scoreElement.style.animation = 'none';
        setTimeout(() => {
            this.scoreElement.style.animation = '';
        }, 10);
    }
    
    gameOver(title, message) {
        this.gameRunning = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        
        this.overlayTitle.textContent = title;
        this.overlayMessage.innerHTML = message.replace(this.score, `<span id="finalScore">${this.score}</span>`);
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverlay.classList.add('show');
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        this.update();
        this.draw();
        
        this.animationFrame = requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    if (window.gameConfig) {
        window.alienInvadersGame = new AlienInvaders();
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (window.alienInvadersGame) {
        window.alienInvadersGame.setupCanvas();
        // Reposition player
        window.alienInvadersGame.player.x = Math.min(
            window.alienInvadersGame.player.x,
            window.alienInvadersGame.canvas.width - window.alienInvadersGame.player.width
        );
        window.alienInvadersGame.player.y = window.alienInvadersGame.canvas.height - window.alienInvadersGame.player.height - 20;
    }
});

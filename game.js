// ==========================================
// ARIYA GAME - LED Screen Side-Scroller
// ==========================================

// Game Configuration & Assets
const CONFIG = {
    // Canvas dimensions (LED screen resolution)
    CANVAS_WIDTH: 4640,
    CANVAS_HEIGHT: 1760,
    
    // Asset configuration (easy to swap with images later)
    ASSETS: {
        PLAYER: {
            type: 'circle',
            radius: 40,
            color: '#000000'
        },
        COIN: {
            type: 'circle',
            radius: 25,
            color: '#FFD700'
        },
        BALLOON: {
            type: 'circle',
            radius: 60,
            color: '#FF0000'
        },
        OBSTACLE: {
            width: 80,
            color: '#4A4A4A'
        }
    }
};

// Game State Machine
const GAME_STATES = {
    OPENING: 'opening',
    PLAYING: 'playing',
    GAME_OVER: 'gameover'
};

// Main Game Class
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GAME_STATES.OPENING;
        
        // Load background images (non-blocking)
        this.bgOpeningScreen = new Image();
        this.bgOpeningScreen.onload = () => {
            console.log('Opening background loaded successfully!');
        };
        this.bgOpeningScreen.onerror = () => {
            console.log('Opening background not found, using fallback gradient');
        };
        this.bgOpeningScreen.src = 'assets/Background - Leadboard.png';
        
        this.bgGameplay = new Image();
        this.bgGameplay.onload = () => {
            console.log('Gameplay background loaded successfully!');
        };
        this.bgGameplay.onerror = () => {
            console.log('Gameplay background not found, using fallback gradient');
        };
        this.bgGameplay.src = 'assets/Background.png';
        
        // Load parallax clouds layer (tileable with screen blend)
        this.cloudsLayer = new Image();
        this.cloudsLayer.onload = () => {
            console.log('Clouds layer loaded successfully!');
        };
        this.cloudsLayer.onerror = () => {
            console.log('Clouds layer not found');
        };
        this.cloudsLayer.src = 'assets/Clouds- Blending mode Screen.png';
        
        // Load parallax landscape layer (tileable)
        this.parallaxLayer = new Image();
        this.parallaxLayer.onload = () => {
            console.log('Parallax landscape layer loaded successfully!');
        };
        this.parallaxLayer.onerror = () => {
            console.log('Parallax landscape layer not found');
        };
        this.parallaxLayer.src = 'assets/Tilable Landscape.png';
        
        // Load obstacle pole images
        this.obstaclePoles = {
            bottom: [],
            top: []
        };
        
        // Load bottom poles (B_Pole_01 to B_Pole_04)
        for (let i = 1; i <= 4; i++) {
            const img = new Image();
            img.onload = () => console.log(`Bottom pole ${i} loaded`);
            img.src = `assets/Regular Poles/B_Pole_0${i}.png`;
            this.obstaclePoles.bottom.push(img);
        }
        
        // Load top poles (U_Pole_01 to U_Pole_04)
        for (let i = 1; i <= 4; i++) {
            const img = new Image();
            img.onload = () => console.log(`Top pole ${i} loaded`);
            img.src = `assets/Regular Poles/U_Pole_0${i}.png`;
            this.obstaclePoles.top.push(img);
        }
        
        // Load balloon textures
        this.balloonTextures = [];
        
        const ball1 = new Image();
        ball1.onload = () => console.log('Balloon texture 1 loaded');
        ball1.src = 'assets/ball1.png';
        this.balloonTextures.push(ball1);
        
        const ball2 = new Image();
        ball2.onload = () => console.log('Balloon texture 2 loaded');
        ball2.src = 'assets/Ball2.png';
        this.balloonTextures.push(ball2);
        
        // Load browser textures for collectibles
        this.browserTextures = {
            empty: new Image(),
            filled: []
        };
        
        this.browserTextures.empty.onload = () => console.log('Empty browser loaded');
        this.browserTextures.empty.src = 'assets/Aria Game - Websites/Empty Browser.png';
        
        // Load filled browser variations
        for (let i = 1; i <= 5; i++) {
            const img = new Image();
            img.onload = () => console.log(`Browser-${i} loaded`);
            img.src = `assets/Aria Game - Websites/Browser-${i}.png`;
            this.browserTextures.filled.push(img);
        }
        
        // Load main browser as well
        const browserMain = new Image();
        browserMain.onload = () => console.log('Browser (main) loaded');
        browserMain.src = 'assets/Aria Game - Websites/Browser.png';
        this.browserTextures.filled.push(browserMain);
        
        // Game parameters (tweakable)
        this.params = {
            gameSpeed: 6,
            gravity: 0.6,
            jumpForce: -12,
            obstacleFrequency: 0.008,
            obstacleDistance: 1200,
            obstacleWidth: 80,
            obstacleOffset: 200,
            browserFrequency: 0.008,
            browserSize: 400,
            balloonFrequency: 0.02,
            balloonSize: 80,
            balloonWindX: -0.05,
            balloonWindY: -0.02,
            balloonWindRandomness: 0.5,
            balloonRotationSpeed: 0.01,
            balloonFriction: 0.05,
            balloonAirResistance: 0.02,
            showPhysicsDebug: false,
            distanceScoreRate: 0.1,
            playerSize: 60,
            playerXPosition: 800,
            coinSize: 25,
            cloudsParallaxSpeed: 0.3,
            landscapeParallaxSpeed: 0.75,
            trailEnabled: true,
            trailLength: 20,
            trailStartOpacity: 0.8,
            trailEndOpacity: 0,
            trailStartColor: { r: 0, g: 0, b: 0 },
            trailMiddleColor: { r: 255, g: 100, b: 0 },
            trailEndColor: { r: 100, g: 100, b: 255 }
        };
        
        // Game state
        this.score = 0;
        this.distanceScore = 0;
        this.frameCount = 0;
        this.scrollOffset = 0;
        this.cloudsParallaxOffset = 0;
        this.landscapeParallaxOffset = 0;
        
        // Player
        this.player = {
            x: this.params.playerXPosition,
            y: this.canvas.height / 2,
            velocityY: 0,
            radius: CONFIG.ASSETS.PLAYER.radius,
            rotation: 0
        };
        
        // Player trail
        this.playerTrail = [];
        
        // Game entities
        this.obstacles = [];
        this.browsers = [];
        this.balloons = [];
        
        // Physics engine for balloons
        this.initPhysics();
        
        // Input handling
        this.setupInput();
        
        // Debug panel
        this.setupDebugPanel();
        
        // Leaderboard
        this.loadLeaderboard();
        this.renderLeaderboard();
        
        // Start game loop
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    initPhysics() {
        // Create Matter.js engine for balloons
        this.engine = Matter.Engine.create({
            gravity: { x: 0, y: 0 } // We'll handle gravity manually for balloons
        });
        this.world = this.engine.world;
        
        // Create boundaries (invisible walls)
        const wallOptions = { isStatic: true, render: { visible: false } };
        this.boundaries = [
            Matter.Bodies.rectangle(this.canvas.width / 2, -50, this.canvas.width, 100, wallOptions), // top
            Matter.Bodies.rectangle(this.canvas.width / 2, this.canvas.height + 50, this.canvas.width, 100, wallOptions), // bottom
        ];
        Matter.World.add(this.world, this.boundaries);
    }
    
    setupInput() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (this.state === GAME_STATES.OPENING) {
                this.startGame();
            } else if (this.state === GAME_STATES.PLAYING) {
                if (e.code === 'Space') {
                    e.preventDefault();
                    this.jump();
                }
            } else if (this.state === GAME_STATES.GAME_OVER) {
                // Handled by button
            }
            
            // Debug toggle
            if (e.code === 'KeyD') {
                this.toggleDebugPanel();
            }
        });
        
        // Mouse/Touch controls
        this.canvas.addEventListener('click', () => {
            if (this.state === GAME_STATES.OPENING) {
                this.startGame();
            } else if (this.state === GAME_STATES.PLAYING) {
                this.jump();
            }
        });
        
        // Restart buttons
        document.getElementById('restartButtonFail').addEventListener('click', () => {
            this.restart();
        });
        
        document.getElementById('restartButtonSuccess').addEventListener('click', () => {
            this.saveScore();
            this.restart();
        });
        
        // Name input
        document.getElementById('playerNameInput').addEventListener('keydown', (e) => {
            if (e.code === 'Enter') {
                this.saveScore();
                this.restart();
            }
        });
    }
    
    setupDebugPanel() {
        this.pane = new Tweakpane.Pane({
            title: 'Game Settings',
            expanded: true,
        });
        this.pane.hidden = true; // Start hidden
        
        const folder1 = this.pane.addFolder({ title: 'Movement' });
        folder1.addInput(this.params, 'gameSpeed', { min: 1, max: 20, step: 0.5, label: 'Game Speed' });
        folder1.addInput(this.params, 'gravity', { min: 0.1, max: 2, step: 0.05, label: 'Gravity' });
        folder1.addInput(this.params, 'jumpForce', { min: -25, max: -5, step: 0.5, label: 'Jump Force' });
        
        const folder2 = this.pane.addFolder({ title: 'Spawning' });
        folder2.addInput(this.params, 'obstacleFrequency', { min: 0.001, max: 0.03, step: 0.001, label: 'Obstacle Rate' });
        folder2.addInput(this.params, 'obstacleDistance', { min: 400, max: 2500, step: 50, label: 'Obstacle Distance' });
        folder2.addInput(this.params, 'obstacleWidth', { min: 20, max: 300, step: 5, label: 'Obstacle Scale' });
        folder2.addInput(this.params, 'obstacleOffset', { min: 0, max: 800, step: 10, label: 'Criss-Cross Offset' });
        folder2.addInput(this.params, 'browserFrequency', { min: 0.001, max: 0.15, step: 0.001, label: 'Browser Rate' });
        folder2.addInput(this.params, 'browserSize', { min: 50, max: 400, step: 10, label: 'Browser Size/Scale' });
        folder2.addInput(this.params, 'balloonFrequency', { min: 0.0005, max: 0.01, step: 0.0005, label: 'Balloon Rate' });
        folder2.addInput(this.params, 'balloonSize', { min: 30, max: 150, step: 5, label: 'Balloon Size' });
        
        const folder3 = this.pane.addFolder({ title: 'Balloon Physics' });
        folder3.addInput(this.params, 'balloonWindX', { min: -0.5, max: 0.5, step: 0.01, label: 'Wind Horizontal' });
        folder3.addInput(this.params, 'balloonWindY', { min: -0.5, max: 0.5, step: 0.01, label: 'Wind Vertical' });
        folder3.addInput(this.params, 'balloonWindRandomness', { min: 0, max: 2, step: 0.1, label: 'Wind Randomness' });
        folder3.addInput(this.params, 'balloonRotationSpeed', { min: 0, max: 0.05, step: 0.001, label: 'Rotation Speed' });
        folder3.addInput(this.params, 'balloonFriction', { min: 0, max: 0.2, step: 0.01, label: 'Friction' });
        folder3.addInput(this.params, 'balloonAirResistance', { min: 0, max: 0.1, step: 0.005, label: 'Air Resistance' });
        folder3.addInput(this.params, 'showPhysicsDebug', { label: 'Show Physics Bodies' });
        folder3.addInput(this.params, 'distanceScoreRate', { min: 0, max: 1, step: 0.01, label: 'Distance Score Rate' });
        
        const folder4 = this.pane.addFolder({ title: 'Character' });
        folder4.addInput(this.params, 'playerSize', { min: 10, max: 600, step: 1, label: 'Character Size' });
        folder4.addInput(this.params, 'playerXPosition', { min: 200, max: 1500, step: 10, label: 'Player X Position' });
        folder4.addInput(this.params, 'coinSize', { min: 5, max: 60, step: 1, label: 'Coin Size' });
        
        const folder6 = this.pane.addFolder({ title: 'Parallax Layers' });
        folder6.addInput(this.params, 'cloudsParallaxSpeed', { min: 0, max: 2, step: 0.05, label: 'Clouds Speed' });
        folder6.addInput(this.params, 'landscapeParallaxSpeed', { min: 0, max: 2, step: 0.05, label: 'Landscape Speed' });
        
        const folder5 = this.pane.addFolder({ title: 'Trail Effect' });
        folder5.addInput(this.params, 'trailEnabled', { label: 'Enable Trail' });
        folder5.addInput(this.params, 'trailLength', { min: 5, max: 50, step: 1, label: 'Trail Length' });
        folder5.addInput(this.params, 'trailStartOpacity', { min: 0, max: 1, step: 0.05, label: 'Start Opacity' });
        folder5.addInput(this.params, 'trailEndOpacity', { min: 0, max: 1, step: 0.05, label: 'End Opacity' });
        folder5.addInput(this.params, 'trailStartColor', { label: 'Start Color' });
        folder5.addInput(this.params, 'trailMiddleColor', { label: 'Middle Color' });
        folder5.addInput(this.params, 'trailEndColor', { label: 'End Color' });
        
        this.pane.addButton({ title: 'Reset to Defaults' }).on('click', () => {
            this.resetParams();
        });
    }
    
    toggleDebugPanel() {
        this.pane.hidden = !this.pane.hidden;
    }
    
    resetParams() {
        this.params.gameSpeed = 6;
        this.params.gravity = 0.6;
        this.params.jumpForce = -12;
        this.params.obstacleFrequency = 0.008;
        this.params.obstacleDistance = 1200;
        this.params.obstacleWidth = 80;
        this.params.obstacleOffset = 200;
        this.params.browserFrequency = 0.008;
        this.params.browserSize = 400;
        this.params.balloonFrequency = 0.02;
        this.params.balloonSize = 80;
        this.params.balloonWindX = -0.05;
        this.params.balloonWindY = -0.02;
        this.params.balloonWindRandomness = 0.5;
        this.params.balloonRotationSpeed = 0.01;
        this.params.balloonFriction = 0.05;
        this.params.balloonAirResistance = 0.02;
        this.params.showPhysicsDebug = false;
        this.params.distanceScoreRate = 0.1;
        this.params.playerSize = 60;
        this.params.playerXPosition = 800;
        this.params.coinSize = 25;
        this.params.cloudsParallaxSpeed = 0.3;
        this.params.landscapeParallaxSpeed = 0.75;
        this.params.trailEnabled = true;
        this.params.trailLength = 20;
        this.params.trailStartOpacity = 0.8;
        this.params.trailEndOpacity = 0;
        this.params.trailStartColor = { r: 0, g: 0, b: 0 };
        this.params.trailMiddleColor = { r: 255, g: 100, b: 0 };
        this.params.trailEndColor = { r: 100, g: 100, b: 255 };
        this.pane.refresh();
    }
    
    // Leaderboard Management
    loadLeaderboard() {
        const stored = localStorage.getItem('ariyaGameLeaderboard');
        this.leaderboard = stored ? JSON.parse(stored) : [];
    }
    
    saveLeaderboard() {
        localStorage.setItem('ariyaGameLeaderboard', JSON.stringify(this.leaderboard));
    }
    
    renderLeaderboard() {
        const list = document.getElementById('leaderboardList');
        list.innerHTML = '';
        
        if (this.leaderboard.length === 0) {
            list.innerHTML = '<p class="text-gray-500">No scores yet. Be the first!</p>';
            return;
        }
        
        this.leaderboard.slice(0, 10).forEach((entry, index) => {
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center px-8 py-2';
            div.innerHTML = `
                <span class="font-bold ${index < 3 ? 'text-yellow-400' : 'text-white'}">
                    ${index + 1}. ${entry.name}
                </span>
                <span class="text-yellow-400">${entry.score}</span>
            `;
            list.appendChild(div);
        });
    }
    
    isHighScore(score) {
        if (this.leaderboard.length < 10) return true;
        return score > this.leaderboard[this.leaderboard.length - 1].score;
    }
    
    saveScore() {
        const nameInput = document.getElementById('playerNameInput');
        const name = nameInput.value.trim() || 'Anonymous';
        
        this.leaderboard.push({ name, score: this.score });
        this.leaderboard.sort((a, b) => b.score - a.score);
        this.leaderboard = this.leaderboard.slice(0, 10);
        
        this.saveLeaderboard();
        this.renderLeaderboard();
        
        nameInput.value = '';
    }
    
    // Game State Management
    startGame() {
        this.state = GAME_STATES.PLAYING;
        
        // Hide opening screen
        document.getElementById('openingScreen').classList.add('hidden');
        
        // Show score display
        document.getElementById('scoreDisplay').classList.remove('hidden');
        
        // Reset game state
        this.score = 0;
        this.distanceScore = 0;
        this.frameCount = 0;
        this.scrollOffset = 0;
        this.cloudsParallaxOffset = 0;
        this.landscapeParallaxOffset = 0;
        this.player.y = this.canvas.height / 2;
        this.player.velocityY = 0;
        this.player.rotation = 0;
        this.player.radius = this.params.playerSize;
        
        // Clear obstacles and their physics bodies
        this.obstacles.forEach(obstacle => {
            if (obstacle.physicsBody) {
                Matter.World.remove(this.world, obstacle.physicsBody);
            }
        });
        this.obstacles = [];
        
        this.browsers = [];
        this.playerTrail = [];
        
        // Clear physics balloons
        this.balloons.forEach(balloon => {
            Matter.World.remove(this.world, balloon.body);
        });
        this.balloons = [];
        
        this.updateScoreDisplay();
    }
    
    gameOver() {
        this.state = GAME_STATES.GAME_OVER;
        
        // Hide score display
        document.getElementById('scoreDisplay').classList.add('hidden');
        
        // Check if high score and show appropriate screen
        if (this.isHighScore(this.score)) {
            // Show success screen (top 10)
            document.getElementById('gameOverScreenSuccess').classList.remove('hidden');
            document.getElementById('gameOverScreenFail').classList.add('hidden');
            document.getElementById('successScore').textContent = this.score;
            document.getElementById('playerNameInput').value = '';
            document.getElementById('playerNameInput').focus();
        } else {
            // Show fail screen (not in top 10)
            document.getElementById('gameOverScreenFail').classList.remove('hidden');
            document.getElementById('gameOverScreenSuccess').classList.add('hidden');
            document.getElementById('failScore').textContent = this.score;
        }
    }
    
    restart() {
        // Hide both game over screens
        document.getElementById('gameOverScreenFail').classList.add('hidden');
        document.getElementById('gameOverScreenSuccess').classList.add('hidden');
        
        // Show opening screen
        document.getElementById('openingScreen').classList.remove('hidden');
        
        this.state = GAME_STATES.OPENING;
    }
    
    // Player Controls
    jump() {
        this.player.velocityY = this.params.jumpForce;
    }
    
    // Spawning Logic
    spawnObstacle() {
        const minGap = 400;
        const maxGap = 600;
        const gap = minGap + Math.random() * (maxGap - minGap);
        const gapPosition = 200 + Math.random() * (this.canvas.height - 400);
        
        // Check if enough distance from last obstacle
        if (this.obstacles.length > 0) {
            const lastObstacle = this.obstacles[this.obstacles.length - 1];
            if (this.canvas.width - lastObstacle.x < this.params.obstacleDistance) {
                return; // Too close, don't spawn yet
            }
        }
        
        // Calculate unit size (screen height divided by 6)
        const unitSize = this.canvas.height / 6;
        
        // Calculate heights
        const topHeight = gapPosition - gap / 2;
        const bottomHeight = this.canvas.height - (gapPosition + gap / 2);
        
        // Determine which pole to use based on height (in units)
        // Pole 1 = 1 unit, Pole 2 = 2 units, Pole 3 = 3 units, Pole 4 = 4 units
        const topUnits = topHeight / unitSize;
        const bottomUnits = bottomHeight / unitSize;
        
        // Select pole index (0-3) based on units, clamped to available poles
        const topPoleIndex = Math.min(3, Math.max(0, Math.round(topUnits) - 1));
        const bottomPoleIndex = Math.min(3, Math.max(0, Math.round(bottomUnits) - 1));
        
        // Store initial width for physics body creation
        const initialWidth = this.params.obstacleWidth;
        
        // Create physics bodies for balloon collision
        // Note: Will be updated with actual rendered width after first draw
        const topBody = Matter.Bodies.rectangle(
            this.canvas.width + initialWidth / 2,
            topHeight / 2,
            initialWidth,
            topHeight,
            { 
                isStatic: true,
                restitution: 0.8, // Bouncy for balloon collisions
                friction: 0.1,
                collisionFilter: {
                    category: 0x0001, // Obstacle category
                    mask: 0xFFFF // Collides with everything
                }
            }
        );
        
        const bottomBody = Matter.Bodies.rectangle(
            this.canvas.width + this.params.obstacleOffset + initialWidth / 2,
            gapPosition + gap / 2 + bottomHeight / 2,
            initialWidth,
            bottomHeight,
            { 
                isStatic: true,
                restitution: 0.8, // Bouncy for balloon collisions
                friction: 0.1,
                collisionFilter: {
                    category: 0x0001, // Obstacle category
                    mask: 0xFFFF // Collides with everything
                }
            }
        );
        
        Matter.World.add(this.world, [topBody, bottomBody]);
        
        // Top obstacle
        this.obstacles.push({
            x: this.canvas.width,
            y: 0,
            width: this.params.obstacleWidth,
            height: topHeight,
            passed: false,
            type: 'top',
            imageIndex: topPoleIndex,
            offsetX: 0, // Top pole at base position
            physicsBody: topBody
        });
        
        // Bottom obstacle (offset horizontally for criss-cross pattern)
        this.obstacles.push({
            x: this.canvas.width + this.params.obstacleOffset,
            y: gapPosition + gap / 2,
            width: this.params.obstacleWidth,
            height: bottomHeight,
            passed: false,
            type: 'bottom',
            imageIndex: bottomPoleIndex,
            offsetX: this.params.obstacleOffset, // Bottom pole offset
            physicsBody: bottomBody
        });
    }
    
    spawnBrowser() {
        // Randomly select which filled browser will appear after collection
        const filledBrowserIndex = Math.floor(Math.random() * this.browserTextures.filled.length);
        
        // Spawn off-screen to the right (beyond canvas + browser size + buffer)
        const x = this.canvas.width + this.params.browserSize + 100;
        const y = 150 + Math.random() * (this.canvas.height - 300);
        
        this.browsers.push({
            baseX: x,        // Base position (moves with world)
            baseY: y,
            x: x,            // Final position (base + offset)
            y: y,
            offsetX: 0,      // Offset from base (for bounce)
            offsetY: 0,
            velocityX: 0,    // Bounce velocity
            velocityY: 0,
            rotation: 0,     // Rotation angle
            angularVelocity: 0, // Rotation speed
            collected: false,
            filledBrowserIndex,
            fadeProgress: 0, // 0 = empty, 1 = filled
            isFading: false,
            fadeStartTime: 0
        });
    }
    
    spawnBalloon() {
        const x = this.canvas.width + 100;
        const y = 200 + Math.random() * (this.canvas.height - 400); // Spawn in middle area
        const radius = this.params.balloonSize;
        
        // Create Matter.js body with very light properties (float-like)
        const body = Matter.Bodies.circle(x, y, radius, {
            restitution: 0.8, // Bouncy for visible collisions
            friction: this.params.balloonFriction,
            frictionAir: this.params.balloonAirResistance,
            density: 0.0001, // Very light like a balloon
            angularVelocity: (Math.random() - 0.5) * this.params.balloonRotationSpeed,
            collisionFilter: {
                category: 0x0002, // Balloon category
                mask: 0xFFFF // Collides with everything
            }
        });
        
        Matter.World.add(this.world, body);
        
        // Randomly select balloon texture (0 or 1)
        const textureIndex = Math.floor(Math.random() * 2);
        
        this.balloons.push({
            body,
            radius,
            textureIndex,
            randomWindPhase: Math.random() * Math.PI * 2 // For random wind variation
        });
        
        console.log(`Balloon spawned! Total balloons: ${this.balloons.length}`);
    }
    
    // Update Logic
    update(deltaTime) {
        if (this.state !== GAME_STATES.PLAYING) return;
        
        this.frameCount++;
        
        // Update player physics
        this.player.velocityY += this.params.gravity;
        this.player.y += this.player.velocityY;
        
        // Update player radius and X position from params
        this.player.radius = this.params.playerSize;
        this.player.x = this.params.playerXPosition;
        
        // Rotate player based on velocity
        this.player.rotation = Math.min(Math.max(this.player.velocityY * 0.05, -0.5), 0.5);
        
        // Add trail point
        if (this.params.trailEnabled) {
            this.playerTrail.push({
                x: this.player.x,
                y: this.player.y,
                age: 0
            });
        } else {
            this.playerTrail = [];
        }
        
        // Update existing trail particles (move them with world)
        this.playerTrail = this.playerTrail.filter(particle => {
            particle.x -= this.params.gameSpeed; // Move with world
            particle.age++;
            
            // Remove if too old or off screen
            return particle.age < this.params.trailLength && particle.x > -100;
        });
        
        // Check boundaries
        if (this.player.y - this.player.radius < 0 || 
            this.player.y + this.player.radius > this.canvas.height) {
            this.gameOver();
            return;
        }
        
        // Spawn obstacles
        if (Math.random() < this.params.obstacleFrequency) {
            this.spawnObstacle();
        }
        
        // Spawn browsers
        if (Math.random() < this.params.browserFrequency) {
            this.spawnBrowser();
        }
        
        // Spawn balloons
        if (Math.random() < this.params.balloonFrequency) {
            this.spawnBalloon();
        }
        
        // Update obstacles
        this.obstacles = this.obstacles.filter(obstacle => {
            obstacle.x -= this.params.gameSpeed;
            
            // Update physics body position to match rendered obstacle
            if (obstacle.physicsBody && obstacle.width && obstacle.height) {
                // Recreate physics body with correct size if this is first frame after draw
                if (!obstacle.physicsBodyUpdated) {
                    Matter.World.remove(this.world, obstacle.physicsBody);
                    
                    const centerX = obstacle.x + obstacle.width / 2;
                    const centerY = obstacle.y + obstacle.height / 2;
                    
                    obstacle.physicsBody = Matter.Bodies.rectangle(
                        centerX,
                        centerY,
                        obstacle.width,
                        obstacle.height,
                        { 
                            isStatic: true,
                            restitution: 0.8,
                            friction: 0.1,
                            collisionFilter: {
                                category: 0x0001,
                                mask: 0xFFFF
                            }
                        }
                    );
                    
                    Matter.World.add(this.world, obstacle.physicsBody);
                    obstacle.physicsBodyUpdated = true;
                } else {
                    // Just update position
                    const centerX = obstacle.x + obstacle.width / 2;
                    const centerY = obstacle.y + obstacle.height / 2;
                    
                    Matter.Body.setPosition(obstacle.physicsBody, {
                        x: centerX,
                        y: centerY
                    });
                }
            }
            
            // Award bonus points for passing obstacles
            if (!obstacle.passed && obstacle.x + obstacle.width < this.player.x) {
                obstacle.passed = true;
                // Only count once per pair (top obstacle)
                if (obstacle.type === 'top') {
                    this.distanceScore += 100; // Bonus for passing obstacle
                }
            }
            
            // Check collision
            if (this.checkObstacleCollision(obstacle)) {
                this.gameOver();
            }
            
            // Remove if off-screen
            if (obstacle.x + obstacle.width < -100) {
                // Remove physics body from world
                if (obstacle.physicsBody) {
                    Matter.World.remove(this.world, obstacle.physicsBody);
                }
                return false;
            }
            
            return true;
        });
        
        // Update browsers
        this.browsers = this.browsers.filter(browser => {
            // Move with world scroll (parallax effect - 0.9x speed)
            browser.baseX -= this.params.gameSpeed * 0.9;
            
            // Update browser physics (bounce and return) - BEFORE collision check
            if (browser.collected) {
                // Apply velocity
                browser.offsetX += browser.velocityX;
                browser.offsetY += browser.velocityY;
                browser.rotation += browser.angularVelocity;
                
                // Smooth return to original position
                const returnSpeed = 0.05; // How fast it returns (0-1)
                browser.offsetX *= (1 - returnSpeed);
                browser.offsetY *= (1 - returnSpeed);
                browser.velocityX *= 0.95; // Damping
                browser.velocityY *= 0.95; // Damping
                browser.angularVelocity *= 0.95; // Rotational damping
                browser.rotation *= 0.95; // Return to 0 rotation
            }
            
            // Calculate final position (base + offset)
            browser.x = browser.baseX + browser.offsetX;
            browser.y = browser.baseY + browser.offsetY;
            
            // Check collision with player
            if (!browser.collected && this.checkBrowserCollision(browser)) {
                browser.collected = true;
                browser.isFading = true;
                browser.fadeStartTime = this.frameCount;
                this.distanceScore += 500; // Bonus for collecting browser
                
                // Calculate bounce direction (use final position)
                const dx = this.player.x - browser.x;
                const dy = this.player.y - browser.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    // Normalize direction
                    const normalX = dx / distance;
                    const normalY = dy / distance;
                    
                    // Calculate separation needed
                    const hitboxRadius = (this.params.browserSize * 0.8) / 2;
                    const overlap = (this.player.radius + hitboxRadius) - distance;
                    
                    // Push player out to prevent penetration
                    if (overlap > 0) {
                        this.player.x += normalX * overlap;
                        this.player.y += normalY * overlap;
                    }
                    
                    // Apply bounce to player
                    const bounceStrength = 15;
                    this.player.velocityY = normalY * bounceStrength;
                    
                    // Make browser bounce away with rotation (subtle)
                    const browserBounceStrength = 3;
                    browser.velocityX = -normalX * browserBounceStrength;
                    browser.velocityY = -normalY * browserBounceStrength;
                    browser.angularVelocity = (Math.random() - 0.5) * 0.1; // Subtle spin
                }
            }
            
            // Update fade animation (0.5 seconds = 30 frames at 60fps)
            if (browser.isFading) {
                const framesSinceFade = this.frameCount - browser.fadeStartTime;
                browser.fadeProgress = Math.min(1, framesSinceFade / 30);
                
                // Remove after fade complete and off-screen
                if (browser.fadeProgress >= 1 && browser.baseX < -200) {
                    return false;
                }
            }
            
            return browser.baseX + this.params.browserSize > -200;
        });
        
        // Update balloons (physics)
        Matter.Engine.update(this.engine, deltaTime);
        
        this.balloons = this.balloons.filter(balloon => {
            // Apply gentle wind force with randomness (like slight breeze)
            const randomWindX = Math.sin(this.frameCount * 0.05 + balloon.randomWindPhase) * this.params.balloonWindRandomness;
            const randomWindY = Math.cos(this.frameCount * 0.03 + balloon.randomWindPhase) * this.params.balloonWindRandomness;
            
            Matter.Body.applyForce(balloon.body, balloon.body.position, {
                x: (this.params.balloonWindX + randomWindX * 0.01) * 0.001,
                y: (this.params.balloonWindY + randomWindY * 0.01) * 0.001
            });
            
            // Apply continuous gentle rotation
            Matter.Body.setAngularVelocity(balloon.body, balloon.body.angularVelocity * 0.99 + (Math.random() - 0.5) * this.params.balloonRotationSpeed * 0.1);
            
            // Move with game scroll
            Matter.Body.setPosition(balloon.body, {
                x: balloon.body.position.x - this.params.gameSpeed,
                y: balloon.body.position.y
            });
            
            // Check collision with player (light bounce)
            if (this.checkBalloonCollision(balloon)) {
                // Apply a gentle push
                const angle = Math.atan2(
                    balloon.body.position.y - this.player.y,
                    balloon.body.position.x - this.player.x
                );
                Matter.Body.applyForce(balloon.body, balloon.body.position, {
                    x: Math.cos(angle) * 0.02,
                    y: Math.sin(angle) * 0.02
                });
            }
            
            // Remove if off-screen (check all 4 bounds)
            const inBounds = balloon.body.position.x > -200 && 
                           balloon.body.position.x < this.canvas.width + 200 &&
                           balloon.body.position.y > -200 && 
                           balloon.body.position.y < this.canvas.height + 200;
            
            if (!inBounds) {
                Matter.World.remove(this.world, balloon.body);
            }
            
            return inBounds;
        });
        
        this.scrollOffset += this.params.gameSpeed;
        this.cloudsParallaxOffset += this.params.gameSpeed * this.params.cloudsParallaxSpeed;
        this.landscapeParallaxOffset += this.params.gameSpeed * this.params.landscapeParallaxSpeed;
        
        // Add distance-based score
        this.distanceScore += this.params.gameSpeed * this.params.distanceScoreRate;
        this.score = Math.floor(this.distanceScore);
        this.updateScoreDisplay();
    }
    
    // Collision Detection
    checkObstacleCollision(obstacle) {
        // Circle vs Rectangle collision detection
        // Find the closest point on the rectangle to the circle
        const closestX = Math.max(obstacle.x, Math.min(this.player.x, obstacle.x + obstacle.width));
        const closestY = Math.max(obstacle.y, Math.min(this.player.y, obstacle.y + obstacle.height));
        
        // Calculate distance between circle center and closest point
        const distanceX = this.player.x - closestX;
        const distanceY = this.player.y - closestY;
        const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
        
        // Collision if distance is less than radius
        return distanceSquared < (this.player.radius * this.player.radius);
    }
    
    checkBrowserCollision(browser) {
        // Use 80% of size for better collision (accounts for shadow but not too small)
        const hitboxRadius = (this.params.browserSize * 0.8) / 2;
        const dx = this.player.x - browser.x;
        const dy = this.player.y - browser.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < this.player.radius + hitboxRadius;
    }
    
    checkBalloonCollision(balloon) {
        const dx = this.player.x - balloon.body.position.x;
        const dy = this.player.y - balloon.body.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < this.player.radius + balloon.radius;
    }
    
    updateScoreDisplay() {
        document.getElementById('scoreValue').textContent = this.score;
    }
    
    // Rendering
    render() {
        const ctx = this.ctx;
        
        // Draw appropriate background based on game state
        if (this.state === GAME_STATES.OPENING && this.bgOpeningScreen.complete && this.bgOpeningScreen.naturalWidth > 0) {
            // Opening screen background image
            ctx.drawImage(this.bgOpeningScreen, 0, 0, this.canvas.width, this.canvas.height);
        } else if (this.state === GAME_STATES.PLAYING && this.bgGameplay.complete && this.bgGameplay.naturalWidth > 0) {
            // Gameplay background image
            ctx.drawImage(this.bgGameplay, 0, 0, this.canvas.width, this.canvas.height);
        } else {
            // Fallback gradient if images not loaded
            const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(0.5, '#E0F6FF');
            gradient.addColorStop(1, '#87CEEB');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        if (this.state === GAME_STATES.PLAYING) {
            // Draw parallax clouds (above background, with screen blend mode)
            this.drawCloudsParallaxLayer();
            
            // Draw parallax landscape (above clouds, below game elements)
            this.drawLandscapeParallaxLayer();
            
            // Draw balloons (background layer)
            this.drawBalloons();
            
            // Draw browsers (instead of coins)
            this.drawBrowsers();
            
            // Draw obstacles
            this.drawObstacles();
            
            // Draw player trail (behind player)
            this.drawTrail();
            
            // Draw player
            this.drawPlayer();
            
            // Draw physics debug overlay if enabled
            if (this.params.showPhysicsDebug) {
                this.drawPhysicsDebug();
            }
        } else if (this.state === GAME_STATES.OPENING) {
            // Update player radius for opening screen
            this.player.radius = this.params.playerSize;
            
            // Show player in idle position on opening screen
            ctx.save();
            ctx.translate(this.player.x, this.player.y);
            
            // Draw player as circle
            ctx.fillStyle = CONFIG.ASSETS.PLAYER.color;
            ctx.beginPath();
            ctx.arc(0, 0, this.player.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Add simple "eye" to show direction (scale with player size)
            const eyeSize = Math.max(6, this.player.radius * 0.2);
            const eyeOffset = this.player.radius * 0.25;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(eyeOffset, -eyeSize * 0.6, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }
    
    drawCloudsParallaxLayer() {
        if (!this.cloudsLayer.complete || this.cloudsLayer.naturalWidth === 0) return;
        
        const ctx = this.ctx;
        const imgWidth = this.cloudsLayer.naturalWidth;
        const imgHeight = this.cloudsLayer.naturalHeight;
        
        // Calculate scale to fit canvas height
        const scale = this.canvas.height / imgHeight;
        const scaledWidth = imgWidth * scale;
        
        // Calculate offset for seamless tiling
        const offset = this.cloudsParallaxOffset % scaledWidth;
        
        // Set blend mode to screen
        ctx.globalCompositeOperation = 'screen';
        
        // Draw tiles to cover the entire canvas width
        const tilesNeeded = Math.ceil(this.canvas.width / scaledWidth) + 2;
        
        for (let i = -1; i < tilesNeeded; i++) {
            const x = i * scaledWidth - offset;
            ctx.drawImage(
                this.cloudsLayer,
                x, 0,
                scaledWidth, this.canvas.height
            );
        }
        
        // Reset blend mode to normal
        ctx.globalCompositeOperation = 'source-over';
    }
    
    drawLandscapeParallaxLayer() {
        if (!this.parallaxLayer.complete || this.parallaxLayer.naturalWidth === 0) return;
        
        const ctx = this.ctx;
        const imgWidth = this.parallaxLayer.naturalWidth;
        const imgHeight = this.parallaxLayer.naturalHeight;
        
        // Calculate scale to fit canvas height
        const scale = this.canvas.height / imgHeight;
        const scaledWidth = imgWidth * scale;
        
        // Calculate offset for seamless tiling
        const offset = this.landscapeParallaxOffset % scaledWidth;
        
        // Draw tiles to cover the entire canvas width
        const tilesNeeded = Math.ceil(this.canvas.width / scaledWidth) + 2;
        
        for (let i = -1; i < tilesNeeded; i++) {
            const x = i * scaledWidth - offset;
            ctx.drawImage(
                this.parallaxLayer,
                x, 0,
                scaledWidth, this.canvas.height
            );
        }
    }
    
    drawClouds() {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        const cloudOffset = (this.scrollOffset * 0.3) % 800;
        
        for (let i = -1; i < 8; i++) {
            const x = i * 800 - cloudOffset;
            const y = 200 + Math.sin(i * 0.5) * 100;
            this.drawCloud(x, y, 150);
            
            const x2 = i * 900 - cloudOffset;
            const y2 = this.canvas.height - 300 + Math.cos(i * 0.7) * 80;
            this.drawCloud(x2, y2, 120);
        }
    }
    
    drawCloud(x, y, size) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.arc(x + size * 0.4, y, size * 0.4, 0, Math.PI * 2);
        ctx.arc(x + size * 0.8, y, size * 0.3, 0, Math.PI * 2);
        ctx.arc(x + size * 0.2, y - size * 0.3, size * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawPhysicsDebug() {
        const ctx = this.ctx;
        
        // Draw balloon physics bodies
        ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)';
        ctx.lineWidth = 2;
        this.balloons.forEach(balloon => {
            ctx.beginPath();
            ctx.arc(balloon.body.position.x, balloon.body.position.y, balloon.radius, 0, Math.PI * 2);
            ctx.stroke();
        });
        
        // Draw obstacle physics bodies
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.lineWidth = 3;
        this.obstacles.forEach(obstacle => {
            if (obstacle.physicsBody) {
                const pos = obstacle.physicsBody.position;
                ctx.strokeRect(
                    pos.x - obstacle.width / 2,
                    pos.y - obstacle.height / 2,
                    obstacle.width,
                    obstacle.height
                );
            }
        });
    }
    
    drawTrail() {
        if (!this.params.trailEnabled || this.playerTrail.length < 1) return;
        
        const ctx = this.ctx;
        const maxAge = this.params.trailLength;
        
        // Draw from oldest to newest (back to front)
        for (let i = 0; i < this.playerTrail.length; i++) {
            const particle = this.playerTrail[i];
            const progress = particle.age / maxAge;
            
            // Calculate opacity from start to end based on age
            const opacity = this.params.trailStartOpacity + 
                          (this.params.trailEndOpacity - this.params.trailStartOpacity) * progress;
            
            // Interpolate color through 3 colors: start -> middle -> end
            let r, g, b;
            if (progress < 0.5) {
                // First half: interpolate from start to middle
                const t = progress * 2; // 0 to 1 for first half
                r = Math.round(this.params.trailStartColor.r + 
                              (this.params.trailMiddleColor.r - this.params.trailStartColor.r) * t);
                g = Math.round(this.params.trailStartColor.g + 
                              (this.params.trailMiddleColor.g - this.params.trailStartColor.g) * t);
                b = Math.round(this.params.trailStartColor.b + 
                              (this.params.trailMiddleColor.b - this.params.trailStartColor.b) * t);
            } else {
                // Second half: interpolate from middle to end
                const t = (progress - 0.5) * 2; // 0 to 1 for second half
                r = Math.round(this.params.trailMiddleColor.r + 
                              (this.params.trailEndColor.r - this.params.trailMiddleColor.r) * t);
                g = Math.round(this.params.trailMiddleColor.g + 
                              (this.params.trailEndColor.g - this.params.trailMiddleColor.g) * t);
                b = Math.round(this.params.trailMiddleColor.b + 
                              (this.params.trailEndColor.b - this.params.trailMiddleColor.b) * t);
            }
            
            // Consistent size (same as player)
            const size = this.player.radius;
            
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawPlayer() {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(this.player.x, this.player.y);
        ctx.rotate(this.player.rotation);
        
        // Draw player as circle (can be replaced with image)
        ctx.fillStyle = CONFIG.ASSETS.PLAYER.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.player.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Add simple "eye" to show direction (scale with player size)
        const eyeSize = Math.max(6, this.player.radius * 0.2);
        const eyeOffset = this.player.radius * 0.25;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(eyeOffset, -eyeSize * 0.6, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
    
    drawObstacles() {
        const ctx = this.ctx;
        
        this.obstacles.forEach(obstacle => {
            let poleImage = null;
            
            // Get the appropriate pole image
            if (obstacle.type === 'top' && this.obstaclePoles.top[obstacle.imageIndex]) {
                poleImage = this.obstaclePoles.top[obstacle.imageIndex];
            } else if (obstacle.type === 'bottom' && this.obstaclePoles.bottom[obstacle.imageIndex]) {
                poleImage = this.obstaclePoles.bottom[obstacle.imageIndex];
            }
            
            // Draw pole image if loaded
            if (poleImage && poleImage.complete && poleImage.naturalWidth > 0) {
                const imgWidth = poleImage.naturalWidth;
                const imgHeight = poleImage.naturalHeight;
                
                // Apply consistent scale factor to all poles
                // Scale factor from params (obstacleWidth acts as scale multiplier)
                const scaleFactor = this.params.obstacleWidth / 100;
                
                // Calculate scaled dimensions maintaining aspect ratio
                const displayWidth = imgWidth * scaleFactor;
                const displayHeight = imgHeight * scaleFactor;
                
                // Update collision box based on actual rendered size
                obstacle.width = displayWidth;
                obstacle.height = displayHeight;
                
                if (obstacle.type === 'top') {
                    // Top poles: anchor to top, hang down
                    obstacle.y = 0;
                    ctx.drawImage(
                        poleImage,
                        obstacle.x, 0,
                        displayWidth, displayHeight
                    );
                } else {
                    // Bottom poles: anchor to bottom, grow up
                    obstacle.y = this.canvas.height - displayHeight;
                    ctx.drawImage(
                        poleImage,
                        obstacle.x, obstacle.y,
                        displayWidth, displayHeight
                    );
                }
            } else {
                // Fallback: draw simple rectangle if image not loaded
                obstacle.width = this.params.obstacleWidth;
                
                const grad = ctx.createLinearGradient(
                    obstacle.x, 0,
                    obstacle.x + obstacle.width, 0
                );
                grad.addColorStop(0, '#555555');
                grad.addColorStop(0.5, '#4A4A4A');
                grad.addColorStop(1, '#3A3A3A');
                
                ctx.fillStyle = grad;
                ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
                
                // Add highlight edge
                ctx.strokeStyle = '#666666';
                ctx.lineWidth = 3;
                ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            }
        });
    }
    
    drawBrowsers() {
        const ctx = this.ctx;
        
        this.browsers.forEach(browser => {
            const size = this.params.browserSize;
            
            ctx.save();
            
            // Translate to position and apply rotation
            ctx.translate(browser.x, browser.y);
            ctx.rotate(browser.rotation);
            
            // Get textures
            const emptyTexture = this.browserTextures.empty;
            const filledTexture = this.browserTextures.filled[browser.filledBrowserIndex];
            
            if (emptyTexture && emptyTexture.complete && emptyTexture.naturalWidth > 0) {
                // Draw empty browser with fading opacity
                const emptyOpacity = 1 - browser.fadeProgress;
                if (emptyOpacity > 0) {
                    ctx.globalAlpha = emptyOpacity;
                    ctx.drawImage(
                        emptyTexture,
                        -size / 2, -size / 2,
                        size, size
                    );
                }
                
                // Draw filled browser with fading in opacity
                if (browser.fadeProgress > 0 && filledTexture && filledTexture.complete && filledTexture.naturalWidth > 0) {
                    ctx.globalAlpha = browser.fadeProgress;
                    ctx.drawImage(
                        filledTexture,
                        -size / 2, -size / 2,
                        size, size
                    );
                }
                
                ctx.globalAlpha = 1; // Reset alpha
            } else {
                // Fallback: draw simple circle if textures not loaded
                ctx.fillStyle = browser.collected ? '#00FF00' : '#FFD700';
                ctx.beginPath();
                ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        });
    }
    
    drawBalloons() {
        const ctx = this.ctx;
        
        if (this.frameCount % 60 === 0 && this.balloons.length > 0) {
            console.log(`Drawing ${this.balloons.length} balloons`);
        }
        
        this.balloons.forEach(balloon => {
            const x = balloon.body.position.x;
            const y = balloon.body.position.y;
            const angle = balloon.body.angle; // Get rotation from physics
            
            // Get balloon texture
            const texture = this.balloonTextures[balloon.textureIndex];
            
            if (texture && texture.complete && texture.naturalWidth > 0) {
                // Calculate proper aspect ratio to prevent stretching
                const imgWidth = texture.naturalWidth;
                const imgHeight = texture.naturalHeight;
                const aspectRatio = imgWidth / imgHeight;
                
                // Scale based on balloon radius while maintaining aspect ratio
                let drawWidth, drawHeight;
                if (aspectRatio >= 1) {
                    // Wider than tall
                    drawWidth = balloon.radius * 2;
                    drawHeight = drawWidth / aspectRatio;
                } else {
                    // Taller than wide
                    drawHeight = balloon.radius * 2;
                    drawWidth = drawHeight * aspectRatio;
                }
                
                // Draw textured balloon with rotation
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(angle);
                
                // Draw balloon image (centered, maintaining aspect ratio)
                ctx.drawImage(
                    texture,
                    -drawWidth / 2, -drawHeight / 2,
                    drawWidth, drawHeight
                );
                
                ctx.restore();
            } else {
                // Fallback: draw colored circle if texture not loaded
                const hue = balloon.textureIndex === 0 ? 0 : 200; // Red or blue
                
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(angle);
                
                // Draw balloon with gradient
                const grad = ctx.createRadialGradient(
                    -balloon.radius * 0.3,
                    -balloon.radius * 0.3,
                    0,
                    0, 0,
                    balloon.radius
                );
                
                const baseColor = `hsl(${hue}, 80%, 50%)`;
                const lightColor = `hsl(${hue}, 80%, 70%)`;
                const darkColor = `hsl(${hue}, 80%, 40%)`;
                
                grad.addColorStop(0, lightColor);
                grad.addColorStop(0.6, baseColor);
                grad.addColorStop(1, darkColor);
                
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(0, 0, balloon.radius, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.restore();
            }
        });
    }
    
    // Main Game Loop
    gameLoop() {
        const currentTime = performance.now();
        const deltaTime = Math.min(currentTime - this.lastTime, 100); // Cap delta time
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing Ariya Game...');
    try {
        const game = new Game();
        console.log('Game initialized successfully!');
        console.log('Canvas size:', game.canvas.width, 'x', game.canvas.height);
        console.log('Press any key or click to start playing');
    } catch (error) {
        console.error('Failed to initialize game:', error);
    }
});

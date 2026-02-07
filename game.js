// ==========================================
// ARIYA GAME - LED Screen Side-Scroller
// VERSION: 2.1 - BUILD 2026-02-04-1820
// ==========================================

console.log('%c🎮 LOADING: Ariya Game v2.1 🎮', 'color: #00ff00; font-size: 20px; font-weight: bold');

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
    SETUP: 'setup',
    COUNTDOWN: 'countdown',
    COUNTDOWN_SETUP: 'countdown_setup',
    PLAYING: 'playing',
    GAME_OVER: 'gameover',
    GAME_OVER_FAIL_SETUP: 'gameover_fail_setup',
    GAME_OVER_SUCCESS_SETUP: 'gameover_success_setup',
    DESIGN_MODE: 'design_mode'
};

// Main Game Class
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GAME_STATES.OPENING;
        this.previousGameState = null;
        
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
        
        // Load countdown images
        this.countdownImages = {
            3: new Image(),
            2: new Image(),
            1: new Image()
        };
        
        this.countdownImages[3].onload = () => console.log('✓ Countdown 3 loaded');
        this.countdownImages[3].src = 'assets/CountDown_3.png';
        
        this.countdownImages[2].onload = () => console.log('✓ Countdown 2 loaded');
        this.countdownImages[2].src = 'assets/CountDown_2.png';
        
        this.countdownImages[1].onload = () => console.log('✓ Countdown 1 loaded');
        this.countdownImages[1].src = 'assets/CountDown_1.png';
        
        // Load game over reference images
        this.gameOverFailReference = new Image();
        this.gameOverFailReference.onload = () => console.log('✓ Game Over Fail reference loaded:', this.gameOverFailReference.naturalWidth, 'x', this.gameOverFailReference.naturalHeight);
        this.gameOverFailReference.onerror = () => console.error('❌ Failed to load Game Over Fail reference: assets/Try again screen reference.png');
        this.gameOverFailReference.src = 'assets/Try again screen reference.png';
        
        this.gameOverSuccessReference = new Image();
        this.gameOverSuccessReference.onload = () => console.log('✓ Game Over Success reference loaded:', this.gameOverSuccessReference.naturalWidth, 'x', this.gameOverSuccessReference.naturalHeight);
        this.gameOverSuccessReference.onerror = () => console.error('❌ Failed to load Game Over Success reference: assets/Amazing screen reference.png');
        this.gameOverSuccessReference.src = 'assets/Amazing screen reference.png';
        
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
        
        // Load balloon textures (5 colored helmets)
        this.balloonTextures = [];
        const helmetColors = ['blue', 'green', 'pink', 'red', 'yellow'];
        helmetColors.forEach(color => {
            const helmet = new Image();
            helmet.onload = () => console.log(`Balloon texture (Helmet_${color}) loaded`);
            helmet.src = `assets/Helmet_${color}.png`;
            this.balloonTextures.push(helmet);
        });
        
        // Load projectile ball textures
        this.projectileTextures = [];
        
        const ball1 = new Image();
        ball1.onload = () => console.log('Projectile ball 1 loaded');
        ball1.src = 'assets/ball1.png';
        this.projectileTextures.push(ball1);
        
        const ball2 = new Image();
        ball2.onload = () => console.log('Projectile ball 2 loaded');
        ball2.src = 'assets/Ball2.png';
        this.projectileTextures.push(ball2);
        
        // Load 5 colored helmet variants for projectiles
        helmetColors.forEach(color => {
            const helmet = new Image();
            helmet.onload = () => console.log(`Projectile Helmet_${color} loaded`);
            helmet.src = `assets/Helmet_${color}.png`;
            this.projectileTextures.push(helmet);
        });
        
        // Load browser textures for collectibles
        this.browserTextures = {
            empty: new Image(),
            filled: []
        };
        
        this.browserTextures.empty.onload = () => console.log('Empty browser loaded');
        this.browserTextures.empty.src = 'assets/Aria Game - Websites (2)/Empty Browser.png';
        
        // Load filled browser variations (no shadows version)
        for (let i = 1; i <= 6; i++) {
            const img = new Image();
            img.onload = () => console.log(`Browser_${i} loaded`);
            img.src = `assets/Aria Game - Websites (2)/Browser_${i}.png`;
            this.browserTextures.filled.push(img);
        }
        
        // Load point popup textures
        this.pointPopupTextures = {
            balloon: new Image(),
            browser: new Image()
        };
        this.pointPopupTextures.balloon.onload = () => console.log('20 points texture loaded');
        this.pointPopupTextures.balloon.src = 'assets/20_Points.png';
        this.pointPopupTextures.browser.onload = () => console.log('100 points texture loaded');
        this.pointPopupTextures.browser.src = 'assets/100_Points.png';
        
        // Load character animations as PNG sequences
        this.characterSprites = {
            idle: new Image(),
            blink: [], // Array of Image objects
            sweep: []  // Array of Image objects
        };
        
        // Load single idle frame
        this.characterSprites.idle.onload = () => {
            console.log('✓ Idle sprite loaded:', this.characterSprites.idle.naturalWidth, 'x', this.characterSprites.idle.naturalHeight);
        };
        this.characterSprites.idle.onerror = () => {
            console.error('❌ Failed to load Idle.png - using fallback circle');
        };
        this.characterSprites.idle.src = 'assets/Idle.png';
        
        // Load Blink PNG sequence (23 frames)
        const blinkFrameCount = 23;
        for (let i = 1; i <= blinkFrameCount; i++) {
            const img = new Image();
            img.onload = () => {
                if (i === 1) console.log(`✓ Blink animation loaded: ${blinkFrameCount} frames`);
            };
            img.onerror = () => {
                console.error(`❌ Failed to load BL_${i}.png`);
            };
            img.src = `assets/BL_/BL_${i}.png`;
            this.characterSprites.blink.push(img);
        }
        
        // Load Sweep PNG sequence (50 frames)
        const sweepFrameCount = 50;
        for (let i = 1; i <= sweepFrameCount; i++) {
            const img = new Image();
            img.onload = () => {
                if (i === 1) console.log(`✓ Sweep animation loaded: ${sweepFrameCount} frames`);
            };
            img.onerror = () => {
                console.error(`❌ Failed to load SW_${i}.png`);
            };
            img.src = `assets/Sweep/SW_${i}.png`;
            this.characterSprites.sweep.push(img);
        }
        
        // Character animation state
        this.characterAnimation = {
            current: 'idle', // 'idle', 'blink', 'sweep'
            frame: 0,
            frameTimer: 0,
            fps: 60,
            frameDelay: 1000 / 60 // ~16.67ms per frame at 60fps
        };
        
        // Active point popups
        this.pointPopups = [];
        
        // Game parameters (tweakable)
        this.params = {
            gameSpeed: 9,
            gravity: 0.4,
            jumpForce: -12,
            obstacleFrequency: 0.008,
            obstacleDistance: 3000,
            baseObstacleDistance: 3000, // Store the base distance
            obstacleWidth: 80,
            poleCollisionSize: 0.85,
            enableProgressiveDifficulty: true,
            difficultyMode: 'speed', // 'distance', 'speed', or 'both'
            difficultyStartScore: 2000, // Score at which difficulty starts increasing
            difficultyRate: 2.0, // How fast difficulty increases (lower = slower)
            baseGameSpeed: 9, // Store base game speed for resetting
            poleWidthScale: 0.9,
            showPoleDistance: false,
            obstacleOffset: 800,
            browserFrequency: 0.008,
            browserSize: 500,
            balloonFrequency: 0.02,
            balloonSize: 80,
            balloonWindX: -0.05,
            balloonWindY: -0.02,
            balloonWindRandomness: 0.5,
            balloonRotationSpeed: 0.01,
            balloonFriction: 0.05,
            balloonAirResistance: 0.02,
            showPhysicsDebug: false,
            showBrowserCollision: false,
            showPoleCollision: false, // Show pole collision boxes
            browserCollisionSize: 0.95,
            distanceScoreRate: 0.1,
            playerSize: 60,
            playerXPosition: 1200,
            coinSize: 25,
            cloudsParallaxSpeed: 0.3,
            landscapeParallaxSpeed: 0.75,
            trailEnabled: true,
            trailLength: 20,
            trailStartOpacity: 0.8,
            trailEndOpacity: 0,
            trailStartColor: { r: 0, g: 0, b: 0 },
            trailMiddleColor: { r: 96, g: 197, b: 255 },
            trailEndColor: { r: 180, g: 255, b: 68 },
            // UI Debug
            showReferenceImage: false,
            referenceOpacity: 0.5,
            leaderboardScale: 2.0,
            leaderboardDistance: 650,
            leaderboardBoxHeight: 95,
            leaderboardBoxGap: 13,
            leaderboardCornerRadius: 14,
            leaderboardBadgeRadius: 6,
            leaderboardFontSize: 22.1,
            subtitleFontSize: 57.14,
            actionBarScale: 0.9,
            actionBarYPosition: 120,
            showGrid: false,
            
            // Score box parameters
            scoreBoxX: 20,
            scoreBoxY: 240,
            scoreBoxScale: 1.0,
            
            // Game over fail screen parameters
            gameoverFailScale: 1.0,
            showGameOverFailReference: false,
            gameoverFailReferenceOpacity: 0.5,
            
            // Game over success screen parameters
            gameoverSuccessScale: 1.0,
            showGameOverSuccessReference: false,
            gameoverSuccessReferenceOpacity: 0.5,
            
            // Countdown gradient circle parameters
            countdownGradientScale: 0.82,
            countdownGradientX: -14,
            countdownGradientY: 0,
            countdownGradientStartPoint: 0.50,
            countdownGradientEndPoint: 1.00,
            
            // Projectile ball parameters
            projectileSpeed: 22.0,
            projectileSpawnRate: 0.020,
            projectileSize: 150,
            projectileGravity: 0.30,
            projectileArcRandomness: 0.30,
            
            // Score popup parameters
            popupMovementDistance: 80
        };
        
        // Game state
        this.score = 0;
        this.distanceScore = 0;
        this.frameCount = 0;
        this.scrollOffset = 0;
        this.cloudsParallaxOffset = 0;
        this.landscapeParallaxOffset = 0;
        
        // Countdown timer
        this.countdownValue = 3; // Start from 3
        this.countdownFrame = 0;
        this.countdownFramesPerNumber = 60; // 1 second at 60fps
        
        // Countdown animation effects
        this.layerFadeAlpha = 0; // 0 = invisible, 1 = fully visible
        this.characterEntryProgress = 0; // 0 = not entered, 1 = fully entered
        this.characterEntryStartY = this.canvas.height + 200; // Character starts below screen
        this.overshootDamping = 12; // Higher = smoother/less overshoot (default: 12)
        this.overshootOscillations = 1.5; // Number of back-and-forth motions (default: 1.5)
        this.overshootAmplitude = 0.1; // How far it overshoots (0-1, lower = less overshoot, default: 0.1)
        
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
        this.projectiles = []; // Flying balls with catapult trajectory
        
        // Physics engine for balloons
        this.initPhysics();
        
        // Input handling
        this.setupInput();
        
        // Debug panel
        this.setupDebugPanel();
        
        // Leaderboard
        this.loadLeaderboard();
        this.renderLeaderboard();
        
        // Setup UI scaling
        this.updateUIScale();
        this.updateLeaderboardStyle();
        this.updateScoreBoxStyle();
        this.updateGameOverStyle();
        window.addEventListener('resize', () => this.updateUIScale());
        
        // Start game loop
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    updateUIScale() {
        // Calculate how much the canvas is scaled in the viewport
        const canvasRect = this.canvas.getBoundingClientRect();
        const scaleX = canvasRect.width / this.canvas.width;
        const scaleY = canvasRect.height / this.canvas.height;
        const scale = Math.min(scaleX, scaleY);
        
        // Apply scale to UI overlays
        document.documentElement.style.setProperty('--ui-scale', scale);
    }
    
    updateLeaderboardStyle() {
        // Update leaderboard columns scale and gap
        document.documentElement.style.setProperty('--leaderboard-scale', this.params.leaderboardScale);
        document.documentElement.style.setProperty('--leaderboard-gap', this.params.leaderboardDistance + 'px');
        document.documentElement.style.setProperty('--leaderboard-box-height', this.params.leaderboardBoxHeight + 'px');
        document.documentElement.style.setProperty('--leaderboard-box-gap', this.params.leaderboardBoxGap + 'px');
        document.documentElement.style.setProperty('--leaderboard-corner-radius', this.params.leaderboardCornerRadius + 'px');
        document.documentElement.style.setProperty('--leaderboard-badge-radius', this.params.leaderboardBadgeRadius + 'px');
        document.documentElement.style.setProperty('--leaderboard-font-size', this.params.leaderboardFontSize + 'px');
        document.documentElement.style.setProperty('--subtitle-font-size', this.params.subtitleFontSize + 'px');
        document.documentElement.style.setProperty('--action-bar-scale', this.params.actionBarScale);
        document.documentElement.style.setProperty('--action-bar-y-position', this.params.actionBarYPosition + 'px');
        
        // Update reference overlay visibility and opacity
        const refOverlay = document.getElementById('referenceOverlay');
        const refOverlayImg = document.getElementById('referenceOverlayImg');
        if (refOverlay && refOverlayImg) {
            // Switch reference image based on game state
            if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.COUNTDOWN || 
                this.state === GAME_STATES.COUNTDOWN_SETUP ||
                this.state === GAME_STATES.DESIGN_MODE ||
                (this.state === GAME_STATES.SETUP && this.previousGameState === GAME_STATES.PLAYING)) {
                // Use gameplay reference
                refOverlayImg.src = 'assets/reference_2.png';
            } else {
                // Use opening screen reference
                refOverlayImg.src = 'assets/reference.png';
            }
            
            if (this.params.showReferenceImage) {
                refOverlay.classList.add('visible');
                refOverlay.style.opacity = this.params.referenceOpacity;
            } else {
                refOverlay.classList.remove('visible');
            }
        }
    }
    
    updateScoreBoxStyle() {
        // Update score box position and scale
        document.documentElement.style.setProperty('--score-box-x', this.params.scoreBoxX + 'px');
        document.documentElement.style.setProperty('--score-box-y', this.params.scoreBoxY + 'px');
        document.documentElement.style.setProperty('--score-box-scale', this.params.scoreBoxScale);
    }
    
    updateGameOverStyle() {
        // Update game over screen scales
        document.documentElement.style.setProperty('--gameover-fail-scale', this.params.gameoverFailScale);
        document.documentElement.style.setProperty('--gameover-success-scale', this.params.gameoverSuccessScale);
    }
    
    initPhysics() {
        // Create Matter.js engine for balloons
        this.engine = Matter.Engine.create({
            gravity: { x: 0, y: 0 } // We'll handle gravity manually for balloons
        });
        this.world = this.engine.world;
        
        // Add collision event listener for balloon rotation on impact
        Matter.Events.on(this.engine, 'collisionStart', (event) => {
            event.pairs.forEach((pair) => {
                // Check if either body is a balloon
                const balloonBody = this.balloons.find(b => b.body === pair.bodyA || b.body === pair.bodyB);
                if (balloonBody) {
                    // Apply spin based on collision impact
                    const impactForce = pair.collision.depth;
                    const spinStrength = (Math.random() - 0.5) * impactForce * 0.1;
                    Matter.Body.setAngularVelocity(balloonBody.body, balloonBody.body.angularVelocity + spinStrength);
                }
            });
        });
        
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
            // Setup mode toggle (S key) - works in multiple states
            if (e.code === 'KeyS') {
                if (this.state === GAME_STATES.OPENING) {
                    this.state = GAME_STATES.SETUP;
                    console.log('🔧 SETUP MODE activated (Opening) - Press S to exit, D for debug panel');
                } else if (this.state === GAME_STATES.SETUP) {
                    this.state = GAME_STATES.OPENING;
                    console.log('✓ Returned to OPENING screen');
                } else if (this.state === GAME_STATES.PLAYING) {
                    this.state = GAME_STATES.DESIGN_MODE;
                    this.previousGameState = GAME_STATES.PLAYING;
                    console.log('🎨 DESIGN MODE activated - All game elements visible for adjustment. Press S to exit, D for debug panel');
                } else if (this.state === GAME_STATES.DESIGN_MODE) {
                    this.state = GAME_STATES.PLAYING;
                    this.previousGameState = null;
                    console.log('✓ Returned to PLAYING state');
                } else if (this.state === GAME_STATES.GAME_OVER) {
                    // Check which game over screen is visible
                    const failScreen = document.getElementById('gameOverScreenFail');
                    const successScreen = document.getElementById('gameOverScreenSuccess');
                    
                    if (!failScreen.classList.contains('hidden')) {
                        this.state = GAME_STATES.GAME_OVER_FAIL_SETUP;
                        console.log('🔧 SETUP MODE activated (Fail Screen) - Press S to exit, D for debug panel');
                    } else if (!successScreen.classList.contains('hidden')) {
                        this.state = GAME_STATES.GAME_OVER_SUCCESS_SETUP;
                        console.log('🔧 SETUP MODE activated (Success Screen) - Press S to exit, D for debug panel');
                    } else {
                        // No screen is visible, show fail screen by default
                        failScreen.classList.remove('hidden');
                        successScreen.classList.add('hidden');
                        this.state = GAME_STATES.GAME_OVER_FAIL_SETUP;
                        console.log('🔧 SETUP MODE activated (Fail Screen) - Press S to exit, D for debug panel');
                    }
                } else if (this.state === GAME_STATES.GAME_OVER_FAIL_SETUP) {
                    this.state = GAME_STATES.GAME_OVER;
                    console.log('✓ Returned to GAME OVER screen');
                } else if (this.state === GAME_STATES.GAME_OVER_SUCCESS_SETUP) {
                    this.state = GAME_STATES.GAME_OVER;
                    console.log('✓ Returned to GAME OVER screen');
                } else if (this.state === GAME_STATES.COUNTDOWN) {
                    this.state = GAME_STATES.COUNTDOWN_SETUP;
                    console.log('🔧 COUNTDOWN SETUP MODE activated - Press S to exit, D for debug panel');
                } else if (this.state === GAME_STATES.COUNTDOWN_SETUP) {
                    this.state = GAME_STATES.COUNTDOWN;
                    console.log('✓ Returned to COUNTDOWN');
                }
                // Update reference image when switching states
                this.updateLeaderboardStyle();
                return;
            }
            
            // Debug panel toggle (D key)
            if (e.code === 'KeyD') {
                this.toggleDebugPanel();
                return;
            }
            
            // Toggle between game over setup screens (F key)
            if (e.code === 'KeyF') {
                if (this.state === GAME_STATES.GAME_OVER_FAIL_SETUP) {
                    this.state = GAME_STATES.GAME_OVER_SUCCESS_SETUP;
                    document.getElementById('gameOverScreenFail').classList.add('hidden');
                    document.getElementById('gameOverScreenSuccess').classList.remove('hidden');
                    document.getElementById('successScore').textContent = this.score;
                    console.log('🔧 Switched to SUCCESS SETUP MODE');
                } else if (this.state === GAME_STATES.GAME_OVER_SUCCESS_SETUP) {
                    this.state = GAME_STATES.GAME_OVER_FAIL_SETUP;
                    document.getElementById('gameOverScreenSuccess').classList.add('hidden');
                    document.getElementById('gameOverScreenFail').classList.remove('hidden');
                    document.getElementById('failScore').textContent = this.score;
                    console.log('🔧 Switched to FAIL SETUP MODE');
                }
                return;
            }
            
            // Game state handlers
            if (this.state === GAME_STATES.OPENING) {
                this.startGame();
            } else if (this.state === GAME_STATES.SETUP) {
                // In setup mode, don't start the game
                // Only S and D keys work here
            } else if (this.state === GAME_STATES.PLAYING) {
                if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') {
                    e.preventDefault();
                    this.jump();
                }
            } else if (this.state === GAME_STATES.GAME_OVER) {
                // Space, Enter, or Return to restart
                if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') {
                    e.preventDefault();
                    // Check which screen is visible
                    const successScreen = document.getElementById('gameOverScreenSuccess');
                    const inputField = document.getElementById('playerNameInput');
                    
                    // Don't restart if user is typing in the input field
                    if (document.activeElement === inputField) {
                        return;
                    }
                    
                    if (!successScreen.classList.contains('hidden')) {
                        // Success screen - save score first
                        this.saveScore();
                    }
                    this.fadeToOpening();
                }
            } else if (this.state === GAME_STATES.GAME_OVER_FAIL_SETUP || 
                       this.state === GAME_STATES.GAME_OVER_SUCCESS_SETUP) {
                // In game over setup modes, don't handle Space/Enter
                // Only S, D, and F keys work here
            }
        });
        
        // Mouse/Touch controls
        this.canvas.addEventListener('click', () => {
            if (this.state === GAME_STATES.OPENING) {
                this.startGame();
            } else if (this.state === GAME_STATES.SETUP) {
                // In setup mode, clicking doesn't start the game
            } else if (this.state === GAME_STATES.PLAYING) {
                this.jump();
            }
        });
        
        // Restart buttons
        // Name input - Enter key handler
        document.getElementById('playerNameInput').addEventListener('keydown', (e) => {
            if (e.code === 'Enter' || e.code === 'NumpadEnter') {
                e.preventDefault();
                e.stopPropagation();
                console.log('💾 Saving score and restarting...');
                this.saveScore();
                this.fadeToOpening();
            }
        });
        
        // Click handlers for game over screens to restart
        document.getElementById('gameOverScreenFail').addEventListener('click', () => {
            if (this.state === GAME_STATES.GAME_OVER) {
                this.fadeToOpening();
            }
        });
        
        document.getElementById('gameOverScreenSuccess').addEventListener('click', (e) => {
            // Only restart if NOT clicking on the input
            if (this.state === GAME_STATES.GAME_OVER && e.target.id !== 'playerNameInput') {
                this.saveScore();
                this.fadeToOpening();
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
        
        const folder2 = this.pane.addFolder({ title: 'Obstacles & Spawning' });
        folder2.addInput(this.params, 'obstacleDistance', { min: 400, max: 5000, step: 50, label: 'Obstacle Distance' }).on('change', (ev) => {
            // Update base distance when manually adjusted
            this.params.baseObstacleDistance = ev.value;
        });
        folder2.addInput(this.params, 'poleWidthScale', { min: 0.5, max: 2.0, step: 0.05, label: 'Pole Size' });
        folder2.addInput(this.params, 'showPoleDistance', { label: 'Show Pole Distance Debug' });
        folder2.addInput(this.params, 'browserSize', { min: 50, max: 600, step: 10, label: 'Browser Size' });
        folder2.addInput(this.params, 'balloonSize', { min: 30, max: 150, step: 5, label: 'Balloon Size' });
        
        const difficultyFolder = this.pane.addFolder({ title: 'Difficulty Settings' });
        difficultyFolder.addInput(this.params, 'enableProgressiveDifficulty', { label: 'Progressive Difficulty' });
        difficultyFolder.addInput(this.params, 'difficultyMode', { 
            options: { Distance: 'distance', Speed: 'speed', Both: 'both' },
            label: 'Difficulty Mode' 
        });
        difficultyFolder.addInput(this.params, 'difficultyStartScore', { min: 500, max: 5000, step: 100, label: 'Start Difficulty at Score' });
        difficultyFolder.addInput(this.params, 'difficultyRate', { min: 0.1, max: 3.0, step: 0.1, label: 'Difficulty Rate' });
        
        const collisionFolder = this.pane.addFolder({ title: 'Collision & Debug', expanded: false });
        collisionFolder.addInput(this.params, 'poleCollisionSize', { min: 0.3, max: 1.0, step: 0.05, label: 'Pole Collision Size' });
        collisionFolder.addInput(this.params, 'browserCollisionSize', { min: 0.3, max: 1.0, step: 0.05, label: 'Browser Collision Size' });
        collisionFolder.addInput(this.params, 'showPoleCollision', { label: 'Show Pole Collision' });
        collisionFolder.addInput(this.params, 'showBrowserCollision', { label: 'Show Browser Collision' });
        collisionFolder.addInput(this.params, 'showPhysicsDebug', { label: 'Show Physics Bodies' });
        
        const folder4 = this.pane.addFolder({ title: 'Character' });
        folder4.addInput(this.params, 'playerSize', { min: 10, max: 600, step: 1, label: 'Character Size' });
        folder4.addInput(this.params, 'playerXPosition', { min: 200, max: 1500, step: 10, label: 'Player X Position' });
        folder4.addInput(this.characterAnimation, 'fps', { min: 10, max: 120, step: 1, label: 'Animation FPS' }).on('change', (ev) => {
            // Update frame delay when FPS changes
            this.characterAnimation.frameDelay = 1000 / ev.value;
        });
        
        const entryFolder = this.pane.addFolder({ title: 'Character Entry Animation', expanded: false });
        entryFolder.addInput(this, 'overshootAmplitude', { min: 0.05, max: 1.0, step: 0.05, label: 'Overshoot Amplitude' });
        entryFolder.addInput(this, 'overshootDamping', { min: 5, max: 20, step: 0.5, label: 'Overshoot Damping' });
        entryFolder.addInput(this, 'overshootOscillations', { min: 0.5, max: 4, step: 0.1, label: 'Overshoot Frequency' });
        
        const countdownFolder = this.pane.addFolder({ title: 'Countdown Gradient Circle', expanded: false });
        countdownFolder.addInput(this.params, 'countdownGradientScale', { min: 0.1, max: 3.0, step: 0.01, label: 'Scale' });
        countdownFolder.addInput(this.params, 'countdownGradientX', { min: -2000, max: 2000, step: 1, label: 'X Position' });
        countdownFolder.addInput(this.params, 'countdownGradientY', { min: -2000, max: 2000, step: 1, label: 'Y Position' });
        countdownFolder.addInput(this.params, 'countdownGradientStartPoint', { min: 0.0, max: 1.0, step: 0.01, label: 'Gradient Start' });
        countdownFolder.addInput(this.params, 'countdownGradientEndPoint', { min: 0.0, max: 1.0, step: 0.01, label: 'Gradient End' });
        
        const projectileFolder = this.pane.addFolder({ title: 'Projectile Balls', expanded: true });
        projectileFolder.addInput(this.params, 'projectileSpeed', { min: 1, max: 50, step: 0.5, label: 'Speed' });
        projectileFolder.addInput(this.params, 'projectileSpawnRate', { min: 0, max: 0.05, step: 0.001, label: 'Spawn Rate' });
        projectileFolder.addInput(this.params, 'projectileSize', { min: 50, max: 300, step: 10, label: 'Size' });
        projectileFolder.addInput(this.params, 'projectileGravity', { min: 0.1, max: 1.0, step: 0.05, label: 'Gravity' });
        projectileFolder.addInput(this.params, 'projectileArcRandomness', { min: 0, max: 1, step: 0.05, label: 'Arc Randomness' });
        
        const popupFolder = this.pane.addFolder({ title: 'Score Popup Animation', expanded: false });
        popupFolder.addInput(this.params, 'popupMovementDistance', { min: 20, max: 200, step: 5, label: 'Movement Distance' });
        
        const folder6 = this.pane.addFolder({ title: 'Parallax Layers' });
        folder6.addInput(this.params, 'cloudsParallaxSpeed', { min: 0, max: 2, step: 0.05, label: 'Clouds Speed' });
        folder6.addInput(this.params, 'landscapeParallaxSpeed', { min: 0, max: 2, step: 0.05, label: 'Landscape Speed' });
        
        const folder5 = this.pane.addFolder({ title: 'Trail Effect', expanded: false });
        folder5.addInput(this.params, 'trailEnabled', { label: 'Enable Trail' });
        folder5.addInput(this.params, 'trailLength', { min: 5, max: 50, step: 1, label: 'Trail Length' });
        folder5.addInput(this.params, 'trailStartColor', { label: 'Start Color', picker: 'inline' });
        folder5.addInput(this.params, 'trailMiddleColor', { label: 'Middle Color', picker: 'inline' });
        folder5.addInput(this.params, 'trailEndColor', { label: 'End Color', picker: 'inline' });
        
        const folder7 = this.pane.addFolder({ title: 'Opening Screen UI', expanded: false });
        folder7.addInput(this.params, 'showReferenceImage', { label: 'Show Reference Image' }).on('change', () => this.updateLeaderboardStyle());
        folder7.addInput(this.params, 'referenceOpacity', { min: 0, max: 1, step: 0.05, label: 'Reference Opacity' }).on('change', () => this.updateLeaderboardStyle());
        folder7.addInput(this.params, 'showGrid', { label: 'Show Grid' });
        folder7.addInput(this.params, 'leaderboardScale', { min: 0.5, max: 2.0, step: 0.05, label: 'Leaderboard Scale' }).on('change', () => this.updateLeaderboardStyle());
        folder7.addInput(this.params, 'leaderboardDistance', { min: 0, max: 1500, step: 10, label: 'Leaderboard Distance' }).on('change', () => this.updateLeaderboardStyle());
        folder7.addInput(this.params, 'actionBarScale', { min: 0.5, max: 3.0, step: 0.1, label: 'Action Bar Scale' }).on('change', () => this.updateLeaderboardStyle());
        folder7.addInput(this.params, 'actionBarYPosition', { min: -500, max: 500, step: 10, label: 'Action Bar Y Position' }).on('change', () => this.updateLeaderboardStyle());
        
        const folder8 = this.pane.addFolder({ title: 'Gameplay UI', expanded: false });
        folder8.addInput(this.params, 'scoreBoxX', { min: 0, max: 500, step: 5, label: 'Score Box X' }).on('change', () => this.updateScoreBoxStyle());
        folder8.addInput(this.params, 'scoreBoxY', { min: 0, max: 500, step: 5, label: 'Score Box Y' }).on('change', () => this.updateScoreBoxStyle());
        folder8.addInput(this.params, 'scoreBoxScale', { min: 0.5, max: 2.0, step: 0.1, label: 'Score Box Scale' }).on('change', () => this.updateScoreBoxStyle());
        
        const folder9 = this.pane.addFolder({ title: 'Game Over Screens', expanded: false });
        folder9.addInput(this.params, 'gameoverFailScale', { min: 0.5, max: 2.0, step: 0.05, label: 'Fail Screen Scale' }).on('change', () => this.updateGameOverStyle());
        folder9.addInput(this.params, 'showGameOverFailReference', { label: 'Show Fail Reference' });
        folder9.addInput(this.params, 'gameoverFailReferenceOpacity', { min: 0, max: 1, step: 0.05, label: 'Fail Reference Opacity' });
        folder9.addInput(this.params, 'gameoverSuccessScale', { min: 0.5, max: 2.0, step: 0.05, label: 'Success Screen Scale' }).on('change', () => this.updateGameOverStyle());
        folder9.addInput(this.params, 'showGameOverSuccessReference', { label: 'Show Success Reference' });
        folder9.addInput(this.params, 'gameoverSuccessReferenceOpacity', { min: 0, max: 1, step: 0.05, label: 'Success Reference Opacity' });
        
        this.pane.addButton({ title: 'Reset to Defaults' }).on('click', () => {
            this.resetParams();
        });
    }
    
    toggleDebugPanel() {
        this.pane.hidden = !this.pane.hidden;
    }
    
    resetParams() {
        this.params.gameSpeed = 6;
        this.params.gravity = 0.4;
        this.params.jumpForce = -12;
        this.params.obstacleFrequency = 0.008;
        this.params.obstacleDistance = 1200;
        this.params.baseObstacleDistance = 1200;
        this.params.obstacleWidth = 80;
        this.params.obstacleOffset = 800;
        this.params.enableProgressiveDifficulty = true;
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
        this.params.playerXPosition = 1200;
        this.params.coinSize = 25;
        this.params.cloudsParallaxSpeed = 0.3;
        this.params.landscapeParallaxSpeed = 0.75;
        this.params.trailEnabled = true;
        this.params.trailLength = 20;
        this.params.trailStartOpacity = 0.8;
        this.params.trailEndOpacity = 0;
        this.params.trailStartColor = { r: 0, g: 0, b: 0 };
        this.params.trailMiddleColor = { r: 96, g: 197, b: 255 };
        this.params.trailEndColor = { r: 180, g: 255, b: 68 };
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
        const leftList = document.getElementById('leaderboardLeft');
        const rightList = document.getElementById('leaderboardRight');
        
        if (!leftList || !rightList) return;
        
        leftList.innerHTML = '';
        rightList.innerHTML = '';
        
        if (this.leaderboard.length === 0) {
            leftList.innerHTML = '<p style="color: #666; text-align: center;">No scores yet.<br>Be the first!</p>';
            return;
        }
        
        this.leaderboard.slice(0, 10).forEach((entry, index) => {
            const div = document.createElement('div');
            div.className = 'leaderboard-entry';
            div.innerHTML = `
                <div class="leaderboard-badge">${String(index + 1).padStart(2, '0')}</div>
                <div class="leaderboard-name">${entry.name}</div>
                <div class="leaderboard-score"><span class="leaderboard-score-text">${entry.score}</span></div>
            `;
            
            // Add to left column (01-05) or right column (06-10)
            if (index < 5) {
                leftList.appendChild(div);
            } else {
                rightList.appendChild(div);
            }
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
        this.state = GAME_STATES.COUNTDOWN;
        
        // Hide opening screen
        document.getElementById('openingScreen').classList.add('hidden');
        
        // Show score display
        document.getElementById('scoreDisplay').classList.remove('hidden');
        
        // Update reference image for gameplay
        this.updateLeaderboardStyle();
        
        // Reset countdown
        this.countdownValue = 3;
        this.countdownFrame = 0;
        
        // Reset countdown animation effects
        this.layerFadeAlpha = 0;
        this.characterEntryProgress = 0;
        this.characterEntryStartY = this.canvas.height + 200; // Below screen
        
        // Reset game state
        this.score = 0;
        this.distanceScore = 0;
        this.frameCount = 0;
        this.scrollOffset = 0;
        
        // Reset obstacle distance and game speed to base values (don't let progressive difficulty carry over)
        this.params.obstacleDistance = this.params.baseObstacleDistance;
        this.params.gameSpeed = this.params.baseGameSpeed;
        
        console.log(`🎮 Game Starting! Distance: ${this.params.obstacleDistance}, Speed: ${this.params.gameSpeed}`);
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
        this.projectiles = [];
        
        // Clear point popups
        this.pointPopups = [];
        
        // Reset character animation to idle
        this.characterAnimation.current = 'idle';
        this.characterAnimation.frame = 0;
        this.characterAnimation.frameTimer = 0;
        
        this.updateScoreDisplay();
    }
    
    gameOver() {
        this.state = GAME_STATES.GAME_OVER;
        
        // Hide score display
        document.getElementById('scoreDisplay').classList.add('hidden');
        
        // Wait 0.5 seconds before showing game over screen
        setTimeout(() => {
            // Check if still in game over state (user might have restarted)
            if (this.state !== GAME_STATES.GAME_OVER) return;
            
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
        }, 500); // 500ms = 0.5 seconds
    }
    
    restart() {
        // Hide both game over screens
        document.getElementById('gameOverScreenFail').classList.add('hidden');
        document.getElementById('gameOverScreenSuccess').classList.add('hidden');
        
        // Show opening screen
        document.getElementById('openingScreen').classList.remove('hidden');
        
        // Hide score display
        document.getElementById('scoreDisplay').classList.add('hidden');
        
        this.state = GAME_STATES.OPENING;
        
        // CRITICAL: Reset obstacle distance and game speed to base IMMEDIATELY
        this.params.obstacleDistance = this.params.baseObstacleDistance;
        this.params.gameSpeed = this.params.baseGameSpeed;
        console.log(`🔄 RESTART: Reset distance to ${this.params.baseObstacleDistance}, speed to ${this.params.baseGameSpeed}`);
        
        // Clear ALL obstacles and physics bodies from previous game
        this.obstacles.forEach(obstacle => {
            if (obstacle.physicsBody) {
                Matter.World.remove(this.world, obstacle.physicsBody);
            }
        });
        this.obstacles = [];
        console.log(`🔄 RESTART: Cleared all obstacles`);
        
        // Clear all browsers
        this.browsers.forEach(browser => {
            if (browser.physicsBody) {
                Matter.World.remove(this.world, browser.physicsBody);
            }
        });
        this.browsers = [];
        
        // Clear all balloons
        this.balloons = [];
        this.projectiles = [];
        
        // Clear point popups
        this.pointPopups = [];
        
        // Reset character animation to idle
        this.characterAnimation.current = 'idle';
        this.characterAnimation.frame = 0;
        this.characterAnimation.frameTimer = 0;
        
        // Reset difficulty log counter
        this._difficultyLogCount = 0;
        this._spawnDistanceLogCount = 0;
        
        // Reset score
        this.score = 0;
        this.distanceScore = 0;
        
        // Update reference image back to opening screen
        this.updateLeaderboardStyle();
    }
    
    fadeToOpening() {
        // Fade out game over screen
        const failScreen = document.getElementById('gameOverScreenFail');
        const successScreen = document.getElementById('gameOverScreenSuccess');
        
        const activeScreen = !failScreen.classList.contains('hidden') ? failScreen : successScreen;
        
        // Add fade out class
        activeScreen.style.transition = 'opacity 0.5s';
        activeScreen.style.opacity = '0';
        
        // After fade completes, restart
        setTimeout(() => {
            activeScreen.style.opacity = '1';
            activeScreen.style.transition = '';
            this.restart();
        }, 500);
    }
    
    // Player Controls
    jump() {
        this.player.velocityY = this.params.jumpForce;
    }
    
    // Spawning Logic
    spawnObstacle() {
        try {
        const minGap = 400;
        const maxGap = 600;
        const gap = minGap + Math.random() * (maxGap - minGap);
        const gapPosition = 200 + Math.random() * (this.canvas.height - 400);
        
        // Check if enough distance from last TOP obstacle (for even spacing)
        if (this.obstacles.length > 0) {
            // Find the last TOP obstacle (bottom obstacles are offset, so check top for distance)
            let lastTopObstacle = null;
            for (let i = this.obstacles.length - 1; i >= 0; i--) {
                if (this.obstacles[i].type === 'top') {
                    lastTopObstacle = this.obstacles[i];
                    break;
                }
            }
            
            if (lastTopObstacle) {
                const requiredDistance = this.params.obstacleDistance;
                const currentDistance = this.canvas.width - lastTopObstacle.x;
                
                if (currentDistance < requiredDistance) {
                    return; // Too close, don't spawn yet
                } else {
                    // Log when we DO spawn
                    console.log(`✅ SPAWNING! Required: ${Math.round(requiredDistance)}, Current: ${Math.round(currentDistance)}, Score: ${this.score}`);
                }
            } else {
                // First obstacle ever
                console.log(`✅ SPAWNING FIRST OBSTACLE! Distance setting: ${Math.round(this.params.obstacleDistance)}`);
            }
        }
            
            // Safety check: ensure pole textures are loaded
            if (!this.obstaclePoles || !this.obstaclePoles.top || !this.obstaclePoles.bottom || 
                this.obstaclePoles.top.length === 0 || this.obstaclePoles.bottom.length === 0) {
                console.warn('Pole textures not loaded yet, skipping spawn');
                return;
        }
        
        // Calculate unit size (screen height divided by 6)
        const unitSize = this.canvas.height / 6;
        
            // SIMPLIFIED SYSTEM: Just randomly pick pole types!
            // No gap calculation needed - each pole type has a fixed size
            // The gap forms naturally between the randomly chosen top and bottom poles
            const topPoleIndex = Math.floor(Math.random() * 4); // 0-3 (Pole 1-4)
            const bottomPoleIndex = Math.floor(Math.random() * 4); // 0-3 (Pole 1-4)
            
            // Get pole images
            const topImage = this.obstaclePoles.top[topPoleIndex];
            const bottomImage = this.obstaclePoles.bottom[bottomPoleIndex];
            
            // Safety check: ensure images exist
            if (!topImage || !bottomImage) {
                console.warn('Pole images not found at indices:', topPoleIndex, bottomPoleIndex);
                return;
            }
            
            // Safety check: ensure images are loaded and have valid dimensions
            const topImageLoaded = topImage.complete && topImage.naturalWidth > 0 && topImage.naturalHeight > 0;
            const bottomImageLoaded = bottomImage.complete && bottomImage.naturalWidth > 0 && bottomImage.naturalHeight > 0;
            
            // UNIFIED SCALE FACTOR SYSTEM:
            // ALL poles in the game use the EXACT SAME scale factor
            // Each pole image is simply scaled uniformly by this factor
            // The pole's natural dimensions determine its size, not calculated values
            
            // Get natural dimensions with fallbacks
            const topNaturalWidth = topImageLoaded ? topImage.naturalWidth : 200;
            const topNaturalHeight = topImageLoaded ? topImage.naturalHeight : 300;
            const bottomNaturalWidth = bottomImageLoaded ? bottomImage.naturalWidth : 200;
            const bottomNaturalHeight = bottomImageLoaded ? bottomImage.naturalHeight : 300;
            
            // THE KEY: Use a single universal scale factor for ALL poles
            // This is simply the poleWidthScale parameter - no per-pole calculations
            const universalScale = this.params.poleWidthScale;
            
            // Apply the SAME scale to all poles - maintains their natural proportions
            let topWidth = topNaturalWidth * universalScale;
            let topRenderHeight = topNaturalHeight * universalScale;
            let bottomWidth = bottomNaturalWidth * universalScale;
            let bottomRenderHeight = bottomNaturalHeight * universalScale;
            
            // Safety check: ensure dimensions are valid
            if (!topWidth || isNaN(topWidth) || topWidth <= 0 || topWidth > 3000) {
            topWidth = this.params.obstacleWidth;
                topRenderHeight = (topPoleIndex + 1) * unitSize;
            }
            if (!bottomWidth || isNaN(bottomWidth) || bottomWidth <= 0 || bottomWidth > 3000) {
            bottomWidth = this.params.obstacleWidth;
                bottomRenderHeight = (bottomPoleIndex + 1) * unitSize;
            }
        
            // Calculate Y positions
            // Top pole: starts at y=0, hangs down with FIXED height
            // Bottom pole: positioned so it reaches up from the bottom with FIXED height
            const topY = 0;
            const bottomY = this.canvas.height - bottomRenderHeight;
            
            // Create physics bodies for balloon collision using FIXED heights
        const topBody = Matter.Bodies.rectangle(
            this.canvas.width + topWidth / 2,
                topRenderHeight / 2,
            topWidth,
                topRenderHeight,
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
        
        // Calculate criss-cross offset as half the obstacle distance for even spacing
        const crissCrossOffset = this.params.obstacleDistance / 2;
        
        const bottomBody = Matter.Bodies.rectangle(
            this.canvas.width + crissCrossOffset + bottomWidth / 2,
                bottomY + bottomRenderHeight / 2,
            bottomWidth,
                bottomRenderHeight,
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
        
            // Top obstacle - using FIXED render height
            const topObstacle = {
            x: this.canvas.width,
                y: topY,
            width: topWidth,
                height: topRenderHeight,
                renderHeight: topRenderHeight,
            passed: false,
            type: 'top',
            imageIndex: topPoleIndex,
                offsetX: 0,
            physicsBody: topBody
            };
        
            // Bottom obstacle (offset horizontally for criss-cross pattern) - using FIXED render height
            const bottomObstacle = {
            x: this.canvas.width + crissCrossOffset,
                y: bottomY,
            width: bottomWidth,
                height: bottomRenderHeight,
                renderHeight: bottomRenderHeight,
            passed: false,
            type: 'bottom',
            imageIndex: bottomPoleIndex,
                offsetX: crissCrossOffset,
            physicsBody: bottomBody
            };
        
            this.obstacles.push(topObstacle, bottomObstacle);
            
            // Log spawn with distance info
            console.log(`🏗️ Spawned poles! Total obstacles: ${this.obstacles.length}, Distance: ${Math.round(this.params.obstacleDistance)}, Criss-cross offset: ${Math.round(crissCrossOffset)}`);
            
            console.log('%c✓ OBSTACLE SPAWNED', 'color: #00ff00; font-weight: bold', 
                `Pole${topPoleIndex + 1}(top): ${Math.round(topWidth)}×${Math.round(topRenderHeight)}`, 
                `Pole${bottomPoleIndex + 1}(bot): ${Math.round(bottomWidth)}×${Math.round(bottomRenderHeight)}`);
        } catch (error) {
            console.error('%c❌ ERROR in spawnObstacle:', 'color: #ff0000; font-weight: bold', error);
            // Don't throw - just skip this spawn
        }
    }
    
    spawnBrowser() {
        // Randomly select which filled browser will appear after collection
        const filledBrowserIndex = Math.floor(Math.random() * this.browserTextures.filled.length);
        
        // Spawn off-screen to the right with some X variation to prevent stacking
        const x = this.canvas.width + this.params.browserSize + 100 + Math.random() * 200;
        const y = 150 + Math.random() * (this.canvas.height - 300);
        
        // Check for overlapping with existing browsers and balloons
        const minDistance = 800; // Minimum distance between entities (increased to prevent vertical stacking)
        const tooClose = this.browsers.some(browser => {
            const dx = x - browser.baseX;
            const dy = y - browser.baseY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            // Also check for vertical proximity (same column stacking)
            const verticalStackCheck = Math.abs(dx) < 300 && Math.abs(dy) < 400;
            return distance < minDistance || verticalStackCheck;
        }) || this.balloons.some(balloon => {
            const dx = x - balloon.body.position.x;
            const dy = y - balloon.body.position.y;
            return Math.sqrt(dx * dx + dy * dy) < minDistance;
        });
        
        // Don't spawn if too close to existing entities
        if (tooClose) {
            return;
        }
        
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
        
        // Check for overlapping with existing balloons and browsers
        const minDistance = 250; // Minimum distance between entities
        const tooClose = this.balloons.some(balloon => {
            const dx = x - balloon.body.position.x;
            const dy = y - balloon.body.position.y;
            return Math.sqrt(dx * dx + dy * dy) < minDistance;
        }) || this.browsers.some(browser => {
            const dx = x - browser.baseX;
            const dy = y - browser.baseY;
            return Math.sqrt(dx * dx + dy * dy) < minDistance;
        });
        
        // Don't spawn if too close to existing entities
        if (tooClose) {
            return;
        }
        
        // Create Matter.js body with very light properties (float-like)
        const body = Matter.Bodies.circle(x, y, radius, {
            restitution: 0.8, // Bouncy for visible collisions
            friction: this.params.balloonFriction,
            frictionAir: this.params.balloonAirResistance,
            frictionStatic: 0.1,
            density: 0.0001, // Very light like a balloon
            angularVelocity: (Math.random() - 0.5) * this.params.balloonRotationSpeed,
            slop: 0.05,
            collisionFilter: {
                category: 0x0002, // Balloon category
                mask: 0xFFFF // Collides with everything
            }
        });
        
        Matter.World.add(this.world, body);
        
        // Use helmet texture (only one texture now)
        const textureIndex = 0;
        
        this.balloons.push({
            body,
            radius,
            textureIndex,
            randomWindPhase: Math.random() * Math.PI * 2, // For random wind variation
            pointsAwarded: false // Track if points have been awarded for this balloon
        });
        
        console.log(`Balloon spawned! Total balloons: ${this.balloons.length}`);
    }
    
    spawnProjectile() {
        // Spawn from bottom right of screen
        const startX = this.canvas.width + 100;
        const startY = this.canvas.height - 100 + (Math.random() - 0.5) * 200; // Bottom area with randomness
        
        // Calculate trajectory to reach highest point at center of screen
        const targetX = this.canvas.width / 2 + (Math.random() - 0.5) * 500 * this.params.projectileArcRandomness;
        const targetY = this.canvas.height / 3 + (Math.random() - 0.5) * 300 * this.params.projectileArcRandomness;
        
        // Calculate initial velocity
        const velocityX = -this.params.projectileSpeed * (1 + (Math.random() - 0.5) * 0.3);
        const velocityY = -this.params.projectileSpeed * 1.5 * (1 + (Math.random() - 0.5) * 0.3);
        
        // Randomly select ball texture (0 or 1)
        const textureIndex = Math.floor(Math.random() * this.projectileTextures.length);
        
        this.projectiles.push({
            x: startX,
            y: startY,
            velocityX: velocityX,
            velocityY: velocityY,
            radius: this.params.projectileSize / 2,
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            textureIndex: textureIndex,
            canCollide: false, // Only collides when hit by character
            age: 0
        });
    }
    
    spawnPointPopup(x, y, type) {
        this.pointPopups.push({
            x: x,
            startY: y, // Starting Y position
            y: y,
            type: type, // 'balloon' or 'browser'
            age: 0,
            maxAge: 60 // 1 second at 60fps
        });
    }
    
    // Update Logic
    update(deltaTime) {
        // Handle countdown state
        if (this.state === GAME_STATES.COUNTDOWN) {
            this.countdownFrame++;
            
            // Start fading in layers and animating character when countdown = 1 or 0
            // This gives 2 seconds (120 frames) for the entry animation
            if (this.countdownValue === 1 || this.countdownValue === 0) {
                // Calculate progress across both countdown = 1 and countdown = 0
                let totalFrames = this.countdownFramesPerNumber * 2; // 120 frames total
                let currentFrame = this.countdownValue === 1 
                    ? this.countdownFrame 
                    : this.countdownFramesPerNumber + this.countdownFrame;
                
                const fadeProgress = currentFrame / totalFrames;
                this.layerFadeAlpha = Math.min(1, fadeProgress);
                this.characterEntryProgress = Math.min(1, fadeProgress);
            }
            
            // Check if we need to update countdown number
            if (this.countdownFrame >= this.countdownFramesPerNumber) {
                this.countdownFrame = 0;
                this.countdownValue--;
                
                // When countdown reaches -1, start actual gameplay
                if (this.countdownValue < 0) {
                    this.state = GAME_STATES.PLAYING;
                    // Ensure layers and character are fully visible
                    this.layerFadeAlpha = 1;
                    this.characterEntryProgress = 1;
                    console.log(`🎮 GAMEPLAY START! Obstacle Distance: ${this.params.obstacleDistance}, Base: ${this.params.baseObstacleDistance}, Obstacles count: ${this.obstacles.length}`);
                    // Start with a jump
                    this.jump();
                }
            }
            return;
        }
        
        // Countdown setup mode - don't progress the countdown, just pause
        if (this.state === GAME_STATES.COUNTDOWN_SETUP) return;
        
        // Don't update game logic in design mode
        if (this.state === GAME_STATES.DESIGN_MODE) return;
        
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
        
        // Progressive difficulty: Make game harder as score increases
        if (this.params.enableProgressiveDifficulty && this.score >= this.params.difficultyStartScore) {
            const scoreAboveStart = this.score - this.params.difficultyStartScore;
            
            // Calculate how much to increase difficulty (slower progression)
            // difficultyRate: 0.5 = slow, 1.0 = medium, 2.0 = fast
            const progressionFactor = scoreAboveStart * this.params.difficultyRate / 10000;
            
            // Apply difficulty based on mode
            if (this.params.difficultyMode === 'distance') {
                // Decrease obstacle distance (harder)
                const baseDistance = this.params.baseObstacleDistance;
                const minDistance = baseDistance * 0.6; // Minimum is 60% of base (less aggressive)
                const newDistance = Math.max(minDistance, baseDistance * (1 - progressionFactor));
                
                if (Math.abs(this.params.obstacleDistance - newDistance) > 5) {
                    console.log(`📊 DIFFICULTY (Distance): Score ${this.score}, ${Math.round(this.params.obstacleDistance)} → ${Math.round(newDistance)}px`);
                }
                this.params.obstacleDistance = newDistance;
                
            } else if (this.params.difficultyMode === 'speed') {
                // Increase game speed (harder)
                const baseSpeed = this.params.baseGameSpeed;
                const maxSpeed = baseSpeed * 1.5; // Maximum is 150% of base
                const newSpeed = Math.min(maxSpeed, baseSpeed * (1 + progressionFactor * 0.5));
                
                if (Math.abs(this.params.gameSpeed - newSpeed) > 0.1) {
                    console.log(`📊 DIFFICULTY (Speed): Score ${this.score}, ${this.params.gameSpeed.toFixed(1)} → ${newSpeed.toFixed(1)}x`);
                }
                this.params.gameSpeed = newSpeed;
                
            } else if (this.params.difficultyMode === 'both') {
                // Both distance AND speed (very challenging)
                const baseDistance = this.params.baseObstacleDistance;
                const minDistance = baseDistance * 0.6;
                const newDistance = Math.max(minDistance, baseDistance * (1 - progressionFactor));
                
                const baseSpeed = this.params.baseGameSpeed;
                const maxSpeed = baseSpeed * 1.5;
                const newSpeed = Math.min(maxSpeed, baseSpeed * (1 + progressionFactor * 0.5));
                
                if (Math.abs(this.params.obstacleDistance - newDistance) > 5 || Math.abs(this.params.gameSpeed - newSpeed) > 0.1) {
                    console.log(`📊 DIFFICULTY (Both): Score ${this.score}, Distance ${Math.round(newDistance)}px, Speed ${newSpeed.toFixed(1)}x`);
                }
                this.params.obstacleDistance = newDistance;
                this.params.gameSpeed = newSpeed;
            }
        } else if (this.score < this.params.difficultyStartScore) {
            // Before difficulty start score, ensure base values
            if (this.params.obstacleDistance !== this.params.baseObstacleDistance) {
                this.params.obstacleDistance = this.params.baseObstacleDistance;
            }
            if (this.params.gameSpeed !== this.params.baseGameSpeed) {
                this.params.gameSpeed = this.params.baseGameSpeed;
            }
        }
        
        // Spawn obstacles - deterministic based on distance, not random
        this.spawnObstacle();
        
        // Spawn browsers
        if (Math.random() < this.params.browserFrequency) {
            this.spawnBrowser();
        }
        
        // Spawn balloons (TEMPORARILY DISABLED)
        // if (Math.random() < this.params.balloonFrequency) {
        //     this.spawnBalloon();
        // }
        
        // Spawn projectiles
        if (Math.random() < this.params.projectileSpawnRate) {
            this.spawnProjectile();
        }
        
        // Update projectiles
        this.projectiles = this.projectiles.filter(projectile => {
            // Apply gravity
            projectile.velocityY += this.params.projectileGravity;
            
            // Update position
            projectile.x += projectile.velocityX;
            projectile.y += projectile.velocityY;
            
            // Update rotation
            projectile.rotation += projectile.rotationSpeed;
            
            // Check collision with character
            if (!projectile.canCollide) {
                const dx = projectile.x - this.player.x;
                const dy = projectile.y - this.player.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const collisionDist = projectile.radius + this.params.playerSize / 2;
                
                // Debug logging every 60 frames for each projectile
                if (this.frameCount % 60 === 0) {
                    console.log(`🔍 Projectile check: distance=${distance.toFixed(1)}, collisionDist=${collisionDist.toFixed(1)}, player=(${this.player.x.toFixed(0)},${this.player.y.toFixed(0)}), projectile=(${projectile.x.toFixed(0)},${projectile.y.toFixed(0)})`);
                }
                
                if (distance < collisionDist) {
                    // Character hit the projectile - now it can collide with other objects
                    projectile.canCollide = true;
                    // Adjust velocity based on hit direction
                    projectile.velocityX *= 1.5;
                    projectile.velocityY = -Math.abs(projectile.velocityY) * 0.5; // Bounce up slightly
                    
                    // Award points for hitting the ball
                    this.score += 20;
                    this.spawnPointPopup(projectile.x, projectile.y - projectile.radius, 'balloon');
                    
                    // Play sweep animation on hit
                    this.playCharacterAnimation('sweep');
                    
                    console.log('🎯 PROJECTILE ACTIVATED! Player hit at distance:', distance.toFixed(1), '+20 points!');
                }
            }
            
            // If projectile can collide, check for hits with other entities
            if (projectile.canCollide) {
                // Check collision with balloons
                this.balloons = this.balloons.filter(balloon => {
                    const dx = projectile.x - balloon.body.position.x;
                    const dy = projectile.y - balloon.body.position.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < projectile.radius + balloon.radius) {
                        // Apply force to balloon
                        const angle = Math.atan2(dy, dx);
                        Matter.Body.applyForce(balloon.body, balloon.body.position, {
                            x: -Math.cos(angle) * 0.01,
                            y: -Math.sin(angle) * 0.01
                        });
                        
                        // Award points if not already awarded
                        if (!balloon.pointsAwarded) {
                            this.score += 20;
                            balloon.pointsAwarded = true;
                            this.spawnPointPopup(balloon.body.position.x, balloon.body.position.y - balloon.radius, 'balloon');
                        }
                        
                        // Remove balloon
                        Matter.World.remove(this.world, balloon.body);
                        console.log('💥 Projectile hit balloon!');
                        return false;
                    }
                    return true;
                });
                
                // Check collision with browsers
                this.browsers = this.browsers.filter(browser => {
                    const dx = projectile.x - browser.baseX;
                    const dy = projectile.y - browser.baseY;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const browserRadius = browser.size / 2 * this.params.browserCollisionSize;
                    
                    if (distance < projectile.radius + browserRadius) {
                        // Award points
                        this.score += 100;
                        this.spawnPointPopup(browser.baseX, browser.baseY - browser.size / 2, 'browser');
                        console.log('💥 Projectile hit browser! +100 points');
                        return false;
                    }
                    return true;
                });
            }
            
            projectile.age++;
            
            // Remove if off screen or too old
            return projectile.x > -200 && projectile.y < this.canvas.height + 200 && projectile.age < 600;
        });
        
        // Update obstacles
        this.obstacles = this.obstacles.filter(obstacle => {
            obstacle.x -= this.params.gameSpeed;
            
            // Update physics body position to match rendered obstacle
            if (obstacle.physicsBody && obstacle.width && obstacle.height) {
                // Recreate physics body with correct size if this is first frame after draw
                if (!obstacle.physicsBodyUpdated && obstacle.width && obstacle.renderHeight) {
                    Matter.World.remove(this.world, obstacle.physicsBody);
                    
                    // Use actual rendered dimensions for physics
                    const physicsWidth = obstacle.width * this.params.obstacleCollisionSize; // Adjustable collision size
                    const physicsHeight = obstacle.renderHeight;
                    
                    // Create a single rectangle body that matches the rendered pole exactly
                    const centerX = obstacle.x + obstacle.width / 2;
                    const centerY = obstacle.y + physicsHeight / 2;
                    
                    obstacle.physicsBody = Matter.Bodies.rectangle(
                        centerX,
                        centerY,
                        physicsWidth,
                        physicsHeight,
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
                    const centerY = obstacle.y + (obstacle.renderHeight || obstacle.height) / 2;
                    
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
                this.distanceScore += 100; // 100 points for collecting browser
                
                // Spawn point popup
                this.spawnPointPopup(browser.x, browser.y, 'browser');
                
                // Play Sweep animation
                this.playCharacterAnimation('sweep');
                
                // Calculate accurate bounce direction using closest point on rectangle with proper aspect ratio
                const emptyTexture = this.browserTextures.empty;
                let browserHalfWidth, browserHalfHeight;
                
                if (emptyTexture && emptyTexture.complete && emptyTexture.naturalWidth > 0) {
                    const imgWidth = emptyTexture.naturalWidth;
                    const imgHeight = emptyTexture.naturalHeight;
                    const aspectRatio = imgWidth / imgHeight;
                    const baseSize = this.params.browserSize;
                    
                    if (aspectRatio >= 1) {
                        // Wider than tall
                        const collisionWidth = baseSize * this.params.browserCollisionSize;
                        const collisionHeight = collisionWidth / aspectRatio;
                        browserHalfWidth = collisionWidth / 2;
                        browserHalfHeight = collisionHeight / 2;
                    } else {
                        // Taller than wide
                        const collisionHeight = baseSize * this.params.browserCollisionSize;
                        const collisionWidth = collisionHeight * aspectRatio;
                        browserHalfWidth = collisionWidth / 2;
                        browserHalfHeight = collisionHeight / 2;
                    }
                } else {
                    // Fallback to square if texture not loaded
                    const browserHalfSize = (this.params.browserSize * this.params.browserCollisionSize) / 2;
                    browserHalfWidth = browserHalfSize;
                    browserHalfHeight = browserHalfSize;
                }
                
                // Find the closest point on the rectangle to the player
                const closestX = Math.max(browser.x - browserHalfWidth, Math.min(this.player.x, browser.x + browserHalfWidth));
                const closestY = Math.max(browser.y - browserHalfHeight, Math.min(this.player.y, browser.y + browserHalfHeight));
                
                // Calculate direction from closest point to player center
                const dx = this.player.x - closestX;
                const dy = this.player.y - closestY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    // Normalize direction
                    const normalX = dx / distance;
                    const normalY = dy / distance;
                    
                    // Calculate overlap (how much the player penetrated)
                    const overlap = this.player.radius - distance;
                    
                    // Push player out to prevent penetration
                    if (overlap > 0) {
                        this.player.x += normalX * (overlap + 2); // +2 for a small buffer
                        this.player.y += normalY * (overlap + 2);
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
            
            // Apply continuous gentle rotation with stronger damping
            Matter.Body.setAngularVelocity(balloon.body, balloon.body.angularVelocity * 0.92 + (Math.random() - 0.5) * this.params.balloonRotationSpeed * 0.1);
            
            // Move with game scroll
            Matter.Body.setPosition(balloon.body, {
                x: balloon.body.position.x - this.params.gameSpeed,
                y: balloon.body.position.y
            });
            
            // Check collision with player (light bounce)
            if (this.checkBalloonCollision(balloon)) {
                // Mark balloon as hit to prevent multiple hits
                if (!balloon.justHit) {
                    balloon.justHit = true;
                    setTimeout(() => { balloon.justHit = false; }, 500);
                    
                    // Apply a gentle push
                    const angle = Math.atan2(
                        balloon.body.position.y - this.player.y,
                        balloon.body.position.x - this.player.x
                    );
                    Matter.Body.applyForce(balloon.body, balloon.body.position, {
                        x: Math.cos(angle) * 0.02,
                        y: Math.sin(angle) * 0.02
                    });
                    
                    // Apply stronger rotation when hit by player
                    const spinDirection = Math.random() > 0.5 ? 1 : -1;
                    Matter.Body.setAngularVelocity(balloon.body, spinDirection * 0.15);
                    
                    // Add 20 points (only once per balloon)
                    if (!balloon.pointsAwarded) {
                        balloon.pointsAwarded = true;
                        this.distanceScore += 20;
                        
                        // Spawn point popup
                        this.spawnPointPopup(balloon.body.position.x, balloon.body.position.y, 'balloon');
                        
                        // Play Blink animation
                        this.playCharacterAnimation('blink');
                    }
                }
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
        
        // Update character animation
        this.updateCharacterAnimation(deltaTime);
        
        // Update point popups
        this.pointPopups = this.pointPopups.filter(popup => {
            popup.x -= this.params.gameSpeed; // Move with world
            popup.age++;
            // Keep popup until maxAge reached
            return popup.age < popup.maxAge;
        });
    }
    
    // Collision Detection
    checkObstacleCollision(obstacle) {
        // Calculate collision dimensions
        const collisionHeight = obstacle.renderHeight || obstacle.height;
        const collisionWidth = obstacle.width * this.params.poleCollisionSize;
        
        // Safety check: skip collision if dimensions are invalid
        if (!collisionWidth || collisionWidth <= 0 || isNaN(collisionWidth) || 
            !collisionHeight || collisionHeight <= 0 || isNaN(collisionHeight)) {
            console.error('%c❌ INVALID COLLISION DIMENSIONS!', 'color: #ff0000; font-weight: bold; font-size: 14px', {
                width: obstacle.width,
                renderHeight: obstacle.renderHeight,
                height: obstacle.height,
                collisionSize: this.params.poleCollisionSize,
                calculatedWidth: collisionWidth,
                calculatedHeight: collisionHeight,
                type: obstacle.type
            });
            return false;
        }
        
        const collisionCenterX = obstacle.x + obstacle.width / 2;
        const collisionHalfWidth = collisionWidth / 2;
        
        // Quick AABB check for early exit
        if (this.player.x + this.player.radius < collisionCenterX - collisionHalfWidth ||
            this.player.x - this.player.radius > collisionCenterX + collisionHalfWidth ||
            this.player.y + this.player.radius < obstacle.y ||
            this.player.y - this.player.radius > obstacle.y + collisionHeight) {
            return false;
        }
        
        // If we passed AABB, check precise collision
        if (this.frameCount % 30 === 0) {
            console.log('⚠️ Player near obstacle - precise check...', {
                playerX: Math.round(this.player.x),
                playerY: Math.round(this.player.y),
                playerRadius: Math.round(this.player.radius),
                obstacleX: Math.round(obstacle.x),
                obstacleY: Math.round(obstacle.y),
                collisionWidth: Math.round(collisionWidth),
                collisionHeight: Math.round(collisionHeight)
            });
        }
        
        // Circle-to-rectangle collision: find closest point on rectangle to circle center
            const closestX = Math.max(collisionCenterX - collisionHalfWidth, 
                                    Math.min(this.player.x, collisionCenterX + collisionHalfWidth));
            const closestY = Math.max(obstacle.y, Math.min(this.player.y, obstacle.y + collisionHeight));
        
        // Calculate distance from closest point to circle center
            const distanceX = this.player.x - closestX;
            const distanceY = this.player.y - closestY;
            const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
        
        const collided = distanceSquared < (this.player.radius * this.player.radius);
        
        if (collided) {
            console.log('%c💥 COLLISION DETECTED!', 'color: #ff0000; font-weight: bold; font-size: 16px; background: #ffff00', { 
                distance: Math.sqrt(distanceSquared).toFixed(2), 
                radius: this.player.radius 
            });
        }
        
        // Collision if distance is less than radius
        return collided;
    }
    
    checkBrowserCollision(browser) {
        // More accurate circle-to-rectangle collision with proper aspect ratio
        const emptyTexture = this.browserTextures.empty;
        
        // Calculate collision box dimensions based on browser's aspect ratio
        let browserHalfWidth, browserHalfHeight;
        if (emptyTexture && emptyTexture.complete && emptyTexture.naturalWidth > 0) {
            const imgWidth = emptyTexture.naturalWidth;
            const imgHeight = emptyTexture.naturalHeight;
            const aspectRatio = imgWidth / imgHeight;
            const baseSize = this.params.browserSize;
            
            if (aspectRatio >= 1) {
                // Wider than tall
                const collisionWidth = baseSize * this.params.browserCollisionSize;
                const collisionHeight = collisionWidth / aspectRatio;
                browserHalfWidth = collisionWidth / 2;
                browserHalfHeight = collisionHeight / 2;
            } else {
                // Taller than wide
                const collisionHeight = baseSize * this.params.browserCollisionSize;
                const collisionWidth = collisionHeight * aspectRatio;
                browserHalfWidth = collisionWidth / 2;
                browserHalfHeight = collisionHeight / 2;
            }
        } else {
            // Fallback to square if texture not loaded
            const browserHalfSize = (this.params.browserSize * this.params.browserCollisionSize) / 2;
            browserHalfWidth = browserHalfSize;
            browserHalfHeight = browserHalfSize;
        }
        
        // Find the closest point on the rectangle to the circle center
        const closestX = Math.max(browser.x - browserHalfWidth, Math.min(this.player.x, browser.x + browserHalfWidth));
        const closestY = Math.max(browser.y - browserHalfHeight, Math.min(this.player.y, browser.y + browserHalfHeight));
        
        // Calculate distance from closest point to circle center
        const dx = this.player.x - closestX;
        const dy = this.player.y - closestY;
        const distanceSquared = dx * dx + dy * dy;
        
        return distanceSquared < (this.player.radius * this.player.radius);
    }
    
    checkBalloonCollision(balloon) {
        const dx = this.player.x - balloon.body.position.x;
        const dy = this.player.y - balloon.body.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < this.player.radius + balloon.radius;
    }
    
    updateScoreDisplay() {
        const scoreElement = document.getElementById('scoreValue');
        scoreElement.textContent = this.score;
        
        // Update minimum width based on digit count to only change when digits increase
        const digits = this.score.toString().length;
        const minWidth = digits * 45; // Width per digit with tabular nums
        const scorePill = scoreElement.parentElement;
        if (scorePill) {
            scorePill.style.minWidth = minWidth + 'px';
        }
    }
    
    playCharacterAnimation(animationName) {
        // Only start new animation if not already playing or if different animation
        if (this.characterAnimation.current !== animationName) {
            this.characterAnimation.current = animationName;
            this.characterAnimation.frame = 0;
            this.characterAnimation.frameTimer = 0;
            console.log(`🎬 STARTING animation: ${animationName}`);
        } else {
            console.log(`🎬 Animation ${animationName} already playing, not restarting`);
        }
    }
    
    updateCharacterAnimation(deltaTime) {
        // Skip if in idle (no animation to update)
        if (this.characterAnimation.current === 'idle') {
            return;
        }
        
        // Update frame timer
        this.characterAnimation.frameTimer += deltaTime;
        
        // Check if it's time to advance frame
        if (this.characterAnimation.frameTimer >= this.characterAnimation.frameDelay) {
            this.characterAnimation.frameTimer = 0;
            
            // Get frame count for current animation from PNG sequence arrays
            let frameCount = 1;
            if (this.characterAnimation.current === 'blink') {
                frameCount = this.characterSprites.blink.length;
            } else if (this.characterAnimation.current === 'sweep') {
                frameCount = this.characterSprites.sweep.length;
            }
            
            // Advance frame
            this.characterAnimation.frame++;
            
            // Debug: Log frame advancement for sweep animation
            if (this.characterAnimation.current === 'sweep' && this.characterAnimation.frame % 10 === 0) {
                console.log(`🎬 SWEEP Frame ${this.characterAnimation.frame}/${frameCount} - FPS: ${this.characterAnimation.fps}, Delay: ${this.characterAnimation.frameDelay}ms`);
            }
            
            // Check if animation completed
            if (this.characterAnimation.frame >= frameCount) {
                // Animation finished, return to idle
                console.log(`✅ Animation '${this.characterAnimation.current}' completed (${frameCount} frames) - Total time: ~${(frameCount * this.characterAnimation.frameDelay / 1000).toFixed(2)}s`);
                this.characterAnimation.current = 'idle';
                this.characterAnimation.frame = 0;
            }
        }
    }
    
    // Rendering
    render() {
        const ctx = this.ctx;
        
        // Draw appropriate background based on game state
        if ((this.state === GAME_STATES.OPENING || this.state === GAME_STATES.SETUP) && this.bgOpeningScreen.complete && this.bgOpeningScreen.naturalWidth > 0) {
            // Opening screen background image
            ctx.drawImage(this.bgOpeningScreen, 0, 0, this.canvas.width, this.canvas.height);
            
            // Draw tilable landscape layer on top (like in gameplay)
            this.drawLandscapeParallaxLayer();
        } else if ((this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.COUNTDOWN || 
                    this.state === GAME_STATES.COUNTDOWN_SETUP ||
                    this.state === GAME_STATES.GAME_OVER || 
                    this.state === GAME_STATES.GAME_OVER_FAIL_SETUP || 
                    this.state === GAME_STATES.GAME_OVER_SUCCESS_SETUP) && 
                   this.bgGameplay.complete && this.bgGameplay.naturalWidth > 0) {
            // Gameplay and game over background image (Background.png)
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
            
            // Draw balloons (background layer) - TEMPORARILY DISABLED
            // this.drawBalloons();
            
            // Draw projectiles
            this.drawProjectiles();
            
            // Draw browsers (instead of coins)
            this.drawBrowsers();
            
            // Draw obstacles
            this.drawObstacles();
            
            // Draw player trail (behind player)
            this.drawTrail();
            
            // Draw player
            this.drawPlayer(ctx);
            
            // Draw point popups (on top of everything)
            this.drawPointPopups();
            
            // Draw physics debug overlay if enabled
            if (this.params.showPhysicsDebug) {
                this.drawPhysicsDebug();
            }
        } else if (this.state === GAME_STATES.OPENING || this.state === GAME_STATES.SETUP) {
            // Update player radius for opening screen
            this.player.radius = this.params.playerSize;
            
            // Show player in idle position on opening screen
            this.drawPlayer(ctx);
            
            // Show setup mode indicator
            if (this.state === GAME_STATES.SETUP) {
                ctx.save();
                ctx.fillStyle = 'rgba(255, 255, 0, 0.8)';
                ctx.font = 'bold 40px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('🔧 SETUP MODE - Press S to exit', this.canvas.width / 2, 80);
            ctx.restore();
            }
        } else if (this.state === GAME_STATES.COUNTDOWN || this.state === GAME_STATES.COUNTDOWN_SETUP) {
            // Draw countdown screen with fade-in effects
            
            // Draw parallax layers with fade-in (only when countdown = 1)
            if (this.layerFadeAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = this.layerFadeAlpha;
                this.drawCloudsParallaxLayer();
                this.drawLandscapeParallaxLayer();
                ctx.restore();
            }
            
            // Draw countdown image (3, 2, 1) on top of background
            ctx.save();
            
            const centerX = this.canvas.width / 2;
            const centerY = this.canvas.height / 2;
            
            // Draw rotating gradient circle behind countdown
            this.drawCountdownGradient(ctx, centerX, centerY);
            
            // Get the appropriate countdown image
            const countdownImg = this.countdownImages[this.countdownValue];
            
            if (countdownImg && countdownImg.complete && countdownImg.naturalWidth > 0) {
                // Calculate size - maintain aspect ratio, scale to fit screen height
                const maxHeight = this.canvas.height * 0.6; // Use 60% of screen height
                const imgAspect = countdownImg.naturalWidth / countdownImg.naturalHeight;
                const drawHeight = maxHeight;
                const drawWidth = drawHeight * imgAspect;
                
                // Draw countdown image centered
                ctx.drawImage(
                    countdownImg,
                    centerX - drawWidth / 2,
                    centerY - drawHeight / 2,
                    drawWidth,
                    drawHeight
                );
            } else if (this.countdownValue > 0) {
                // Fallback to text if image not loaded
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 8;
                ctx.font = 'bold 200px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.strokeText(this.countdownValue.toString(), centerX, centerY);
                ctx.fillText(this.countdownValue.toString(), centerX, centerY);
            }
            
            ctx.restore();
            
            // Draw character with entrance animation (only when countdown = 1)
            if (this.characterEntryProgress > 0) {
                ctx.save();
                
                // Calculate animated position - character overshoots multiple times and settles
                const targetY = this.canvas.height / 2;
                const startY = this.characterEntryStartY;
                
                // Apply elastic easing function with adjustable overshoot
                const easedProgress = this.easeOutElastic(
                    this.characterEntryProgress, 
                    this.overshootDamping, 
                    this.overshootOscillations,
                    this.overshootAmplitude
                );
                const currentY = startY + (targetY - startY) * easedProgress;
                
                // Temporarily set player Y position for drawing
                const originalY = this.player.y;
                this.player.y = currentY;
                this.player.radius = this.params.playerSize;
                
                // Apply fade-in alpha (faster fade than bounce)
                ctx.globalAlpha = Math.min(1, this.characterEntryProgress * 2);
                
                this.drawPlayer(ctx);
                
                // Restore original Y position
                this.player.y = originalY;
                
                ctx.restore();
            }
            
            // Draw setup mode indicator for countdown setup
            if (this.state === GAME_STATES.COUNTDOWN_SETUP) {
                ctx.save();
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(0, 0, this.canvas.width, 100);
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 40px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('🔧 COUNTDOWN SETUP MODE - Press S to exit, D for Tweakpane', this.canvas.width / 2, 60);
                ctx.restore();
            }
        } else if (this.state === GAME_STATES.DESIGN_MODE) {
            // Design mode - show all game elements for scale adjustment
            this.drawDesignMode();
        }
        
        // Draw debug overlays (grid and reference image)
        this.drawDebugOverlays();
    }
    
    drawDesignMode() {
        const ctx = this.ctx;
        
        // Draw gameplay background
        if (this.bgGameplay.complete && this.bgGameplay.naturalWidth > 0) {
            ctx.drawImage(this.bgGameplay, 0, 0, this.canvas.width, this.canvas.height);
        }
        
        // Draw parallax layers
        this.drawCloudsParallaxLayer();
        this.drawLandscapeParallaxLayer();
        
        // Layout positions
        const leftX = 300;
        const centerX = this.canvas.width / 2;
        const rightX = this.canvas.width - 800;
        const topY = 300;
        const midY = this.canvas.height / 2;
        const bottomY = this.canvas.height - 300;
        
        // Draw title
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, this.canvas.width, 120);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.font = 'bold 60px Arial';
        ctx.textAlign = 'center';
        ctx.strokeText('🎨 DESIGN MODE - All Elements Visible', centerX, 70);
        ctx.fillText('🎨 DESIGN MODE - All Elements Visible', centerX, 70);
        ctx.restore();
        
        // 1. Draw CHARACTER at left
        this.player.radius = this.params.playerSize;
        const savedX = this.player.x;
        const savedY = this.player.y;
        const savedRotation = this.player.rotation;
        this.player.x = leftX;
        this.player.y = midY;
        this.player.rotation = 0;
        this.drawPlayer(ctx);
        this.player.x = savedX;
        this.player.y = savedY;
        this.player.rotation = savedRotation;
        
        // Label
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.strokeText('Character', leftX, midY + 150);
        ctx.fillText('Character', leftX, midY + 150);
        ctx.restore();
        
        // 2. Draw ALL 4 POLES (top and bottom) in center
        const poleStartX = centerX - 600;
        const poleSpacing = 300;
        
        // Draw all 4 pole pairs
        for (let i = 0; i < 4; i++) {
            const poleX = poleStartX + (i * poleSpacing);
            
            // Calculate heights for display (using unit sizes)
            const unitSize = this.canvas.height / 6;
            const displayTopHeight = unitSize * (i + 1);
            const displayBottomHeight = unitSize * (i + 1);
            
            // Get pole images
            const topImage = this.obstaclePoles.top[i];
            const bottomImage = this.obstaclePoles.bottom[i];
            
            if (topImage && topImage.complete && topImage.naturalWidth > 0) {
                // Calculate width based on aspect ratio
                const aspectRatio = topImage.naturalWidth / topImage.naturalHeight;
                const displayWidth = displayTopHeight * aspectRatio * this.params.poleWidthScale;
                
                // Draw top pole
                ctx.save();
                ctx.drawImage(
                    topImage,
                    poleX - displayWidth / 2,
                    topY - displayTopHeight,
                    displayWidth,
                    displayTopHeight
                );
                ctx.restore();
            }
            
            if (bottomImage && bottomImage.complete && bottomImage.naturalWidth > 0) {
                // Calculate width based on aspect ratio
                const aspectRatio = bottomImage.naturalWidth / bottomImage.naturalHeight;
                const displayWidth = displayBottomHeight * aspectRatio * this.params.poleWidthScale;
                
                // Draw bottom pole
                ctx.save();
                ctx.drawImage(
                    bottomImage,
                    poleX - displayWidth / 2,
                    bottomY,
                    displayWidth,
                    displayBottomHeight
                );
                ctx.restore();
            }
            
            // Label
            ctx.save();
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.strokeText(`Pole ${i + 1}`, poleX, midY);
            ctx.fillText(`Pole ${i + 1}`, poleX, midY);
            ctx.restore();
        }
        
        // 3. Draw BROWSERS at top right
        const browserStartX = rightX;
        const browserY = topY + 200;
        
        if (this.browserTextures.filled && this.browserTextures.filled.length > 0) {
            const browser = this.browserTextures.filled[0];
            if (browser && browser.complete && browser.naturalWidth > 0) {
                const scale = this.params.browserSize / browser.naturalHeight;
                const width = browser.naturalWidth * scale;
                const height = this.params.browserSize;
                
                ctx.save();
                ctx.drawImage(
                    browser,
                    browserStartX - width / 2,
                    browserY - height / 2,
                    width,
                    height
                );
                ctx.restore();
                
                // Collision frame if enabled
                if (this.params.showBrowserCollision) {
                    const collisionSize = Math.min(width, height) * this.params.browserCollisionSize;
                    ctx.save();
                    ctx.strokeStyle = '#00FF00';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(
                        browserStartX - collisionSize / 2,
                        browserY - collisionSize / 2,
                        collisionSize,
                        collisionSize
                    );
                    ctx.restore();
                }
            }
        }
        
        // Label
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.strokeText('Browser', browserStartX, browserY + 150);
        ctx.fillText('Browser', browserStartX, browserY + 150);
        ctx.restore();
        
        // 4. Draw BALLOONS at bottom right
        const balloonStartX = rightX;
        const balloonY = bottomY - 100;
        
        if (this.balloonTextures.length > 0) {
            const balloon = this.balloonTextures[0];
            if (balloon && balloon.complete && balloon.naturalWidth > 0) {
                const radius = this.params.balloonSize / 2;
                const scale = (radius * 2) / balloon.naturalHeight;
                const width = balloon.naturalWidth * scale;
                const height = balloon.naturalHeight * scale;
                
                ctx.save();
                ctx.drawImage(
                    balloon,
                    balloonStartX - width / 2,
                    balloonY - height / 2,
                    width,
                    height
                );
                ctx.restore();
            }
        }
        
        // Label
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.strokeText('Balloon', balloonStartX, balloonY + 150);
        ctx.fillText('Balloon', balloonStartX, balloonY + 150);
        ctx.restore();
        
        // Instructions at bottom
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, this.canvas.height - 100, this.canvas.width, 100);
        ctx.fillStyle = '#FFFF00';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.strokeText('Press D for Tweakpane | Press S to return to game', centerX, this.canvas.height - 50);
        ctx.fillText('Press D for Tweakpane | Press S to return to game', centerX, this.canvas.height - 50);
        ctx.restore();
    }
    
    drawDebugOverlays() {
        const ctx = this.ctx;
        
        // Draw reference image if enabled
        if (this.params.showReferenceImage) {
            const refImg = document.getElementById('referenceImage');
            
            if (!refImg) {
                console.warn('Reference image element not found!');
            } else if (!refImg.complete) {
                console.warn('Reference image still loading...');
            } else if (refImg.naturalWidth === 0) {
                console.warn('Reference image failed to load. Check path: assets/reference.png');
            } else {
                // Image is good, draw it
                ctx.save();
                ctx.globalAlpha = this.params.referenceOpacity;
                ctx.drawImage(refImg, 0, 0, this.canvas.width, this.canvas.height);
                ctx.restore();
            }
        }
        
        // Draw grid if enabled
        if (this.params.showGrid) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 0, 255, 0.5)';
            ctx.lineWidth = 1;
            
            // Vertical lines every 100px
            for (let x = 0; x <= this.canvas.width; x += 100) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, this.canvas.height);
                ctx.stroke();
                
                // Label every 500px
                if (x % 500 === 0) {
                    ctx.fillStyle = 'rgba(255, 0, 255, 0.8)';
                    ctx.font = '20px monospace';
                    ctx.fillText(x, x + 5, 20);
                }
            }
            
            // Horizontal lines every 100px
            for (let y = 0; y <= this.canvas.height; y += 100) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(this.canvas.width, y);
                ctx.stroke();
                
                // Label every 500px
                if (y % 500 === 0) {
                    ctx.fillStyle = 'rgba(255, 0, 255, 0.8)';
                    ctx.font = '20px monospace';
                    ctx.fillText(y, 5, y + 20);
                }
            }
            
            // Center lines (bold)
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.7)';
            ctx.lineWidth = 2;
            
            // Vertical center
            ctx.beginPath();
            ctx.moveTo(this.canvas.width / 2, 0);
            ctx.lineTo(this.canvas.width / 2, this.canvas.height);
            ctx.stroke();
            
            // Horizontal center
            ctx.beginPath();
            ctx.moveTo(0, this.canvas.height / 2);
            ctx.lineTo(this.canvas.width, this.canvas.height / 2);
            ctx.stroke();
            
            ctx.restore();
        }
        
        // Draw game over fail reference if enabled and in fail setup mode ONLY
        if (this.params.showGameOverFailReference && this.state === GAME_STATES.GAME_OVER_FAIL_SETUP) {
            console.log('🎯 Attempting to draw FAIL reference:', {
                imageExists: !!this.gameOverFailReference,
                complete: this.gameOverFailReference?.complete,
                width: this.gameOverFailReference?.naturalWidth,
                state: this.state,
                enabled: this.params.showGameOverFailReference
            });
            if (this.gameOverFailReference && this.gameOverFailReference.complete && this.gameOverFailReference.naturalWidth > 0) {
                ctx.save();
                ctx.globalAlpha = this.params.gameoverFailReferenceOpacity;
                ctx.drawImage(this.gameOverFailReference, 0, 0, this.canvas.width, this.canvas.height);
                ctx.restore();
                console.log('✓ Drew FAIL reference image');
            } else {
                console.warn('❌ FAIL reference image not ready');
            }
        }
        
        // Draw game over success reference if enabled and in success setup mode ONLY
        if (this.params.showGameOverSuccessReference && this.state === GAME_STATES.GAME_OVER_SUCCESS_SETUP) {
            console.log('🎯 Attempting to draw SUCCESS reference:', {
                imageExists: !!this.gameOverSuccessReference,
                complete: this.gameOverSuccessReference?.complete,
                width: this.gameOverSuccessReference?.naturalWidth,
                state: this.state,
                enabled: this.params.showGameOverSuccessReference
            });
            if (this.gameOverSuccessReference && this.gameOverSuccessReference.complete && this.gameOverSuccessReference.naturalWidth > 0) {
                ctx.save();
                ctx.globalAlpha = this.params.gameoverSuccessReferenceOpacity;
                ctx.drawImage(this.gameOverSuccessReference, 0, 0, this.canvas.width, this.canvas.height);
                ctx.restore();
                console.log('✓ Drew SUCCESS reference image');
            } else {
                console.warn('❌ SUCCESS reference image not ready');
            }
        }
    }
    
    drawCountdownGradient(ctx, centerX, centerY) {
        // Only draw during countdown values 3, 2, 1 (not during 0 when character is entering)
        if (this.countdownValue <= 0) return;
        
        // Calculate rotation based on countdown progress
        // Total countdown is 3 seconds (countdownValue 3, 2, 1)
        // countdownFrame counts up, countdownFramesPerNumber = 60 frames per number
        const totalFrames = this.countdownFramesPerNumber * 3; // 180 frames (3 seconds at 60fps)
        const currentFrame = (3 - this.countdownValue) * this.countdownFramesPerNumber + this.countdownFrame;
        const rotationProgress = currentFrame / totalFrames; // 0 to 1
        const rotation = rotationProgress * Math.PI * 2; // 0 to 2π (full rotation)
        
        ctx.save();
        
        // Move to center position (with adjustable offset)
        const posX = centerX + this.params.countdownGradientX;
        const posY = centerY + this.params.countdownGradientY;
        
        // Base radius for 1200px diameter circle
        const baseRadius = 600;
        const radius = baseRadius * this.params.countdownGradientScale;
        
        // Apply rotation to canvas
        ctx.translate(posX, posY);
        ctx.rotate(rotation);
        
        // Create linear gradient
        // Gradient line goes from one side of the circle to the other
        const gradientStartX = -radius * this.params.countdownGradientStartPoint;
        const gradientEndX = radius * this.params.countdownGradientEndPoint;
        
        const gradient = ctx.createLinearGradient(
            gradientStartX, 0,
            gradientEndX, 0
        );
        
        // DDFFA5 at 80% opacity to white at 0% opacity
        gradient.addColorStop(0, 'rgba(221, 255, 165, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
        
        // Draw the circle with linear gradient
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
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
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.7)';
        ctx.fillStyle = 'rgba(255, 0, 0, 0.15)';
        ctx.lineWidth = 2;
        this.obstacles.forEach(obstacle => {
            if (obstacle.physicsBody && obstacle.physicsBody.vertices) {
                const vertices = obstacle.physicsBody.vertices;
                ctx.beginPath();
                ctx.moveTo(vertices[0].x, vertices[0].y);
                for (let i = 1; i < vertices.length; i++) {
                    ctx.lineTo(vertices[i].x, vertices[i].y);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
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
    
    drawPlayer(ctx) {
        // Add periodic debug logging (every 60 frames = ~1 second)
        if (!this._playerDrawCount) this._playerDrawCount = 0;
        this._playerDrawCount++;
        
        if (this._playerDrawCount % 60 === 0) {
            console.log(`🎮 Drawing player at (${Math.round(this.player.x)}, ${Math.round(this.player.y)}) - Animation: ${this.characterAnimation.current}`);
        }
        
        ctx.save();
        ctx.translate(this.player.x, this.player.y);
        ctx.rotate(this.player.rotation);
        
        // Get current sprite based on animation state
        let sprite = null;
        
        // Determine which sprite/frame to use
        if (this.characterAnimation.current === 'idle') {
            // Use single idle image
            sprite = this.characterSprites.idle;
        } else if (this.characterAnimation.current === 'blink') {
            // Use frame from blink PNG sequence
            const frameIndex = Math.min(this.characterAnimation.frame, this.characterSprites.blink.length - 1);
            sprite = this.characterSprites.blink[frameIndex];
        } else if (this.characterAnimation.current === 'sweep') {
            // Use frame from sweep PNG sequence
            const frameIndex = Math.min(this.characterAnimation.frame, this.characterSprites.sweep.length - 1);
            sprite = this.characterSprites.sweep[frameIndex];
        }
        
        // Try to draw sprite if loaded
        if (sprite && sprite.complete && sprite.naturalWidth > 0 && sprite.naturalHeight > 0) {
            try {
                // Calculate draw size (scale to player radius * 2)
                const drawSize = this.player.radius * 2;
                
                // Draw sprite centered (no need for sprite sheet coordinates)
                ctx.drawImage(
                    sprite,
                    -drawSize / 2, -drawSize / 2, drawSize, drawSize
                );
            } catch (error) {
                console.error('Error drawing sprite:', error);
                // Fall through to circle fallback
                this.drawPlayerFallback(ctx);
            }
        } else {
            // Fallback: Draw simple circle if sprite not loaded
            if (this._playerDrawCount % 60 === 0) {
                console.log(`⚠️ Using fallback circle - Sprite status:`, {
                    idle: this.characterSprites.idle ? `${this.characterSprites.idle.complete ? 'loaded' : 'loading'}` : 'null',
                    blink: this.characterSprites.blink ? `${this.characterSprites.blink.complete ? 'loaded' : 'loading'}` : 'null',
                    sweep: this.characterSprites.sweep ? `${this.characterSprites.sweep.complete ? 'loaded' : 'loading'}` : 'null'
                });
            }
            this.drawPlayerFallback(ctx);
        }
        
        ctx.restore();
    }
    
    drawPlayerFallback(ctx) {
        ctx.fillStyle = CONFIG.ASSETS.PLAYER.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.player.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Add simple "eye"
        const eyeSize = Math.max(6, this.player.radius * 0.2);
        const eyeOffset = this.player.radius * 0.25;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(eyeOffset, -eyeSize * 0.6, eyeSize, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawObstacles() {
        const ctx = this.ctx;
        
        // Debug: log every 60 frames
        if (this.frameCount % 60 === 0 && this.obstacles.length > 0) {
            const firstObstacle = this.obstacles[0];
            console.log('📊 Drawing obstacles - First obstacle:', {
                type: firstObstacle.type,
                x: Math.round(firstObstacle.x),
                y: Math.round(firstObstacle.y),
                width: Math.round(firstObstacle.width),
                height: Math.round(firstObstacle.height),
                renderHeight: Math.round(firstObstacle.renderHeight || 0)
            });
        }
        
        this.obstacles.forEach((obstacle, index) => {
            let poleImage = null;
            
            // Get the appropriate pole image
            if (obstacle.type === 'top' && this.obstaclePoles.top[obstacle.imageIndex]) {
                poleImage = this.obstaclePoles.top[obstacle.imageIndex];
            } else if (obstacle.type === 'bottom' && this.obstaclePoles.bottom[obstacle.imageIndex]) {
                poleImage = this.obstaclePoles.bottom[obstacle.imageIndex];
            }
            
            // Draw pole image if loaded
            if (poleImage && poleImage.complete && poleImage.naturalWidth > 0) {
                // Use fixed width and height from obstacle
                const displayWidth = obstacle.width;
                const displayHeight = obstacle.renderHeight || obstacle.height;
                
                if (obstacle.type === 'top') {
                    // Top poles: anchor to top, hang down
                    ctx.drawImage(
                        poleImage,
                        obstacle.x, obstacle.y,
                        displayWidth, displayHeight
                    );
                } else {
                    // Bottom poles: anchor to bottom, grow up
                    ctx.drawImage(
                        poleImage,
                        obstacle.x, obstacle.y,
                        displayWidth, displayHeight
                    );
                }
            } else {
                // Fallback: draw simple rectangle if image not loaded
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
            
            // Draw collision debug box if enabled
            if (this.params.showPoleCollision) {
                const collisionHeight = obstacle.renderHeight || obstacle.height;
                const collisionWidth = obstacle.width * this.params.poleCollisionSize;
                const collisionCenterX = obstacle.x + obstacle.width / 2;
                const collisionX = collisionCenterX - collisionWidth / 2;
                
                ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
                ctx.lineWidth = 3;
                ctx.strokeRect(collisionX, obstacle.y, collisionWidth, collisionHeight);
                
                // Draw a label
                ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';
                ctx.font = '12px monospace';
                ctx.fillText(`W:${Math.round(collisionWidth)} H:${Math.round(collisionHeight)}`, 
                           collisionX + 5, obstacle.y + 20);
            }
            
            // Draw distance from spawn point debug info if enabled
            if (this.params.showPoleDistance) {
                // Distance = canvas.width - obstacle.x
                const distanceFromSpawn = this.canvas.width - obstacle.x;
                const displayY = obstacle.type === 'top' ? obstacle.y + 100 : obstacle.y - 30;
                
                ctx.save();
                ctx.fillStyle = 'rgba(0, 255, 0, 0.9)';
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
                ctx.lineWidth = 2;
                ctx.font = 'bold 24px Arial';
                ctx.textAlign = 'center';
                
                const text = `${Math.round(distanceFromSpawn)}px`;
                const textX = obstacle.x + obstacle.width / 2;
                
                // Draw text with outline for visibility
                ctx.strokeText(text, textX, displayY);
                ctx.fillText(text, textX, displayY);
                
                // Also show type
                ctx.font = 'bold 18px Arial';
                ctx.fillStyle = 'rgba(255, 255, 0, 0.9)';
                ctx.strokeText(obstacle.type.toUpperCase(), textX, displayY + 25);
                ctx.fillText(obstacle.type.toUpperCase(), textX, displayY + 25);
                ctx.restore();
            }
        });
    }
    
    drawProjectiles() {
        const ctx = this.ctx;
        
        this.projectiles.forEach(projectile => {
            const texture = this.projectileTextures[projectile.textureIndex];
            
            if (texture && texture.complete && texture.naturalWidth > 0) {
                ctx.save();
                ctx.translate(projectile.x, projectile.y);
                ctx.rotate(projectile.rotation);
                
                // Calculate size based on radius while maintaining aspect ratio
                const imgWidth = texture.naturalWidth;
                const imgHeight = texture.naturalHeight;
                const aspectRatio = imgWidth / imgHeight;
                
                // Helmets (textureIndex 2-6) should be 1.3x larger than balls (0-1)
                const sizeMultiplier = projectile.textureIndex >= 2 ? 1.3 : 1.0;
                
                let drawWidth, drawHeight;
                if (aspectRatio >= 1) {
                    drawWidth = projectile.radius * 2 * sizeMultiplier;
                    drawHeight = drawWidth / aspectRatio;
                } else {
                    drawHeight = projectile.radius * 2 * sizeMultiplier;
                    drawWidth = drawHeight * aspectRatio;
                }
                
                // Add glow effect if can collide
                if (projectile.canCollide) {
                    ctx.shadowColor = 'rgba(255, 100, 0, 0.8)';
                    ctx.shadowBlur = 20;
                }
                
                ctx.drawImage(
                    texture,
                    -drawWidth / 2, -drawHeight / 2,
                    drawWidth, drawHeight
                );
                
                ctx.restore();
            } else {
                // Fallback: draw colored circle
                ctx.save();
                ctx.translate(projectile.x, projectile.y);
                ctx.rotate(projectile.rotation);
                
                ctx.fillStyle = projectile.canCollide ? '#ff6600' : '#ffcc00';
                ctx.beginPath();
                ctx.arc(0, 0, projectile.radius, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.restore();
            }
        });
    }
    
    drawBrowsers() {
        const ctx = this.ctx;
        
        this.browsers.forEach(browser => {
            const baseSize = this.params.browserSize;
            
            ctx.save();
            
            // Translate to position and apply rotation
            ctx.translate(browser.x, browser.y);
            ctx.rotate(browser.rotation);
            
            // Get textures
            const emptyTexture = this.browserTextures.empty;
            const filledTexture = this.browserTextures.filled[browser.filledBrowserIndex];
            
            if (emptyTexture && emptyTexture.complete && emptyTexture.naturalWidth > 0) {
                // Calculate aspect ratio and maintain proportions
                const imgWidth = emptyTexture.naturalWidth;
                const imgHeight = emptyTexture.naturalHeight;
                const aspectRatio = imgWidth / imgHeight;
                
                // Scale based on base size while maintaining aspect ratio
                let drawWidth, drawHeight;
                if (aspectRatio >= 1) {
                    // Wider than tall
                    drawWidth = baseSize;
                    drawHeight = baseSize / aspectRatio;
                } else {
                    // Taller than wide
                    drawHeight = baseSize;
                    drawWidth = baseSize * aspectRatio;
                }
                
                // Draw empty browser with fading opacity
                const emptyOpacity = 1 - browser.fadeProgress;
                if (emptyOpacity > 0) {
                    ctx.globalAlpha = emptyOpacity;
                    ctx.drawImage(
                        emptyTexture,
                        -drawWidth / 2, -drawHeight / 2,
                        drawWidth, drawHeight
                    );
                }
                
                // Draw filled browser with fading in opacity
                if (browser.fadeProgress > 0 && filledTexture && filledTexture.complete && filledTexture.naturalWidth > 0) {
                    ctx.globalAlpha = browser.fadeProgress;
                    ctx.drawImage(
                        filledTexture,
                        -drawWidth / 2, -drawHeight / 2,
                        drawWidth, drawHeight
                    );
                }
                
                ctx.globalAlpha = 1; // Reset alpha
            } else {
                // Fallback: draw simple circle if textures not loaded
                ctx.fillStyle = browser.collected ? '#00FF00' : '#FFD700';
                ctx.beginPath();
                ctx.arc(0, 0, baseSize / 2, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Draw collision frame if enabled
            if (this.params.showBrowserCollision) {
                // Calculate collision box with same aspect ratio as browser
                const imgWidth = emptyTexture.naturalWidth;
                const imgHeight = emptyTexture.naturalHeight;
                const aspectRatio = imgWidth / imgHeight;
                
                let collisionWidth, collisionHeight;
                if (aspectRatio >= 1) {
                    // Wider than tall
                    collisionWidth = baseSize * this.params.browserCollisionSize;
                    collisionHeight = collisionWidth / aspectRatio;
                } else {
                    // Taller than wide
                    collisionHeight = baseSize * this.params.browserCollisionSize;
                    collisionWidth = collisionHeight * aspectRatio;
                }
                
                ctx.strokeStyle = '#FF00FF';
                ctx.lineWidth = 3;
                ctx.strokeRect(-collisionWidth / 2, -collisionHeight / 2, collisionWidth, collisionHeight);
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
    
    drawPointPopups() {
        const ctx = this.ctx;
        
        this.pointPopups.forEach(popup => {
            const texture = popup.type === 'balloon' 
                ? this.pointPopupTextures.balloon 
                : this.pointPopupTextures.browser;
            
            const progress = popup.age / popup.maxAge; // 0 to 1 over lifetime
            
            // Scale animation with overshoot (first 10 frames)
            let scale = 1.0;
            const scaleInFrames = 10;
            if (popup.age < scaleInFrames) {
                const t = popup.age / scaleInFrames; // 0 to 1
                // Elastic overshoot easing
                const overshoot = 1.2; // How much to overshoot
                scale = t < 0.5
                    ? 0.3 + (t * 2) * (t * 2) * ((overshoot + 1) * t * 2 - overshoot)
                    : 0.3 + (1 - Math.pow(-2 * (t * 2 - 1), 2) * Math.sin((t * 2 - 1) * Math.PI * overshoot) / 2 + 1) * 0.7;
            }
            
            // Upward movement with subtle overshoot
            let yOffset = 0;
            if (progress < 0.7) { // Move up in first 70% of lifetime
                const t = progress / 0.7; // 0 to 1 for first 70%
                // Ease out with subtle overshoot
                const eased = 1 - Math.pow(1 - t, 3);
                const overshootAmount = Math.sin(t * Math.PI) * 0.1; // Subtle bounce
                yOffset = -(eased + overshootAmount) * this.params.popupMovementDistance;
            } else {
                // Hold at max distance
                yOffset = -this.params.popupMovementDistance;
            }
            
            // Fade out in last 20% of lifetime
            let alpha = 1.0;
            if (progress > 0.8) {
                alpha = 1.0 - ((progress - 0.8) / 0.2);
            }
            
            const baseSize = 100; // Base size for popup
            const size = baseSize * scale;
            
            if (texture && texture.complete && texture.naturalWidth > 0) {
                ctx.save();
                ctx.globalAlpha = alpha;
                
                const drawX = popup.x - size / 2;
                const drawY = popup.startY + yOffset;
                
                ctx.drawImage(
                    texture,
                    drawX,
                    drawY,
                    size,
                    size
                );
                
                ctx.restore();
            } else {
                // Fallback text if texture not loaded
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = popup.type === 'balloon' ? '#00FF00' : '#FFD700';
                ctx.font = `bold ${30 * scale}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillText(popup.type === 'balloon' ? '+20' : '+100', popup.x, popup.startY + yOffset);
                ctx.restore();
            }
        });
    }
    
    // Easing function for elastic/spring effect with multiple overshoots
    easeOutElastic(t, damping, oscillations, amplitude) {
        const c4 = (2 * Math.PI) / 3;
        
        if (t === 0) return 0;
        if (t === 1) return 1;
        
        // Amplitude controls how far it overshoots (0-1)
        return Math.pow(2, -damping * t) * Math.sin((t * 10 - 0.75) * c4 * oscillations) * amplitude + 1;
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
    console.log('%c═══════════════════════════════════════════════════════', 'color: #00ff00; font-size: 16px; font-weight: bold');
    console.log('%c🎮 Ariya Game v2.1 - BUILD 2026-02-04-1820 🎮', 'color: #ffff00; font-size: 18px; font-weight: bold; background: #000');
    console.log('%c✓ FIXED POLE WIDTH | ✓ ENHANCED COLLISION DEBUG', 'color: #00ffff; font-size: 14px');
    console.log('%c═══════════════════════════════════════════════════════', 'color: #00ff00; font-size: 16px; font-weight: bold');
    try {
        const game = new Game();
        console.log('%c✓ Game initialized successfully!', 'color: #00ff00; font-weight: bold');
        console.log('Canvas size:', game.canvas.width, 'x', game.canvas.height);
        console.log('%cPress any key or click to start playing', 'color: #ffaa00; font-weight: bold');
        console.log('%c🔍 Watch for emoji debug messages: ✓ ⚠️ 💥 📊 ❌', 'color: #ff00ff; font-weight: bold');
    } catch (error) {
        console.error('❌ Failed to initialize game:', error);
    }
});

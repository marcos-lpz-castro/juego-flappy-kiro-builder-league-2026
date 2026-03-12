/**
 * Flappy Kiro - A Flappy Bird Clone
 * 
 * Architecture: IIFE pattern with namespace
 * Components: GameStateMachine, ErrorHandler, AssetManager, Renderer, 
 *             InputHandler, AudioManager, ScoreManager, CollisionDetector,
 *             WallPool, GameEngine
 */

const FlappyKiro = (function() {
    'use strict';

    // ============================================================================
    // CONSTANTS
    // ============================================================================
    
    const GameState = {
        LOADING: 'LOADING',
        START: 'START',
        PLAYING: 'PLAYING',
        GAME_OVER: 'GAME_OVER'
    };

    const CANVAS_WIDTH = 800;
    const CANVAS_HEIGHT = 600;
    const FIXED_TIMESTEP = 1000 / 30; // 30 FPS
    const GRAVITY = 900; // pixels/second² (reducido de 1200 para caída más lenta)
    const JUMP_VELOCITY = -400; // pixels/second
    const WALL_SPEED_BASE = 150; // pixels/second (reducido de 200 para más tiempo)
    const WALL_SPAWN_INTERVAL = 2500; // milliseconds (aumentado de 2000 para más espacio)
    const WALL_WIDTH = 80;
    const WALL_GAP_HEIGHT = 220; // (aumentado de 180 para espacio mucho más grande)
    const GHOSTY_WIDTH = 50;
    const GHOSTY_HEIGHT = 50;
    const GROUND_Y = 550;

    // ============================================================================
    // ERROR HANDLER COMPONENT
    // ============================================================================
    
    class ErrorHandler {
        constructor() {
            this.setupGlobalHandlers();
        }

        setupGlobalHandlers() {
            // Catch synchronous errors
            window.onerror = (message, source, lineno, colno, error) => {
                this.handleError(error || new Error(message));
                return true; // Prevent default error handling
            };

            // Catch promise rejections
            window.addEventListener('unhandledrejection', (event) => {
                this.handleError(event.reason);
                event.preventDefault();
            });
        }

        handleError(error) {
            // Log to console (production: send to logging service)
            console.error('Game error:', error);

            // Fail closed - stop gameplay on critical errors
            if (this.isCriticalError(error)) {
                this.failSafe();
            }
        }

        isCriticalError(error) {
            // Determine if error is critical
            const criticalPatterns = [
                /canvas/i,
                /context/i,
                /undefined.*function/i
            ];

            const message = error.message || String(error);
            return criticalPatterns.some(pattern => pattern.test(message));
        }

        failSafe() {
            // Stop game loop
            if (window.gameLoopId) {
                cancelAnimationFrame(window.gameLoopId);
            }

            // Log failure
            console.log('Game stopped due to a critical error');
        }
    }

    // ============================================================================
    // GAME STATE MACHINE COMPONENT
    // ============================================================================
    
    class GameStateMachine {
        constructor() {
            this.currentState = GameState.LOADING;
            this.stateChangeCallbacks = {};
        }

        setState(newState) {
            // Validate state transition
            if (!this.isValidTransition(this.currentState, newState)) {
                console.warn(`Invalid state transition: ${this.currentState} -> ${newState}`);
                return false;
            }

            const oldState = this.currentState;
            this.currentState = newState;
            this.onStateChange(newState, oldState);
            return true;
        }

        isValidTransition(from, to) {
            const validTransitions = {
                [GameState.LOADING]: [GameState.START],
                [GameState.START]: [GameState.PLAYING],
                [GameState.PLAYING]: [GameState.GAME_OVER],
                [GameState.GAME_OVER]: [GameState.START]
            };

            return validTransitions[from]?.includes(to) || false;
        }

        onStateChange(newState, oldState) {
            // Trigger registered callbacks
            if (this.stateChangeCallbacks[newState]) {
                this.stateChangeCallbacks[newState](oldState);
            }
        }

        registerStateCallback(state, callback) {
            this.stateChangeCallbacks[state] = callback;
        }

        getCurrentState() {
            return this.currentState;
        }
    }

    // ============================================================================
    // ASSET MANAGER COMPONENT
    // ============================================================================
    
    class AssetManager {
        constructor() {
            this.assets = {};
            this.loadQueue = [];
            this.retryAttempts = 3;
            this.retryDelay = 1000; // 1 second
            this.totalAssets = 0;
            this.loadedAssets = 0;
        }

        addImage(name, url) {
            this.loadQueue.push({ name, url, type: 'image' });
            this.totalAssets++;
        }

        addAudio(name, url) {
            this.loadQueue.push({ name, url, type: 'audio' });
            this.totalAssets++;
        }

        async loadImage(name, url, attempt = 1) {
            try {
                const img = new Image();
                await new Promise((resolve, reject) => {
                    img.onload = resolve;
                    img.onerror = reject;
                    img.src = url;
                });
                this.assets[name] = img;
                this.loadedAssets++;
                return img;
            } catch (error) {
                if (attempt < this.retryAttempts) {
                    console.warn(`Failed to load ${name}, retrying (${attempt}/${this.retryAttempts})...`);
                    await new Promise(resolve => setTimeout(resolve, this.retryDelay));
                    return this.loadImage(name, url, attempt + 1);
                } else {
                    console.error(`Failed to load ${name} after ${this.retryAttempts} attempts`);
                    throw error;
                }
            }
        }

        async loadAudio(name, url, audioContext, attempt = 1) {
            try {
                const response = await fetch(url);
                const arrayBuffer = await response.arrayBuffer();
                const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                this.assets[name] = audioBuffer;
                this.loadedAssets++;
                return audioBuffer;
            } catch (error) {
                if (attempt < this.retryAttempts) {
                    console.warn(`Failed to load ${name}, retrying (${attempt}/${this.retryAttempts})...`);
                    await new Promise(resolve => setTimeout(resolve, this.retryDelay));
                    return this.loadAudio(name, url, audioContext, attempt + 1);
                } else {
                    console.error(`Failed to load ${name} after ${this.retryAttempts} attempts`);
                    throw error;
                }
            }
        }

        async loadAll(audioContext) {
            const promises = this.loadQueue.map(item => {
                if (item.type === 'image') {
                    return this.loadImage(item.name, item.url);
                } else if (item.type === 'audio') {
                    return this.loadAudio(item.name, item.url, audioContext);
                }
            });

            await Promise.all(promises);
        }

        getAsset(name) {
            return this.assets[name];
        }

        getLoadProgress() {
            return this.totalAssets > 0 ? (this.loadedAssets / this.totalAssets) * 100 : 0;
        }
    }


    // ============================================================================
    // RENDERER COMPONENT
    // ============================================================================
    
    class Renderer {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');

            // Disable image smoothing for pixel art
            this.ctx.imageSmoothingEnabled = false;
            this.ctx.webkitImageSmoothingEnabled = false;
            this.ctx.mozImageSmoothingEnabled = false;
        }

        clear() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }

        drawSprite(sprite, x, y, width, height) {
            if (sprite) {
                this.ctx.drawImage(sprite, x, y, width, height);
            }
        }

        drawText(text, x, y, fontSize = 32, color = '#FFFFFF', align = 'center') {
            this.ctx.font = `${fontSize}px monospace`;
            this.ctx.fillStyle = color;
            this.ctx.textAlign = align;
            this.ctx.fillText(text, x, y);
        }

        drawRect(x, y, width, height, color) {
            this.ctx.fillStyle = color;
            this.ctx.fillRect(x, y, width, height);
        }

        drawBackground() {
            // Sky gradient
            const gradient = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(1, '#E0F6FF');
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            // BBVA Openers watermark/branding
            this.ctx.save();
            this.ctx.globalAlpha = 0.15; // Semi-transparente
            this.ctx.font = 'bold 48px monospace';
            this.ctx.fillStyle = '#004481'; // Azul BBVA
            this.ctx.textAlign = 'center';
            
            // Múltiples leyendas distribuidas en el fondo
            this.ctx.fillText('BBVA OPENERS', CANVAS_WIDTH / 2, 200);
            this.ctx.fillText('BBVA OPENERS', CANVAS_WIDTH / 2, 400);
            
            this.ctx.font = 'bold 32px monospace';
            this.ctx.fillText('BBVA', 150, 300);
            this.ctx.fillText('OPENERS', CANVAS_WIDTH - 150, 300);
            
            // Frase "Las personas son primero"
            this.ctx.font = 'bold 28px monospace';
            this.ctx.fillText('Las personas son primero', CANVAS_WIDTH / 2, 500);
            
            this.ctx.restore();
        }

        drawGround() {
            // Ground
            this.drawRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y, '#8B4513');
            // Grass
            this.drawRect(0, GROUND_Y, CANVAS_WIDTH, 10, '#228B22');
        }

        drawWall(wall) {
            // Top wall
            this.drawRect(wall.x, 0, wall.width, wall.gapY, '#001F3F');
            // Bottom wall
            this.drawRect(wall.x, wall.gapY + wall.gapHeight, wall.width, 
                         CANVAS_HEIGHT - (wall.gapY + wall.gapHeight), '#001F3F');
            
            // Wall borders
            this.ctx.strokeStyle = '#000080';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(wall.x, 0, wall.width, wall.gapY);
            this.ctx.strokeRect(wall.x, wall.gapY + wall.gapHeight, wall.width, 
                               CANVAS_HEIGHT - (wall.gapY + wall.gapHeight));
        }

        renderStartScreen() {
            this.drawBackground();
            this.drawGround();
            
            this.drawText('FLAPPY KIRO', CANVAS_WIDTH / 2, 150, 64, '#FFD700');
            this.drawText('Press SPACE to Start', CANVAS_WIDTH / 2, 300, 32, '#FFFFFF');
            this.drawText('Use SPACEBAR to jump', CANVAS_WIDTH / 2, 400, 24, '#CCCCCC');
        }

        renderGameplay(ghosty, walls, score) {
            this.drawBackground();
            
            // Draw walls
            walls.forEach(wall => this.drawWall(wall));
            
            this.drawGround();
            
            // Draw ghosty
            this.drawSprite(ghosty.sprite, ghosty.x, ghosty.y, ghosty.width, ghosty.height);
            
            // Draw score
            this.drawText(`Score: ${score}`, CANVAS_WIDTH / 2, 50, 48, '#FFFFFF');
        }

        renderGameOver(score, highScore) {
            // Semi-transparent overlay
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            this.drawText('GAME OVER', CANVAS_WIDTH / 2, 120, 64, '#FF4444');
            this.drawText(`Score: ${score}`, CANVAS_WIDTH / 2, 200, 40, '#FFFFFF');
            this.drawText(`High Score: ${highScore}`, CANVAS_WIDTH / 2, 250, 32, '#FFD700');
            
            // Calcular calificación basada en el score
            let rating = 1; // Por defecto: No Cumple
            let ratingText = 'No Cumple';
            let ratingColor = '#FF4444';
            
            if (score >= 20) {
                rating = 5;
                ratingText = 'Excepcional';
                ratingColor = '#00FF00';
            } else if (score >= 15) {
                rating = 4;
                ratingText = 'Excede';
                ratingColor = '#90EE90';
            } else if (score >= 10) {
                rating = 3;
                ratingText = 'Cumple';
                ratingColor = '#FFFF00';
            } else if (score >= 5) {
                rating = 2;
                ratingText = 'Cumple Parcialmente';
                ratingColor = '#FFA500';
            }
            
            // Mostrar calificación obtenida
            this.ctx.font = 'bold 32px monospace';
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Tu Calificacion:', CANVAS_WIDTH / 2, 300);
            
            this.ctx.font = 'bold 48px monospace';
            this.ctx.fillStyle = ratingColor;
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            this.ctx.shadowBlur = 5;
            this.ctx.shadowOffsetX = 3;
            this.ctx.shadowOffsetY = 3;
            this.ctx.fillText(`${rating} - ${ratingText}`, CANVAS_WIDTH / 2, 350);
            
            // Resetear sombra
            this.ctx.shadowColor = 'transparent';
            this.ctx.shadowBlur = 0;
            this.ctx.shadowOffsetX = 0;
            this.ctx.shadowOffsetY = 0;
            
            // Escala de calificación con el nivel actual resaltado
            this.ctx.font = 'bold 20px monospace';
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.fillText('Escala de Calificacion:', CANVAS_WIDTH / 2, 400);
            
            // Sombra para números
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            this.ctx.shadowBlur = 3;
            this.ctx.shadowOffsetX = 2;
            this.ctx.shadowOffsetY = 2;
            
            // 5 - Excepcional
            this.ctx.font = rating === 5 ? 'bold 24px monospace' : 'bold 18px monospace';
            this.ctx.fillStyle = '#00FF00';
            this.ctx.fillText('5', CANVAS_WIDTH / 2 - 150, 425);
            this.ctx.font = rating === 5 ? 'bold 18px monospace' : '16px monospace';
            this.ctx.fillText('- Excepcional (20+)', CANVAS_WIDTH / 2 - 30, 425);
            
            // 4 - Excede
            this.ctx.font = rating === 4 ? 'bold 24px monospace' : 'bold 18px monospace';
            this.ctx.fillStyle = '#90EE90';
            this.ctx.fillText('4', CANVAS_WIDTH / 2 - 150, 448);
            this.ctx.font = rating === 4 ? 'bold 18px monospace' : '16px monospace';
            this.ctx.fillText('- Excede (15-19)', CANVAS_WIDTH / 2 - 30, 448);
            
            // 3 - Cumple
            this.ctx.font = rating === 3 ? 'bold 24px monospace' : 'bold 18px monospace';
            this.ctx.fillStyle = '#FFFF00';
            this.ctx.fillText('3', CANVAS_WIDTH / 2 - 150, 471);
            this.ctx.font = rating === 3 ? 'bold 18px monospace' : '16px monospace';
            this.ctx.fillText('- Cumple (10-14)', CANVAS_WIDTH / 2 - 30, 471);
            
            // 2 - Cumple Parcialmente
            this.ctx.font = rating === 2 ? 'bold 24px monospace' : 'bold 18px monospace';
            this.ctx.fillStyle = '#FFA500';
            this.ctx.fillText('2', CANVAS_WIDTH / 2 - 150, 494);
            this.ctx.font = rating === 2 ? 'bold 18px monospace' : '16px monospace';
            this.ctx.fillText('- Cumple Parcialmente (5-9)', CANVAS_WIDTH / 2 + 10, 494);
            
            // 1 - No Cumple
            this.ctx.font = rating === 1 ? 'bold 24px monospace' : 'bold 18px monospace';
            this.ctx.fillStyle = '#FF4444';
            this.ctx.fillText('1', CANVAS_WIDTH / 2 - 150, 517);
            this.ctx.font = rating === 1 ? 'bold 18px monospace' : '16px monospace';
            this.ctx.fillText('- No Cumple (0-4)', CANVAS_WIDTH / 2 - 30, 517);
            
            // Resetear sombra
            this.ctx.shadowColor = 'transparent';
            this.ctx.shadowBlur = 0;
            this.ctx.shadowOffsetX = 0;
            this.ctx.shadowOffsetY = 0;
            
            this.ctx.font = 'bold 24px monospace';
            this.ctx.fillStyle = '#CCCCCC';
            this.ctx.fillText('Press SPACE to Restart', CANVAS_WIDTH / 2, 560);
        }
    }

    // ============================================================================
    // INPUT HANDLER COMPONENT
    // ============================================================================
    
    class InputHandler {
        constructor() {
            this.enabled = false;
            this.jumpCallback = null;
            this.keyDownHandler = this.onKeyDown.bind(this);
        }

        enable() {
            if (!this.enabled) {
                window.addEventListener('keydown', this.keyDownHandler);
                this.enabled = true;
            }
        }

        disable() {
            if (this.enabled) {
                window.removeEventListener('keydown', this.keyDownHandler);
                this.enabled = false;
            }
        }

        onKeyDown(event) {
            if (this.validateInput(event) && this.jumpCallback) {
                this.jumpCallback();
                event.preventDefault();
            }
        }

        validateInput(event) {
            // Only accept spacebar (key ' ' or code 'Space' or keyCode 32)
            return event.key === ' ' || event.code === 'Space' || event.keyCode === 32;
        }

        setJumpCallback(callback) {
            this.jumpCallback = callback;
        }

        cleanup() {
            this.disable();
            this.jumpCallback = null;
        }
    }

    // ============================================================================
    // AUDIO MANAGER COMPONENT
    // ============================================================================
    
    class AudioManager {
        constructor() {
            this.audioContext = null;
            this.enabled = true;
            this.sounds = {};
        }

        init() {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                return this.audioContext;
            } catch (error) {
                console.warn('Web Audio API not supported, audio disabled');
                this.enabled = false;
                return null;
            }
        }

        addSound(name, buffer) {
            this.sounds[name] = buffer;
        }

        playSound(name) {
            if (!this.enabled || !this.audioContext || !this.sounds[name]) {
                return;
            }

            try {
                const source = this.audioContext.createBufferSource();
                source.buffer = this.sounds[name];
                source.connect(this.audioContext.destination);
                source.start(0);
            } catch (error) {
                console.warn(`Failed to play sound: ${name}`, error);
                // Continue gameplay even if audio fails
            }
        }

        playJump() {
            this.playSound('jump');
        }

        playGameOver() {
            this.playSound('gameOver');
        }

        enable() {
            this.enabled = true;
        }

        disable() {
            this.enabled = false;
        }

        cleanup() {
            if (this.audioContext) {
                this.audioContext.close();
            }
        }
    }


    // ============================================================================
    // SCORE MANAGER COMPONENT
    // ============================================================================
    
    class ScoreManager {
        constructor() {
            this.currentScore = 0;
            this.highScore = 0;
            this.storageKey = 'flappyKiro_highScore';
        }

        init() {
            this.loadHighScore();
        }

        incrementScore() {
            this.currentScore++;
            if (this.currentScore > this.highScore) {
                this.highScore = this.currentScore;
                this.saveHighScore();
            }
        }

        resetScore() {
            this.currentScore = 0;
        }

        loadHighScore() {
            try {
                const data = localStorage.getItem(this.storageKey);
                if (data) {
                    const parsed = JSON.parse(data);
                    if (this.validateHighScore(parsed.highScore)) {
                        this.highScore = parsed.highScore;
                    } else {
                        console.warn('Invalid high score data, resetting');
                        this.highScore = 0;
                    }
                }
            } catch (error) {
                console.warn('Failed to load high score', error);
                this.highScore = 0;
            }
        }

        saveHighScore() {
            try {
                const data = JSON.stringify({ highScore: this.highScore });
                localStorage.setItem(this.storageKey, data);
            } catch (error) {
                console.warn('Failed to save high score', error);
            }
        }

        validateHighScore(score) {
            // Type check
            if (typeof score !== 'number') {
                return false;
            }

            // Range check
            if (score < 0 || score > 9999) {
                return false;
            }

            // NaN/Infinity check
            if (!Number.isFinite(score)) {
                return false;
            }

            return true;
        }

        getCurrentScore() {
            return this.currentScore;
        }

        getHighScore() {
            return this.highScore;
        }
    }

    // ============================================================================
    // COLLISION DETECTOR COMPONENT
    // ============================================================================
    
    class CollisionDetector {
        static checkAABB(rect1, rect2) {
            return rect1.x < rect2.x + rect2.width &&
                   rect1.x + rect1.width > rect2.x &&
                   rect1.y < rect2.y + rect2.height &&
                   rect1.y + rect1.height > rect2.y;
        }

        static checkGhostyWallCollision(ghosty, wall) {
            // Check collision with top wall
            const topWall = {
                x: wall.x,
                y: 0,
                width: wall.width,
                height: wall.gapY
            };

            // Check collision with bottom wall
            const bottomWall = {
                x: wall.x,
                y: wall.gapY + wall.gapHeight,
                width: wall.width,
                height: CANVAS_HEIGHT - (wall.gapY + wall.gapHeight)
            };

            return this.checkAABB(ghosty, topWall) || this.checkAABB(ghosty, bottomWall);
        }

        static checkGhostyGroundCollision(ghosty) {
            return ghosty.y + ghosty.height >= GROUND_Y;
        }
    }

    // ============================================================================
    // WALL POOL COMPONENT
    // ============================================================================
    
    class WallPool {
        constructor(poolSize = 10) {
            this.pool = [];
            this.active = [];

            // Pre-create pool
            for (let i = 0; i < poolSize; i++) {
                this.pool.push(this.createWall());
            }
        }

        createWall() {
            return {
                x: 0,
                y: 0,
                width: WALL_WIDTH,
                gapY: 0,
                gapHeight: WALL_GAP_HEIGHT,
                active: false,
                scored: false
            };
        }

        acquire(x, gapY) {
            let wall;
            if (this.pool.length > 0) {
                wall = this.pool.pop();
            } else {
                wall = this.createWall();
            }

            wall.x = x;
            wall.gapY = gapY;
            wall.active = true;
            wall.scored = false;
            this.active.push(wall);
            return wall;
        }

        release(wall) {
            wall.active = false;
            const index = this.active.indexOf(wall);
            if (index > -1) {
                this.active.splice(index, 1);
                this.pool.push(wall);
            }
        }

        update(deltaTime, wallSpeed) {
            for (let i = this.active.length - 1; i >= 0; i--) {
                const wall = this.active[i];
                wall.x -= wallSpeed * (deltaTime / 1000);

                // Release walls that are off-screen
                if (wall.x + wall.width < 0) {
                    this.release(wall);
                }
            }
        }

        getActiveWalls() {
            return this.active;
        }

        reset() {
            // Return all active walls to pool
            while (this.active.length > 0) {
                this.release(this.active[0]);
            }
        }
    }


    // ============================================================================
    // GAME ENGINE COMPONENT
    // ============================================================================
    
    class GameEngine {
        constructor(assetManager, audioManager, scoreManager, wallPool) {
            this.assetManager = assetManager;
            this.audioManager = audioManager;
            this.scoreManager = scoreManager;
            this.wallPool = wallPool;

            this.ghosty = null;
            this.wallSpeed = WALL_SPEED_BASE;
            this.lastWallSpawn = 0;
            this.accumulator = 0;
            this.lastTime = 0;
        }

        init() {
            // Initialize ghosty
            this.ghosty = {
                x: 150,
                y: CANVAS_HEIGHT / 2,
                width: GHOSTY_WIDTH,
                height: GHOSTY_HEIGHT,
                velocityY: 0,
                sprite: this.assetManager.getAsset('ghosty')
            };

            this.wallSpeed = WALL_SPEED_BASE;
            this.lastWallSpawn = 0;
        }

        reset() {
            this.ghosty.x = 150;
            this.ghosty.y = CANVAS_HEIGHT / 2;
            this.ghosty.velocityY = 0;
            this.wallSpeed = WALL_SPEED_BASE;
            this.lastWallSpawn = 0;
            this.accumulator = 0;
            this.wallPool.reset();
            this.scoreManager.resetScore();
        }

        jump() {
            this.ghosty.velocityY = JUMP_VELOCITY;
            // this.audioManager.playJump(); // Sonido desactivado
        }

        update(currentTime) {
            if (this.lastTime === 0) {
                this.lastTime = currentTime;
            }

            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;

            this.accumulator += deltaTime;

            // Update physics in fixed timesteps
            while (this.accumulator >= FIXED_TIMESTEP) {
                this.updatePhysics(FIXED_TIMESTEP);
                this.accumulator -= FIXED_TIMESTEP;
            }

            return this.checkGameOver();
        }

        updatePhysics(deltaTime) {
            // Update ghosty physics
            this.ghosty.velocityY += GRAVITY * (deltaTime / 1000);
            this.ghosty.y += this.ghosty.velocityY * (deltaTime / 1000);

            // Update walls
            this.wallPool.update(deltaTime, this.wallSpeed);

            // Spawn new walls
            this.lastWallSpawn += deltaTime;
            if (this.lastWallSpawn >= WALL_SPAWN_INTERVAL) {
                this.spawnWall();
                this.lastWallSpawn = 0;
            }

            // Check scoring
            this.checkScoring();

            // Update difficulty (increase speed with score)
            const speedIncrease = Math.floor(this.scoreManager.getCurrentScore() / 5) * 20;
            this.wallSpeed = WALL_SPEED_BASE + speedIncrease;
        }

        spawnWall() {
            // Random gap position (leave margins at top and bottom)
            const minGapY = 100;
            const maxGapY = GROUND_Y - WALL_GAP_HEIGHT - 100;
            const gapY = Math.random() * (maxGapY - minGapY) + minGapY;

            this.wallPool.acquire(CANVAS_WIDTH, gapY);
        }

        checkScoring() {
            const walls = this.wallPool.getActiveWalls();
            for (const wall of walls) {
                // Check if ghosty passed the wall
                if (!wall.scored && wall.x + wall.width < this.ghosty.x) {
                    wall.scored = true;
                    this.scoreManager.incrementScore();
                }
            }
        }

        checkGameOver() {
            // Check ground collision
            if (CollisionDetector.checkGhostyGroundCollision(this.ghosty)) {
                return true;
            }

            // Check wall collisions
            const walls = this.wallPool.getActiveWalls();
            for (const wall of walls) {
                if (CollisionDetector.checkGhostyWallCollision(this.ghosty, wall)) {
                    return true;
                }
            }

            return false;
        }

        getGhosty() {
            return this.ghosty;
        }

        getWalls() {
            return this.wallPool.getActiveWalls();
        }
    }

    // ============================================================================
    // MAIN GAME CLASS
    // ============================================================================
    
    class Game {
        constructor() {
            this.canvas = null;
            this.errorHandler = null;
            this.stateMachine = null;
            this.assetManager = null;
            this.renderer = null;
            this.inputHandler = null;
            this.audioManager = null;
            this.scoreManager = null;
            this.wallPool = null;
            this.gameEngine = null;
            this.gameLoopId = null;
        }

        async init() {
            try {
                // Initialize error handler first
                this.errorHandler = new ErrorHandler();

                // Get canvas
                this.canvas = document.getElementById('gameCanvas');
                if (!this.canvas) {
                    throw new Error('Canvas element not found');
                }

                // Initialize components
                this.stateMachine = new GameStateMachine();
                this.assetManager = new AssetManager();
                this.renderer = new Renderer(this.canvas);
                this.inputHandler = new InputHandler();
                this.audioManager = new AudioManager();
                this.scoreManager = new ScoreManager();
                this.wallPool = new WallPool();

                // Setup state callbacks
                this.setupStateCallbacks();

                // Load assets
                await this.loadAssets();

                // Initialize remaining components
                this.scoreManager.init();
                this.gameEngine = new GameEngine(
                    this.assetManager,
                    this.audioManager,
                    this.scoreManager,
                    this.wallPool
                );
                this.gameEngine.init();

                // Setup input
                this.inputHandler.setJumpCallback(() => this.handleJump());

                // Transition to start screen
                this.stateMachine.setState(GameState.START);

            } catch (error) {
                console.error('Failed to initialize game:', error);
                this.showError('Failed to load game. Please refresh the page.');
            }
        }

        async loadAssets() {
            // Show loading screen
            const loadingScreen = document.getElementById('loadingScreen');
            const loadingText = document.getElementById('loadingText');
            const loadingProgress = document.getElementById('loadingProgress');

            // Initialize audio context
            const audioContext = this.audioManager.init();

            // Add assets to load queue
            this.assetManager.addImage('ghosty', 'assets/ghosty.png');
            if (audioContext) {
                this.assetManager.addAudio('jump', 'assets/jump.wav');
                this.assetManager.addAudio('gameOver', 'assets/game_over.wav');
            }

            // Load all assets
            await this.assetManager.loadAll(audioContext);

            // Store audio buffers
            if (audioContext) {
                this.audioManager.addSound('jump', this.assetManager.getAsset('jump'));
                this.audioManager.addSound('gameOver', this.assetManager.getAsset('gameOver'));
            }

            // Hide loading screen
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
            }
        }

        setupStateCallbacks() {
            this.stateMachine.registerStateCallback(GameState.START, () => {
                this.inputHandler.enable();
                this.renderer.renderStartScreen();
            });

            this.stateMachine.registerStateCallback(GameState.PLAYING, () => {
                this.gameEngine.reset();
                this.startGameLoop();
            });

            this.stateMachine.registerStateCallback(GameState.GAME_OVER, () => {
                // this.audioManager.playGameOver(); // Sonido desactivado
                this.stopGameLoop();
                this.renderer.renderGameOver(
                    this.scoreManager.getCurrentScore(),
                    this.scoreManager.getHighScore()
                );
            });
        }

        handleJump() {
            const state = this.stateMachine.getCurrentState();

            if (state === GameState.START) {
                this.stateMachine.setState(GameState.PLAYING);
            } else if (state === GameState.PLAYING) {
                this.gameEngine.jump();
            } else if (state === GameState.GAME_OVER) {
                this.stateMachine.setState(GameState.START);
            }
        }

        startGameLoop() {
            const loop = (currentTime) => {
                const gameOver = this.gameEngine.update(currentTime);

                if (gameOver) {
                    this.stateMachine.setState(GameState.GAME_OVER);
                    return;
                }

                // Render
                this.renderer.renderGameplay(
                    this.gameEngine.getGhosty(),
                    this.gameEngine.getWalls(),
                    this.scoreManager.getCurrentScore()
                );

                this.gameLoopId = requestAnimationFrame(loop);
            };

            this.gameLoopId = requestAnimationFrame(loop);
            window.gameLoopId = this.gameLoopId; // For error handler
        }

        stopGameLoop() {
            if (this.gameLoopId) {
                cancelAnimationFrame(this.gameLoopId);
                this.gameLoopId = null;
                window.gameLoopId = null;
            }
        }

        showError(message) {
            const loadingScreen = document.getElementById('loadingScreen');
            const loadingText = document.getElementById('loadingText');
            if (loadingScreen && loadingText) {
                loadingText.textContent = message;
                loadingScreen.classList.remove('hidden');
            }
        }
    }

    // ============================================================================
    // PUBLIC API
    // ============================================================================
    
    return {
        init: function() {
            const game = new Game();
            game.init();
            return game;
        }
    };

})();

// Initialize game on page load
window.addEventListener('DOMContentLoaded', () => {
    FlappyKiro.init();
});

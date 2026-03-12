# NFR Design Patterns - Flappy Kiro Game

## Overview
This document defines the design patterns that will be used to implement the non-functional requirements for Flappy Kiro.

---

## Performance Patterns

### Pattern 1: Game Loop with Fixed Timestep Accumulator

**Purpose**: Ensure consistent physics behavior regardless of frame rate

**Pattern Type**: Game Loop Pattern

**Implementation**:
```javascript
// Game loop with fixed timestep accumulator
const FIXED_TIMESTEP = 1000 / 30; // 30 FPS target (33.33ms per frame)
let accumulator = 0;
let lastTime = performance.now();

function gameLoop(currentTime) {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;
    
    accumulator += deltaTime;
    
    // Update physics in fixed timesteps
    while (accumulator >= FIXED_TIMESTEP) {
        updatePhysics(FIXED_TIMESTEP);
        accumulator -= FIXED_TIMESTEP;
    }
    
    // Render with interpolation
    const alpha = accumulator / FIXED_TIMESTEP;
    render(alpha);
    
    requestAnimationFrame(gameLoop);
}
```

**Benefits**:
- Physics behave identically regardless of frame rate
- Deterministic gameplay
- Smooth rendering with interpolation
- Prevents physics bugs from variable frame times

**Trade-offs**:
- Slightly more complex than simple delta time
- Requires interpolation for smooth rendering

---

### Pattern 2: Asset Preloading with Retry

**Purpose**: Load all assets before game starts with automatic retry on failure

**Pattern Type**: Resource Loading Pattern

**Implementation**:
```javascript
class AssetLoader {
    constructor() {
        this.assets = {};
        this.loadQueue = [];
        this.retryAttempts = 3;
        this.retryDelay = 1000; // 1 second
    }
    
    async loadImage(name, url) {
        return this.loadWithRetry(name, url, 'image');
    }
    
    async loadAudio(name, url) {
        return this.loadWithRetry(name, url, 'audio');
    }
    
    async loadWithRetry(name, url, type, attempt = 1) {
        try {
            if (type === 'image') {
                const img = new Image();
                await new Promise((resolve, reject) => {
                    img.onload = resolve;
                    img.onerror = reject;
                    img.src = url;
                });
                this.assets[name] = img;
            } else if (type === 'audio') {
                const response = await fetch(url);
                const arrayBuffer = await response.arrayBuffer();
                const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                this.assets[name] = audioBuffer;
            }
            return this.assets[name];
        } catch (error) {
            if (attempt < this.retryAttempts) {
                console.warn(`Failed to load ${name}, retrying (${attempt}/${this.retryAttempts})...`);
                await new Promise(resolve => setTimeout(resolve, this.retryDelay));
                return this.loadWithRetry(name, url, type, attempt + 1);
            } else {
                console.error(`Failed to load ${name} after ${this.retryAttempts} attempts`);
                throw error;
            }
        }
    }
    
    async loadAll() {
        // Load all assets in parallel
        const promises = this.loadQueue.map(item => 
            item.type === 'image' 
                ? this.loadImage(item.name, item.url)
                : this.loadAudio(item.name, item.url)
        );
        await Promise.all(promises);
    }
}
```

**Benefits**:
- Resilient to temporary network issues
- Smooth gameplay (no in-game loading)
- Clear loading progress feedback
- Automatic recovery from transient failures

**Trade-offs**:
- Initial loading delay
- May delay game start if retries needed

---

### Pattern 3: Object Pooling for Walls

**Purpose**: Reduce garbage collection pauses by reusing wall objects

**Pattern Type**: Object Pool Pattern

**Implementation**:
```javascript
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
            width: 80,
            height: 400,
            gapY: 0,
            gapHeight: 150,
            active: false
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
    
    update(deltaTime) {
        for (let i = this.active.length - 1; i >= 0; i--) {
            const wall = this.active[i];
            wall.x -= wallSpeed * deltaTime;
            
            // Release walls that are off-screen
            if (wall.x + wall.width < 0) {
                this.release(wall);
            }
        }
    }
}
```

**Benefits**:
- Reduces garbage collection pauses
- Consistent performance
- Predictable memory usage
- Faster object creation

**Trade-offs**:
- Slightly more complex code
- Fixed memory overhead

---

### Pattern 4: Canvas Rendering Optimization

**Purpose**: Optimize Canvas rendering for smooth 30 FPS gameplay

**Pattern Type**: Rendering Optimization Pattern

**Implementation**:
```javascript
class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // Disable image smoothing for pixel art
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.webkitImageSmoothingEnabled = false;
        this.ctx.mozImageSmoothingEnabled = false;
        
        // Set canvas size
        this.resize();
    }
    
    resize() {
        // Set internal size (actual pixels)
        this.canvas.width = 800;
        this.canvas.height = 600;
        
        // Set display size (CSS pixels)
        this.canvas.style.width = '800px';
        this.canvas.style.height = '600px';
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawSprite(sprite, x, y, width, height) {
        this.ctx.drawImage(sprite, x, y, width, height);
    }
    
    drawText(text, x, y, fontSize = 32, color = '#FFFFFF') {
        this.ctx.font = `${fontSize}px monospace`;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(text, x, y);
    }
    
    drawRect(x, y, width, height, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, width, height);
    }
}
```

**Benefits**:
- Crisp pixel art rendering
- Consistent visual quality
- Optimized for 2D games
- Simple API

---

## Security Patterns

### Pattern 5: Global Error Handler with Fail-Safe Defaults

**Purpose**: Catch all errors, log them, and fail safely (SECURITY-15)

**Pattern Type**: Error Handling Pattern

**Implementation**:
```javascript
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
        
        return criticalPatterns.some(pattern => 
            pattern.test(error.message)
        );
    }
    
    failSafe() {
        // Stop game loop
        if (window.gameLoopId) {
            cancelAnimationFrame(window.gameLoopId);
        }
        
        // Show generic error (no technical details)
        console.log('Game stopped due to an error');
        
        // Reset to safe state
        if (window.game) {
            window.game.reset();
        }
    }
}
```

**Benefits**:
- Complies with SECURITY-15
- Prevents information disclosure
- Fails closed (safe default)
- Centralized error handling

---

### Pattern 6: Input Validation Pattern

**Purpose**: Validate all user input (SECURITY-05)

**Pattern Type**: Input Validation Pattern

**Implementation**:
```javascript
class InputValidator {
    static validateKeyboardInput(event) {
        // Only accept spacebar (keyCode 32 or key ' ')
        const validKeys = [' ', 'Space', 32];
        return validKeys.includes(event.key) || validKeys.includes(event.keyCode);
    }
    
    static validateHighScore(score) {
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
    
    static sanitizeLocalStorageData(data) {
        try {
            const parsed = JSON.parse(data);
            
            if (!this.validateHighScore(parsed.highScore)) {
                console.warn('Invalid high score data, resetting');
                return { highScore: 0 };
            }
            
            return parsed;
        } catch (error) {
            console.warn('Failed to parse local storage data, resetting');
            return { highScore: 0 };
        }
    }
}
```

**Benefits**:
- Complies with SECURITY-05
- Prevents invalid input
- Type safety
- Data integrity

---

### Pattern 7: Content Security Policy Implementation

**Purpose**: Implement strict CSP (SECURITY-04)

**Pattern Type**: Security Configuration Pattern

**Implementation**:

**HTTP Header Configuration** (preferred):
```
Content-Security-Policy: default-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
```

**Server Configuration Examples**:

**Nginx**:
```nginx
add_header Content-Security-Policy "default-src 'self'" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

**Apache (.htaccess)**:
```apache
Header set Content-Security-Policy "default-src 'self'"
Header set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header set X-Content-Type-Options "nosniff"
Header set X-Frame-Options "DENY"
Header set Referrer-Policy "strict-origin-when-cross-origin"
```

**Netlify (_headers file)**:
```
/*
  Content-Security-Policy: default-src 'self'
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
```

**Benefits**:
- Complies with SECURITY-04
- Prevents XSS attacks
- Defense in depth
- Industry best practice

---

## Reliability Patterns

### Pattern 8: Simple State Machine

**Purpose**: Manage game states reliably

**Pattern Type**: State Machine Pattern

**Implementation**:
```javascript
const GameState = {
    START: 'START',
    PLAYING: 'PLAYING',
    GAME_OVER: 'GAME_OVER'
};

class GameStateMachine {
    constructor() {
        this.currentState = GameState.START;
    }
    
    setState(newState) {
        // Validate state transition
        if (!this.isValidTransition(this.currentState, newState)) {
            console.warn(`Invalid state transition: ${this.currentState} -> ${newState}`);
            return false;
        }
        
        this.currentState = newState;
        this.onStateChange(newState);
        return true;
    }
    
    isValidTransition(from, to) {
        const validTransitions = {
            [GameState.START]: [GameState.PLAYING],
            [GameState.PLAYING]: [GameState.GAME_OVER],
            [GameState.GAME_OVER]: [GameState.START]
        };
        
        return validTransitions[from]?.includes(to) || false;
    }
    
    onStateChange(newState) {
        switch (newState) {
            case GameState.START:
                this.handleStartState();
                break;
            case GameState.PLAYING:
                this.handlePlayingState();
                break;
            case GameState.GAME_OVER:
                this.handleGameOverState();
                break;
        }
    }
    
    handleStartState() {
        // Show start screen
        // Reset game variables
    }
    
    handlePlayingState() {
        // Start game loop
        // Enable input
    }
    
    handleGameOverState() {
        // Show game over screen
        // Save high score
        // Play game over sound
    }
}
```

**Benefits**:
- Clear state management
- Prevents invalid transitions
- Easy to understand and maintain
- Predictable behavior

---

### Pattern 9: Resilient Error Recovery

**Purpose**: Continue gameplay on non-critical errors

**Pattern Type**: Error Recovery Pattern

**Implementation**:
```javascript
class ErrorRecovery {
    static handleNonCriticalError(error, context) {
        // Log error
        console.error(`Non-critical error in ${context}:`, error);
        
        // Continue gameplay
        // User is unaware of the error
        
        // Apply recovery strategy based on context
        switch (context) {
            case 'audio':
                // Disable audio if it fails
                window.game.audioEnabled = false;
                break;
            case 'rendering':
                // Skip this frame, continue next frame
                break;
            case 'scoring':
                // Use last known good score
                break;
            default:
                // Generic recovery: log and continue
                break;
        }
    }
}
```

**Benefits**:
- Resilient gameplay
- Better user experience
- Graceful degradation
- Prevents unnecessary crashes

---

### Pattern 10: Bounding Box Collision Detection

**Purpose**: Fast and reliable collision detection

**Pattern Type**: Collision Detection Pattern

**Implementation**:
```javascript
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
            height: canvas.height - (wall.gapY + wall.gapHeight)
        };
        
        return this.checkAABB(ghosty, topWall) || 
               this.checkAABB(ghosty, bottomWall);
    }
    
    static checkGhostyGroundCollision(ghosty, groundY) {
        return ghosty.y + ghosty.height >= groundY;
    }
}
```

**Benefits**:
- Fast performance
- Simple implementation
- Sufficient accuracy for this game
- Easy to debug

---

## Code Organization Patterns

### Pattern 11: IIFE with Namespace

**Purpose**: Organize code in single file with clean namespace

**Pattern Type**: Module Pattern

**Implementation**:
```javascript
const FlappyKiro = (function() {
    'use strict';
    
    // Private variables
    let canvas, ctx, gameState, assets;
    
    // Private functions
    function init() {
        // Initialize game
    }
    
    function update(deltaTime) {
        // Update game logic
    }
    
    function render() {
        // Render game
    }
    
    // Public API
    return {
        init: init,
        start: function() {
            // Start game
        },
        reset: function() {
            // Reset game
        }
    };
})();

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    FlappyKiro.init();
});
```

**Benefits**:
- Clean namespace
- Encapsulation
- No global pollution
- Classic, well-understood pattern

---

## Pattern Summary

| Pattern | Purpose | NFR Addressed |
|---------|---------|---------------|
| Fixed Timestep Accumulator | Consistent physics | PERF-1, PERF-3 |
| Asset Preloading with Retry | Reliable asset loading | PERF-2, REL-1 |
| Object Pooling | Reduce GC pauses | PERF-4 |
| Canvas Optimization | Smooth rendering | PERF-1, USAB-3 |
| Global Error Handler | Fail-safe defaults | SEC-3, SECURITY-15 |
| Input Validation | Secure input handling | SEC-4, SECURITY-05 |
| CSP Implementation | XSS prevention | SEC-1, SEC-2, SECURITY-04 |
| Simple State Machine | Reliable state management | REL-2 |
| Error Recovery | Resilient gameplay | REL-1 |
| AABB Collision | Fast collision detection | PERF-1 |
| IIFE Namespace | Clean code organization | CODE-1, MAINT-1 |


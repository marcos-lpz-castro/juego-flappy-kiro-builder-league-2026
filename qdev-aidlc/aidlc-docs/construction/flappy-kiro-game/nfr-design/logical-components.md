# Logical Components - Flappy Kiro Game

## Overview
This document defines the logical components that make up the Flappy Kiro game architecture.

---

## Component Architecture

```
+----------------------------------------------------------+
|                    FlappyKiro (Main)                     |
|  +----------------------------------------------------+  |
|  |              Game State Machine                    |  |
|  |  (START, PLAYING, GAME_OVER)                       |  |
|  +----------------------------------------------------+  |
|                          |                               |
|     +--------------------+--------------------+          |
|     |                    |                    |          |
|     v                    v                    v          |
|  +----------+      +----------+        +----------+      |
|  |  Asset   |      |  Input   |        | Renderer |      |
|  | Manager  |      | Handler  |        |          |      |
|  +----------+      +----------+        +----------+      |
|                                                           |
|  +----------+      +----------+        +----------+      |
|  |  Game    |      | Collision|        |  Audio   |      |
|  |  Engine  |      | Detector |        | Manager  |      |
|  +----------+      +----------+        +----------+      |
|                                                           |
|  +----------+      +----------+                          |
|  |  Score   |      |   Wall   |                          |
|  | Manager  |      |   Pool   |                          |
|  +----------+      +----------+                          |
+----------------------------------------------------------+
```

---

## Core Components

### Component 1: Game State Machine

**Purpose**: Manage game states and transitions

**Responsibilities**:
- Track current game state (START, PLAYING, GAME_OVER)
- Validate and execute state transitions
- Trigger state-specific behaviors
- Coordinate component initialization/cleanup per state

**Interfaces**:
```javascript
class GameStateMachine {
    // Properties
    currentState: GameState
    
    // Methods
    setState(newState: GameState): boolean
    isValidTransition(from: GameState, to: GameState): boolean
    onStateChange(newState: GameState): void
    handleStartState(): void
    handlePlayingState(): void
    handleGameOverState(): void
}
```

**Dependencies**:
- None (core component)

**State Diagram**:
```
    START
      |
      | (user clicks start)
      v
   PLAYING
      |
      | (collision detected)
      v
  GAME_OVER
      |
      | (user clicks restart)
      v
    START
```

---

### Component 2: Asset Manager

**Purpose**: Load and manage game assets (images, sounds)

**Responsibilities**:
- Preload all assets before game starts
- Retry failed asset loads automatically
- Provide access to loaded assets
- Track loading progress
- Handle asset loading errors

**Interfaces**:
```javascript
class AssetManager {
    // Properties
    assets: Map<string, Asset>
    loadQueue: Array<AssetLoadRequest>
    retryAttempts: number
    retryDelay: number
    
    // Methods
    loadImage(name: string, url: string): Promise<Image>
    loadAudio(name: string, url: string): Promise<AudioBuffer>
    loadWithRetry(name: string, url: string, type: string, attempt: number): Promise<Asset>
    loadAll(): Promise<void>
    getAsset(name: string): Asset
    getLoadProgress(): number
}
```

**Dependencies**:
- Browser Image API
- Web Audio API
- Fetch API

**Assets to Load**:
- `ghosty.png` - Player sprite
- `jump.wav` - Jump sound effect
- `game_over.wav` - Game over sound effect

---

### Component 3: Input Handler

**Purpose**: Handle keyboard input and validate it

**Responsibilities**:
- Listen for keyboard events
- Validate input (only spacebar accepted)
- Trigger jump action when spacebar pressed
- Prevent input during invalid game states
- Clean up event listeners

**Interfaces**:
```javascript
class InputHandler {
    // Properties
    enabled: boolean
    keyHandlers: Map<string, Function>
    
    // Methods
    enable(): void
    disable(): void
    onKeyDown(event: KeyboardEvent): void
    validateInput(event: KeyboardEvent): boolean
    handleJump(): void
    cleanup(): void
}
```

**Dependencies**:
- GameStateMachine (check if input allowed)
- GameEngine (trigger jump action)

**Input Validation**:
- Only accept spacebar key
- Only process input in PLAYING state
- Ignore repeated key presses (key held down)

---

### Component 4: Renderer

**Purpose**: Render game graphics to Canvas

**Responsibilities**:
- Clear canvas each frame
- Render all game objects (ghosty, walls, ground, UI)
- Render text (score, high score, messages)
- Optimize rendering for pixel art
- Handle canvas resizing

**Interfaces**:
```javascript
class Renderer {
    // Properties
    canvas: HTMLCanvasElement
    ctx: CanvasRenderingContext2D
    
    // Methods
    clear(): void
    resize(): void
    drawSprite(sprite: Image, x: number, y: number, width: number, height: number): void
    drawText(text: string, x: number, y: number, fontSize: number, color: string): void
    drawRect(x: number, y: number, width: number, height: number, color: string): void
    renderStartScreen(): void
    renderGameplay(): void
    renderGameOver(): void
}
```

**Dependencies**:
- Canvas 2D Context API
- AssetManager (get sprites)
- GameStateMachine (determine what to render)

**Rendering Order**:
1. Clear canvas
2. Draw background
3. Draw walls
4. Draw ground
5. Draw ghosty
6. Draw UI (score, high score)
7. Draw state-specific overlays (start screen, game over)

---

### Component 5: Game Engine

**Purpose**: Core game logic and physics

**Responsibilities**:
- Run game loop with fixed timestep
- Update ghosty physics (gravity, jump)
- Update wall positions
- Check for scoring (passing through walls)
- Detect game over conditions
- Manage game timing and speed progression

**Interfaces**:
```javascript
class GameEngine {
    // Properties
    ghosty: GameObject
    walls: Array<GameObject>
    score: number
    gameSpeed: number
    gravity: number
    jumpVelocity: number
    
    // Methods
    init(): void
    update(deltaTime: number): void
    updatePhysics(fixedDeltaTime: number): void
    updateGhosty(deltaTime: number): void
    updateWalls(deltaTime: number): void
    spawnWall(): void
    jump(): void
    checkScoring(): void
    checkGameOver(): boolean
    reset(): void
}
```

**Dependencies**:
- CollisionDetector (check collisions)
- WallPool (manage wall objects)
- ScoreManager (update score)
- AudioManager (play sounds)

**Physics Constants**:
- Gravity: 1200 pixels/second²
- Jump velocity: -400 pixels/second
- Wall speed: 200 pixels/second (increases with score)
- Wall spawn interval: 2 seconds

---

### Component 6: Collision Detector

**Purpose**: Detect collisions between game objects

**Responsibilities**:
- Check ghosty-wall collisions (AABB)
- Check ghosty-ground collisions
- Provide collision detection utilities
- Optimize collision checks

**Interfaces**:
```javascript
class CollisionDetector {
    // Static methods
    static checkAABB(rect1: Rectangle, rect2: Rectangle): boolean
    static checkGhostyWallCollision(ghosty: GameObject, wall: GameObject): boolean
    static checkGhostyGroundCollision(ghosty: GameObject, groundY: number): boolean
    static checkPointInRect(x: number, y: number, rect: Rectangle): boolean
}
```

**Dependencies**:
- None (utility component)

**Collision Types**:
- Ghosty vs Top Wall (AABB)
- Ghosty vs Bottom Wall (AABB)
- Ghosty vs Ground (Y-coordinate check)

---

### Component 7: Audio Manager

**Purpose**: Manage game audio playback

**Responsibilities**:
- Initialize Web Audio API context
- Play sound effects
- Handle audio failures gracefully
- Manage audio enabled/disabled state
- Clean up audio resources

**Interfaces**:
```javascript
class AudioManager {
    // Properties
    audioContext: AudioContext
    enabled: boolean
    sounds: Map<string, AudioBuffer>
    
    // Methods
    init(): void
    playSound(name: string): void
    playJump(): void
    playGameOver(): void
    enable(): void
    disable(): void
    cleanup(): void
}
```

**Dependencies**:
- Web Audio API
- AssetManager (get audio buffers)

**Sounds**:
- Jump sound (jump.wav) - plays on spacebar press
- Game over sound (game_over.wav) - plays on collision

**Error Handling**:
- If audio fails, disable audio and continue gameplay
- Log errors but don't crash game

---

### Component 8: Score Manager

**Purpose**: Manage scoring and high score persistence

**Responsibilities**:
- Track current score
- Update score when passing walls
- Load high score from local storage
- Save high score to local storage
- Validate high score data
- Display score and high score

**Interfaces**:
```javascript
class ScoreManager {
    // Properties
    currentScore: number
    highScore: number
    
    // Methods
    init(): void
    incrementScore(): void
    resetScore(): void
    loadHighScore(): number
    saveHighScore(): void
    validateHighScore(score: number): boolean
    getCurrentScore(): number
    getHighScore(): number
}
```

**Dependencies**:
- Local Storage API
- InputValidator (validate high score data)

**Local Storage**:
- Key: `flappyKiro_highScore`
- Value: JSON object `{ highScore: number }`
- Validation: Type check, range check (0-9999), NaN/Infinity check

---

### Component 9: Wall Pool

**Purpose**: Manage wall objects using object pooling

**Responsibilities**:
- Pre-create pool of wall objects
- Acquire walls from pool when needed
- Release walls back to pool when off-screen
- Update all active walls
- Provide wall collision data

**Interfaces**:
```javascript
class WallPool {
    // Properties
    pool: Array<Wall>
    active: Array<Wall>
    poolSize: number
    
    // Methods
    createWall(): Wall
    acquire(x: number, gapY: number): Wall
    release(wall: Wall): void
    update(deltaTime: number): void
    getActiveWalls(): Array<Wall>
    reset(): void
}
```

**Dependencies**:
- None (self-contained)

**Pool Configuration**:
- Initial pool size: 10 walls
- Expand pool if needed (rare)
- Typical active walls: 3-4 at a time

---

### Component 10: Error Handler

**Purpose**: Global error handling and fail-safe behavior

**Responsibilities**:
- Catch all unhandled errors
- Log errors to console
- Determine if error is critical
- Execute fail-safe behavior for critical errors
- Continue gameplay for non-critical errors

**Interfaces**:
```javascript
class ErrorHandler {
    // Methods
    setupGlobalHandlers(): void
    handleError(error: Error): void
    isCriticalError(error: Error): boolean
    failSafe(): void
}
```

**Dependencies**:
- GameStateMachine (reset game on critical error)

**Error Classification**:
- **Critical**: Canvas errors, context errors, undefined function errors
- **Non-critical**: Audio errors, rendering glitches, network errors

---

## Component Interaction Flow

### Game Initialization Flow
```
1. ErrorHandler.setupGlobalHandlers()
2. AssetManager.loadAll()
   - Show loading screen
   - Load ghosty.png, jump.wav, game_over.wav
   - Retry on failure
3. Renderer.init()
   - Get canvas context
   - Disable image smoothing
4. AudioManager.init()
   - Create AudioContext
5. ScoreManager.init()
   - Load high score from local storage
6. GameEngine.init()
   - Initialize ghosty, walls, physics
7. InputHandler.enable()
   - Add keyboard event listeners
8. GameStateMachine.setState(START)
   - Show start screen
```

### Gameplay Loop Flow
```
1. requestAnimationFrame(gameLoop)
2. Calculate deltaTime
3. Accumulate time for fixed timestep
4. While accumulated time >= fixed timestep:
   a. GameEngine.updatePhysics(fixedTimestep)
      - Update ghosty position (gravity)
      - Update wall positions
      - Check for wall spawning
   b. CollisionDetector.checkCollisions()
      - Check ghosty-wall collisions
      - Check ghosty-ground collision
   c. If collision detected:
      - GameStateMachine.setState(GAME_OVER)
      - AudioManager.playGameOver()
      - ScoreManager.saveHighScore()
   d. GameEngine.checkScoring()
      - If ghosty passed wall:
        - ScoreManager.incrementScore()
        - AudioManager.playJump() (optional)
5. Renderer.render(interpolationAlpha)
   - Clear canvas
   - Draw all game objects
   - Draw UI
6. Repeat
```

### Input Handling Flow
```
1. User presses spacebar
2. InputHandler.onKeyDown(event)
3. InputHandler.validateInput(event)
   - Check if spacebar
   - Check if game state is PLAYING
4. If valid:
   a. GameEngine.jump()
      - Set ghosty velocity to jumpVelocity
   b. AudioManager.playJump()
```

### State Transition Flow
```
START -> PLAYING:
1. User clicks start button
2. GameStateMachine.setState(PLAYING)
3. GameEngine.reset()
4. ScoreManager.resetScore()
5. InputHandler.enable()
6. Start game loop

PLAYING -> GAME_OVER:
1. Collision detected
2. GameStateMachine.setState(GAME_OVER)
3. AudioManager.playGameOver()
4. ScoreManager.saveHighScore()
5. InputHandler.disable()
6. Show game over screen

GAME_OVER -> START:
1. User clicks restart button
2. GameStateMachine.setState(START)
3. Show start screen
```

---

## Component Dependencies Graph

```
ErrorHandler (no dependencies)
    |
    v
AssetManager
    |
    +----> Renderer
    |
    +----> AudioManager
    
InputValidator (no dependencies)
    |
    v
ScoreManager
    
WallPool (no dependencies)
    
CollisionDetector (no dependencies)
    |
    v
GameEngine
    |
    +----> WallPool
    +----> ScoreManager
    +----> AudioManager
    +----> CollisionDetector
    
GameStateMachine
    |
    +----> GameEngine
    +----> Renderer
    +----> InputHandler
    +----> ScoreManager
```

---

## Component Lifecycle

### Initialization Phase
1. ErrorHandler - setup global handlers
2. AssetManager - load all assets
3. Renderer - initialize canvas
4. AudioManager - initialize audio context
5. ScoreManager - load high score
6. WallPool - create pool
7. GameEngine - initialize game objects
8. InputHandler - add event listeners
9. GameStateMachine - set initial state (START)

### Runtime Phase
- GameEngine - update every frame
- Renderer - render every frame
- InputHandler - process input events
- CollisionDetector - check collisions every frame
- ScoreManager - update score as needed
- AudioManager - play sounds as needed
- WallPool - manage wall lifecycle

### Cleanup Phase
1. InputHandler - remove event listeners
2. AudioManager - close audio context
3. GameEngine - stop game loop
4. ScoreManager - save high score
5. Renderer - clear canvas
6. WallPool - reset pool

---

## Component Summary

| Component | Type | Dependencies | Primary Responsibility |
|-----------|------|--------------|------------------------|
| GameStateMachine | Core | None | State management |
| AssetManager | Resource | Browser APIs | Asset loading |
| InputHandler | Input | GameStateMachine, GameEngine | Input processing |
| Renderer | Rendering | Canvas API, AssetManager | Graphics rendering |
| GameEngine | Logic | Multiple | Game logic & physics |
| CollisionDetector | Utility | None | Collision detection |
| AudioManager | Audio | Web Audio API, AssetManager | Sound playback |
| ScoreManager | Data | Local Storage API | Score management |
| WallPool | Optimization | None | Object pooling |
| ErrorHandler | Infrastructure | GameStateMachine | Error handling |


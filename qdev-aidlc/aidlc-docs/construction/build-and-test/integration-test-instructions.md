# Integration Test Instructions - Flappy Kiro Game

## Overview

This document provides integration testing instructions for Flappy Kiro. Since this is a single-unit client-side game with no backend services or external APIs, integration testing focuses on verifying that all game components work together correctly.

---

## Integration Test Scope

The Flappy Kiro game has the following component integrations to test:

1. **Game Engine ↔ Renderer**: Game state updates trigger correct rendering
2. **Input Handler ↔ Game Engine**: User input affects game state correctly
3. **Audio Manager ↔ Game Engine**: Game events trigger correct sounds
4. **Score Manager ↔ Local Storage**: Score persistence works correctly
5. **Collision Detector ↔ Game Engine**: Collisions trigger correct game state changes
6. **Asset Manager ↔ All Components**: Assets load and are used correctly

---

## Test Environment Setup

### 1. Start Local Development Server

```bash
python3 -m http.server 8000
# OR
npm start
```

### 2. Open Browser with Dev Tools

1. Navigate to `http://localhost:8000`
2. Open browser console (F12)
3. Open Network tab for asset monitoring

---

## Integration Test Scenarios

### INT-1: Complete Game Flow Integration

**Description**: Test the complete game flow from start to game over

**Components Involved**:
- GameStateMachine
- GameEngine
- Renderer
- InputHandler
- AudioManager
- ScoreManager
- CollisionDetector

**Test Steps**:
1. Load game (START state)
2. Press spacebar to start (transition to PLAYING state)
3. Play game and pass through 3 walls
4. Collide with wall (transition to GAME_OVER state)
5. Press spacebar to restart (transition back to START state)

**Expected Results**:
- ✅ State transitions occur correctly
- ✅ Rendering updates for each state
- ✅ Input processed correctly in each state
- ✅ Sounds play at correct times
- ✅ Score updates correctly
- ✅ Collision detection triggers game over
- ✅ Game resets correctly on restart

**Pass/Fail**: _____

---

### INT-2: Asset Loading and Usage Integration

**Description**: Verify assets load correctly and are used by all components

**Components Involved**:
- AssetManager
- Renderer (uses ghosty.png)
- AudioManager (uses jump.wav, game_over.wav)

**Test Steps**:
1. Load game and monitor Network tab
2. Verify all assets load with 200 status
3. Start game and verify Ghosty sprite renders
4. Press spacebar and verify jump sound plays
5. Collide with wall and verify game over sound plays

**Expected Results**:
- ✅ All assets load successfully
- ✅ Ghosty sprite renders correctly
- ✅ Jump sound plays when spacebar pressed
- ✅ Game over sound plays on collision
- ✅ No missing asset errors
- ✅ Game waits for assets before starting

**Pass/Fail**: _____

---

### INT-3: Input to Physics Integration

**Description**: Verify input correctly affects game physics

**Components Involved**:
- InputHandler
- GameEngine (physics)
- Renderer

**Test Steps**:
1. Start game
2. Observe Ghosty descending (gravity)
3. Press spacebar
4. Observe Ghosty ascending (jump)
5. Release spacebar
6. Observe Ghosty descending again

**Expected Results**:
- ✅ Gravity applied continuously
- ✅ Spacebar press triggers jump
- ✅ Jump velocity applied correctly
- ✅ Ghosty position updates smoothly
- ✅ Rendering reflects physics changes
- ✅ No input lag

**Pass/Fail**: _____

---

### INT-4: Collision to Game State Integration

**Description**: Verify collision detection triggers correct game state changes

**Components Involved**:
- CollisionDetector
- GameEngine
- GameStateMachine
- AudioManager
- Renderer

**Test Steps**:
1. Start game
2. Intentionally collide with top wall
3. Verify game over sequence
4. Restart and collide with bottom wall
5. Verify game over sequence
6. Restart and collide with ground
7. Verify game over sequence

**Expected Results**:
- ✅ Collision detected correctly
- ✅ Game state transitions to GAME_OVER
- ✅ Game over sound plays
- ✅ Game over screen renders
- ✅ Final score displays
- ✅ Game stops updating physics

**Pass/Fail**: _____

---

### INT-5: Score to Persistence Integration

**Description**: Verify score updates and persists correctly

**Components Involved**:
- ScoreManager
- GameEngine (scoring logic)
- Local Storage
- Renderer (score display)

**Test Steps**:
1. Clear localStorage: `localStorage.clear()`
2. Start game and achieve score of 5
3. Verify score displays during gameplay
4. End game and verify final score on game over screen
5. Verify high score displays
6. Check localStorage: `localStorage.getItem('flappyKiroHighScore')`
7. Restart game and verify high score persists
8. Achieve score of 10 (new high score)
9. Verify high score updates

**Expected Results**:
- ✅ Score increments correctly during gameplay
- ✅ Score displays in real-time
- ✅ Final score shown on game over screen
- ✅ High score saved to localStorage
- ✅ High score persists across sessions
- ✅ High score updates when beaten
- ✅ localStorage data is valid

**Pass/Fail**: _____

---

### INT-6: Difficulty Progression Integration

**Description**: Verify difficulty increases affect gameplay correctly

**Components Involved**:
- GameEngine (difficulty logic)
- WallPool (wall speed)
- ScoreManager (score tracking)

**Test Steps**:
1. Start game
2. Play until score reaches 5
3. Note wall speed
4. Continue playing until score reaches 10
5. Note wall speed increase
6. Continue playing until score reaches 15
7. Note further speed increase

**Expected Results**:
- ✅ Wall speed increases with score
- ✅ Speed increase is gradual
- ✅ Game remains playable
- ✅ Difficulty progression feels balanced
- ✅ No sudden jumps in difficulty

**Pass/Fail**: _____

---

### INT-7: Error Handling Integration

**Description**: Verify error handling works across components

**Components Involved**:
- ErrorHandler
- All components

**Test Steps**:
1. Simulate asset loading failure (rename asset file)
2. Reload game
3. Verify error handling
4. Restore asset file
5. Simulate localStorage error (disable in browser)
6. Reload game
7. Verify game still works

**Expected Results**:
- ✅ Asset loading errors handled gracefully
- ✅ User sees appropriate error message
- ✅ No stack traces shown to user
- ✅ Errors logged to console
- ✅ Game fails safely
- ✅ localStorage errors don't crash game

**Pass/Fail**: _____

---

### INT-8: Multi-Session Integration

**Description**: Verify game works correctly across multiple sessions

**Components Involved**:
- All components
- Local Storage

**Test Steps**:
1. Play game and achieve high score of 10
2. Close browser completely
3. Reopen browser and load game
4. Verify high score persists
5. Play again and achieve score of 5 (lower than high score)
6. Verify high score doesn't change
7. Play again and achieve score of 15 (new high score)
8. Verify high score updates

**Expected Results**:
- ✅ High score persists across browser sessions
- ✅ Game initializes correctly each time
- ✅ Assets load correctly each time
- ✅ High score only updates when beaten
- ✅ No data corruption

**Pass/Fail**: _____

---

## Cross-Browser Integration Testing

Test all integration scenarios in each supported browser:

### Chrome
- [ ] INT-1: Complete Game Flow
- [ ] INT-2: Asset Loading
- [ ] INT-3: Input to Physics
- [ ] INT-4: Collision to Game State
- [ ] INT-5: Score to Persistence
- [ ] INT-6: Difficulty Progression
- [ ] INT-7: Error Handling
- [ ] INT-8: Multi-Session

### Firefox
- [ ] INT-1: Complete Game Flow
- [ ] INT-2: Asset Loading
- [ ] INT-3: Input to Physics
- [ ] INT-4: Collision to Game State
- [ ] INT-5: Score to Persistence
- [ ] INT-6: Difficulty Progression
- [ ] INT-7: Error Handling
- [ ] INT-8: Multi-Session

### Safari
- [ ] INT-1: Complete Game Flow
- [ ] INT-2: Asset Loading
- [ ] INT-3: Input to Physics
- [ ] INT-4: Collision to Game State
- [ ] INT-5: Score to Persistence
- [ ] INT-6: Difficulty Progression
- [ ] INT-7: Error Handling
- [ ] INT-8: Multi-Session

### Edge
- [ ] INT-1: Complete Game Flow
- [ ] INT-2: Asset Loading
- [ ] INT-3: Input to Physics
- [ ] INT-4: Collision to Game State
- [ ] INT-5: Score to Persistence
- [ ] INT-6: Difficulty Progression
- [ ] INT-7: Error Handling
- [ ] INT-8: Multi-Session

---

## Integration Test Summary

**Total Integration Scenarios**: 8
**Browsers Tested**: 4

**Passed**: _____
**Failed**: _____
**Blocked**: _____

**Overall Status**: ☐ PASS ☐ FAIL

**Critical Issues Found**:
_____________________________________
_____________________________________

**Notes**:
_____________________________________
_____________________________________

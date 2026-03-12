# Unit Test Execution - Flappy Kiro Game

## Overview

This document provides instructions for testing the Flappy Kiro game. Since this is a vanilla JavaScript game without a formal unit testing framework, testing will be performed through manual functional testing and browser-based validation.

---

## Manual Functional Testing

### Test Environment Setup

1. **Start local development server**:
   ```bash
   python3 -m http.server 8000
   # OR
   npm start
   ```

2. **Open browser**: Navigate to `http://localhost:8000`

3. **Open browser console**: Press F12 or right-click → Inspect → Console tab

---

## Test Cases

### TC-1: Game Initialization

**Objective**: Verify game initializes correctly

**Steps**:
1. Load game in browser
2. Check browser console for errors
3. Verify start screen displays

**Expected Results**:
- ✅ No console errors
- ✅ Start screen visible with "Flappy Kiro" title
- ✅ "Press SPACE to Start" message visible
- ✅ Ghosty sprite visible on start screen
- ✅ High score displays (0 if first time)

**Pass/Fail**: _____

---

### TC-2: Asset Loading

**Objective**: Verify all assets load correctly

**Steps**:
1. Load game in browser
2. Check Network tab in browser dev tools
3. Verify all assets loaded with 200 status

**Expected Results**:
- ✅ ghosty.png loads successfully (200 status)
- ✅ jump.wav loads successfully (200 status)
- ✅ game_over.wav loads successfully (200 status)
- ✅ No 404 errors in console
- ✅ Loading screen displays during asset load (if visible)

**Pass/Fail**: _____

---

### TC-3: Game Start

**Objective**: Verify game starts when spacebar pressed

**Steps**:
1. On start screen, press spacebar
2. Observe game state transition

**Expected Results**:
- ✅ Game transitions from START to PLAYING state
- ✅ Ghosty begins moving right
- ✅ Walls begin spawning and moving left
- ✅ Score displays as "0"
- ✅ Jump sound plays when spacebar pressed

**Pass/Fail**: _____

---

### TC-4: Ghosty Physics

**Objective**: Verify Ghosty physics work correctly

**Steps**:
1. Start game
2. Observe Ghosty without pressing spacebar
3. Press spacebar multiple times
4. Observe Ghosty movement

**Expected Results**:
- ✅ Ghosty descends automatically (gravity)
- ✅ Ghosty ascends when spacebar pressed
- ✅ Ghosty moves right continuously
- ✅ Jump sound plays on each spacebar press
- ✅ Physics feel smooth and responsive

**Pass/Fail**: _____

---

### TC-5: Wall Spawning and Movement

**Objective**: Verify walls spawn and move correctly

**Steps**:
1. Start game
2. Observe wall spawning
3. Let game run for 30 seconds
4. Observe wall behavior

**Expected Results**:
- ✅ Walls spawn continuously
- ✅ Walls move from right to left
- ✅ Wall gaps are random heights
- ✅ Wall gaps are consistent size
- ✅ Walls despawn when off-screen (no memory leak)

**Pass/Fail**: _____

---

### TC-6: Collision Detection

**Objective**: Verify collision detection works correctly

**Steps**:
1. Start game
2. Intentionally collide with top wall
3. Restart and collide with bottom wall
4. Restart and collide with ground

**Expected Results**:
- ✅ Game ends on collision with top wall
- ✅ Game ends on collision with bottom wall
- ✅ Game ends on collision with ground
- ✅ Game over sound plays
- ✅ Game over screen displays

**Pass/Fail**: _____

---

### TC-7: Scoring System

**Objective**: Verify scoring works correctly

**Steps**:
1. Start game
2. Successfully pass through 5 wall pairs
3. Observe score updates

**Expected Results**:
- ✅ Score increments by 1 for each wall pair passed
- ✅ Score displays correctly during gameplay
- ✅ Score updates immediately when passing walls
- ✅ Final score displays on game over screen

**Pass/Fail**: _____

---

### TC-8: High Score Persistence

**Objective**: Verify high score saves and loads

**Steps**:
1. Start game and achieve score of 5
2. End game (collide with wall)
3. Note high score on game over screen
4. Restart game
5. Check high score on start screen
6. Close browser and reopen
7. Check high score persists

**Expected Results**:
- ✅ High score displays on game over screen
- ✅ High score displays on start screen after restart
- ✅ High score persists after browser close/reopen
- ✅ High score updates when new high score achieved
- ✅ High score stored in localStorage

**Pass/Fail**: _____

---

### TC-9: Difficulty Progression

**Objective**: Verify difficulty increases with score

**Steps**:
1. Start game
2. Play until score reaches 10
3. Observe wall speed

**Expected Results**:
- ✅ Wall speed increases as score increases
- ✅ Difficulty progression is gradual
- ✅ Game remains playable at higher difficulties
- ✅ Speed increase is noticeable but not jarring

**Pass/Fail**: _____

---

### TC-10: Game Over and Restart

**Objective**: Verify game over and restart functionality

**Steps**:
1. Start game and collide with wall
2. Observe game over screen
3. Press spacebar to restart
4. Verify game resets correctly

**Expected Results**:
- ✅ Game over screen displays
- ✅ Final score shown
- ✅ High score shown
- ✅ "Press SPACE to Restart" message visible
- ✅ Game resets to start screen on spacebar
- ✅ Score resets to 0
- ✅ Walls reset
- ✅ Ghosty position resets

**Pass/Fail**: _____

---

### TC-11: Audio Functionality

**Objective**: Verify all audio works correctly

**Steps**:
1. Start game with audio enabled
2. Press spacebar (jump)
3. Collide with wall (game over)
4. Test with audio muted

**Expected Results**:
- ✅ Jump sound plays on spacebar press
- ✅ Game over sound plays on collision
- ✅ Sounds are clear and not distorted
- ✅ Game works correctly with audio muted
- ✅ No audio errors in console

**Pass/Fail**: _____

---

### TC-12: Visual Consistency

**Objective**: Verify pixel art style is consistent

**Steps**:
1. Load game
2. Inspect all visual elements
3. Check for blurry or anti-aliased graphics

**Expected Results**:
- ✅ Ghosty sprite is crisp (not blurry)
- ✅ Walls are pixel-perfect
- ✅ Text is readable
- ✅ No anti-aliasing on pixel art
- ✅ Visual style is consistent

**Pass/Fail**: _____

---

## Browser Compatibility Testing

Test the game in all supported browsers:

### Chrome (Latest 2 Versions)
- [ ] All test cases pass
- [ ] No browser-specific issues
- [ ] Performance is acceptable

### Firefox (Latest 2 Versions)
- [ ] All test cases pass
- [ ] No browser-specific issues
- [ ] Performance is acceptable

### Safari (Latest 2 Versions)
- [ ] All test cases pass
- [ ] No browser-specific issues
- [ ] Performance is acceptable

### Edge (Latest 2 Versions)
- [ ] All test cases pass
- [ ] No browser-specific issues
- [ ] Performance is acceptable

---

## Security Testing

### SEC-1: Content Security Policy
**Test**: Check CSP headers in browser dev tools (Network tab)
- [ ] CSP header present: `default-src 'self'`
- [ ] No CSP violations in console
- [ ] Game functions correctly with strict CSP

### SEC-2: Input Validation
**Test**: Try invalid inputs
- [ ] Only spacebar triggers jump
- [ ] Other keys ignored
- [ ] No console errors from invalid input

### SEC-3: Local Storage Validation
**Test**: Tamper with localStorage
1. Open console
2. Run: `localStorage.setItem('flappyKiroHighScore', 'invalid')`
3. Reload game
- [ ] Invalid data rejected
- [ ] High score resets to 0 or valid value
- [ ] No console errors

### SEC-4: Error Handling
**Test**: Simulate errors
- [ ] Missing assets handled gracefully
- [ ] No stack traces shown to user
- [ ] Errors logged to console only

---

## Performance Testing

### PERF-1: Frame Rate
**Test**: Monitor FPS in browser dev tools
- [ ] Game maintains ~30 FPS
- [ ] No visible stuttering
- [ ] Smooth gameplay

### PERF-2: Memory Usage
**Test**: Play game for 5 minutes, monitor memory
- [ ] Memory usage stable
- [ ] No memory leaks
- [ ] Can restart multiple times without issues

---

## Test Summary

**Total Test Cases**: 12 functional + 4 browser compat + 4 security + 2 performance = 22

**Passed**: _____
**Failed**: _____
**Blocked**: _____

**Overall Status**: ☐ PASS ☐ FAIL

**Notes**:
_____________________________________
_____________________________________
_____________________________________

# Performance Test Instructions - Flappy Kiro Game

## Overview

This document provides performance testing instructions for Flappy Kiro to ensure it meets the NFR performance requirements (30 FPS target, smooth gameplay, no memory leaks).

---

## Performance Requirements

From NFR requirements:
- **Frame Rate**: Target 30 FPS, consistent frame time < 33ms
- **Memory**: Stable memory usage, no leaks during extended play
- **Asset Loading**: All assets preloaded before game starts
- **Responsiveness**: Input lag < 50ms

---

## Test Environment Setup

### 1. Start Local Development Server

```bash
python3 -m http.server 8000
# OR
npm start
```

### 2. Open Browser with Performance Tools

1. Navigate to `http://localhost:8000`
2. Open browser dev tools (F12)
3. Go to Performance tab (Chrome) or Performance tab (Firefox)

---

## Performance Test Scenarios

### PERF-1: Frame Rate Test

**Objective**: Verify game maintains target 30 FPS

**Test Steps**:
1. Open browser Performance tab
2. Start recording
3. Start game and play for 60 seconds
4. Stop recording
5. Analyze frame rate graph

**Expected Results**:
- ✅ Average FPS: ~30 FPS
- ✅ Frame time: < 33ms average
- ✅ No significant frame drops
- ✅ Consistent frame rate throughout gameplay

**Measurement**:
- Average FPS: _____ fps
- Min FPS: _____ fps
- Max FPS: _____ fps
- Frame time average: _____ ms

**Pass/Fail**: _____

---

### PERF-2: Memory Leak Test

**Objective**: Verify no memory leaks during extended gameplay

**Test Steps**:
1. Open browser Memory tab (Chrome) or Memory tool (Firefox)
2. Take heap snapshot (baseline)
3. Play game for 5 minutes
4. Take heap snapshot
5. Restart game 3 times
6. Take heap snapshot
7. Compare memory usage

**Expected Results**:
- ✅ Memory usage stable (< 10% increase over 5 minutes)
- ✅ No continuous memory growth
- ✅ Memory released after game restart
- ✅ No detached DOM nodes accumulating

**Measurement**:
- Baseline memory: _____ MB
- After 5 min: _____ MB
- After 3 restarts: _____ MB
- Memory growth: _____ %

**Pass/Fail**: _____

---

### PERF-3: Asset Loading Performance

**Objective**: Verify assets load quickly and efficiently

**Test Steps**:
1. Clear browser cache
2. Open Network tab
3. Reload game
4. Measure asset loading times

**Expected Results**:
- ✅ All assets load in < 2 seconds total
- ✅ No failed asset loads
- ✅ Assets cached correctly
- ✅ Loading screen displays during load

**Measurement**:
- ghosty.png load time: _____ ms
- jump.wav load time: _____ ms
- game_over.wav load time: _____ ms
- Total load time: _____ ms

**Pass/Fail**: _____

---

### PERF-4: Input Responsiveness

**Objective**: Verify input lag is minimal

**Test Steps**:
1. Start game
2. Press spacebar multiple times rapidly
3. Observe Ghosty response time
4. Use browser Performance tab to measure event handling

**Expected Results**:
- ✅ Input lag < 50ms
- ✅ Spacebar press triggers immediate jump
- ✅ No input buffering issues
- ✅ Responsive feel

**Measurement**:
- Average input lag: _____ ms

**Pass/Fail**: _____

---

### PERF-5: Rendering Performance

**Objective**: Verify rendering is efficient

**Test Steps**:
1. Open Performance tab
2. Start recording
3. Play game for 30 seconds
4. Stop recording
5. Analyze rendering metrics

**Expected Results**:
- ✅ Rendering time < 10ms per frame
- ✅ No layout thrashing
- ✅ Efficient Canvas operations
- ✅ No unnecessary redraws

**Measurement**:
- Average render time: _____ ms
- Paint time: _____ ms

**Pass/Fail**: _____

---

### PERF-6: CPU Usage

**Objective**: Verify CPU usage is reasonable

**Test Steps**:
1. Open Task Manager (Windows) or Activity Monitor (Mac)
2. Start game
3. Play for 2 minutes
4. Monitor CPU usage

**Expected Results**:
- ✅ CPU usage < 30% on modern hardware
- ✅ No CPU spikes
- ✅ Consistent CPU usage

**Measurement**:
- Average CPU usage: _____ %
- Peak CPU usage: _____ %

**Pass/Fail**: _____

---

### PERF-7: Long Session Stability

**Objective**: Verify game remains stable during extended play

**Test Steps**:
1. Play game continuously for 10 minutes
2. Monitor FPS, memory, and responsiveness
3. Restart game 5 times
4. Verify no degradation

**Expected Results**:
- ✅ FPS remains stable
- ✅ Memory doesn't grow continuously
- ✅ Game remains responsive
- ✅ No crashes or freezes
- ✅ Restarts work correctly

**Pass/Fail**: _____

---

## Browser-Specific Performance Testing

Test performance in all supported browsers:

### Chrome Performance
- [ ] PERF-1: Frame Rate (_____ fps avg)
- [ ] PERF-2: Memory Leak (_____ MB growth)
- [ ] PERF-3: Asset Loading (_____ ms total)
- [ ] PERF-4: Input Responsiveness (_____ ms lag)
- [ ] PERF-5: Rendering (_____ ms avg)
- [ ] PERF-6: CPU Usage (_____ % avg)
- [ ] PERF-7: Long Session Stability

### Firefox Performance
- [ ] PERF-1: Frame Rate (_____ fps avg)
- [ ] PERF-2: Memory Leak (_____ MB growth)
- [ ] PERF-3: Asset Loading (_____ ms total)
- [ ] PERF-4: Input Responsiveness (_____ ms lag)
- [ ] PERF-5: Rendering (_____ ms avg)
- [ ] PERF-6: CPU Usage (_____ % avg)
- [ ] PERF-7: Long Session Stability

### Safari Performance
- [ ] PERF-1: Frame Rate (_____ fps avg)
- [ ] PERF-2: Memory Leak (_____ MB growth)
- [ ] PERF-3: Asset Loading (_____ ms total)
- [ ] PERF-4: Input Responsiveness (_____ ms lag)
- [ ] PERF-5: Rendering (_____ ms avg)
- [ ] PERF-6: CPU Usage (_____ % avg)
- [ ] PERF-7: Long Session Stability

### Edge Performance
- [ ] PERF-1: Frame Rate (_____ fps avg)
- [ ] PERF-2: Memory Leak (_____ MB growth)
- [ ] PERF-3: Asset Loading (_____ ms total)
- [ ] PERF-4: Input Responsiveness (_____ ms lag)
- [ ] PERF-5: Rendering (_____ ms avg)
- [ ] PERF-6: CPU Usage (_____ % avg)
- [ ] PERF-7: Long Session Stability

---

## Performance Optimization Recommendations

If performance tests fail, consider these optimizations:

### Frame Rate Issues
- Reduce rendering complexity
- Optimize collision detection
- Use object pooling more aggressively
- Reduce number of simultaneous walls

### Memory Leak Issues
- Check for event listener cleanup
- Verify object pooling working correctly
- Remove unused references
- Clear arrays properly on restart

### Asset Loading Issues
- Compress images
- Use smaller audio files
- Implement progressive loading
- Add loading progress indicator

### Input Lag Issues
- Use keydown instead of keypress
- Reduce event handler complexity
- Optimize game loop
- Check for blocking operations

---

## Performance Test Summary

**Total Performance Tests**: 7
**Browsers Tested**: 4

**Passed**: _____
**Failed**: _____

**Overall Performance Status**: ☐ PASS ☐ FAIL

**Performance Metrics Summary**:
- Average FPS: _____ fps (Target: 30 fps)
- Memory Growth: _____ % (Target: < 10%)
- Asset Load Time: _____ ms (Target: < 2000ms)
- Input Lag: _____ ms (Target: < 50ms)

**Critical Performance Issues**:
_____________________________________
_____________________________________

**Notes**:
_____________________________________
_____________________________________

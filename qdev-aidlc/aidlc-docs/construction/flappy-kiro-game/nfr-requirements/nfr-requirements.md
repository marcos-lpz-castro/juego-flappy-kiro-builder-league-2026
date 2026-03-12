# NFR Requirements - Flappy Kiro Game

## Overview
This document defines the non-functional requirements for the Flappy Kiro game, including performance, security, reliability, maintainability, and usability requirements.

---

## Performance Requirements

### PERF-1: Frame Rate
- **Requirement**: Game shall target 30 FPS for smooth gameplay
- **Rationale**: Acceptable for casual 2D games, provides smooth experience without excessive resource usage
- **Measurement**: Monitor frame time using performance.now() or browser dev tools
- **Acceptance Criteria**: 
  - Game maintains consistent 30 FPS on modern browsers
  - No visible stuttering or frame drops during normal gameplay
  - Frame time remains under 33ms (1000ms / 30fps)

### PERF-2: Asset Loading
- **Requirement**: All game assets (images, sounds) shall be preloaded before game starts
- **Rationale**: Ensures smooth gameplay without in-game loading delays
- **Implementation**: 
  - Display loading screen during asset preload
  - Prevent game start until all assets loaded
  - Handle asset loading failures gracefully
- **Acceptance Criteria**:
  - No asset loading during gameplay
  - Loading screen displays progress
  - Game starts only when all assets ready

### PERF-3: Game Loop Implementation
- **Requirement**: Game loop shall use requestAnimationFrame with delta time
- **Rationale**: Modern, smooth, frame-independent animation approach
- **Implementation**:
  - Use requestAnimationFrame for rendering
  - Calculate delta time between frames
  - Update game state based on delta time (frame-independent physics)
- **Acceptance Criteria**:
  - Game runs at consistent speed regardless of frame rate
  - Physics calculations are frame-independent
  - No timing-related bugs or inconsistencies

### PERF-4: Memory Management
- **Requirement**: Game shall manage memory efficiently without leaks
- **Rationale**: Prevent performance degradation during extended play sessions
- **Implementation**:
  - Reuse game objects (walls, particles) instead of creating new ones
  - Clean up event listeners on game restart
  - Avoid unnecessary object allocations in game loop
- **Acceptance Criteria**:
  - Memory usage remains stable during extended gameplay
  - No memory leaks detected in browser profiler
  - Game can be restarted multiple times without issues

---

## Security Requirements

### SEC-1: Content Security Policy (SECURITY-04)
- **Requirement**: Strict CSP with `default-src 'self'` only
- **Rationale**: Complies with SECURITY-04, prevents XSS attacks
- **Implementation**:
  - Set CSP header: `Content-Security-Policy: default-src 'self'`
  - No inline scripts or styles in HTML
  - All JavaScript in external .js files
  - All CSS in external .css files or style tags with nonces
- **Acceptance Criteria**:
  - CSP header configured correctly
  - No inline scripts in HTML
  - No CSP violations in browser console
  - Game functions correctly with strict CSP

### SEC-2: HTTP Security Headers (SECURITY-04)
- **Requirement**: All required security headers shall be configured
- **Headers Required**:
  - `Content-Security-Policy: default-src 'self'`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **Rationale**: Complies with SECURITY-04 requirements
- **Acceptance Criteria**:
  - All headers present in HTTP responses
  - Headers configured with correct values
  - Security headers verified with browser dev tools

### SEC-3: Error Handling (SECURITY-15)
- **Requirement**: Silent failures with console logging only (production-ready)
- **Rationale**: Prevents information disclosure, complies with SECURITY-09 and SECURITY-15
- **Implementation**:
  - Global error handler catches all exceptions
  - Errors logged to console only (no user-visible details)
  - User sees generic "Something went wrong" if needed
  - Game fails closed (stops gameplay on critical errors)
- **Acceptance Criteria**:
  - No stack traces or technical details shown to users
  - All errors logged to console for debugging
  - Global error handler configured
  - Critical errors stop gameplay safely

### SEC-4: Input Validation (SECURITY-05)
- **Requirement**: All user input shall be validated
- **Rationale**: Complies with SECURITY-05, prevents injection attacks
- **Implementation**:
  - Validate keyboard input (only spacebar accepted)
  - Validate local storage data on read
  - Sanitize any user-provided data
  - Type checking on all inputs
- **Acceptance Criteria**:
  - Only valid keyboard inputs processed
  - Invalid local storage data rejected
  - No unvalidated input reaches game logic

### SEC-5: Local Storage Validation (SECURITY-05, SECURITY-13)
- **Requirement**: High score data shall have strict validation with data integrity checks
- **Rationale**: Prevents tampering, complies with SECURITY-05 and SECURITY-13
- **Implementation**:
  - Validate data type (must be number)
  - Validate range (0 to reasonable maximum, e.g., 9999)
  - Check for NaN, Infinity, negative values
  - Consider adding checksum or signature for integrity
- **Acceptance Criteria**:
  - Invalid high scores rejected
  - Tampered data detected and reset
  - Only valid numeric scores accepted
  - Data integrity maintained

### SEC-6: HTTPS Requirement (SECURITY-04)
- **Requirement**: Game shall require HTTPS
- **Rationale**: Security best practice, enables all browser features, complies with SECURITY-04 (HSTS header)
- **Implementation**:
  - Configure web server for HTTPS
  - Redirect HTTP to HTTPS
  - Set HSTS header
- **Acceptance Criteria**:
  - Game accessible via HTTPS
  - HTTP requests redirect to HTTPS
  - HSTS header configured correctly

---

## Browser Compatibility Requirements

### COMPAT-1: Browser Support Scope
- **Requirement**: Support latest 2 versions of Chrome, Firefox, Safari, Edge
- **Rationale**: Covers vast majority of users, manageable testing scope
- **Browsers**:
  - Chrome (latest 2 versions)
  - Firefox (latest 2 versions)
  - Safari (latest 2 versions)
  - Edge (latest 2 versions)
- **Acceptance Criteria**:
  - Game tested and working in all specified browsers
  - No browser-specific bugs in supported versions
  - Consistent gameplay across all browsers

### COMPAT-2: Fallback Handling
- **Requirement**: Display error message and prevent game from loading if Canvas/Audio API not supported
- **Rationale**: Clear communication, prevents broken experience
- **Implementation**:
  - Check for Canvas API support on page load
  - Check for Web Audio API support
  - Display user-friendly error if not supported
  - Prevent game initialization
- **Acceptance Criteria**:
  - Unsupported browsers show clear error message
  - Game does not attempt to run without required APIs
  - Error message is user-friendly and informative

---

## Code Organization Requirements

### CODE-1: JavaScript Module Structure
- **Requirement**: Single file implementation (simple, all code in one place)
- **Rationale**: Simplicity, no build step required, easier to understand
- **Implementation**:
  - All game code in single game.js file
  - Use IIFE or module pattern for encapsulation
  - Clear code organization with comments
- **Acceptance Criteria**:
  - All JavaScript in single file
  - Code is well-organized and readable
  - No external dependencies or build tools required

### CODE-2: Code Minification
- **Requirement**: JavaScript code shall be minified for production
- **Rationale**: Smaller file size, faster loading, complies with SECURITY-10 (supply chain security)
- **Implementation**:
  - Provide both development (readable) and production (minified) versions
  - Use standard minification tool (e.g., Terser, UglifyJS)
  - Document minification process
- **Acceptance Criteria**:
  - Minified version available for production
  - Readable version available for development
  - Minification process documented

---

## Deployment and Hosting Requirements

### DEPLOY-1: Hosting Requirements
- **Requirement**: Static file hosting only (GitHub Pages, Netlify, S3, etc.)
- **Rationale**: Simple deployment, no server-side logic needed
- **Requirements**:
  - Static file hosting service
  - HTTPS support
  - Custom header configuration (for security headers)
- **Acceptance Criteria**:
  - Game deployable to static hosting
  - All files served correctly
  - Security headers configured

### DEPLOY-2: File Structure
- **Requirement**: Clean, organized file structure for deployment
- **Structure**:
  ```
  /
  ├── index.html          (main HTML file)
  ├── game.js             (game logic)
  ├── game.min.js         (minified version)
  ├── style.css           (styles)
  ├── assets/
  │   ├── ghosty.png      (player sprite)
  │   ├── jump.wav        (jump sound)
  │   └── game_over.wav   (game over sound)
  └── README.md           (documentation)
  ```
- **Acceptance Criteria**:
  - Files organized logically
  - Assets in dedicated directory
  - Clear separation of concerns

---

## Reliability Requirements

### REL-1: Error Recovery
- **Requirement**: Game shall recover gracefully from non-critical errors
- **Rationale**: Improves user experience, prevents complete failures
- **Implementation**:
  - Try-catch blocks around critical operations
  - Fallback behaviors for non-critical failures
  - Game state reset on critical errors
- **Acceptance Criteria**:
  - Non-critical errors don't crash game
  - User can restart after errors
  - Error recovery is transparent to user

### REL-2: State Management
- **Requirement**: Game state shall be managed consistently
- **Rationale**: Prevents bugs, ensures predictable behavior
- **Implementation**:
  - Clear game state machine (START, PLAYING, GAME_OVER)
  - State transitions are explicit and validated
  - No invalid state transitions possible
- **Acceptance Criteria**:
  - Game state always valid
  - State transitions work correctly
  - No state-related bugs

---

## Maintainability Requirements

### MAINT-1: Code Quality
- **Requirement**: Code shall follow JavaScript best practices
- **Rationale**: Easier to maintain, debug, and extend
- **Practices**:
  - Consistent naming conventions
  - Clear function and variable names
  - Comments for complex logic
  - No magic numbers (use named constants)
- **Acceptance Criteria**:
  - Code is readable and well-structured
  - Naming is consistent and clear
  - Complex logic is commented

### MAINT-2: Documentation
- **Requirement**: Code shall be documented appropriately
- **Rationale**: Helps future developers understand the code
- **Documentation**:
  - README with setup instructions
  - Code comments for complex logic
  - Function documentation for public APIs
- **Acceptance Criteria**:
  - README exists and is complete
  - Complex logic is commented
  - Public functions documented

---

## Usability Requirements

### USAB-1: Responsive Controls
- **Requirement**: Spacebar input shall be responsive and immediate
- **Rationale**: Critical for gameplay feel
- **Implementation**:
  - Event listener on keydown (not keypress)
  - No input lag or delay
  - Input processed in same frame
- **Acceptance Criteria**:
  - Spacebar responds immediately
  - No perceptible input lag
  - Controls feel responsive

### USAB-2: Visual Feedback
- **Requirement**: Game shall provide clear visual feedback for all states
- **Rationale**: User always knows game state
- **Feedback**:
  - Start screen clearly indicates how to start
  - Score visible during gameplay
  - Game over screen clearly indicates end state
  - High score highlighted
- **Acceptance Criteria**:
  - All game states have clear visuals
  - User never confused about state
  - Feedback is immediate and clear

### USAB-3: Pixel Art Consistency
- **Requirement**: All visual elements shall follow pixel art style
- **Rationale**: Consistent aesthetic, professional appearance
- **Implementation**:
  - Disable image smoothing on Canvas
  - Use pixel-perfect rendering
  - Consistent pixel art style across all elements
- **Acceptance Criteria**:
  - No blurry or anti-aliased graphics
  - Pixel art style is consistent
  - Graphics look crisp and clear

---

## Summary

### Critical NFRs (Must Have)
1. 30 FPS target frame rate
2. Strict CSP compliance (SECURITY-04)
3. All security headers configured (SECURITY-04)
4. Error handling with fail-safe defaults (SECURITY-15)
5. Input validation (SECURITY-05)
6. Local storage validation (SECURITY-05, SECURITY-13)
7. HTTPS required
8. Browser compatibility (latest 2 versions)

### Important NFRs (Should Have)
1. Asset preloading
2. Memory management
3. Code minification
4. Error recovery
5. State management
6. Code quality and documentation

### Nice to Have NFRs
1. Performance monitoring
2. Advanced error analytics
3. Automated testing


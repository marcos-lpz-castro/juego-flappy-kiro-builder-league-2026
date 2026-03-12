# Tech Stack Decisions - Flappy Kiro Game

## Overview
This document captures all technology stack decisions made for the Flappy Kiro game implementation.

---

## Core Technologies

### HTML5
- **Decision**: Use HTML5 with Canvas element
- **Rationale**: 
  - Native browser support
  - No external dependencies
  - Excellent performance for 2D games
  - Wide browser compatibility
- **Version**: HTML5 (latest standard)
- **Key Features Used**:
  - `<canvas>` element for rendering
  - Semantic HTML5 elements
  - Modern HTML5 APIs

### JavaScript
- **Decision**: Vanilla JavaScript (ES6+)
- **Rationale**:
  - No framework overhead
  - Direct control over game loop
  - Simpler debugging
  - No build step required (for development)
  - Meets requirement for vanilla JS
- **Version**: ES6+ (ECMAScript 2015 and later)
- **Key Features Used**:
  - `const` and `let` for variables
  - Arrow functions
  - Classes (if needed for organization)
  - Template literals
  - Destructuring
  - Modules (if multi-file approach chosen later)

### CSS3
- **Decision**: CSS3 for styling
- **Rationale**:
  - Simple styling needs
  - No preprocessor needed
  - Native browser support
- **Version**: CSS3 (latest standard)
- **Key Features Used**:
  - Flexbox for layout
  - Basic styling for UI elements
  - Pixel-perfect rendering support

---

## Browser APIs

### Canvas API
- **Decision**: HTML5 Canvas 2D Context
- **Rationale**:
  - Perfect for 2D game rendering
  - Excellent performance
  - Wide browser support
  - Direct pixel manipulation
- **Key Methods Used**:
  - `getContext('2d')` for 2D rendering context
  - `drawImage()` for sprite rendering
  - `fillRect()` for shapes
  - `clearRect()` for clearing canvas
  - `fillText()` for score display
- **Configuration**:
  - Disable image smoothing for pixel art: `context.imageSmoothingEnabled = false`
  - Set canvas size to match display size

### Web Audio API
- **Decision**: Web Audio API for sound effects
- **Rationale**:
  - Modern, powerful audio API
  - Better control than HTML5 `<audio>` element
  - Lower latency
  - Better for game sound effects
- **Key Features Used**:
  - `AudioContext` for audio management
  - `AudioBuffer` for preloaded sounds
  - `AudioBufferSourceNode` for playback
- **Fallback**: Check for API support, display error if not available

### Local Storage API
- **Decision**: localStorage for high score persistence
- **Rationale**:
  - Simple key-value storage
  - Persistent across sessions
  - No server required
  - Wide browser support
- **Key Methods Used**:
  - `localStorage.setItem()` for saving high score
  - `localStorage.getItem()` for loading high score
  - JSON serialization for data storage
- **Security**: Strict validation on read (data integrity checks)

### requestAnimationFrame API
- **Decision**: requestAnimationFrame for game loop
- **Rationale**:
  - Browser-optimized animation timing
  - Automatic pause when tab inactive
  - Smooth 60 FPS capability (targeting 30 FPS)
  - Frame-independent animation with delta time
- **Implementation**:
  - Calculate delta time between frames
  - Update game state based on delta time
  - Render at consistent rate

---

## Performance Technologies

### Asset Preloading
- **Decision**: Preload all assets before game start
- **Implementation**:
  - Use `Image()` constructor for image preloading
  - Use `fetch()` or `XMLHttpRequest` for audio preloading
  - Display loading screen during preload
  - Track loading progress
- **Rationale**: Ensures smooth gameplay without loading delays

### Memory Management
- **Decision**: Object pooling for game entities
- **Implementation**:
  - Reuse wall objects instead of creating new ones
  - Pool particle effects if added
  - Clean up event listeners on restart
- **Rationale**: Prevents memory leaks, improves performance

---

## Security Technologies

### Content Security Policy
- **Decision**: Strict CSP with `default-src 'self'`
- **Configuration**:
  ```
  Content-Security-Policy: default-src 'self'
  ```
- **Implementation**:
  - Set via HTTP header (preferred) or meta tag
  - No inline scripts in HTML
  - All JavaScript in external files
  - No `eval()` or `Function()` constructor
- **Rationale**: Complies with SECURITY-04, prevents XSS attacks

### HTTP Security Headers
- **Decision**: Full suite of security headers
- **Headers**:
  ```
  Content-Security-Policy: default-src 'self'
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  ```
- **Implementation**: Configure via web server or hosting platform
- **Rationale**: Complies with SECURITY-04 requirements

### Input Validation
- **Decision**: Strict validation on all inputs
- **Implementation**:
  - Validate keyboard input (only spacebar)
  - Validate local storage data (type, range, integrity)
  - Type checking on all user data
- **Rationale**: Complies with SECURITY-05, prevents injection

### Error Handling
- **Decision**: Global error handler with fail-safe defaults
- **Implementation**:
  - `window.onerror` for global error catching
  - Try-catch blocks around critical operations
  - Console logging only (no user-visible errors)
  - Fail closed on critical errors
- **Rationale**: Complies with SECURITY-15, prevents information disclosure

---

## Development Tools

### Code Editor
- **Recommendation**: VS Code, Sublime Text, or any modern editor
- **Rationale**: Personal preference, no specific requirement

### Browser DevTools
- **Decision**: Use browser developer tools for debugging
- **Tools**:
  - Chrome DevTools
  - Firefox Developer Tools
  - Safari Web Inspector
  - Edge DevTools
- **Features Used**:
  - Console for logging
  - Performance profiler
  - Network tab for asset loading
  - Application tab for local storage

### Code Minification
- **Decision**: Terser or UglifyJS for minification
- **Rationale**:
  - Industry standard tools
  - Good compression
  - Source map support
- **Usage**: Minify for production deployment

---

## Deployment Technologies

### Hosting Platform
- **Decision**: Static file hosting (GitHub Pages, Netlify, Vercel, S3, etc.)
- **Requirements**:
  - HTTPS support (required)
  - Custom header configuration (for security headers)
  - Static file serving
- **Rationale**: Simple, cost-effective, meets all requirements

### Version Control
- **Recommendation**: Git with GitHub/GitLab/Bitbucket
- **Rationale**: Standard version control, enables GitHub Pages deployment

---

## Excluded Technologies

### Not Using
- **Game Frameworks**: No Phaser, PixiJS, Three.js, etc.
  - Rationale: Requirement specifies vanilla JavaScript
  
- **Build Tools**: No Webpack, Rollup, Parcel (for development)
  - Rationale: Keep it simple, single file approach
  - Exception: Minification for production
  
- **CSS Preprocessors**: No Sass, Less, Stylus
  - Rationale: Simple styling needs, vanilla CSS sufficient
  
- **Backend**: No Node.js, Express, databases
  - Rationale: Client-side only, no server needed
  
- **Testing Frameworks**: No Jest, Mocha, Jasmine (initially)
  - Rationale: Manual testing sufficient for initial version
  - Note: Could be added later for regression testing

---

## Browser Compatibility Matrix

| Feature | Chrome | Firefox | Safari | Edge | Notes |
|---------|--------|---------|--------|------|-------|
| Canvas 2D | ✅ | ✅ | ✅ | ✅ | Full support |
| Web Audio API | ✅ | ✅ | ✅ | ✅ | Full support |
| localStorage | ✅ | ✅ | ✅ | ✅ | Full support |
| requestAnimationFrame | ✅ | ✅ | ✅ | ✅ | Full support |
| ES6+ | ✅ | ✅ | ✅ | ✅ | Latest 2 versions |
| CSP | ✅ | ✅ | ✅ | ✅ | Full support |

**Target**: Latest 2 versions of each browser

---

## Technology Constraints

### Must Use
- HTML5 Canvas
- Vanilla JavaScript (no frameworks)
- Existing assets (ghosty.png, jump.wav, game_over.wav)

### Must Not Use
- Game frameworks (Phaser, PixiJS, etc.)
- JavaScript frameworks (React, Vue, Angular)
- Backend services or databases

### Recommended
- ES6+ JavaScript features
- Modern browser APIs
- Standard web development practices

---

## Future Considerations

### Potential Additions (Out of Current Scope)
- **Testing Framework**: Jest or Vitest for automated testing
- **Build Tool**: Webpack or Vite if project grows
- **TypeScript**: For type safety if codebase expands
- **Service Worker**: For offline play capability
- **Progressive Web App**: For installable experience

### Not Planned
- Mobile touch controls (out of scope)
- Multiplayer functionality (out of scope)
- Backend integration (out of scope)

---

## Decision Summary

| Category | Decision | Rationale |
|----------|----------|-----------|
| **Core Language** | Vanilla JavaScript ES6+ | Requirement, simplicity, no dependencies |
| **Rendering** | HTML5 Canvas 2D | Perfect for 2D games, excellent performance |
| **Audio** | Web Audio API | Modern, low latency, good for games |
| **Storage** | localStorage | Simple, persistent, no server needed |
| **Animation** | requestAnimationFrame | Browser-optimized, smooth animation |
| **Security** | Strict CSP + Security Headers | SECURITY-04 compliance, best practices |
| **Hosting** | Static file hosting | Simple, cost-effective, sufficient |
| **Code Organization** | Single file | Simplicity, no build step |
| **Minification** | Yes (production) | Smaller file size, faster loading |
| **Browser Support** | Latest 2 versions | Wide coverage, manageable testing |

---

## Validation

All technology decisions have been validated against:
- ✅ Functional requirements (requirements.md)
- ✅ Non-functional requirements (nfr-requirements.md)
- ✅ Security requirements (SECURITY extension rules)
- ✅ User preferences (NFR questions responses)
- ✅ Best practices and industry standards


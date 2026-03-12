# Flappy Kiro

A Flappy Bird clone featuring Ghosty the ghost! Navigate through walls by pressing the spacebar. Built with vanilla JavaScript, HTML5 Canvas, and pixel art graphics.

## Features

- 🎮 Classic Flappy Bird gameplay mechanics
- 👻 Pixel art graphics with Ghosty character
- 🔊 Sound effects (jump and game over)
- 📊 Score tracking with high score persistence
- 🚀 Progressive difficulty (speed increases with score)
- 🔒 Security-focused implementation (CSP, input validation, error handling)
- 📱 Responsive canvas rendering

## Game Controls

- **SPACE**: Jump (in gameplay) / Start game / Restart after game over

## Requirements

- Modern web browser with:
  - HTML5 Canvas support
  - Web Audio API support
  - Local Storage support
  - JavaScript ES6+ support

### Supported Browsers

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

## Installation

### Local Development

1. Clone or download this repository
2. Open `index.html` in a web browser
3. That's it! No build step required for development

### Deployment

#### Option 1: GitHub Pages

1. Push code to GitHub repository
2. Go to Settings → Pages
3. Select branch and root folder
4. Your game will be available at `https://username.github.io/repository-name/`

#### Option 2: Netlify

1. Create account at [netlify.com](https://netlify.com)
2. Drag and drop your project folder
3. Netlify will automatically use the `_headers` file for security headers

#### Option 3: Vercel

1. Create account at [vercel.com](https://vercel.com)
2. Import your Git repository or upload files
3. Configure security headers in `vercel.json` (see Security Configuration)

#### Option 4: Apache Server

1. Upload files to your web server
2. Ensure `.htaccess` file is in the root directory
3. Verify `mod_headers` is enabled in Apache

#### Option 5: Nginx Server

1. Upload files to your web server
2. Add security headers from `nginx.conf.example` to your nginx configuration
3. Reload nginx: `sudo nginx -s reload`

## Security Configuration

This game implements strict security measures:

### Content Security Policy (CSP)

The game uses a strict CSP: `default-src 'self'`

- No inline scripts or styles
- All resources loaded from same origin
- Prevents XSS attacks

### Security Headers

All required security headers are configured:

- `Content-Security-Policy: default-src 'self'`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`

### Platform-Specific Configuration

- **Netlify**: Uses `_headers` file (automatic)
- **Apache**: Uses `.htaccess` file (requires `mod_headers`)
- **Nginx**: Use `nginx.conf.example` as reference

### HTTPS Requirement

The game requires HTTPS for:
- Strict Transport Security (HSTS) header
- Secure cookie attributes
- Best security practices

Most hosting platforms (GitHub Pages, Netlify, Vercel) provide HTTPS automatically.

## Project Structure

```
flappy-kiro/
├── index.html              # Main HTML file
├── style.css               # Styles
├── game.js                 # Game logic (all components)
├── assets/                 # Game assets
│   ├── ghosty.png         # Player sprite
│   ├── jump.wav           # Jump sound effect
│   └── game_over.wav      # Game over sound effect
├── _headers               # Netlify security headers
├── .htaccess              # Apache security headers
├── nginx.conf.example     # Nginx configuration example
└── README.md              # This file
```

## Architecture

The game uses an IIFE (Immediately Invoked Function Expression) pattern with the following components:

### Core Components

1. **ErrorHandler**: Global error handling with fail-safe defaults
2. **GameStateMachine**: Manages game states (LOADING, START, PLAYING, GAME_OVER)
3. **AssetManager**: Loads and manages assets with automatic retry
4. **Renderer**: Canvas rendering with pixel art optimization
5. **InputHandler**: Keyboard input with validation
6. **AudioManager**: Web Audio API integration with graceful fallback
7. **ScoreManager**: Score tracking with secure local storage
8. **CollisionDetector**: AABB collision detection
9. **WallPool**: Object pooling for memory efficiency
10. **GameEngine**: Core game loop with fixed timestep physics

### Design Patterns

- **Fixed Timestep Accumulator**: Consistent physics regardless of frame rate
- **Object Pooling**: Reduces garbage collection pauses
- **State Machine**: Clean state management and transitions
- **IIFE Namespace**: Encapsulation without global pollution

## Performance

- Target: 30 FPS
- Game loop: requestAnimationFrame with fixed timestep
- Physics: Frame-independent using delta time
- Memory: Object pooling for walls
- Rendering: Optimized Canvas 2D with pixel art settings

## Code Minification (Optional)

For production deployment, you can minify `game.js`:

### Using Terser (recommended)

```bash
npm install -g terser
terser game.js -o game.min.js -c -m
```

### Using UglifyJS

```bash
npm install -g uglify-js
uglifyjs game.js -o game.min.js -c -m
```

Then update `index.html` to use `game.min.js` instead of `game.js`.

## Development

### Testing Locally

1. Open `index.html` in a browser
2. Open browser DevTools (F12)
3. Check Console for any errors
4. Test gameplay mechanics

### Browser Compatibility Testing

Test in all supported browsers:
- Chrome DevTools (F12)
- Firefox Developer Tools (F12)
- Safari Web Inspector (Cmd+Option+I)
- Edge DevTools (F12)

### Performance Profiling

Use browser DevTools Performance tab:
1. Open DevTools → Performance
2. Start recording
3. Play game for 30 seconds
4. Stop recording
5. Analyze frame rate and memory usage

## Troubleshooting

### Game doesn't load

- Check browser console for errors
- Verify all asset files exist in `assets/` directory
- Ensure browser supports required APIs

### No sound

- Check browser console for audio errors
- Verify audio files are accessible
- Some browsers require user interaction before playing audio
- Audio will be disabled automatically if Web Audio API is not supported

### Security header warnings

- Verify security headers are configured correctly
- Check browser DevTools → Network → Response Headers
- Ensure HTTPS is enabled (required for HSTS)

### High score not saving

- Check if Local Storage is enabled in browser
- Verify browser is not in private/incognito mode
- Check browser console for storage errors

## License

This project is open source. See LICENSE file for details.

## Credits

- Game concept: Inspired by Flappy Bird
- Graphics: Pixel art style
- Sounds: Game sound effects

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

---

**Enjoy playing Flappy Kiro!** 🎮👻

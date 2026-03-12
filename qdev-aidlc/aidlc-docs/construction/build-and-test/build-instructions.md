# Build Instructions - Flappy Kiro Game

## Prerequisites

### Build Tool
- **No build tool required** - This is a vanilla JavaScript project
- **Optional**: npm (for minification and development server)

### Dependencies
- **No external dependencies** - Pure vanilla JavaScript, HTML5, CSS3
- **Optional Dev Dependencies**: 
  - `terser` (for code minification)
  - Python 3 or Node.js (for local development server)

### System Requirements
- **OS**: Any (Windows, macOS, Linux)
- **Browser**: Modern browser with HTML5 Canvas and Web Audio API support
  - Chrome (latest 2 versions)
  - Firefox (latest 2 versions)
  - Safari (latest 2 versions)
  - Edge (latest 2 versions)
- **Disk Space**: < 5 MB
- **Memory**: Minimal (< 50 MB)

---

## Build Steps

### 1. Verify Project Structure

Ensure all required files are present:

```bash
# Check project structure
ls -la
```

**Expected files**:
- `index.html` - Main HTML file
- `game.js` - Game logic (development version)
- `style.css` - Styles
- `assets/ghosty.png` - Player sprite
- `assets/jump.wav` - Jump sound effect
- `assets/game_over.wav` - Game over sound effect
- `README.md` - Documentation
- `package.json` - npm scripts (optional)

### 2. Install Optional Dependencies (For Minification)

If you want to create a minified production version:

```bash
# Install terser for minification
npm install
```

### 3. Create Minified Version (Optional)

```bash
# Minify game.js for production
npm run minify
# OR manually:
npx terser game.js -o game.min.js -c -m
```

**Expected Output**: `game.min.js` created in workspace root

### 4. Start Local Development Server

Choose one of the following methods:

**Option A: Python 3**
```bash
python3 -m http.server 8000
# OR
npm start
```

**Option B: Node.js (http-server)**
```bash
npx http-server -p 8000
```

**Option C: PHP**
```bash
php -S localhost:8000
```

### 5. Verify Build Success

1. Open browser and navigate to: `http://localhost:8000`
2. Game should load with start screen
3. Check browser console for errors (should be none)
4. Verify all assets loaded correctly

**Expected Output**:
- Start screen displays with "Flappy Kiro" title
- Ghosty sprite visible
- No console errors
- "Press SPACE to Start" message visible

**Build Artifacts**:
- `game.min.js` (if minification performed)
- All files ready for deployment

---

## Troubleshooting

### Issue: Assets Not Loading

**Symptoms**: Missing images or sounds, console errors about failed asset loading

**Causes**:
- Assets directory missing or incorrectly named
- File paths incorrect
- CORS issues with local file:// protocol

**Solutions**:
1. Verify assets directory exists: `ls assets/`
2. Check file names match exactly: `ghosty.png`, `jump.wav`, `game_over.wav`
3. Use a local web server (don't open index.html directly with file://)
4. Check browser console for specific error messages

### Issue: Game Not Starting

**Symptoms**: Blank screen, no start screen visible

**Causes**:
- JavaScript errors preventing initialization
- Canvas not supported
- Missing HTML elements

**Solutions**:
1. Open browser console and check for errors
2. Verify browser supports HTML5 Canvas
3. Check that index.html contains `<canvas id="gameCanvas"></canvas>`
4. Ensure game.js is loaded correctly (check Network tab)

### Issue: Minification Fails

**Symptoms**: `npm run minify` command fails

**Causes**:
- terser not installed
- Syntax errors in game.js

**Solutions**:
1. Install dependencies: `npm install`
2. Check game.js for syntax errors
3. Try manual minification: `npx terser game.js -o game.min.js -c -m`

---

## Production Build

For production deployment:

1. **Create minified version**:
   ```bash
   npm run minify
   ```

2. **Update index.html** to use minified version:
   ```html
   <script src="game.min.js"></script>
   ```

3. **Configure security headers** (see deployment platform docs):
   - Netlify: Use `_headers` file (already created)
   - Apache: Use `.htaccess` file (already created)
   - Nginx: Use `nginx.conf.example` as reference

4. **Deploy files**:
   - Upload all files to hosting platform
   - Ensure HTTPS is enabled
   - Verify security headers are applied

---

## Build Verification Checklist

- [ ] All files present in workspace
- [ ] Local development server starts successfully
- [ ] Game loads in browser without errors
- [ ] Start screen displays correctly
- [ ] Ghosty sprite visible
- [ ] Sound effects work (jump and game over)
- [ ] No console errors
- [ ] Minified version created (if needed)
- [ ] Ready for deployment

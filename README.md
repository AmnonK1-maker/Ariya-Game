# 🎮 Ariya Game - LED Screen Side-Scroller

A high-performance browser-based side-scrolling game optimized for massive LED displays (4640×1760px).

## 🚀 Quick Start

1. Open `index.html` in a modern web browser
2. The game will automatically scale to fit your screen while maintaining the 2.63:1 aspect ratio
3. Press any key or click to start playing

## 🎯 Game Features

### Gameplay
- **Flappy Bird-style controls**: Click or press Spacebar to jump
- **Obstacles**: Navigate through gaps between stalactites and stalagmites
- **Coins**: Collect golden coins for bonus points (50 points each)
- **Balloons**: Physics-based floating obstacles that react realistically
- **Scoring**: Earn 10 points for each obstacle passed, 50 for each coin

### Game States
1. **Opening Screen**: Displays leaderboard and "Press Any Key" prompt
2. **Gameplay**: Active side-scrolling action
3. **Game Over**: Shows final score and leaderboard entry option

### Visual Features
- Scrolling cloud background
- Animated rotating coins
- Gradient-rendered balloons with shine effects
- Smooth player rotation based on velocity
- Responsive UI overlays with Tailwind CSS

## 🎛️ Debug Panel (Setup Mode)

Press **'D'** at any time to toggle the debug panel with live adjustment sliders:

### Movement Controls
- **Game Speed** (1-20): Overall scroll speed
- **Gravity** (0.1-2): How fast the player falls
- **Jump Force** (-25 to -5): Strength of the jump

### Spawning Controls
- **Obstacle Rate** (0.001-0.03): How often obstacles appear
- **Coin Rate** (0.001-0.05): Frequency of coins
- **Balloon Rate** (0.0005-0.01): How often balloons spawn

### Balloon Physics
- **Buoyancy** (-2 to 0): Upward force on balloons
- **Friction** (0-0.1): Air resistance

**Reset to Defaults** button restores all settings.

## 🎨 Asset Customization

The game uses geometric shapes by default, but is designed for easy asset swapping.

### Current Placeholders
- **Player**: Black circle (40px radius)
- **Coins**: Yellow circles (25px radius)
- **Balloons**: Red circles (60px radius)
- **Obstacles**: Gray rectangles (80px width)

### To Replace with Images

1. Open `game.js`
2. Find the `CONFIG.ASSETS` object at the top
3. Modify the drawing functions:
   - `drawPlayer()` - Line ~500
   - `drawCoins()` - Line ~530
   - `drawBalloons()` - Line ~570
   - `drawObstacles()` - Line ~510

Example for replacing player with image:
```javascript
// In drawPlayer() function
const playerImage = new Image();
playerImage.src = 'assets/player.png';
ctx.drawImage(playerImage, -this.player.radius, -this.player.radius, 
              this.player.radius * 2, this.player.radius * 2);
```

## 🏆 Leaderboard System

- Automatically saves top 10 scores to browser localStorage
- Persists between sessions
- Prompts for name entry on high scores
- Displays on opening screen with gold highlighting for top 3

### Clear Leaderboard
Open browser console and run:
```javascript
localStorage.removeItem('ariyaGameLeaderboard');
```

## 🖥️ Display Optimization

### Target Resolution
- Native: 4640×1760 pixels
- Aspect Ratio: 2.63:1 (strictly maintained)

### Browser Setup for LED Wall
1. Press F11 for fullscreen mode
2. The canvas automatically scales using CSS `object-fit: contain`
3. For best quality, use Chrome or Edge in hardware acceleration mode
4. Recommended: Run at native resolution if GPU can handle it

### Performance Tips
- The physics engine is optimized for smooth 60 FPS
- Balloons are culled when off-screen
- Delta-time based updates ensure consistent speed across framerates

## 📦 Dependencies

All dependencies are loaded via CDN (no installation required):
- **Tailwind CSS** (v3): UI styling
- **Matter.js** (v0.19.0): Physics engine for balloons
- **Tweakpane** (v4.0.3): Debug controls

## 🎮 Controls Summary

| Action | Keys/Input |
|--------|-----------|
| Jump | Spacebar or Mouse Click |
| Start Game | Any key or Mouse Click |
| Toggle Debug | D |
| Restart | Click "Play Again" button |

## 🛠️ Technical Architecture

### Game Loop
- Uses `requestAnimationFrame` for smooth 60 FPS
- Delta-time compensation for frame-independent physics
- Separate update and render phases

### Physics Engine
- **Player**: Custom gravity-based physics
- **Balloons**: Matter.js rigid body simulation with custom buoyancy
- **Collisions**: Hybrid system (AABB for obstacles, circle-circle for coins/balloons)

### State Management
- Clean state machine with three states
- Proper initialization and cleanup between sessions
- No memory leaks from physics bodies

## 🐛 Troubleshooting

### Game runs slowly
- Reduce balloon frequency in debug panel
- Close other browser tabs
- Enable hardware acceleration in browser settings

### Canvas appears blurry
- Ensure browser zoom is at 100%
- Check that native resolution matches display

### Leaderboard not saving
- Check browser localStorage is enabled
- Not in private/incognito mode

## 📝 License

Created for Ariya Event LED Display. Customize freely!

---

**Built with ❤️ for massive LED screens**

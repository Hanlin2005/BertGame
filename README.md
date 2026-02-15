# Angry Birds Game

A browser-based Angry Birds clone built with HTML5 Canvas and a custom 2D physics engine. No dependencies required!

![Angry Birds](https://img.shields.io/badge/Game-Angry%20Birds-red) ![HTML5](https://img.shields.io/badge/HTML5-Canvas-orange) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)

## How to Play

1. **Drag** the bird on the slingshot backward to aim
2. **Release** to launch the bird at the pig structures
3. **Destroy all pigs** to complete the level
4. Use as few birds as possible for a higher score!

## How to Run

### Option 1: Open Directly (Simplest)

Just open the `index.html` file in any modern web browser:

```bash
# On macOS
open index.html

# On Linux
xdg-open index.html

# On Windows
start index.html
```

Or simply double-click `index.html` in your file explorer.

### Option 2: Local HTTP Server (Recommended)

Using Python (built into most systems):

```bash
# Python 3
python3 -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Then open http://localhost:8000 in your browser.

Using Node.js:

```bash
npx serve .
```

Then open the URL shown in the terminal.

### Option 3: VS Code Live Server

1. Install the **Live Server** extension in VS Code
2. Right-click `index.html` and select **"Open with Live Server"**

## Game Features

- **5 progressive levels** with increasing difficulty
- **Custom 2D physics engine** with realistic collisions
- **Three material types**: wood, stone, and ice with different durability
- **Three pig sizes**: small, medium, and large
- **Particle effects** on destruction
- **Trajectory preview** while aiming
- **Touch support** for mobile devices
- **Score system** with bonuses for remaining birds

## Controls

| Action | Input |
|--------|-------|
| Aim | Click and drag bird backward |
| Launch | Release mouse button |
| Aim (mobile) | Touch and drag bird backward |
| Launch (mobile) | Release touch |

## Project Structure

```
BertGame/
├── index.html    # Main HTML page
├── style.css     # Game styling
├── physics.js    # 2D physics engine (collision detection, gravity, impulse resolution)
├── game.js       # Game logic, rendering, levels, and input handling
└── README.md     # This file
```

## Scoring

| Event | Points |
|-------|--------|
| Destroy small pig | 1,000 |
| Destroy medium pig | 3,000 |
| Destroy large pig | 5,000 |
| Destroy block | 100 |
| Unused bird bonus | 10,000 each |

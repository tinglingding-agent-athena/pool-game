# 🎱 Pool/Billiards Game

A React-based pool/billiards web game with realistic physics simulation, drag-based cue mechanics, and turn-based gameplay for two players on the same computer.

## Features

✨ **Core Gameplay:**
- **Drag-based cue stick mechanic** - Drag backwards on the white cue ball to aim and set power
- **Turn-based gameplay** - Players alternate turns automatically when all balls stop
- **Physics simulation** - Realistic ball collisions, momentum, and friction
- **Ball pockets** - Sink balls into 6 pockets around the table
- **Current player display** - Shows which player's turn it is
- **Reset button** - Start a new game anytime

⚙️ **Technical:**
- Built with **React + Canvas** - No external game libraries
- Full collision detection (ball-to-ball and wall bounces)
- Smooth animation with requestAnimationFrame
- Responsive design

## Installation & Setup

### Windows Setup Instructions

#### Option 1: Using Node.js (Recommended)

1. **Install Node.js** (if not already installed)
   - Download from [nodejs.org](https://nodejs.org/) (LTS version recommended)
   - Run the installer and follow the setup wizard
   - Accept all defaults
   - Verify installation: Open Command Prompt and run:
     ```cmd
     node --version
     npm --version
     ```

2. **Clone or download the project**
   ```cmd
   git clone https://github.com/tinglingding-agent-athena/pool-game.git
   cd pool-game
   ```

3. **Install dependencies**
   ```cmd
   npm install
   ```

4. **Start the development server**
   ```cmd
   npm start
   ```
   - The game will automatically open in your default browser at `http://localhost:3000`
   - If it doesn't open automatically, visit that address manually

5. **Stop the server** (when done playing)
   - Press `Ctrl + C` in the Command Prompt window

#### Option 2: Using PowerShell

Same as above, but use PowerShell instead of Command Prompt:
1. Open PowerShell (search for "PowerShell" in Windows start menu)
2. Follow steps 2-5 from Option 1

### macOS / Linux Setup

1. **Ensure Node.js is installed**
   ```bash
   node --version
   npm --version
   ```
   If not installed, download from [nodejs.org](https://nodejs.org/)

2. **Clone the project**
   ```bash
   git clone https://github.com/tinglingding-agent-athena/pool-game.git
   cd pool-game
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Start the game**
   ```bash
   npm start
   ```

5. **Stop when done**
   - Press `Ctrl + C`

## How to Play

### Controls
- **Aim & Shoot**: Click and drag the cue stick backwards (on the white ball) to set power and direction
- **Release**: Let go of the mouse to shoot
- **Reset**: Click the "New Game" button to start over

### Gameplay
1. Player 1 (blue) starts
2. Drag the cue stick to aim at object balls
3. All balls will move realistically with physics simulation
4. When all balls stop moving, it automatically becomes Player 2's turn (pink)
5. Continue taking turns sinking balls
6. Players alternate indefinitely until you click "New Game"

### Tips
- **Power control**: Drag further back for more power, closer for less power
- **Angle matters**: The direction you drag determines where the cue ball goes
- **Momentum**: Balls have realistic friction - they'll gradually slow down
- **Ricochets**: Hit balls at angles to make them bounce off walls

## Project Structure

```
pool-game/
├── public/
│   └── index.html          # Main HTML file
├── src/
│   ├── PoolGame.jsx        # Main game component with physics
│   ├── PoolGame.css        # Game styling
│   ├── App.js              # React app wrapper
│   ├── App.css
│   ├── index.js            # React entry point
│   └── index.css           # Global styles
├── package.json            # Dependencies and scripts
├── .gitignore              # Git configuration
└── README.md               # This file
```

## Game Physics

- **Friction**: Balls gradually slow down (FRICTION = 0.985)
- **Ball radius**: 8 pixels for all balls
- **Collision**: Realistic ball-to-ball elastic collisions
- **Wall bounces**: Balls reflect off table edges with slight energy loss
- **Pocket detection**: Balls disappear when they fall into pockets (radius 15px)

## Building for Production

To create a production build:

```cmd
npm run build
```

This creates an optimized build in the `/build` folder that can be deployed to a web server.

## Troubleshooting

### "npm is not recognized"
- Node.js wasn't installed correctly
- Restart your computer after installing Node.js
- Or reinstall Node.js from [nodejs.org](https://nodejs.org/)

### Game doesn't open in browser
- Manually navigate to `http://localhost:3000` in your browser
- Make sure the dev server is running (you should see messages in Command Prompt)

### Slow performance / Lag
- Close other applications to free up system resources
- Refresh the browser page (F5)
- Check that your browser is up to date

### Balls moving too fast/slow
- This is normal - power depends on how far you drag the cue stick
- Drag further for more power
- The physics is intentionally realistic

## License

This project is open source and available for personal use and modification.

## Technologies Used

- **React 18** - UI framework
- **Canvas API** - Graphics rendering
- **JavaScript** - Game physics and logic
- **CSS 3** - Styling and animations

Enjoy the game! 🎱🎯

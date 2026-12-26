# G1435: Rewind Steam Networks

A 2D steampunk physics puzzle game built with **Phaser**, **Vite**, **HTML5**, and **JavaScript**, featuring an **object-specific temporal rewind system**.

## Core Mechanic: Individual Object Rewind
Unlike global time-rewind games, **Rewind Steam Networks** lets you select **one** interactive component (a Valve or Moving Blocker) and rewind **only its recent actions** while all other valves, generators, and steam physics continue running in real time.

## Controls
- **Mouse Click**: Select object / Toggle Valve / Click HUD controls
- **WASD / Arrow Keys**: Cycle object selection
- **E**: Interact / Toggle selected Valve
- **R (Press or Hold)**: Rewind ONLY the selected object
- **Space / ESC**: Pause / Resume
- **Enter**: Confirm / Start from Main Menu

## Launch Instructions
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Testing & Build
```bash
npm test
npm run build
```

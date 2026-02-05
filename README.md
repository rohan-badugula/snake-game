# Snake Game

A modern implementation of the classic Snake game built using plain HTML, CSS, and JavaScript. The game focuses on clean logic, smooth rendering, and a minimal user interface while staying true to the original gameplay mechanics.

This project is deployed publicly using Vercel.

Live Demo: https://snake-game-five-steel.vercel.app

---

## Overview

This project recreates the classic Snake game using a grid-based movement system rendered on an HTML5 canvas. It includes progressive difficulty, score tracking with persistence, and support for both keyboard and touch-based controls.

The application is lightweight, dependency-free, and suitable for demos, learning purposes, and portfolio showcasing.

---

## Features

- Grid-based snake movement with collision detection  
- Smooth visual rendering between movement ticks  
- Regular food and bonus food mechanics  
- Progressive speed increase as the score grows  
- Current score and best score persistence using localStorage  
- Pause and restart functionality  
- Keyboard controls for desktop users  
- On-screen directional controls for mobile devices  
- Clean and minimal UI design  

---

## Tech Stack

- HTML5 Canvas for rendering  
- Vanilla JavaScript for game logic  
- CSS for layout and styling  
- Vercel for deployment  

---

## Controls

Desktop:
- Arrow keys or WASD to move
- Space to pause or resume
- R to restart the game

Mobile:
- On-screen directional buttons for movement
- Restart button to reset the game

---

## Gameplay Rules

- The game runs on a 20 by 20 grid
- The snake grows when it consumes food
- Collision with walls or the snake body ends the game
- Food only spawns in empty grid cells
- Every fifth food item spawns as a bonus food
- Bonus food awards additional points
- Game speed increases gradually with progress up to a defined limit

---

## Project Structure

- index.html  
  Handles page structure and canvas setup

- style.css  
  Contains all visual styling and layout rules

- game.js  
  Implements game state management, movement logic, collision detection, rendering, and input handling

---

## Local Setup

To run the game locally using a simple server:

python3 -m http.server 8000

Then open the following URL in your browser:

http://localhost:8000

Opening the HTML file directly also works, but using a local server provides more consistent behavior across browsers.

---

## Configuration

Gameplay parameters can be adjusted in game.js:

const GRID_SIZE = 20  
const BASE_TICK_MS = 190  
const MIN_TICK_MS = 70  
const SPEED_STEP = 8  

These values control grid size, starting speed, maximum speed, and speed progression.

---

## Persistence

The best score is stored locally using the browser localStorage API.

Storage key used: snake_best_score

If persistence does not work, ensure the browser is not in private mode and localStorage is enabled.

---

## Deployment

The project is deployed using Vercel with automatic deployments triggered from GitHub. Each new commit results in a fresh deployment without manual intervention.

Live URL: [Click me!](https://snake-game-five-steel.vercel.app/)

---

## License

This project is intended for educational and personal use. You are free to fork, modify, and build upon it.

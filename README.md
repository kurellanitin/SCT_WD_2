# SCT_WD_2 — Stopwatch Web Application (Task 02)

A responsive stopwatch web app for SkillCraft Task 02.

## Features
- Accurate timing using `performance.now()` + `requestAnimationFrame()`
- Start / Pause (toggle), Reset, Lap recording
- Lap list showing lap time and cumulative time (newest first)
- Export laps to CSV, Clear laps
- Keyboard shortcuts: Space (Start/Pause), L (Lap), R (Reset)
- Accessible: ARIA attributes and focus outlines
- Responsive UI suitable for mobile and desktop

## Files
- `index.html` — markup
- `styles.css` — styling
- `script.js` — stopwatch logic

## How to use locally
1. Create a public GitHub repository named `SCT_WD_2`.
2. Copy files into repo and push.
3. Open `index.html` in browser or enable GitHub Pages.

## Recommended Git commands
```bash
git init
git add .
git commit -m "Task 02 — Stopwatch web application"
git branch -M main
git remote add origin https://github.com/<your-username>/SCT_WD_2.git
git push -u origin main

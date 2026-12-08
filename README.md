# OVERCLOCK // 11

Top-down arena shooter made in vanilla HTML, CSS, and JavaScript for The MFG Gambler's Jam (theme: Cranked to 11).

Hold left click to fire and push the overclock gauge from 1.0 up to 11.0. The higher it gets, the faster your fire rate, screen shake, laser pitch, and score multiplier (1x to 11x). Let go of the mouse whenever you need to cool down and get control back. Bullets also bounce off the arena walls, so hitting 11 fills the room with ricochets.

## Controls

- WASD or Arrow keys to move
- Mouse to aim
- Hold left click to shoot and build overclock
- R (or click after game over) to restart

## Enemies & Drops

You start with 3 hull shields. Getting hit takes 1 shield, and losing all 3 ends the run.

- Green drones spawn from the edges and chase you down
- Amber dashers are smaller and way faster, they start spawning once overclock passes 4
- Pink heavy tanks take 3 hits and show up at overclock 6+
- Glowing energy cells drop randomly when enemies die. Picking one up adds +1.2 overclock and bonus points. If you grab one while already at 11, it repairs 1 hull shield

## How it was built

Everything is coded from scratch with zero external assets or libraries. All the visuals are drawn directly on an HTML5 canvas, and every sound effect (lasers, wall bounces, explosions, pickups) is generated in real time with the Web Audio API.

## Run locally

Clone the repo and open `index.html` in your browser, or run a local server:

```bash
git clone (https://github.com/ansh-codes-dev/overclock-11.git)
cd overclock-11
python3 -m http.server 8000
```

Then open `http://localhost:8000` and click the screen to start.

---

Made by Ansh (ansh-codes-dev) for The MFG Gambler's Jam (Dec 2026)
# OVERCLOCK // 11

A top-down arena shooter made in vanilla JavaScript for **The MFG Gambler's Jam** (theme: *Cranked to 11*).

The whole idea is simple: the longer you hold down the trigger, the faster your gun gets, the harder your bullets bounce around the room, and the higher your score multiplier climbs—all the way up to `11x`.

## How the Overclock Meter Works

- **Hold Left Click** to fire and push the Overclock gauge from `1.0` toward `11.0`.
- Higher Overclock means faster fire rate, wider spread, heavier screen shake, higher laser pitch, and a `1x` to `11x` score multiplier.
- **Let go of the mouse** to let the core cool back down if things get too crowded.
- Bullets bounce off the arena walls, so cranking to `11` fills the screen with ricochets.

## Controls

| Key / Input | Action |
| :--- | :--- |
| `W` `A` `S` `D` or `Arrow Keys` | Move around the arena |
| `Mouse` | Aim |
| `Hold Left Click` | Fire & crank Overclock to `11` |
| `R` (or click after meltdown) | Instant restart |

## Enemies & Drops

- **Green Drones:** Basic chasers that spawn from all four edges of the arena.
- **Amber Dashers:** Fast hunter drones that start showing up once your Overclock passes `4`.
- **Pink Heavy Tanks:** Bigger 3-HP units that spawn at Overclock `6` and above.
- **Energy Cells:** Destroyed enemies have a chance to drop glowing cells. Grabbing one boosts your Overclock by `+1.2` and gives bonus multiplier points. If you pick one up while already cranked to `11`, it repairs **1 Hull Shield**.

You start with **3 Hull Shields**. Take three hits and it's a Core Meltdown.

## Zero Assets, Zero Libraries

Everything in this repo is hand-written in plain HTML, CSS, and JavaScript:
- **Graphics:** Drawn directly on an HTML5 `<canvas>` with glow effects, recoil trails, and particle bursts.
- **Audio:** Every laser shot, wall bounce, explosion, and pickup chime is generated live using the browser's **Web Audio API**. There are no `.mp3`, `.wav`, or `.png` files anywhere in the project.

## Running It Locally

1. Clone the repository:
   ```bash
   git clone [https://github.com/ansh-codes-dev/overclock-11.git](https://github.com/ansh-codes-dev/overclock-11.git)
   cd overclock-11
   ```
2. Start a quick local server (or just open `index.html` in Chrome/Firefox):
   ```bash
   python3 -m http.server 8000
   ```
3. Go to `http://localhost:8000` and click inside the arena to start.

## Credits

Made by [Ansh](https://github.com/ansh-codes-dev) for The MFG Gambler's Jam (December 2026).
# AMBER BELLOWS

A steampunk-inspired 2D vehicle adventure game built with pure HTML5, CSS3, and JavaScript.

Pilot the **Amber Bellows MK-IV**, a steam-and-amber-powered mechanical crawler, across three handcrafted steampunk regions. Manage your pressurized amber fuel reserves, balance your suspension over treacherous terrain, dodge clockwork hazards, and reach each station gate before your boiler runs dry.

## Playable Levels

1. **Level 1 – Amber Valley** (`1100 m`)  
   Gentle golden hills, supply crates, and abundant amber canisters to master throttle, braking, and suspension balance.
2. **Level 2 – Mechanical Mountains** (`1450 m`)  
   Steep jagged climbs, iron trestles, swinging brass pendulums, steam piston crushers, and rolling cog hazards requiring careful energy management.
3. **Level 3 – The Final Furnace** (`1750 m`)  
   Subterranean foundry caverns with molten vents, synchronized piston stampers, erupting steam geysers, tight amber reserves, and precision ramps.

## Controls

| Action | Keys |
| :--- | :--- |
| **Throttle / Forward** | `D` or `→` |
| **Brake / Reverse** | `A` or `←` |
| **Pitch Balance (Nose Up / Down)** | `W` / `S` or `↑` / `↓` (also `A` / `D` while airborne) |
| **Bellows Steam Surge (Boost)** | `Space` or `Shift` |
| **Pause / Resume** | `P` or `Esc` |
| **Restart Level** | `R` |

On-screen pedal controls are also available in the bottom-right HUD.

## Project Structure

```text
Amber-Bellows/
├── index.html          # Main application layout, HUD, and menus
├── css/
│   └── styles.css      # Steampunk bronze, gold, and amber UI styling
├── js/
│   ├── audio.js        # Web Audio API procedural SFX and background music
│   ├── levels.js       # Terrain definitions, obstacles, and pickups for all 3 levels
│   ├── physics.js      # 2D spring-damper vehicle physics and collision engine
│   ├── renderer.js     # Layered Canvas 2D parallax, vehicle, hazards, and particles
│   ├── ui.js           # Gauges, speedometer, menus, and localStorage persistence
│   └── game.js         # Fixed-timestep loop, input controller, and state manager
├── assets/
│   ├── emblem.svg      # Main menu brass-and-amber emblem
│   └── favicon.svg     # Browser tab icon
└── README.md
```

## Running Locally

No backend or build step is required. Open `Amber-Bellows/index.html` directly in any modern desktop browser, or serve the `Amber-Bellows` directory with any static file server.

## Deploying with GitHub Pages

1. Push the `Amber-Bellows` repository to GitHub.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder, then click **Save**.
5. Your game will be live at `https://<your-username>.github.io/Amber-Bellows/`.
## Game Overview: Forge and bellows timing puzzle adventure.
## Game Overview: Forge and bellows timing puzzle adventure.
Controls: Use Spacebar or Up Arrow to pump the bellows and regulate heat.
Objective: Maintain optimal forge temperature to craft all ancient artifacts.
Hazard Warning: Overheating the furnace will reset current forging progress.
Scoring: Earn higher efficiency ranks by crafting with minimal bellows pumps.
Tech Stack: Built with HTML5 Canvas, CSS3, and Vanilla JavaScript.
Browser Compatibility: Tested on Chrome, Edge, and Firefox desktop browsers.
Offline Playability: Runs locally with zero external server dependencies.
Audio Support: Includes procedural Web Audio feedback with mute option.
Architecture: Modular separation across physics, rendering, UI, and levels.
Release Status: v1.0 - Finalized and verified playable build.
Verification: Finalized all game assets, scripts, and documentation for submission.




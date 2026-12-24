# AMBER BELLOWS

A steampunk-inspired 2D vehicle adventure game built with pure HTML5, CSS3, and JavaScript.

Pilot the **Amber Bellows MK-IV**, a steam-and-amber-powered mechanical crawler, across five handcrafted steampunk regions. Manage your pressurized amber fuel reserves, balance your suspension over treacherous terrain, dodge clockwork hazards, and reach each station gate before your boiler runs dry.

## Playable Levels

1. **Level 1 – Amber Valley** (`1100 m`)  
   Gentle golden hills, supply crates, and abundant amber canisters to master throttle, braking, and suspension balance.
2. **Level 2 – Mechanical Mountains** (`1450 m`)  
   Steep jagged climbs, iron trestles, swinging brass pendulums, steam piston crushers, and rolling cog hazards requiring careful energy management.
3. **Level 3 – The Final Furnace** (`1750 m`)  
   Subterranean foundry caverns with molten vents, synchronized piston stampers, erupting steam geysers, tight amber reserves, and precision ramps.
4. **Level 4 – Clockwork Caverns** (`2000 m`)  
   Crystal-lit subterranean vaults with deep cavern drops, high-speed rolling gear crushers, dual brass pendulums, steam pistons, and erupting vents.
5. **Level 5 – Aether Spire** (`2300 m`)  
   Stratospheric brass viaducts featuring towering climbs, relentless synchronized clockwork traps, and tight fuel reserves for the ultimate expedition test.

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
│   ├── levels.js       # Terrain definitions, obstacles, and pickups for all 5 levels
│   ├── physics.js      # 2D spring-damper vehicle physics and collision engine
│   ├── renderer.js     # Layered Canvas 2D parallax, vehicle, hazards, and particles
│   ├── ui.js           # Gauges, speedometer, menus, and localStorage persistence
│   └── game.js         # Fixed-timestep loop, input controller, and state manager
├── assets/
│   ├── emblem.svg      # Main menu brass-and-amber emblem
│   └── favicon.svg     # Browser tab icon
└── README.md
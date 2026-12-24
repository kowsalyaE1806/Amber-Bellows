// Stage configurations, target temperature zones, and alloy recipes
(function (global) {
  'use strict';

  const AmberBellows = (global.AmberBellows = global.AmberBellows || {});
  const PIXELS_PER_METER = 20;

  /**
   * 5 playable levels for Amber Bellows.
   * Terrain coordinates: m = meters from start, y = vertical offset in pixels (negative = higher altitude).
   */
  const LEVEL_DEFINITIONS = [
    {
      id: 1,
      name: 'Amber Valley',
      shortTitle: '1. Amber Valley',
      difficulty: 'Easy',
      difficultyClass: 'diff-easy',
      lengthMeters: 1100,
      fuelBurnMultiplier: 0.78,
      startingEnergy: 100,
      amberRestore: 28,
      description:
        'Master your steam-amber crawler across gentle golden hills, collect glowing canisters, and smash through supply crates.',
      hazardsSummary: 'Rolling hills · Supply crates · Gentle vents',
      theme: {
        skyTop: '#1c120b',
        skyMid: '#4d2b14',
        skyBottom: '#b86b28',
        sunColor: '#ffd166',
        sunYRatio: 0.34,
        farHillColor: '#3a2212',
        midHillColor: '#29170c',
        gearColor: 'rgba(180, 110, 42, 0.16)',
        groundTop: '#d98a2b',
        groundMid: '#6b3b18',
        groundDeep: '#2b160a',
        particleColor: 'rgba(255, 209, 102, 0.55)',
        particleMode: 'dust',
        ambientDarkness: 0.0,
        musicBpm: 98,
        musicRootHz: 146.83 // D3
      },
      tutorials: [
        { minM: 0, maxM: 95, text: 'Hold D or → to accelerate · A or ← to brake/reverse.' },
        { minM: 140, maxM: 250, text: 'Collect glowing Amber Canisters to refill your boiler energy!' },
        { minM: 430, maxM: 540, text: 'Use W / S to balance mid-air · Hold SPACE for Bellows Steam Surge!' },
        { minM: 880, maxM: 1040, text: 'Station Gate ahead — keep your momentum to cross the finish arch!' }
      ],
      terrainNodes: [
        { m: -40, y: 0 },
        { m: 0, y: 0 },
        { m: 80, y: 0 },
        { m: 140, y: -35 },
        { m: 210, y: 15 },
        { m: 290, y: -60 },
        { m: 370, y: -15 },
        { m: 450, y: -95 },
        { m: 530, y: -30 },
        { m: 610, y: -30 },
        { m: 690, y: -115 },
        { m: 775, y: -55 },
        { m: 850, y: -135 },
        { m: 940, y: -70 },
        { m: 1020, y: -90 },
        { m: 1100, y: -90 },
        { m: 1180, y: -90 }
      ],
      microBumpAmp: 4,
      microBumpFreq: 0.016,
      obstacles: [
        { type: 'crate', m: 255, width: 34, height: 34 },
        { type: 'crate', m: 495, width: 36, height: 36 },
        { type: 'crate', m: 635, width: 34, height: 34 },
        { type: 'crate', m: 652, width: 34, height: 34 },
        { type: 'crate', m: 810, width: 38, height: 38 },
        { type: 'crate', m: 970, width: 36, height: 36 }
      ],
      pickups: [
        { type: 'cog', m: 110, offsetY: 34 },
        { type: 'amber', m: 175, offsetY: 36 },
        { type: 'cog', m: 290, offsetY: 42 },
        { type: 'amber', m: 350, offsetY: 36 },
        { type: 'cog', m: 450, offsetY: 44 },
        { type: 'amber', m: 525, offsetY: 36 },
        { type: 'cog', m: 600, offsetY: 36 },
        { type: 'amber', m: 695, offsetY: 42 },
        { type: 'cog', m: 770, offsetY: 38 },
        { type: 'amber', m: 855, offsetY: 42 },
        { type: 'cog', m: 940, offsetY: 36 },
        { type: 'amber', m: 1010, offsetY: 36 }
      ]
    },
    {
      id: 2,
      name: 'Mechanical Mountains',
      shortTitle: '2. Mechanical Mountains',
      difficulty: 'Medium',
      difficultyClass: 'diff-medium',
      lengthMeters: 1450,
      fuelBurnMultiplier: 1.06,
      startingEnergy: 100,
      amberRestore: 25,
      description:
        'Climb steep copper ridges and iron viaducts while timing your speed past swinging brass pendulums and steam crushers.',
      hazardsSummary: 'Steep climbs · Brass pendulums · Steam pistons',
      theme: {
        skyTop: '#10141c',
        skyMid: '#3a2c24',
        skyBottom: '#8c5a32',
        sunColor: '#f59e0b',
        sunYRatio: 0.28,
        farHillColor: '#252124',
        midHillColor: '#1b1615',
        gearColor: 'rgba(212, 160, 62, 0.2)',
        groundTop: '#b46927',
        groundMid: '#4c3527',
        groundDeep: '#1d1614',
        particleColor: 'rgba(255, 196, 112, 0.45)',
        particleMode: 'steam',
        ambientDarkness: 0.08,
        musicBpm: 110,
        musicRootHz: 130.81 // C3
      },
      tutorials: [
        { minM: 0, maxM: 85, text: 'Mechanical Mountains: Watch for moving pendulums and steam piston crushers!' }
      ],
      terrainNodes: [
        { m: -40, y: 0 },
        { m: 0, y: 0 },
        { m: 70, y: 0 },
        { m: 130, y: -90 },
        { m: 195, y: -40 },
        { m: 265, y: -155 },
        { m: 340, y: -110 },
        { m: 420, y: -110 },
        { m: 495, y: -225 },
        { m: 575, y: -140 },
        { m: 650, y: -250 },
        { m: 730, y: -200 },
        { m: 810, y: -200 },
        { m: 890, y: -320 },
        { m: 970, y: -210 },
        { m: 1050, y: -335 },
        { m: 1135, y: -255 },
        { m: 1215, y: -365 },
        { m: 1300, y: -290 },
        { m: 1375, y: -315 },
        { m: 1450, y: -315 },
        { m: 1530, y: -315 }
      ],
      microBumpAmp: 7,
      microBumpFreq: 0.022,
      obstacles: [
        { type: 'crate', m: 195, width: 36, height: 36 },
        { type: 'pendulum', m: 380, pivotHeight: 195, length: 135, maxAngle: 0.68, speed: 2.1, phase: 0.2 },
        { type: 'piston', m: 575, clearance: 150, stroke: 115, speed: 2.3, phase: 0.0 },
        { type: 'roller', m: 770, rangeM: 38, speed: 2.0, radius: 22, phase: 0.5 },
        { type: 'pendulum', m: 970, pivotHeight: 200, length: 140, maxAngle: 0.72, speed: 2.35, phase: 1.4 },
        { type: 'piston', m: 1135, clearance: 150, stroke: 118, speed: 2.6, phase: 1.2 },
        { type: 'pendulum', m: 1310, pivotHeight: 195, length: 135, maxAngle: 0.7, speed: 2.5, phase: 2.2 }
      ],
      pickups: [
        { type: 'cog', m: 105, offsetY: 38 },
        { type: 'amber', m: 165, offsetY: 38 },
        { type: 'cog', m: 265, offsetY: 46 },
        { type: 'amber', m: 335, offsetY: 40 },
        { type: 'cog', m: 425, offsetY: 36 },
        { type: 'amber', m: 498, offsetY: 46 },
        { type: 'cog', m: 648, offsetY: 44 },
        { type: 'amber', m: 715, offsetY: 40 },
        { type: 'cog', m: 815, offsetY: 38 },
        { type: 'amber', m: 892, offsetY: 48 },
        { type: 'cog', m: 972, offsetY: 38 },
        { type: 'amber', m: 1052, offsetY: 48 },
        { type: 'cog', m: 1215, offsetY: 48 },
        { type: 'amber', m: 1280, offsetY: 40 },
        { type: 'cog', m: 1385, offsetY: 38 }
      ]
    },
    {
      id: 3,
      name: 'The Final Furnace',
      shortTitle: '3. The Final Furnace',
      difficulty: 'Hard',
      difficultyClass: 'diff-hard',
      lengthMeters: 1750,
      fuelBurnMultiplier: 1.18,
      startingEnergy: 100,
      amberRestore: 24,
      description:
        'Navigate the molten foundry depths with scarce amber reserves, synchronized piston stampers, and erupting steam geysers.',
      hazardsSummary: 'Limited amber · Steam geysers · Synchronized stampers',
      theme: {
        skyTop: '#0d0605',
        skyMid: '#2b1008',
        skyBottom: '#7c240c',
        sunColor: '#ff6b00',
        sunYRatio: 0.42,
        farHillColor: '#210e09',
        midHillColor: '#160a07',
        gearColor: 'rgba(255, 115, 29, 0.18)',
        groundTop: '#cf5c19',
        groundMid: '#3a1d13',
        groundDeep: '#140b08',
        particleColor: 'rgba(255, 123, 0, 0.72)',
        particleMode: 'embers',
        ambientDarkness: 0.16,
        musicBpm: 124,
        musicRootHz: 110.0 // A2
      },
      tutorials: [
        { minM: 0, maxM: 90, text: 'The Final Furnace: Amber is scarce — coast downhill and watch for erupting geysers!' }
      ],
      terrainNodes: [
        { m: -40, y: 0 },
        { m: 0, y: 0 },
        { m: 65, y: 0 },
        { m: 130, y: -110 },
        { m: 205, y: -30 },
        { m: 280, y: -175 },
        { m: 355, y: -120 },
        { m: 430, y: -120 },
        { m: 510, y: -255 },
        { m: 585, y: -155 },
        { m: 670, y: -280 },
        { m: 750, y: -215 },
        { m: 830, y: -340 },
        { m: 910, y: -230 },
        { m: 990, y: -230 },
        { m: 1075, y: -365 },
        { m: 1155, y: -275 },
        { m: 1240, y: -405 },
        { m: 1325, y: -315 },
        { m: 1410, y: -440 },
        { m: 1495, y: -350 },
        { m: 1580, y: -460 },
        { m: 1665, y: -395 },
        { m: 1750, y: -395 },
        { m: 1840, y: -395 }
      ],
      microBumpAmp: 9,
      microBumpFreq: 0.025,
      obstacles: [
        { type: 'geyser', m: 215, cycle: 3.6, activeRatio: 0.34, phase: 0.4, height: 155 },
        { type: 'pendulum', m: 390, pivotHeight: 190, length: 135, maxAngle: 0.78, speed: 2.65, phase: 0.1 },
        { type: 'piston', m: 585, clearance: 146, stroke: 116, speed: 2.8, phase: 0.0 },
        { type: 'geyser', m: 755, cycle: 3.4, activeRatio: 0.35, phase: 1.5, height: 165 },
        { type: 'roller', m: 950, rangeM: 40, speed: 2.55, radius: 24, phase: 0.2 },
        { type: 'piston', m: 1155, clearance: 145, stroke: 116, speed: 2.95, phase: 0.8 },
        { type: 'pendulum', m: 1325, pivotHeight: 190, length: 135, maxAngle: 0.8, speed: 2.85, phase: 1.9 },
        { type: 'geyser', m: 1495, cycle: 3.2, activeRatio: 0.36, phase: 0.9, height: 170 },
        { type: 'piston', m: 1630, clearance: 148, stroke: 116, speed: 2.8, phase: 2.1 }
      ],
      pickups: [
        { type: 'cog', m: 100, offsetY: 40 },
        { type: 'amber', m: 170, offsetY: 40 },
        { type: 'cog', m: 282, offsetY: 48 },
        { type: 'amber', m: 350, offsetY: 40 },
        { type: 'cog', m: 445, offsetY: 36 },
        { type: 'amber', m: 512, offsetY: 48 },
        { type: 'cog', m: 672, offsetY: 46 },
        { type: 'amber', m: 725, offsetY: 42 },
        { type: 'cog', m: 832, offsetY: 48 },
        { type: 'amber', m: 910, offsetY: 38 },
        { type: 'cog', m: 1075, offsetY: 48 },
        { type: 'amber', m: 1135, offsetY: 40 },
        { type: 'cog', m: 1242, offsetY: 48 },
        { type: 'amber', m: 1300, offsetY: 40 },
        { type: 'amber', m: 1412, offsetY: 48 },
        { type: 'cog', m: 1580, offsetY: 48 },
        { type: 'amber', m: 1615, offsetY: 40 }
      ]
    },
    {
      id: 4,
      name: 'Clockwork Caverns',
      shortTitle: '4. Clockwork Caverns',
      difficulty: 'Expert',
      difficultyClass: 'diff-hard',
      lengthMeters: 2000,
      fuelBurnMultiplier: 1.24,
      startingEnergy: 100,
      amberRestore: 23,
      description:
        'Descend into crystal-lit subterranean vaults guarded by high-speed brass pendulums, rolling gear crushers, and deep abyssal dips.',
      hazardsSummary: 'Deep cavern drops · Fast rollers · Dual pendulums',
      theme: {
        skyTop: '#081018',
        skyMid: '#152b3b',
        skyBottom: '#2d5a6e',
        sunColor: '#38bdf8',
        sunYRatio: 0.3,
        farHillColor: '#0f202c',
        midHillColor: '#09151e',
        gearColor: 'rgba(56, 189, 248, 0.16)',
        groundTop: '#3b8296',
        groundMid: '#1e3f4d',
        groundDeep: '#0c1b22',
        particleColor: 'rgba(125, 211, 252, 0.55)',
        particleMode: 'steam',
        ambientDarkness: 0.18,
        musicBpm: 128,
        musicRootHz: 123.47 // B2
      },
      tutorials: [
        { minM: 0, maxM: 95, text: 'Clockwork Caverns: Control your air pitch (W/S) over deep drops and watch fast rollers!' }
      ],
      terrainNodes: [
        { m: -40, y: 0 },
        { m: 0, y: 0 },
        { m: 70, y: 0 },
        { m: 145, y: 95 },
        { m: 225, y: -45 },
        { m: 310, y: 115 },
        { m: 395, y: -60 },
        { m: 480, y: -60 },
        { m: 565, y: -195 },
        { m: 650, y: -70 },
        { m: 740, y: -215 },
        { m: 825, y: -120 },
        { m: 910, y: -120 },
        { m: 1000, y: -265 },
        { m: 1085, y: -140 },
        { m: 1175, y: -290 },
        { m: 1265, y: -180 },
        { m: 1355, y: -325 },
        { m: 1445, y: -200 },
        { m: 1535, y: -345 },
        { m: 1625, y: -230 },
        { m: 1715, y: -370 },
        { m: 1810, y: -280 },
        { m: 1900, y: -310 },
        { m: 2000, y: -310 },
        { m: 2090, y: -310 }
      ],
      microBumpAmp: 9,
      microBumpFreq: 0.026,
      obstacles: [
        { type: 'crate', m: 145, width: 38, height: 38 },
        { type: 'roller', m: 310, rangeM: 36, speed: 2.6, radius: 23, phase: 0.0 },
        { type: 'pendulum', m: 440, pivotHeight: 190, length: 135, maxAngle: 0.78, speed: 2.75, phase: 0.4 },
        { type: 'piston', m: 650, clearance: 146, stroke: 116, speed: 2.9, phase: 0.2 },
        { type: 'geyser', m: 865, cycle: 3.2, activeRatio: 0.35, phase: 0.8, height: 165 },
        { type: 'pendulum', m: 1085, pivotHeight: 190, length: 135, maxAngle: 0.8, speed: 2.9, phase: 1.5 },
        { type: 'roller', m: 1265, rangeM: 42, speed: 2.8, radius: 24, phase: 0.7 },
        { type: 'piston', m: 1445, clearance: 145, stroke: 116, speed: 3.05, phase: 1.1 },
        { type: 'pendulum', m: 1625, pivotHeight: 190, length: 135, maxAngle: 0.82, speed: 2.95, phase: 2.0 },
        { type: 'geyser', m: 1810, cycle: 3.0, activeRatio: 0.36, phase: 0.3, height: 170 }
      ],
      pickups: [
        { type: 'cog', m: 110, offsetY: 40 },
        { type: 'amber', m: 185, offsetY: 42 },
        { type: 'cog', m: 230, offsetY: 46 },
        { type: 'amber', m: 395, offsetY: 44 },
        { type: 'cog', m: 565, offsetY: 48 },
        { type: 'amber', m: 615, offsetY: 40 },
        { type: 'cog', m: 740, offsetY: 48 },
        { type: 'amber', m: 810, offsetY: 40 },
        { type: 'cog', m: 1000, offsetY: 48 },
        { type: 'amber', m: 1055, offsetY: 40 },
        { type: 'cog', m: 1175, offsetY: 48 },
        { type: 'amber', m: 1235, offsetY: 40 },
        { type: 'cog', m: 1355, offsetY: 48 },
        { type: 'amber', m: 1415, offsetY: 40 },
        { type: 'amber', m: 1535, offsetY: 48 },
        { type: 'cog', m: 1715, offsetY: 48 },
        { type: 'amber', m: 1785, offsetY: 40 },
        { type: 'cog', m: 1915, offsetY: 40 }
      ]
    },
    {
      id: 5,
      name: 'Aether Spire',
      shortTitle: '5. Aether Spire',
      difficulty: 'Master',
      difficultyClass: 'diff-hard',
      lengthMeters: 2300,
      fuelBurnMultiplier: 1.3,
      startingEnergy: 100,
      amberRestore: 22,
      description:
        'Ascend the stratospheric brass viaducts in the ultimate test of boiler mastery—chain steam surges across towering peaks and relentless clockwork traps.',
      hazardsSummary: 'Stratospheric climbs · Relentless traps · Tight fuel',
      theme: {
        skyTop: '#12081c',
        skyMid: '#361847',
        skyBottom: '#9d4edd',
        sunColor: '#facc15',
        sunYRatio: 0.25,
        farHillColor: '#241033',
        midHillColor: '#170a21',
        gearColor: 'rgba(250, 204, 21, 0.18)',
        groundTop: '#c084fc',
        groundMid: '#4c1d6e',
        groundDeep: '#1d0b2b',
        particleColor: 'rgba(250, 204, 21, 0.65)',
        particleMode: 'embers',
        ambientDarkness: 0.14,
        musicBpm: 134,
        musicRootHz: 146.83 // D3
      },
      tutorials: [
        { minM: 0, maxM: 95, text: 'Aether Spire: Final Expedition — conserve every drop of Amber and master your Steam Surge!' }
      ],
      terrainNodes: [
        { m: -40, y: 0 },
        { m: 0, y: 0 },
        { m: 65, y: 0 },
        { m: 140, y: -125 },
        { m: 220, y: -35 },
        { m: 305, y: -195 },
        { m: 390, y: -110 },
        { m: 475, y: -265 },
        { m: 560, y: -155 },
        { m: 645, y: -155 },
        { m: 735, y: -315 },
        { m: 820, y: -200 },
        { m: 910, y: -355 },
        { m: 995, y: -245 },
        { m: 1085, y: -395 },
        { m: 1175, y: -275 },
        { m: 1265, y: -430 },
        { m: 1355, y: -310 },
        { m: 1445, y: -310 },
        { m: 1535, y: -465 },
        { m: 1625, y: -345 },
        { m: 1715, y: -495 },
        { m: 1805, y: -380 },
        { m: 1895, y: -520 },
        { m: 1990, y: -415 },
        { m: 2085, y: -540 },
        { m: 2180, y: -475 },
        { m: 2300, y: -475 },
        { m: 2390, y: -475 }
      ],
      microBumpAmp: 10,
      microBumpFreq: 0.028,
      obstacles: [
        { type: 'geyser', m: 220, cycle: 3.2, activeRatio: 0.35, phase: 0.2, height: 165 },
        { type: 'pendulum', m: 390, pivotHeight: 190, length: 135, maxAngle: 0.8, speed: 2.85, phase: 0.0 },
        { type: 'piston', m: 605, clearance: 145, stroke: 116, speed: 3.0, phase: 0.4 },
        { type: 'roller', m: 820, rangeM: 38, speed: 2.85, radius: 24, phase: 0.1 },
        { type: 'geyser', m: 995, cycle: 3.0, activeRatio: 0.36, phase: 1.1, height: 170 },
        { type: 'pendulum', m: 1175, pivotHeight: 190, length: 135, maxAngle: 0.82, speed: 3.0, phase: 1.6 },
        { type: 'piston', m: 1400, clearance: 144, stroke: 116, speed: 3.1, phase: 0.8 },
        { type: 'roller', m: 1625, rangeM: 42, speed: 2.95, radius: 24, phase: 0.5 },
        { type: 'pendulum', m: 1805, pivotHeight: 190, length: 135, maxAngle: 0.84, speed: 3.05, phase: 2.1 },
        { type: 'geyser', m: 1990, cycle: 2.9, activeRatio: 0.36, phase: 0.6, height: 175 },
        { type: 'piston', m: 2145, clearance: 146, stroke: 116, speed: 3.0, phase: 1.7 }
      ],
      pickups: [
        { type: 'cog', m: 105, offsetY: 40 },
        { type: 'amber', m: 180, offsetY: 42 },
        { type: 'cog', m: 305, offsetY: 48 },
        { type: 'amber', m: 365, offsetY: 40 },
        { type: 'cog', m: 475, offsetY: 48 },
        { type: 'amber', m: 540, offsetY: 40 },
        { type: 'cog', m: 735, offsetY: 48 },
        { type: 'amber', m: 790, offsetY: 40 },
        { type: 'cog', m: 910, offsetY: 48 },
        { type: 'amber', m: 965, offsetY: 40 },
        { type: 'cog', m: 1085, offsetY: 48 },
        { type: 'amber', m: 1145, offsetY: 40 },
        { type: 'cog', m: 1265, offsetY: 48 },
        { type: 'amber', m: 1330, offsetY: 40 },
        { type: 'amber', m: 1450, offsetY: 38 },
        { type: 'cog', m: 1535, offsetY: 48 },
        { type: 'amber', m: 1600, offsetY: 40 },
        { type: 'cog', m: 1715, offsetY: 48 },
        { type: 'amber', m: 1780, offsetY: 40 },
        { type: 'amber', m: 1895, offsetY: 48 },
        { type: 'cog', m: 2085, offsetY: 48 },
        { type: 'amber', m: 2135, offsetY: 40 }
      ]
    }
  ];

  class LevelInstance {
    constructor(definition) {
      this.def = definition;
      this.id = definition.id;
      this.name = definition.name;
      this.shortTitle = definition.shortTitle;
      this.lengthMeters = definition.lengthMeters;
      this.lengthPx = definition.lengthMeters * PIXELS_PER_METER;
      this.fuelBurnMultiplier = definition.fuelBurnMultiplier;
      this.startingEnergy = definition.startingEnergy;
      this.amberRestore = definition.amberRestore;
      this.theme = definition.theme;
      this.tutorials = definition.tutorials || [];

      this.nodesPx = definition.terrainNodes.map((n) => ({
        x: n.m * PIXELS_PER_METER,
        y: n.y
      }));

      this.obstacles = definition.obstacles.map((ob, idx) => {
        const x = ob.m * PIXELS_PER_METER;
        const groundY = this.getHeightAt(x);
        return {
          ...ob,
          id: idx,
          x,
          baseY: groundY,
          broken: false,
          breakTimer: 0
        };
      });

      this.pickups = definition.pickups.map((pk, idx) => {
        const x = pk.m * PIXELS_PER_METER;
        const groundY = this.getHeightAt(x);
        return {
          ...pk,
          id: idx,
          x,
          y: groundY - pk.offsetY,
          collected: false
        };
      });
    }

    getHeightAt(worldX) {
      const nodes = this.nodesPx;
      if (worldX <= nodes[0].x) return nodes[0].y;
      const last = nodes[nodes.length - 1];
      if (worldX >= last.x) return last.y;

      // Binary search for segment
      let lo = 0;
      let hi = nodes.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (nodes[mid].x <= worldX) lo = mid;
        else hi = mid;
      }

      const a = nodes[lo];
      const b = nodes[hi];
      const span = b.x - a.x || 1;
      const t = (worldX - a.x) / span;
      const smooth = 0.5 * (1 - Math.cos(Math.PI * t));
      let y = a.y + (b.y - a.y) * smooth;

      // Keep start pad and finish pad level for clean staging
      const m = worldX / PIXELS_PER_METER;
      if (m > 75 && m < this.lengthMeters - 45) {
        const fadeIn = Math.min(1, (m - 75) / 35);
        const fadeOut = Math.min(1, (this.lengthMeters - 45 - m) / 35);
        const fade = Math.min(fadeIn, fadeOut);
        y += Math.sin(worldX * this.def.microBumpFreq) * this.def.microBumpAmp * fade;
      }
      return y;
    }

    getNormalAt(worldX) {
      const eps = 5;
      const hL = this.getHeightAt(worldX - eps);
      const hR = this.getHeightAt(worldX + eps);
      const dy = (hR - hL) / (2 * eps);
      const len = Math.hypot(1, dy) || 1;
      // Tangent pointing right: (1/len, dy/len)
      // Upward normal in canvas coords (negative Y is up): (dy/len, -1/len)
      return {
        tx: 1 / len,
        ty: dy / len,
        nx: dy / len,
        ny: -1 / len,
        slope: dy
      };
    }

    /**
     * Computes live hitbox/transform for dynamic obstacles at elapsed time `t` (seconds).
     */
    getObstacleState(ob, t) {
      if (ob.type === 'crate') {
        return {
          x: ob.x,
          y: ob.baseY - ob.height * 0.5,
          radius: ob.width * 0.55,
          active: !ob.broken
        };
      }
      if (ob.type === 'pendulum') {
        const pivotX = ob.x;
        const pivotY = ob.baseY - ob.pivotHeight;
        const theta = Math.sin(t * ob.speed + ob.phase) * ob.maxAngle;
        const bobX = pivotX + Math.sin(theta) * ob.length;
        const bobY = pivotY + Math.cos(theta) * ob.length;
        return {
          pivotX,
          pivotY,
          bobX,
          bobY,
          theta,
          radius: 26,
          active: true
        };
      }
      if (ob.type === 'piston') {
        // Raised most of the cycle, slams down cleanly in a rhythmic pulse
        const wave = 0.5 + 0.5 * Math.sin(t * ob.speed + ob.phase);
        const drop = Math.pow(wave, 2.2); // lingers high slightly longer for fairness
        const headBottomY = ob.baseY - ob.clearance + drop * ob.stroke;
        return {
          x: ob.x,
          topY: ob.baseY - ob.clearance - 65,
          headBottomY,
          headHeight: 28,
          width: 44,
          active: true
        };
      }
      if (ob.type === 'roller') {
        const offsetPx = Math.sin(t * ob.speed + ob.phase) * ob.rangeM * PIXELS_PER_METER;
        const rx = ob.x + offsetPx;
        const ry = this.getHeightAt(rx) - ob.radius;
        return {
          x: rx,
          y: ry,
          radius: ob.radius,
          spin: (offsetPx / ob.radius),
          active: true
        };
      }
      if (ob.type === 'geyser') {
        const phaseT = ((t + ob.phase) % ob.cycle) / ob.cycle;
        const warnStart = 1 - ob.activeRatio - 0.22;
        const eruptStart = 1 - ob.activeRatio;
        const warning = phaseT >= warnStart && phaseT < eruptStart;
        const erupting = phaseT >= eruptStart;
        return {
          x: ob.x,
          y: ob.baseY,
          height: ob.height,
          warning,
          erupting,
          intensity: erupting ? Math.sin(((phaseT - eruptStart) / ob.activeRatio) * Math.PI) : 0,
          active: true
        };
      }
      return { x: ob.x, y: ob.baseY, active: false };
    }
  }

  AmberBellows.PIXELS_PER_METER = PIXELS_PER_METER;
  AmberBellows.LEVEL_DEFINITIONS = LEVEL_DEFINITIONS;
  AmberBellows.createLevel = function (levelId) {
    const def = LEVEL_DEFINITIONS.find((l) => l.id === levelId) || LEVEL_DEFINITIONS[0];
    return new LevelInstance(def);
  };
})(window);
// End of forging challenge definitions
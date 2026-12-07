// Stellar Drift — configuration: the star system, the ship, and the rules.
// Every number the game runs on lives here, so tuning never touches logic.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// The star the system turns around.
export const STAR = { x: 640, y: 360, radius: 44 };

// The ship's handling: thrust in pixels per second squared, turn in radians
// per second, brake as a per-second velocity keeper, and the speed cap.
export const SHIP = {
  thrust: 260,
  turn: 3.6,
  brake: 0.55,
  maxSpeed: 330,
  radius: 12,
  fuelMax: 100,
  fuelBurn: 7,
  harvestRange: 64,
};

// Home station: dock inside its ring and the tanks refill.
export const STATION = { x: 640, y: 520, radius: 24, dockRadius: 78 };

// The five worlds, each on its own slow orbit around the star.
export const PLANETS = [
  {
    name: "Aurelia",
    orbit: 130,
    angle: 0.7,
    orbitSpeed: 0.021,
    radius: 18,
    color: "#e07840",
    dark: "#8a3d1e",
    resource: "Helium-3",
    amount: 25,
  },
  {
    name: "Brine",
    orbit: 200,
    angle: 2.5,
    orbitSpeed: 0.016,
    radius: 15,
    color: "#bcd8f0",
    dark: "#5f7fa8",
    resource: "Water Ice",
    amount: 25,
  },
  {
    name: "Ferrum",
    orbit: 268,
    angle: 4.3,
    orbitSpeed: 0.012,
    radius: 20,
    color: "#c05048",
    dark: "#6e2620",
    resource: "Titanium",
    amount: 25,
  },
  {
    name: "Verdant",
    orbit: 336,
    angle: 5.6,
    orbitSpeed: 0.009,
    radius: 16,
    color: "#58b06a",
    dark: "#2c5c36",
    resource: "Xenon Gas",
    amount: 25,
  },
  {
    name: "Obsidian",
    orbit: 404,
    angle: 1.3,
    orbitSpeed: 0.007,
    radius: 22,
    color: "#7a5fb0",
    dark: "#3d2c63",
    resource: "Platinum",
    amount: 25,
  },
];

// What counts as charting the system: every world visited, and this much cargo.
export const GOAL = { planets: 5, cargo: 60 };

// Harvest: units per second while the scoop is held inside a world's range.
export const HARVEST_RATE = 9;

// How many log lines the panel keeps on screen.
export const LOG_LINES = 6;

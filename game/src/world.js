// Stellar Drift — the world: the ship, the five worlds, the cargo, and the
// log of what was found. All rules live here; rendering only reads it.

import {
  GOAL,
  HARVEST_RATE,
  LOG_LINES,
  PLANETS,
  SHIP,
  STAR,
  STATION,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from "./config.js";
import { makeRandom, range } from "./random.js";

export function makeWorld() {
  const rand = makeRandom(20261204);
  const stars = [];
  for (let i = 0; i < 220; i += 1) {
    stars.push({
      x: range(rand, 0, VIEW_WIDTH),
      y: range(rand, 0, VIEW_HEIGHT),
      size: range(rand, 0.6, 2.1),
      twinkle: range(rand, 0.4, 2.2),
      phase: range(rand, 0, Math.PI * 2),
    });
  }
  const worlds = PLANETS.map((p) => ({
    ...p,
    left: p.amount,
    visited: false,
    craters: Array.from({ length: 5 }, () => ({
      dx: range(rand, -0.5, 0.5),
      dy: range(rand, -0.5, 0.5),
      r: range(rand, 0.12, 0.3),
    })),
  }));
  return {
    time: 0,
    state: "title",
    stars,
    worlds,
    ship: {
      x: STATION.x,
      y: STATION.y - 52,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      fuel: SHIP.fuelMax,
      thrusting: false,
    },
    cargo: 0,
    harvested: {},
    charted: 0,
    waypoint: null,
    log: [
      "Stellar Drift — survey the Kestrel system.",
      "Visit all five worlds and bring back cargo.",
    ],
    message: "",
    messageUntil: 0,
    elapsed: 0,
  };
}

export function planetPosition(world, index) {
  const p = world.worlds[index];
  const a = p.angle + p.orbitSpeed * world.time;
  return {
    x: STAR.x + Math.cos(a) * p.orbit,
    y: STAR.y + Math.sin(a) * p.orbit,
  };
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function note(world, text) {
  world.log.push(text);
  while (world.log.length > LOG_LINES) world.log.shift();
}

function flash(world, text) {
  world.message = text;
  world.messageUntil = world.time + 2.4;
}

export function nearestWorld(world) {
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < world.worlds.length; i += 1) {
    const pos = planetPosition(world, i);
    const d = distance(world.ship.x, world.ship.y, pos.x, pos.y);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return { index: best, dist: bestDist };
}

export function dockedAtStation(world) {
  return distance(world.ship.x, world.ship.y, STATION.x, STATION.y) < STATION.dockRadius;
}

export function updateWorld(world, input, dt) {
  const ship = world.ship;
  world.time += dt;
  if (world.state === "play") world.elapsed += dt;

  // Steering: turn with left/right, thrust forward, brake to kill drift.
  if (input.left) ship.angle -= SHIP.turn * dt;
  if (input.right) ship.angle += SHIP.turn * dt;
  ship.thrusting = false;
  if (input.up && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
    ship.thrusting = true;
  }
  if (input.down) {
    ship.vx *= Math.pow(SHIP.brake, dt * 60);
    ship.vy *= Math.pow(SHIP.brake, dt * 60);
  }

  // Cap the speed, then drift.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // The star burns: keep the ship out of its corona.
  const starDist = distance(ship.x, ship.y, STAR.x, STAR.y);
  if (starDist < STAR.radius + SHIP.radius) {
    const push = (STAR.radius + SHIP.radius - starDist) || 1;
    ship.x += ((ship.x - STAR.x) / starDist) * push;
    ship.y += ((ship.y - STAR.y) / starDist) * push;
    ship.vx *= -0.4;
    ship.vy *= -0.4;
    flash(world, "Too close to the star — hull scorched, turn away.");
  }

  // Walls of the map: bounce softly back in.
  if (ship.x < 20) { ship.x = 20; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > VIEW_WIDTH - 20) { ship.x = VIEW_WIDTH - 20; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 20) { ship.y = 20; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > VIEW_HEIGHT - 20) { ship.y = VIEW_HEIGHT - 20; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Visiting a world charts it, the first time, and writes it in the log.
  for (let i = 0; i < world.worlds.length; i += 1) {
    const p = world.worlds[i];
    const pos = planetPosition(world, i);
    const d = distance(ship.x, ship.y, pos.x, pos.y);
    if (!p.visited && d < p.radius + SHIP.harvestRange) {
      p.visited = true;
      world.charted += 1;
      note(world, `Charted ${p.name} — ${p.resource} here.`);
      flash(world, `${p.name} charted (${world.charted}/${GOAL.planets}).`);
    }
  }

  // Hold E near a world to scoop its resource into the hold.
  if (input.harvest) {
    const near = nearestWorld(world);
    const p = world.worlds[near.index];
    if (near.dist < p.radius + SHIP.harvestRange && p.left > 0) {
      const take = Math.min(HARVEST_RATE * dt, p.left);
      p.left -= take;
      world.cargo += take;
      world.harvested[p.resource] = (world.harvested[p.resource] || 0) + take;
      if (p.left <= 0) {
        note(world, `${p.name} depleted — ${p.resource} hold full here.`);
      }
    }
  }

  // Docking at the station refills the tanks.
  if (dockedAtStation(world) && ship.fuel < SHIP.fuelMax) {
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + 26 * dt);
    if (ship.fuel >= SHIP.fuelMax) flash(world, "Tanks full. Fly safe, drifter.");
  }

  // Waypoint: click a world to mark it; the line follows the ship.
  if (input.clicked) {
    const clicked = world.worlds.findIndex((_, i) => {
      const pos = planetPosition(world, i);
      return distance(input.clicked.x, input.clicked.y, pos.x, pos.y) < world.worlds[i].radius + 14;
    });
    world.waypoint = clicked >= 0 ? clicked : null;
    input.clicked = null;
  }

  // Charted every world and a full hold: the system is surveyed.
  if (
    world.state === "play" &&
    world.charted >= GOAL.planets &&
    world.cargo >= GOAL.cargo
  ) {
    world.state = "done";
    note(world, `System charted — ${Math.round(world.cargo)} units home.`);
  }
}

export function startRun(world) {
  const fresh = makeWorld();
  fresh.state = "play";
  return fresh;
}

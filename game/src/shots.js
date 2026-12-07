// Stellar Drift — screenshot scenes: the maker drives the game to a chosen
// moment with ?shot=start, ?shot=play, ?shot=scan or ?shot=end, so the four
// screenshots are real renders of the game's own code, taken in a browser.

import { GOAL } from "./config.js";
import { makeWorld, planetPosition, startRun } from "./world.js";

// Set the world up for one named moment. Returns the world to render.
export function sceneFor(shot) {
  const world = makeWorld();
  if (shot === "start") {
    world.state = "title";
    world.time = 6;
    return world;
  }
  const run = startRun(world);
  run.time = 42;
  run.elapsed = 96;
  if (shot === "play") {
    // Mid-survey: two worlds charted, a hold half full, the ship burning
    // toward Ferrum with a waypoint set.
    const ferrum = planetPosition(run, 2);
    run.ship.x = ferrum.x - 190;
    run.ship.y = ferrum.y + 120;
    run.ship.vx = 150;
    run.ship.vy = -60;
    run.ship.angle = -0.5;
    run.ship.fuel = 61;
    run.ship.thrusting = true;
    run.cargo = 31;
    run.charted = 2;
    run.worlds[0].visited = true;
    run.worlds[0].left = 4;
    run.worlds[1].visited = true;
    run.worlds[1].left = 9;
    run.worlds[0].amount = 25;
    run.harvested = { "Helium-3": 21, "Water Ice": 10 };
    run.waypoint = 2;
    run.log = [
      "Charted Aurelia — Helium-3 here.",
      "Charted Brine — Water Ice here.",
      "Scooped 21 Helium-3 from Aurelia.",
      "Scooped 10 Water Ice from Brine.",
      "Fuel at 61 — station is home.",
    ];
    run.message = "Ferrum charted (3/5).";
    run.messageUntil = 44.4;
    return run;
  }
  if (shot === "scan") {
    // Nose to a world, scoop held, the log mid-discovery.
    const verdant = planetPosition(run, 3);
    run.ship.x = verdant.x - 52;
    run.ship.y = verdant.y + 34;
    run.ship.vx = 12;
    run.ship.vy = -8;
    run.ship.angle = 0.4;
    run.ship.fuel = 44;
    run.cargo = 48;
    run.charted = 4;
    run.worlds[0].visited = true;
    run.worlds[0].left = 0;
    run.worlds[1].visited = true;
    run.worlds[1].left = 2;
    run.worlds[2].visited = true;
    run.worlds[2].left = 6;
    run.worlds[3].visited = true;
    run.worlds[3].left = 11;
    run.harvested = { "Helium-3": 25, "Water Ice": 23, Titanium: 19, "Xenon Gas": 14 };
    run.waypoint = 3;
    run.log = [
      "Charted Ferrum — Titanium here.",
      "Charted Verdant — Xenon Gas here.",
      "Scooped 19 Titanium from Ferrum.",
      "Scooping Xenon Gas from Verdant…",
      "One world left: Obsidian.",
    ];
    run.message = "Verdant charted (4/5).";
    run.messageUntil = 44.4;
    return run;
  }
  if (shot === "end") {
    // The survey complete: every world charted, the hold full.
    run.state = "done";
    run.ship.x = 640;
    run.ship.y = 430;
    run.ship.vx = 0;
    run.ship.vy = 0;
    run.ship.fuel = 38;
    run.cargo = 66;
    run.charted = GOAL.planets;
    run.elapsed = 342;
    for (const w of run.worlds) {
      w.visited = true;
      w.left = 0;
    }
    run.harvested = {
      "Helium-3": 25,
      "Water Ice": 25,
      Titanium: 25,
      "Xenon Gas": 25,
      Platinum: 25,
    };
    run.log = [
      "Charted Obsidian — Platinum here.",
      "Scooped 25 Platinum from Obsidian.",
      "System charted — 66 units home.",
    ];
    run.message = "";
    return run;
  }
  return world;
}

// The shot the page was opened with, if any.
export function shotFromUrl() {
  try {
    return new URLSearchParams(window.location.search).get("shot");
  } catch {
    return null;
  }
}

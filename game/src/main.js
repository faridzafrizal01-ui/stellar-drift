// Stellar Drift — the game loop: states, the clock, and the wiring between
// the world, the input and the renderer.

import { VIEW_HEIGHT, VIEW_WIDTH } from "./config.js";
import { bindInput, makeInput } from "./input.js";
import { render } from "./render.js";
import { sceneFor, shotFromUrl } from "./shots.js";
import { makeWorld, startRun, updateWorld } from "./world.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

let world = makeWorld();
const input = makeInput();

function launch() {
  if (world.state === "title") world = startRun(world);
}

function flyAgain() {
  if (world.state === "done") world = startRun(world);
}

bindInput(input, canvas, launch, flyAgain);

const shot = shotFromUrl();
if (shot) world = sceneFor(shot);

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (world.state === "play") updateWorld(world, input, dt);
  if (world.state === "title" || world.state === "done") {
    world.time += dt;
    if (input.confirm) {
      input.confirm = false;
      launch();
    }
    if (input.restart) {
      input.restart = false;
      flyAgain();
    }
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

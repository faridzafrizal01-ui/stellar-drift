// Stellar Drift — rendering: everything the player sees, drawn on one
// canvas. The HUD, the log and the ship all live here; the world only
// holds the numbers.

import { GOAL, SHIP, STAR, STATION, VIEW_HEIGHT, VIEW_WIDTH } from "./config.js";
import { distance, dockedAtStation, nearestWorld, planetPosition } from "./world.js";

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ring(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, back) {
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
}

function drawStars(ctx, world) {
  for (const s of world.stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(world.time * s.twinkle + s.phase));
    ctx.globalAlpha = tw;
    ctx.fillStyle = "#cfe0ff";
    circle(ctx, s.x, s.y, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx) {
  const glow = ctx.createRadialGradient(STAR.x, STAR.y, 4, STAR.x, STAR.y, 130);
  glow.addColorStop(0, "rgba(255, 214, 120, 0.55)");
  glow.addColorStop(0.35, "rgba(255, 170, 60, 0.18)");
  glow.addColorStop(1, "rgba(255, 170, 60, 0)");
  ctx.fillStyle = glow;
  circle(ctx, STAR.x, STAR.y, 130);
  ctx.fillStyle = "#ffd678";
  circle(ctx, STAR.x, STAR.y, STAR.radius);
  ctx.fillStyle = "#ff9a3c";
  circle(ctx, STAR.x - 8, STAR.y - 6, 18);
  ctx.fillStyle = "#fff3c4";
  circle(ctx, STAR.x + 10, STAR.y + 8, 12);
  ctx.fillStyle = "#8a5a1e";
  ctx.font = "bold 13px monospace";
  ctx.textAlign = "center";
  ctx.fillText("KESTREL", STAR.x, STAR.y + STAR.radius + 18);
}

function drawWorlds(ctx, world) {
  for (let i = 0; i < world.worlds.length; i += 1) {
    const p = world.worlds[i];
    const pos = planetPosition(world, i);
    ctx.strokeStyle = "rgba(160, 190, 255, 0.16)";
    ctx.setLineDash([4, 8]);
    ring(ctx, STAR.x, STAR.y, p.orbit);
    ctx.setLineDash([]);
    ctx.fillStyle = p.dark;
    circle(ctx, pos.x, pos.y, p.radius);
    ctx.fillStyle = p.color;
    circle(ctx, pos.x - 2, pos.y - 2, p.radius - 3);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    for (const c of p.craters) {
      circle(ctx, pos.x + c.dx * p.radius, pos.y + c.dy * p.radius, c.r * p.radius);
    }
    if (p.visited) {
      ctx.strokeStyle = "#8affc1";
      ctx.lineWidth = 2;
      ring(ctx, pos.x, pos.y, p.radius + 5);
      ctx.lineWidth = 1;
    }
    ctx.fillStyle = "#dfe8ff";
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.fillText(p.name.toUpperCase(), pos.x, pos.y - p.radius - 8);
    ctx.fillStyle = "#9fb4d8";
    ctx.font = "11px monospace";
    const left = Math.ceil(p.left);
    ctx.fillText(left > 0 ? `${p.resource} ${left}` : `${p.resource} — dry`, pos.x, pos.y + p.radius + 16);
  }
}

function drawStation(ctx, world) {
  ctx.strokeStyle = dockedAtStation(world) ? "#8affc1" : "rgba(160, 190, 255, 0.5)";
  ctx.setLineDash([3, 6]);
  ring(ctx, STATION.x, STATION.y, STATION.dockRadius);
  ctx.setLineDash([]);
  ctx.fillStyle = "#9aa7bd";
  ctx.fillRect(STATION.x - 22, STATION.y - 6, 44, 12);
  ctx.fillStyle = "#e8eefc";
  ctx.fillRect(STATION.x - 6, STATION.y - 14, 12, 28);
  ctx.fillStyle = "#ffd678";
  circle(ctx, STATION.x, STATION.y, 4);
  ctx.fillStyle = "#dfe8ff";
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "center";
  ctx.fillText("HOME STATION", STATION.x, STATION.y + STATION.radius + 16);
}

function drawShip(ctx, world) {
  const ship = world.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    ctx.fillStyle = "#ffb347";
    ctx.beginPath();
    ctx.moveTo(-10, 5);
    ctx.lineTo(-22 - Math.random() * 6, 0);
    ctx.lineTo(-10, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#e8eefc";
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-10, 9);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-10, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3fa7ff";
  circle(ctx, 4, 0, 3);
  ctx.restore();
}

function drawWaypoint(ctx, world) {
  if (world.waypoint === null) return;
  const pos = planetPosition(world, world.waypoint);
  const p = world.worlds[world.waypoint];
  ctx.strokeStyle = "rgba(255, 214, 120, 0.7)";
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(world.ship.x, world.ship.y);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 10 + 3 * Math.sin(world.time * 4);
  ctx.strokeStyle = "#ffd678";
  ctx.lineWidth = 2;
  ring(ctx, pos.x, pos.y, p.radius + pulse);
  ctx.lineWidth = 1;
  const d = Math.round(distance(world.ship.x, world.ship.y, pos.x, pos.y));
  ctx.fillStyle = "#ffd678";
  ctx.font = "12px monospace";
  ctx.textAlign = "left";
  ctx.fillText(`→ ${p.name}  ${d}`, world.ship.x + 16, world.ship.y - 14);
}

function drawHud(ctx, world) {
  ctx.fillStyle = "rgba(6, 10, 24, 0.72)";
  ctx.fillRect(0, 0, VIEW_WIDTH, 44);
  ctx.fillStyle = "#dfe8ff";
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "left";
  ctx.fillText("STELLAR DRIFT", 16, 28);
  const near = nearestWorld(world);
  const nearName = world.worlds[near.index].name;
  ctx.font = "13px monospace";
  ctx.fillStyle = "#9fb4d8";
  ctx.fillText(`NEAREST ${nearName}  ${Math.round(near.dist)}`, 200, 28);
  ctx.fillStyle = "#dfe8ff";
  ctx.fillText("FUEL", 470, 28);
  bar(ctx, 520, 16, 130, 12, world.ship.fuel / SHIP.fuelMax, world.ship.fuel > 25 ? "#58d68d" : "#ff6b57", "rgba(255,255,255,0.14)");
  ctx.fillStyle = "#dfe8ff";
  ctx.fillText(`CARGO ${Math.floor(world.cargo)}/${GOAL.cargo}`, 680, 28);
  ctx.fillText(`WORLDS ${world.charted}/${GOAL.planets}`, 830, 28);
  const mins = Math.floor(world.elapsed / 60);
  const secs = Math.floor(world.elapsed % 60).toString().padStart(2, "0");
  ctx.fillText(`T+${mins}:${secs}`, 980, 28);
  ctx.fillStyle = "#9fb4d8";
  ctx.fillText("E harvest · click world", 1050, 28);

  // Discovery log, bottom left.
  ctx.fillStyle = "rgba(6, 10, 24, 0.66)";
  ctx.fillRect(12, VIEW_HEIGHT - 24 - world.log.length * 18 - 10, 520, world.log.length * 18 + 10);
  ctx.fillStyle = "#8affc1";
  ctx.font = "bold 12px monospace";
  ctx.fillText("DISCOVERY LOG", 22, VIEW_HEIGHT - 24 - world.log.length * 18 + 4);
  ctx.font = "12px monospace";
  ctx.fillStyle = "#cfe0ff";
  world.log.forEach((line, i) => {
    ctx.fillText(line, 22, VIEW_HEIGHT - 24 - (world.log.length - 1 - i) * 18 + 4);
  });

  if (world.message && world.time < world.messageUntil) {
    ctx.font = "bold 14px monospace";
    const w = ctx.measureText(world.message).width + 24;
    ctx.fillStyle = "rgba(6, 10, 24, 0.72)";
    ctx.fillRect(VIEW_WIDTH / 2 - w / 2, 78, w, 26);
    ctx.fillStyle = "#ffd678";
    ctx.textAlign = "center";
    ctx.fillText(world.message, VIEW_WIDTH / 2, 96);
    ctx.textAlign = "left";
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = "rgba(4, 7, 18, 0.62)";
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = "#e8eefc";
  ctx.font = "bold 64px monospace";
  ctx.textAlign = "center";
  ctx.fillText("STELLAR DRIFT", VIEW_WIDTH / 2, 250);
  ctx.fillStyle = "#ffd678";
  ctx.font = "20px monospace";
  ctx.fillText("Survey the Kestrel system — five worlds, one hold, no map.", VIEW_WIDTH / 2, 296);
  ctx.fillStyle = "#cfe0ff";
  ctx.font = "16px monospace";
  ctx.fillText("Fly with W A S D or arrows · E harvests · click a world to mark it", VIEW_WIDTH / 2, 350);
  ctx.fillText("Dock at HOME STATION to refuel · chart all five worlds, bring back 60 cargo", VIEW_WIDTH / 2, 380);
  ctx.fillStyle = "#8affc1";
  ctx.font = "bold 22px monospace";
  ctx.fillText("Press ENTER to launch", VIEW_WIDTH / 2, 452);
  ctx.textAlign = "left";
}

function drawDone(ctx, world) {
  ctx.fillStyle = "rgba(4, 7, 18, 0.66)";
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = "#8affc1";
  ctx.font = "bold 56px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SYSTEM CHARTED", VIEW_WIDTH / 2, 280);
  ctx.fillStyle = "#e8eefc";
  ctx.font = "20px monospace";
  ctx.fillText(`All five worlds charted · ${Math.floor(world.cargo)} units of cargo home`, VIEW_WIDTH / 2, 330);
  const mins = Math.floor(world.elapsed / 60);
  const secs = Math.floor(world.elapsed % 60).toString().padStart(2, "0");
  ctx.fillText(`Survey time ${mins}:${secs} · fuel left ${Math.round(world.ship.fuel)}`, VIEW_WIDTH / 2, 364);
  ctx.fillStyle = "#ffd678";
  ctx.font = "bold 20px monospace";
  ctx.fillText("Press R to fly again", VIEW_WIDTH / 2, 430);
  ctx.textAlign = "left";
}

export function render(ctx, world) {
  ctx.fillStyle = "#05081a";
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawStars(ctx, world);
  drawStar(ctx);
  drawWorlds(ctx, world);
  drawStation(ctx, world);
  drawWaypoint(ctx, world);
  drawShip(ctx, world);
  drawHud(ctx, world);
  if (world.state === "title") drawTitle(ctx, world);
  if (world.state === "done") drawDone(ctx, world);
}

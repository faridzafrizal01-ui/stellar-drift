// Stellar Drift — the hand-in program: it gathers the game and its
// screenshots into the output directory and writes the dossier the judge
// reads, with the kit's own library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const gameDir = join(here, "game");
const shotsDir = join(here, "screenshots");

if (!existsSync(gameDir)) {
  throw new Error(`Stellar Drift: no game/ next to main.ts (${gameDir})`);
}
if (!existsSync(shotsDir)) {
  throw new Error(`Stellar Drift: no screenshots/ next to main.ts (${shotsDir})`);
}

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, "game"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outDir, "dossier.json"), dossier);

// Read it back and make sure it is a dossier, not a truncated write.
const written = JSON.parse(new TextDecoder().decode(dossier));
if (written.schema !== "makefun/dossier/v1") {
  throw new Error(`Stellar Drift: dossier schema is ${String(written.schema)}, not makefun/dossier/v1`);
}
console.log(`Stellar Drift: dossier written (${dossier.length} bytes) to ${outDir}`);

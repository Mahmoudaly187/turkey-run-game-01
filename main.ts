// Turkey Trouble — the hand-in program.
//
// The game is static files in ./game; this program copies them and ./screenshots to the output
// directory and writes ./dossier.json there, the summary of the game the judge reads, using the
// make.fun library saved at ./vendor/makefun-game.ts. Run it without the grader by pointing
// MAKEFUN_OUTPUT_DIR at any empty folder: `MAKEFUN_OUTPUT_DIR=out node main.ts`.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer refuses an entry past these caps, so a hand-in that would be refused fails here first.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(target, { recursive: true });

for (const part of ['game', 'screenshots']) {
  const from = join(root, part);
  if (existsSync(from)) cpSync(from, join(target, part), { recursive: true });
}

writeFileSync(join(target, 'dossier.json'), buildDossier(target, LIMITS));

console.log(`handed in: ${target} (game, screenshots and dossier.json)`);

// Gobble & Run — hand-in program for turkey-run-game-01 (Node 22, stdlib only).
//
// The entry itself is the browser game in game/ (plain static files, no build
// step) plus the maker's screenshots in screenshots/. This program delivers
// them: it copies both folders into the output directory and writes
// dossier.json there with buildDossier from vendor/makefun-game.ts, the kit's
// library kept byte for byte, because the scorer rebuilds the dossier with
// its own copy of that library and compares the two.
//
// Local run, exactly as the grader runs it but with a stand-in output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function deliver(folder: string): void {
  const from = join(repoRoot, folder);
  const to = join(outputDir, folder);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

deliver('game');
deliver('screenshots');

// The gate's own caps for this bounty (see the kit's RULES.txt): the dossier
// text is cut at 160 KiB, screenshots number at most 4 and 256 KiB each, and
// game/ holds at most 993 entries, 48 MiB in all, no path over 1000 bytes.
const dossierText = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossierText);

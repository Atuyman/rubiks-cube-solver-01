// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261129.
//
// Herbert Kociemba's two-phase algorithm as make.fun's house baseline
// (baselines/two-phase, derived from cubejs 1.3.2, MIT — see NOTICE) ships
// it, driven harder: the baseline stops at its FIRST solution of at most 22
// moves (mean ~21.8 on the practice set). This entry keeps searching the
// same two-phase tree for shorter solutions until a fixed, deterministic
// node budget is spent, then answers with the shortest it found.
//
// The budget is counted in search nodes, never the wall clock, so two runs
// on one set write the same bytes: 12,000,000 nodes per cube, maxLength 22.
// Locally (Node 24, this VM) that is ~1 s per cube, ~11 s for a set of 10,
// far inside the 60 s wall budget. If the node budget is spent before any
// solution is found (not observed: a first solution needs ~1.2M nodes at
// most), it falls back to the baseline's first-solution search.
//
// Measured solution lengths (half-turn metric), verified solved:
//   practice set (10 cubes):  mean 19.70, median 20, max 21, score 654/1000
//   30 fresh random scrambles: mean 19.53, median 19, max 21, score 672/1000
//   house baseline, first solution (same sets): mean 21.80 / 21.67.
//
// Node 22, standard library only. Reads /input/<id>/cube.txt, writes
// /output/<id>/solution.txt (moves separated by single spaces).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

/** Search nodes spent on one cube. Deterministic: never the clock. */
const NODES_PER_CUBE = 12_000_000;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  let moves = [];
  if (cube !== null) {
    const found = solve(cube, { maxLength: 22, nodes: NODES_PER_CUBE });
    moves = found.moves ?? solve(cube, { maxLength: 22, first: true }).moves ?? [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}

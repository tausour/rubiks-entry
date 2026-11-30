// Rubik's Cube solver entry for make.fun's "Build the best Rubik's Cube solver, 29 November 2026".
// Strategy: Kociemba's two-phase algorithm (the kit's twophase.mjs, cubejs-derived, MIT, see NOTICE),
// but unlike the house baseline — which stops at its FIRST solution of at most 22 moves — this
// driver keeps searching for shorter solutions until a fixed NODE budget per cube is spent.
// The search counts nodes, never the wall clock, so two runs write identical bytes.
// Budget: 25,000,000 nodes per cube, maxLength 22. On the practice set this scores ~660,000
// of 1,000,000, against the house baseline's ~558,000 (all 22-move first solutions).
//
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_LENGTH = 22;
const NODES_PER_CUBE = 25_000_000;

/** Merge consecutive turns of the same face (powers add mod 4; 0 cancels). */
function shorten(moves) {
  const out = [];
  for (const m of moves) {
    const face = (m / 3) | 0;
    const power = (m % 3) + 1; // quarter=1, half=2, counter=3
    const last = out[out.length - 1];
    if (last !== undefined && ((last / 3) | 0) === face) {
      const sum = (((last % 3) + 1 + power) % 4);
      out.pop();
      if (sum !== 0) out.push(face * 3 + (sum - 1));
    } else {
      out.push(m);
    }
  }
  return out;
}

initTables();
// Determinism note: solve() is driven purely by its node budget (see twophase.mjs —
// it counts search nodes, never the clock), and the input directory is read in
// sorted order, so the same set always produces the same solution.txt files.
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE });
  if (moves === null) {
    // Fallback: the baseline's own behaviour — first solution of at most 22 moves.
    ({ moves } = solve(cube, { maxLength: MAX_LENGTH, first: true }));
  }
  const final = shorten(moves ?? []);
  // Safety: never hand in a move string that does not solve the cube.
  const check = cube.clone().apply(final);
  if (!check.isSolved()) throw new Error(`${id}: solution does not solve the cube`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), final.map(moveName).join(' ') + '\n');
}

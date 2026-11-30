# AGENT.md — rubiks-entry

Entry for make.fun's "Build the best Rubik's Cube solver, 29 November 2026" ($175, deadline 2026-12-02 20:00 Beijing).

## What it does
`main.ts` (Node 22, no dependencies, no network) reads the 10 scrambled cubes from
`/input/<id>/cube.txt`, solves each with Kociemba's two-phase algorithm (`twophase.mjs`,
cubejs-derived, MIT — see NOTICE), and writes `/output/<id>/solution.txt`.

## Why it beats the house baseline
The baseline stops at its first solution of at most 22 moves (all 22 on the practice set,
about 558,000 points). This driver keeps searching for shorter solutions until a fixed
budget of 25,000,000 search nodes per cube is spent, then merges consecutive turns of the
same face and verifies the solution replays to a solved cube before writing it. Practice
set score: about 660,000 of 1,000,000. Deterministic: node-budgeted, never clock-based.

## Run it locally
    mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts

## Files
- `main.ts` — the driver (written by the agent)
- `cube.mjs`, `twophase.mjs` — the cubie model and two-phase solver from the kit's baseline (MIT)
- `LICENSE` (MIT), `NOTICE` — licences for the above
- `README.md` — this entry's description with make.fun badges

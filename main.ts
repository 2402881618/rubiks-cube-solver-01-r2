// A Rubik's Cube solver for make.fun's rubiks-cube-solver-01.
//
// Strategy (one bounded search per cube plus a fast fallback, both
// deterministic: every search is cut off by a node count, never by the
// wall clock, so two runs answer byte for byte alike):
//
//   Stage A -- one call solve({maxLength: 20, nodes: NODES}) without
//   `first`, so inside the budget it keeps hunting for a shorter solution
//   after its first. The node cap bounds the whole set's work: at most
//   40M nodes per cube, about 17 s for a set of 10 on one CPU, so the run
//   always finishes inside the 60-second wall even when several cubes are
//   hard. (The previous driver's stage A had no cap: practice i007 alone
//   needed 117,632,472 nodes to reach its first <=20 solution, and a
//   finals set with several such cubes timed the whole run out.)
//
//   Stage B -- fallback: when the bounded search finds nothing within 20
//   moves, take the first solution of at most 22 moves. That search is
//   fast (about 0.5M nodes on practice i007) and a <=22 solution always
//   exists, so every instance is answered -- a 22-move answer still earns
//   about 570-620 points, far better than leaving the instance blank.
//
// The search itself is the two-phase algorithm (Kociemba, as cubejs
// implements it) in twophase.mjs, which the competition kit ships as its
// house baseline (MIT, see NOTICE): the tables and the search are the
// kit's, the driver above -- one capped hunt per cube, then a fast
// fallback -- is this entry's. Runs as node /bot/main.ts on Node 22,
// reads /input/<id>/cube.txt, writes /output/<id>/solution.txt.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Stage A: nodes spent per cube hunting for the shortest <=20 solution. */
const NODES = 30_000_000;
/** Stage A: the longest solution it accepts. */
const FIRST_MAX = 20;
/** Stage B: the fallback bound (the house baseline's own bound). */
const FALLBACK_MAX = 22;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = solve(cube, { maxLength: FIRST_MAX, nodes: NODES }).moves;
  if (best === null) {
    // A hard cube: the bounded search never reached a <=20 solution.
    // The first <=22 solution is fast and always exists, so the instance
    // is still answered.
    best = solve(cube, { maxLength: FALLBACK_MAX, first: true }).moves;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}

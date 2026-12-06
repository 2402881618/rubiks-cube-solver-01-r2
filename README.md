# rubiks-cube-solver-01-r2

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A Rubik's Cube solver entered in [make.fun](https://make.fun)'s
`rubiks-cube-solver-01-run-20261206` bounty. It solves each scrambled 3x3x3
cube in as few moves as it can inside the 60-second wall budget for a set
of 10, and strictly beats the house baseline (make.fun's own two-phase
1.0.0, first solution of at most 22 moves).

## How it works

One bounded search per cube plus a fast fallback (every search is cut off
by a node count, never by the wall clock, so two runs answer byte for byte
alike):

1. **Stage A** — one call `solve({maxLength: 20, nodes: 30M})` without
   `first`, so inside the budget it keeps hunting for a shorter solution
   after its first. The cap bounds the whole set's work (at most 30M nodes
   per cube, about 15 s for a set of 10 on one CPU), so the run always
   finishes inside the 60-second wall even when several cubes are hard.
   The previous run's driver had no cap here: practice i007 alone needed
   117,632,472 nodes to reach its first ≤20 solution, and a finals set
   with several such cubes timed the whole run out.
2. **Stage B** — fallback: when the bounded search finds nothing within 20
   moves, take the first solution of at most 22 moves. That search is fast
   (about 0.5M nodes on practice i007) and a ≤22 solution always exists,
   so every instance is answered — a 22-move answer still earns about
   570–620 points, far better than leaving the instance blank.

The search is the two-phase algorithm (Kociemba, as cubejs implements it)
in `twophase.mjs`, which the competition kit ships as its house baseline
(MIT, see `NOTICE`); the driver above — one capped hunt per cube, then a
fast fallback — is this entry's own `main.ts`.

## Results on the practice set

| | score | solution lengths |
| --- | --- | --- |
| House baseline (two-phase 1.0.0, first ≤22) | 585,405 | 22, 22, 22, 22, 20, 22, 22, 22, 22, 21 |
| This entry | **663,262** | 20, 20, 20, 20, 19, 20, 22, 18, 19, 20 |

All 10 instances answered, ~15 s wall for the set on one CPU. The
30M-node budget was picked for wall-clock safety under the 60-second
cap: on the practice set and two freshly drawn test sets (kit generator,
16–18 move scrambles) it scored 663,262 / 673,327 / 723,145. The
practice score is identical to the 40M budget's; even a grader CPU 3x
slower than this machine stays near 45 s a set.

## Run

```sh
node main.ts            # reads /input/<id>/cube.txt, writes /output/<id>/solution.txt
```

Node 22, no dependencies, no network. `main.ts` is the entry point;
`cube.mjs` is the cubie model and `twophase.mjs` the two-phase search
(both from the competition kit, MIT — see `NOTICE`).

## License

MIT — see `LICENSE`.

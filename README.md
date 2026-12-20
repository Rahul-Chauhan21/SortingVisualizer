# Sorting, X-rayed · 3D

An interactive 3D sorting visualizer and lesson app ported to the paper-and-ink Three.js architecture of [Android, X-rayed](https://android-visualiser.vercel.app/).

Zero build step: static ES modules + Three.js 0.170 loaded through an importmap.

## What's Inside

- **6 Guided 3D Lessons** with synchronized code highlighting, animated SVG wires linking active lines to 3D bars/nodes, guess-first checkpoints, quizzes, XP, streaks, and badges:
  1. Bubble Sort (with naive vs. early-exit toggle)
  2. Insertion Sort (with random vs. nearly-sorted toggle)
  3. Merge Sort (with live 3D `aux[]` buffer lane)
  4. Quick Sort — two-pointer partition (with balanced vs. already-sorted bad-pivot toggle)
  5. Heap Sort (dual synchronized 3D binary max-heap tree + backing array strip)
  6. Choosing a Sort (3D complexity, memory, stability & hybrid library comparison)
- **Live 3D Sorting Sandbox** (`#/sandbox`):
  - Visualize Merge, Quick, Heap, Insertion, and Bubble Sort in 3D
  - Adjust array size (`6`–`36` bars), speed, and input shape (`Random`, `Nearly sorted`, `Reversed`, `Few unique`)
  - Play, pause, scrub the timeline, or step backward/forward (`←` / `→`, `Space`, `R`) with live code highlighting and musical WebAudio tones
  - Built-in 500-trial randomized correctness verifier across all 5 algorithms

## Run Locally

```bash
npm start
# Open http://localhost:8735/
```

## Run Tests

```bash
npm test
```

## License

MIT © Rahul Chauhan

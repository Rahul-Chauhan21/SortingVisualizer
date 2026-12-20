// Lesson 4: Quick Sort (two-pointer partition)
import { C } from '../colors.js';

const quickSort = {
  lang: 'JavaScript',
  toggle: { label: 'Feed already-sorted input (bad pivot)' },
  learn: [
    'How two pointers (left & right) partition around a pivot in place',
    'Why the pivot lands in its permanent sorted slot after one pass',
    'How picking a bad pivot degrades O(n log n) into O(n²)',
    'Why recursing on the smaller subarray bounds stack space to O(log n)',
  ],
  codes: {
    main: [
      'function quickSort(a, lo, hi) {',
      '  if (lo >= hi) return',
      '  const pivot = lo',
      '  let left = lo + 1, right = hi',
      '  while (left <= right) {',
      '    if (a[left] > a[pivot] && a[right] < a[pivot]) {',
      '      swap(a, left, right)',
      '      left++; right--',
      '    } else {',
      '      if (a[left] <= a[pivot]) left++',
      '      if (a[right] >= a[pivot]) right--',
      '    }',
      '  }',
      '  swap(a, pivot, right)',
      '  quickSort(a, lo, right - 1)',
      '  quickSort(a, right + 1, hi)',
      '}',
    ],
  },
  scene: { kit: 'bars', trayLabel: 'array a[]' },
  steps: [
    {
      title: 'Pick a pivot and place two pointers',
      tag: 'concept',
      hl: [3, 4],
      at: 'b:0',
      body: (fix) =>
        fix
          ? `<p>Quick Sort picks the first bar as the <b>pivot</b> (here <code>a[0] = 18</code>, colored purple). Because this array is already sorted, <code>18</code> is the global minimum.</p>
            <p><code>left</code> starts at index 1; <code>right</code> starts at the far end.</p>`
          : `<p>Quick Sort picks one bar as the <b>pivot</b> (here <code>a[0] = 48</code>, colored purple). Its goal: move every smaller bar left of 48, and every larger bar right of 48.</p>
            <p><code>left</code> starts right after the pivot; <code>right</code> starts at the far end. They walk toward each other.</p>`,
      key: { type: 'idea', text: 'Unlike Merge Sort, Quick Sort does its work BEFORE recursing — completely in place.' },
      state: (fix) => ({
        values: fix ? [18, 28, 38, 48, 62, 78] : [48, 72, 26, 64, 18, 54],
        pivot: 0,
        active: [1, 5],
        type: 'compare',
        ptrs: { 0: ['pivot', 'purple'], 1: ['L', 'amber'], 5: ['R', 'ink'] },
        metrics: { Pivot: fix ? '18 (min!)' : '48', Extra: '0 buffer' },
      }),
    },
    {
      title: (fix) => (fix ? 'Every bar is bigger than pivot 18' : 'Scan inward until both pointers stall'),
      tag: (fix) => (fix ? 'problem' : 'concept'),
      hl: [5, 10, 11],
      hlType: (fix) => (fix ? 'bad' : 'hl'),
      at: (fix) => (fix ? 'b:1' : 'b:4'),
      body: (fix) =>
        fix
          ? `<p>Because the array is already sorted, <code>pivot = 18</code> is the smallest item. <code>right</code> walks all the way back to index 0 without a single helpful split.</p>`
          : `<p><code>a[1] = 72 &gt; 48</code>, so <code>L</code> stops immediately — 72 belongs on the right. Meanwhile <code>54 &gt;= 48</code> lets <code>R</code> step left to index 4 (<code>18</code>).</p>
            <p>Now <code>L</code> holds a too-big bar (<code>72</code>) and <code>R</code> holds a too-small bar (<code>18</code>).</p>`,
      state: (fix) =>
        fix
          ? {
              values: [18, 28, 38, 48, 62, 78],
              pivot: 0,
              active: [1, 2, 3, 4, 5],
              type: 'compare',
              ptrs: { 0: ['pivot=18', 'purple'], 1: ['all > 18', 'bad'] },
              metrics: { 'Left side': '0 items', 'Right side': '5 items' },
            }
          : {
              values: [48, 72, 26, 64, 18, 54],
              pivot: 0,
              active: [1, 4],
              type: 'compare',
              ptrs: { 0: ['pivot=48', 'purple'], 1: ['L (72>48)', 'amber'], 4: ['R (18<48)', 'amber'] },
              metrics: { Pivot: '48', 'Swap ready': '72 ↔ 18' },
            },
    },
    {
      title: (fix) => (fix ? 'Lopsided split: 0 left, 5 right' : 'Swap the stalled pair across the pivot'),
      tag: (fix) => (fix ? 'problem' : 'concept'),
      hl: (fix) => (fix ? [14, 16] : [6, 7, 8]),
      hlType: 'bad',
      at: (fix) => (fix ? 'b:0' : 'b:1'),
      body: (fix) =>
        fix
          ? `<p>After scanning all 5 bars, the pivot only removes <b>1 element</b> (itself). The remaining subproblem still has size <code>n - 1</code>.</p>`
          : `<p>One swap fixes two misplaced bars at once: <code>18</code> jumps left and <code>72</code> jumps right, then both pointers step inward.</p>
            <p>Long-distance swaps like this are why Quick Sort moves far fewer times than Bubble or Insertion Sort.</p>`,
      state: (fix) =>
        fix
          ? {
              values: [18, 28, 38, 48, 62, 78],
              sorted: [0],
              range: [1, 5],
              ptrs: { 0: ['only 1 done', 'bad'] },
              zones: [{ from: 1, to: 5, label: 'still n - 1 items!', color: C.pink }],
              metrics: { Split: '0 | 5', Depth: 'O(n)!' },
            }
          : {
              values: [48, 18, 26, 64, 72, 54],
              pivot: 0,
              active: [1, 4],
              type: 'swap',
              arc: [1, 4, 'swap 18 ↔ 72', true],
              ptrs: { 0: ['pivot=48', 'purple'], 1: ['18 < 48', 'ok'], 4: ['72 > 48', 'ink'] },
              metrics: { Swaps: '1', Pivot: '48' },
            },
    },
    {
      title: (fix) => (fix ? 'Next call hits the exact same trap' : 'Pointers cross — time to park the pivot'),
      tag: (fix) => (fix ? 'problem' : 'concept'),
      hl: (fix) => (fix ? [3, 16] : [5, 14]),
      hlType: (fix) => (fix ? 'bad' : 'hl'),
      at: (fix) => (fix ? 'b:1' : 'b:2'),
      guess: {
        q: (fix) =>
          fix
            ? 'On the next call for [28, 38, 48, 62, 78], pivot = 28 is again the smallest value. Where does right stop?'
            : 'The while loop ends when left > right (left = 3, right = 2). Which slot swaps with pivot at index 0?',
        opts: (fix) =>
          fix
            ? ['Index 5 (the far right end)', 'Index 1 (right back at pivot 28)', 'Index 3 (the middle slot)']
            : ['Swap pivot with left (index 3, value 64)', 'Swap pivot with right (index 2, value 26)', 'Leave pivot at index 0 and sort [1..5]'],
        a: 1,
        why: (fix) =>
          fix
            ? 'Every bar in [38..78] is >= 28, so right marches all the way back to index 1 — another 0 vs 4 lopsided split.'
            : 'When the pointers cross, right points to the last bar <= pivot (26). Swapping it with index 0 keeps the left side ≤ 48.',
      },
      body: (fix) =>
        fix
          ? `<p>The recursive call on <code>[1..5]</code> picks <code>28</code>, scans all 4 remaining bars, and again strips off just 1 item.</p>
            <p>Work adds up to <code>5 + 4 + 3 + 2 + 1</code> comparisons — pure <b>O(n²)</b>.</p>`
          : `<p><code>L</code> passes <code>26</code> and stops at <code>64</code> (index 3); <code>R</code> walks past <code>64</code> and stops at <code>26</code> (index 2).</p>
            <p>Because <code>left &gt; right</code>, the loop ends. Swapping <code>a[pivot]</code> with <code>a[right]</code> places <code>48</code> right between the two halves.</p>`,
      state: (fix) =>
        fix
          ? {
              values: [18, 28, 38, 48, 62, 78],
              sorted: [0, 1],
              range: [2, 5],
              pivot: 1,
              ptrs: { 1: ['pivot=28', 'bad'] },
              zones: [{ from: 2, to: 5, label: '0 | 4 split again', color: C.pink }],
              metrics: { Split: '0 | 4', Cost: 'n(n-1)/2' },
            }
          : {
              values: [48, 18, 26, 64, 72, 54],
              pivot: 0,
              active: [0, 2],
              type: 'compare',
              arc: [0, 2, 'place pivot', false],
              ptrs: { 0: ['pivot', 'purple'], 2: ['R (26)', 'amber'], 3: ['L (64)', 'ink'] },
              metrics: { 'L / R': 'crossed (3 > 2)', Swap: '0 ↔ 2' },
            },
    },
    {
      title: (fix) => (fix ? 'Every pivot removes only one bar' : 'Pivot 48 is home forever'),
      tag: (fix) => (fix ? 'problem' : 'fix'),
      hl: [14, 15, 16],
      hlType: (fix) => (fix ? 'bad' : 'good'),
      at: 'b:2',
      body: (fix) =>
        fix
          ? `<p>Instead of halving the array to depth <code>log₂(n)</code>, sorted input builds a chain of depth <code>n</code>: 18, then 28, then 38, one by one.</p>`
          : `<p><code>48</code> now sits at index 2. Every bar to its left (<code>26, 18</code>) is smaller, and every bar to its right (<code>64, 72, 54</code>) is larger.</p>
            <p><code>48</code> will never move again. Quick Sort now recurses independently on <code>[0..1]</code> and <code>[3..5]</code>.</p>`,
      key: { type: 'know', text: 'Each partition locks one pivot in place and splits the remaining bars into two independent subproblems.' },
      state: (fix) =>
        fix
          ? {
              values: [18, 28, 38, 48, 62, 78],
              sorted: [0, 1, 2],
              range: [3, 5],
              zones: [{ from: 3, to: 5, label: '0 | 3 split', color: C.pink }],
              ptrs: { 2: ['depth 3', 'bad'] },
              metrics: { Depth: 'O(n)', Time: 'O(n²)' },
            }
          : {
              values: [26, 18, 48, 64, 72, 54],
              sorted: [2],
              zones: [
                { from: 0, to: 1, label: '≤ 48', color: C.blue },
                { from: 3, to: 5, label: '≥ 48', color: C.teal },
              ],
              ptrs: { 2: ['pivot ✓', 'ok'] },
              metrics: { Locked: 'slot 2 (48)', Split: '2 | 3' },
            },
    },
    {
      title: (fix) => (fix ? 'Bad pivots turn Quick Sort into O(n²)' : 'Why pivot choice decides speed'),
      tag: (fix) => (fix ? 'problem' : 'deep'),
      hl: [3, 15, 16],
      hlType: (fix) => (fix ? 'bad' : 'hl'),
      at: 'b:0',
      guess: {
        q: 'Always picking the first element as pivot hits O(n²) on already-sorted arrays. What simple fix avoids that trap?',
        opts: [
          'Always pick the last element as pivot instead',
          'Run Bubble Sort once before calling Quick Sort',
          'Pick a random index or median of three ends',
        ],
        a: 2,
        why: 'Picking the last element still fails on sorted arrays. Random or median-of-three pivots make balanced splits overwhelmingly likely.',
      },
      body: (fix) =>
        fix
          ? `<p>Always picking <code>a[lo]</code> on sorted input created <code>n</code> levels and <b>O(n²)</b> work. A random or median-of-three pivot restores balanced splits.</p>
            <p>Turn off the <b>already-sorted</b> toggle above to see the balanced split again.</p>`
          : `<p>Balanced splits give <code>log₂(n)</code> depth and <b>O(n log n)</b> work. Always picking the minimum or maximum gives <code>n</code> levels and <b>O(n²)</b> work.</p>
            <p>Flip the <b>already-sorted input</b> switch on the left to watch the bad-pivot trap happen.</p>`,
      key: { type: 'warn', text: 'Recurse on the smaller subarray first (or loop on the larger) so call-stack depth stays O(log n).' },
      state: (fix) => ({
        values: fix ? [18, 28, 38, 48, 62, 78] : [18, 26, 48, 54, 64, 72],
        sorted: [0, 1, 2, 3, 4, 5],
        metrics: fix ? { 'Sorted input': 'O(n²)!', Fix: 'random pivot' } : { 'Avg case': 'O(n log n)', 'Worst case': 'O(n²)' },
      }),
    },
    {
      title: 'Fastest in-place sort in practice',
      tag: 'recap',
      hl: [7, 14],
      hlType: 'good',
      at: 'b:2',
      body: `<p>With a good pivot strategy, Quick Sort scans memory linearly with zero auxiliary buffer, making it blazing fast on modern CPUs.</p>
        <p>Its two trade-offs: it is <b>not stable</b> (long swaps reorder equal items) and needs random/median pivots or an Introsort fallback to prevent O(n²).</p>`,
      key: { type: 'idea', text: 'Quick Sort: O(n log n) average, O(n²) worst, O(log n) stack space, in-place, unstable.' },
      state: (fix) => ({
        values: fix ? [18, 28, 38, 48, 62, 78] : [18, 26, 48, 54, 64, 72],
        sorted: [0, 1, 2, 3, 4, 5],
        zones: [{ from: 0, to: 5, label: 'sorted', color: C.green }],
        metrics: { Space: 'O(log n)', Stable: 'No' },
      }),
    },
  ],
  quiz: [
    {
      q: 'What is true about the pivot immediately after one partition finishes?',
      opts: ['It sits in its final sorted index', 'Both halves are already completely sorted', 'It is always the exact median value', 'It moves to index 0 for the next call'],
      a: 0,
      why: 'Every smaller bar is to its left and every larger bar is to its right, so the pivot never moves again.',
      scene: 4,
    },
    {
      q: 'When left and right cross during partitioning (pivot at lo), why swap pivot with right?',
      opts: ['a[right] is guaranteed <= pivot', 'a[right] is always the largest element', 'a[left] is out of bounds of the array', 'Swapping with left keeps the sort stable'],
      a: 0,
      why: 'right stops only when it reaches a value <= pivot, so moving a[right] to index lo preserves the left partition invariant.',
      scene: 3,
    },
    {
      q: 'When does always picking a[lo] as pivot trigger O(n²) worst-case time?',
      opts: ['Already sorted or reverse-sorted input', 'Randomly shuffled input of odd length', 'Input with distinct powers of two', 'Input of length smaller than 100'],
      a: 0,
      why: 'On sorted input, a[lo] is the minimum every time, creating splits of size 0 and n - 1.',
      scene: 5,
    },
    {
      q: 'Why is Quick Sort NOT stable?',
      opts: ['Long-range swaps jump equal values past each other', 'It allocates an auxiliary buffer per call', 'It sorts the right half before the left', 'It skips comparing adjacent elements'],
      a: 0,
      why: 'Swapping distant indices can move an equal element across another equal element, reversing their original order.',
      scene: 2,
    },
    {
      q: 'Why is Quick Sort often faster than Merge Sort in memory even though both are O(n log n)?',
      opts: ['In-place cache locality and no aux[] copy', 'Quick Sort does zero comparisons per level', 'Merge Sort cannot run on arrays of numbers', 'Quick Sort has O(n) average complexity'],
      a: 0,
      why: 'Quick Sort avoids allocating and copying into an O(n) buffer, keeping data hot in CPU cache.',
      scene: 6,
    },
  ],
};

export default quickSort;

// Lesson 2: Insertion Sort
import { C } from '../colors.js';

const insertionSort = {
  lang: 'JavaScript',
  toggle: { label: 'Try nearly sorted input' },
  learn: [
    'How the sorted prefix grows from left to right',
    'How each new element shifts left until its neighbor is smaller',
    'Why Insertion Sort beats O(n log n) sorts on tiny or nearly sorted arrays',
    'Why real hybrid sorts (Timsort, Introsort) finish small runs with it',
  ],
  codes: {
    main: [
      'function insertionSort(a) {',
      '  for (let i = 1; i < a.length; i++) {',
      '    let j = i',
      '    while (j > 0 && a[j] < a[j - 1]) {',
      '      swap(a, j, j - 1)',
      '      j--',
      '    }',
      '  }',
      '}',
    ],
  },
  scene: { kit: 'bars', trayLabel: 'array a[]' },
  steps: [
    {
      title: 'Treat index 0 as a sorted hand of one',
      tag: 'concept',
      hl: [2, 3],
      at: 'b:1',
      body: `<p>Picture sorting playing cards in your hand. One card alone is already sorted, so the loop starts at <code>i = 1</code>.</p>
        <p>Everything to the left of <code>i</code> stays sorted at all times. Your job is to insert <code>a[i]</code> into that green prefix.</p>`,
      key: { type: 'idea', text: 'Invariant: before iteration i starts, a[0..i-1] is already sorted.' },
      state: (fix) => ({
        values: fix ? [18, 28, 36, 48, 42, 68] : [52, 30, 68, 22, 44, 16],
        sorted: [0],
        active: [1],
        type: 'compare',
        ptrs: { 0: ['sorted', 'ok'], 1: ['i / j', 'amber'] },
        zones: [{ from: 0, to: 0, label: 'sorted hand', color: C.green }],
        metrics: { Prefix: '1 item', 'Next card': fix ? '28' : '30' },
      }),
    },
    {
      title: (fix) => (fix ? 'Already larger? Zero shifts needed' : 'Smaller card slides left past 52'),
      tag: (fix) => (fix ? 'fix' : 'concept'),
      hl: (fix) => (fix ? [4] : [4, 5, 6]),
      hlType: (fix) => (fix ? 'good' : 'bad'),
      at: (fix) => (fix ? 'b:1' : 'b:0'),
      body: (fix) =>
        fix
          ? `<p>On nearly sorted data, <code>28 &lt; 18</code> is false on the very first check. The <code>while</code> loop exits with zero swaps.</p>
            <p>Each in-order element costs just <b>1 comparison</b>.</p>`
          : `<p><code>30 &lt; 52</code> is true, so <code>30</code> swaps left into index 0. Now <code>j</code> hits 0 and the inner loop stops.</p>
            <p>Your sorted prefix is now two bars wide: <code>[30, 52]</code>.</p>`,
      state: (fix) =>
        fix
          ? {
              values: [18, 28, 36, 48, 42, 68],
              sorted: [0, 1],
              ptrs: { 1: ['fits ✓', 'ok'] },
              zones: [{ from: 0, to: 1, label: 'sorted hand', color: C.green }],
              metrics: { Swaps: '0', Prefix: '2 items' },
            }
          : {
              values: [30, 52, 68, 22, 44, 16],
              sorted: [0, 1],
              active: [0, 1],
              type: 'swap',
              arc: [1, 0, 'slide left', true],
              ptrs: { 0: ['30 placed', 'ok'] },
              zones: [{ from: 0, to: 1, label: 'sorted hand', color: C.green }],
              metrics: { Swaps: '1', Prefix: '2 items' },
            },
    },
    {
      title: (fix) => (fix ? 'Only the one misplaced item shifts' : 'A tiny bar must travel all the way left'),
      tag: (fix) => (fix ? 'fix' : 'problem'),
      hl: [4, 5],
      hlType: (fix) => (fix ? 'good' : 'bad'),
      at: (fix) => (fix ? 'b:4' : 'b:3'),
      guess: {
        q: (fix) =>
          fix
            ? 'In [18, 28, 36, 48, 42, 68], we reach i = 4 (value 42). How many swaps does the while loop make?'
            : 'Now a[0..2] is [30, 52, 68] and i = 3 holds 22. How many swaps does 22 need to reach its spot?',
        opts: ['1 swap', '3 swaps', '5 swaps'],
        a: (fix) => (fix ? 0 : 1),
        why: (fix) =>
          fix
            ? '42 only needs to hop past 48. Then 42 < 36 is false, so it stops right away — just 1 swap.'
            : '22 is smaller than 68, 52, and 30, so it swaps left 3 times all the way to index 0.',
      },
      body: (fix) =>
        fix
          ? `<p><code>42</code> swaps past <code>48</code>, compares against <code>36</code>, and stops. One inversion costs one swap.</p>`
          : `<p><code>22</code> has to climb past <code>68</code>, <code>52</code> and <code>30</code> before hitting index 0.</p>
            <p>When input is reversed, every new card travels the entire prefix — <b>O(n²)</b> total shifts.</p>`,
      state: (fix) =>
        fix
          ? {
              values: [18, 28, 36, 42, 48, 68],
              sorted: [0, 1, 2, 3, 4],
              active: [3, 4],
              type: 'swap',
              arc: [4, 3, '1 swap', false],
              ptrs: { 3: ['42 placed', 'ok'] },
              zones: [{ from: 0, to: 4, label: 'sorted hand', color: C.green }],
              metrics: { 'Total swaps': '1', Cost: 'O(n + k)' },
            }
          : {
              values: [22, 30, 52, 68, 44, 16],
              sorted: [0, 1, 2, 3],
              active: [0],
              type: 'write',
              arc: [3, 0, '3 shifts', true],
              ptrs: { 0: ['22 → slot 0', 'bad'] },
              zones: [{ from: 0, to: 3, label: 'sorted hand', color: C.green }],
              metrics: { 'Swaps this i': '3', Prefix: '4 items' },
            },
    },
    {
      title: 'Stop as soon as a smaller neighbor appears',
      tag: 'concept',
      hl: [4],
      at: (fix) => (fix ? 'b:5' : 'b:2'),
      body: (fix) =>
        fix
          ? `<p>The last card <code>68</code> compares against <code>48</code>. Because <code>68 &lt; 48</code> is false, the inner loop stops on the very first check.</p>
            <p>All 6 cards finished with just <b>1 swap total</b> across the whole array.</p>`
          : `<p>Unlike Bubble Sort, Insertion Sort never scans past the right spot. When <code>44</code> slides left past <code>68</code> and <code>52</code>, it meets <code>30</code>.</p>
            <p>Because the prefix is already sorted, every bar left of <code>30</code> is even smaller — the inner loop breaks immediately.</p>`,
      state: (fix) =>
        fix
          ? {
              values: [18, 28, 36, 42, 48, 68],
              sorted: [0, 1, 2, 3, 4, 5],
              active: [4, 5],
              type: 'compare',
              ptrs: { 4: ['48 ≤ 68', 'ok'], 5: ['stop here', 'amber'] },
              zones: [{ from: 0, to: 5, label: 'sorted hand', color: C.green }],
              metrics: { 'Total swaps': '1', Checks: '6' },
            }
          : {
              values: [22, 30, 44, 52, 68, 16],
              sorted: [0, 1, 2, 3, 4],
              active: [1, 2],
              type: 'compare',
              ptrs: { 1: ['30 ≤ 44', 'ok'], 2: ['stop here', 'amber'] },
              zones: [{ from: 0, to: 4, label: 'sorted hand', color: C.green }],
              metrics: { 'Skipped left': '1 bar', Prefix: '5 items' },
            },
    },
    {
      title: 'Why real engines still use Insertion Sort',
      tag: 'deep',
      hl: [2, 4],
      hlType: 'good',
      at: 'b:0',
      guess: {
        q: 'Python\'s Timsort and C++\'s Introsort both switch to Insertion Sort for small chunks (under ~16–32 items). Why?',
        opts: [
          'Its worst-case time drops to O(n log n) under 32 items',
          'It has tiny loop overhead and great CPU cache locality',
          'It runs multiple threads automatically on short arrays',
        ],
        a: 1,
        why: 'On tiny slices, recursion and buffer allocation cost more than a tight linear loop over L1 cache.',
      },
      body: (fix) =>
        fix
          ? `<p>You just saw it on nearly sorted input: Insertion Sort touches neighbors sequentially in memory, allocates zero buffers, and finishes in near O(n).</p>
            <p>Turn off the <b>nearly sorted</b> switch above to compare against random data.</p>`
          : `<p>Big-O hides constant factors. Insertion Sort touches neighbors sequentially in memory, allocates zero buffers, and finishes tiny or nearly-sorted slices faster than Merge Sort or Quick Sort.</p>
            <p>Flip the <b>nearly sorted</b> toggle above to see how little work it does when data is almost in order.</p>`,
      key: { type: 'know', text: 'Number of swaps in Insertion Sort equals the exact number of inverted pairs in the input.' },
      state: (fix) => ({
        values: fix ? [18, 28, 36, 42, 48, 68] : [16, 22, 30, 44, 52, 68],
        sorted: [0, 1, 2, 3, 4, 5],
        zones: [{ from: 0, to: 5, label: 'fully sorted', color: C.green }],
        metrics: { 'Best case': 'O(n)', 'Worst case': 'O(n²)' },
      }),
    },
    {
      title: 'Insertion Sort at a glance',
      tag: 'recap',
      hl: [2, 4, 5],
      hlType: 'good',
      at: 'b:5',
      body: `<p>Insertion Sort is <b>in-place</b>, <b>stable</b>, and <b>online</b> — it can sort a stream of items as they arrive without seeing the whole list upfront.</p>
        <p>Use it for small arrays or nearly sorted data; switch to an O(n log n) algorithm when unsorted input grows large.</p>`,
      key: { type: 'idea', text: 'Insertion Sort: O(n) best, O(n²) average/worst, O(1) space, stable & adaptive.' },
      state: (fix) => ({
        values: fix ? [18, 28, 36, 42, 48, 68] : [16, 22, 30, 44, 52, 68],
        sorted: [0, 1, 2, 3, 4, 5],
        zones: [{ from: 0, to: 5, label: 'sorted', color: C.green }],
        metrics: { Space: 'O(1)', Stable: 'Yes' },
      }),
    },
  ],
  quiz: [
    {
      q: 'What stays true at the start of every outer loop iteration i in Insertion Sort?',
      opts: ['a[0..i-1] is sorted among itself', 'a[i..n-1] holds the largest values', 'a[0] holds the global minimum', 'a[i] is already in its final slot'],
      a: 0,
      why: 'The prefix to the left of i is always sorted relative to itself, though later smaller items may still shift into it.',
      scene: 0,
    },
    {
      q: 'Which input triggers Insertion Sort\'s O(n²) worst case?',
      opts: ['Strictly reverse-sorted array', 'Already sorted ascending array', 'Array where all values are equal', 'Array with only one pair swapped'],
      a: 0,
      why: 'In reverse order, every element is smaller than the whole prefix and shifts all the way to index 0.',
      scene: 2,
    },
    {
      q: 'Why does the inner loop stop as soon as a[j] >= a[j - 1]?',
      opts: ['Everything left of j - 1 is even smaller', 'The remaining prefix is unsorted', 'It only allows one swap per pass', 'Index j - 1 is always a pivot'],
      a: 0,
      why: 'Because the left prefix is already sorted, once a[j] is no longer smaller than its left neighbor, it cannot be smaller than any earlier bar.',
      scene: 3,
    },
    {
      q: 'Why do production sorts like Timsort finish small subarrays with Insertion Sort?',
      opts: ['Low overhead and fast cache access', 'Zero comparisons on random arrays', 'It guarantees O(n log n) worst case', 'It avoids touching adjacent indices'],
      a: 0,
      why: 'For small n, tight sequential loops in CPU cache beat recursion and merging overhead.',
      scene: 4,
    },
    {
      q: 'Is Insertion Sort stable?',
      opts: ['Yes, strict < never crosses equal items', 'No, shifting jumps over duplicates', 'Only when an aux buffer is added', 'Only on arrays of even length'],
      a: 0,
      why: 'Swapping stops when a[j] == a[j - 1], so equal values always keep their input order.',
      scene: 5,
    },
  ],
};

export default insertionSort;

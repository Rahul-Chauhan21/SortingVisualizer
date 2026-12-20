// Lesson 1: Bubble Sort
import { C } from '../colors.js';

const bubbleSort = {
  lang: 'JavaScript',
  toggle: { label: 'Add early-exit flag (isSorted)' },
  learn: [
    'How adjacent swaps move the largest value to the end',
    'Why each pass shrinks the unsorted window by one',
    'How an early-exit flag makes sorted input O(n)',
    'Why Bubble Sort stays stable on equal values',
  ],
  codes: {
    main: [
      'function bubbleSort(a) {',
      '  for (let pass = 0; pass < a.length - 1; pass++) {',
      '    for (let i = 0; i < a.length - 1 - pass; i++) {',
      '      if (a[i] > a[i + 1]) {',
      '        swap(a, i, i + 1)',
      '      }',
      '    }',
      '  }',
      '}',
    ],
    fixed: [
      'function bubbleSort(a) {',
      '  let isSorted = false, pass = 0',
      '  while (!isSorted) {',
      '    isSorted = true',
      '    for (let i = 0; i < a.length - 1 - pass; i++) {',
      '      if (a[i] > a[i + 1]) {',
      '        swap(a, i, i + 1)',
      '        isSorted = false',
      '      }',
      '    }',
      '    pass++',
      '  }',
      '}',
    ],
  },
  scene: { kit: 'bars', trayLabel: 'array a[]' },
  steps: [
    {
      title: 'Compare the first two neighbors',
      tag: 'concept',
      hl: (fix) => (fix ? [5, 6] : [3, 4]),
      at: 'b:0',
      body: `<p>Bubble Sort only ever looks at two bars sitting side by side: <code>a[i]</code> and <code>a[i + 1]</code>.</p>
        <p>Start at index 0. Here <code>64</code> sits to the left of <code>28</code>, so the pair is out of order.</p>`,
      key: { type: 'idea', text: 'Bubble Sort has no global view. It fixes local inversions one neighbor pair at a time.' },
      state: {
        values: [64, 28, 82, 40, 18, 52],
        active: [0, 1],
        type: 'compare',
        ptrs: { 0: ['i', 'amber'], 1: ['i+1', 'ink'] },
        metrics: { Pass: '1', Comparisons: '1' },
      },
    },
    {
      title: 'Swap pushes the bigger bar right',
      tag: 'concept',
      hl: (fix) => (fix ? [7, 8] : [5]),
      hlType: 'bad',
      at: 'b:1',
      body: `<p>Because <code>64 &gt; 28</code>, you swap them. <code>64</code> moves one slot right and will be compared again on the next step.</p>
        <p>Notice the check uses strict <code>&gt;</code>, never <code>&gt;=</code>. Equal values stay in their original order, so the sort is <b>stable</b>.</p>`,
      state: {
        values: [28, 64, 82, 40, 18, 52],
        active: [0, 1],
        type: 'swap',
        arc: [0, 1, 'swap', true],
        ptrs: { 0: ['i', 'ink'], 1: ['i+1', 'bad'] },
        metrics: { Pass: '1', Swaps: '1' },
      },
    },
    {
      title: 'Pass 1 locks the maximum at the end',
      tag: 'concept',
      hl: (fix) => (fix ? [5, 11] : [2, 3]),
      hlType: 'good',
      at: 'b:5',
      guess: {
        q: 'After one full sweep from index 0 to the end, what is guaranteed to be in its final sorted slot?',
        opts: [
          'The smallest value at index 0',
          'The largest value at the last index',
          'Both the smallest and largest values',
        ],
        a: 1,
        why: 'Once the sweep hits the largest bar (82), every remaining pair swaps it right until it reaches the last slot.',
      },
      body: `<p>When the sweep reaches <code>82</code>, <code>82</code> beats every bar to its right and rides all the way to index 5.</p>
        <p>That slot is now locked green. Pass 2 stops one index earlier because the loop checks <code>a.length - 1 - pass</code>.</p>`,
      key: { type: 'know', text: 'Each pass guarantees one more element is permanently settled on the right edge.' },
      state: {
        values: [28, 64, 40, 18, 52, 82],
        sorted: [5],
        ptrs: { 5: ['locked ✓', 'ok'] },
        zones: [{ from: 5, to: 5, label: 'sorted', color: C.green }],
        metrics: { Pass: '1 done', Locked: '1 / 6' },
      },
    },
    {
      title: 'Each pass grows the green sorted tail',
      tag: 'deep',
      hl: (fix) => (fix ? [5, 7] : [3, 5]),
      at: 'b:0',
      body: `<p>Pass 2 bubbles <code>64</code> into slot 4. Pass 3 bubbles <code>52</code> into slot 3 and swaps <code>40</code> past <code>18</code>, leaving <code>[28, 18, 40, 52, 64, 82]</code>.</p>
        <p>Even with the shrinking bound, comparing every remaining pair still adds up to <code>n(n - 1) / 2</code> comparisons in the worst case — <b>O(n²)</b>.</p>`,
      state: {
        values: [28, 18, 40, 52, 64, 82],
        sorted: [3, 4, 5],
        active: [0, 1],
        type: 'compare',
        ptrs: { 0: ['i', 'amber'], 1: ['i+1', 'ink'] },
        zones: [{ from: 3, to: 5, label: 'sorted tail', color: C.green }],
        metrics: { Pass: '4', 'Worst case': 'O(n²)' },
      },
    },
    {
      title: (fix) => (fix ? 'Zero swaps? Exit after one pass' : 'Without a flag, sorted input still wastes work'),
      tag: (fix) => (fix ? 'fix' : 'problem'),
      hl: (fix) => (fix ? [3, 4, 8] : [2, 3]),
      hlType: (fix) => (fix ? 'good' : 'bad'),
      at: 'b:2',
      guess: {
        q: 'You hand this function an array that is already sorted: [18, 28, 40, 52, 64, 82]. How many passes does it run?',
        opts: [
          '1 pass, then it stops early',
          'All 5 passes, checking every pair anyway',
          '0 passes, it checks the first and last item',
        ],
        a: (fix) => (fix ? 0 : 1),
        why: (fix) =>
          fix
            ? 'With isSorted starting true and never flipped to false, the while loop ends after a single O(n) verification pass.'
            : 'The plain for-loop never tracks whether any swap happened, so it runs all n - 1 passes — still O(n²). Flip the toggle above to fix it.',
      },
      body: (fix) =>
        fix
          ? `<p><code>isSorted</code> starts <code>true</code> on each pass. When a full sweep finishes with zero swaps, the <code>while (!isSorted)</code> loop stops right away.</p>
            <p>Best-case time drops from O(n²) to <b>O(n)</b>.</p>`
          : `<p>Every bar is already in order, yet the outer <code>for</code> loop keeps running pass after pass doing useless comparisons.</p>
            <p>Flip the <b>early-exit flag</b> switch on the left to see how one boolean cuts best-case time to O(n).</p>`,
      key: { type: 'warn', text: 'A single swap-flag turns Bubble Sort\'s best case from O(n²) into O(n), though average and worst cases remain O(n²).' },
      state: (fix) => ({
        values: [18, 28, 40, 52, 64, 82],
        sorted: fix ? [0, 1, 2, 3, 4, 5] : [],
        active: fix ? [] : [2, 3],
        type: fix ? 'done' : 'compare',
        ptrs: fix ? { 2: ['0 swaps → stop', 'ok'] } : { 2: ['still scanning…', 'bad'] },
        metrics: fix ? { Passes: '1', 'Best case': 'O(n)' } : { Passes: '5', 'Best case': 'O(n²)' },
      }),
    },
    {
      title: 'Simple to write, slow to scale',
      tag: 'recap',
      hl: (fix) => (fix ? [2, 3, 7] : [2, 4, 5]),
      hlType: 'good',
      at: 'b:0',
      body: `<p>Bubble Sort needs <b>O(1)</b> extra memory and preserves equal-item order, which makes it a clean teaching tool.</p>
        <p>Because each swap only moves an item one slot, reversing 1,000 items takes half a million swaps. Real apps reach for faster sorts.</p>`,
      key: { type: 'idea', text: 'Bubble Sort: O(n²) average/worst, O(n) best with early exit, O(1) space, stable.' },
      state: {
        values: [18, 28, 40, 52, 64, 82],
        sorted: [0, 1, 2, 3, 4, 5],
        zones: [{ from: 0, to: 5, label: 'sorted', color: C.green }],
        metrics: { Space: 'O(1)', Stable: 'Yes' },
      },
    },
  ],
  quiz: [
    {
      q: 'After two complete passes of Bubble Sort on 6 items, how many items are guaranteed to be in their final slots?',
      opts: ['The 2 largest items on the right', 'The 2 smallest items on the left', 'Any 2 adjacent items in the middle', 'Only 1 item until pass 3 ends'],
      a: 0,
      why: 'Each pass bubbles the next largest unsorted element all the way to the right boundary.',
      scene: 2,
    },
    {
      q: 'Why does the inner loop stop at a.length - 1 - pass?',
      opts: ['The last pass items are already sorted', 'To avoid swapping equal neighbor bars', 'To halve the array on every iteration', 'Because index 0 is already the minimum'],
      a: 0,
      why: 'After pass sweeps, the rightmost pass slots hold the largest elements in final sorted order.',
      scene: 3,
    },
    {
      q: 'What makes Bubble Sort stable?',
      opts: ['Swapping only when a[i] > a[i + 1]', 'Using an auxiliary buffer for writes', 'Stopping early when no swaps occur', 'Comparing from right to left instead'],
      a: 0,
      why: 'Strict greater-than never swaps equal neighbors, so their original relative order never flips.',
      scene: 1,
    },
    {
      q: 'With the early-exit flag enabled, what is Bubble Sort\'s time complexity on an already sorted array?',
      opts: ['O(n)', 'O(log n)', 'O(n log n)', 'O(n²)'],
      a: 0,
      why: 'One pass checks n - 1 pairs, sees zero swaps, and terminates immediately.',
      scene: 4,
    },
    {
      q: 'How much extra memory does Bubble Sort allocate?',
      opts: ['O(1) constant space', 'O(n) for a copy buffer', 'O(log n) recursion stack', 'O(n²) for swap history'],
      a: 0,
      why: 'Bubble Sort swaps elements in place using only a handful of loop variables.',
      scene: 5,
    },
  ],
};

export default bubbleSort;

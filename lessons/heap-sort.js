// Lesson 5: Heap Sort (dual 3D binary tree + backing array kit)
import { C } from '../colors.js';

const heapSort = {
  lang: 'JavaScript',
  learn: [
    'How a flat array stores a binary tree using 2i + 1 and 2i + 2',
    'How siftDown builds a max-heap from the bottom up in O(n)',
    'How swapping the root with the end peels off sorted peaks',
    'Why Heap Sort guarantees O(n log n) time with O(1) extra space',
  ],
  codes: {
    main: [
      'function heapSort(a) {',
      '  for (let i = Math.floor((a.length - 2) / 2); i >= 0; i--)',
      '    siftDown(a, i, a.length - 1)',
      '  for (let end = a.length - 1; end > 0; end--) {',
      '    swap(a, 0, end)           // peak → sorted tail',
      '    siftDown(a, 0, end - 1)   // fix the heap',
      '  }',
      '}',
      'function siftDown(a, p, end) {',
      '  let left = p * 2 + 1',
      '  while (left <= end) {',
      '    let big = (left + 1 <= end && a[left + 1] > a[left]) ? left + 1 : left',
      '    if (a[p] >= a[big]) return',
      '    swap(a, p, big)',
      '    p = big; left = p * 2 + 1',
      '  }',
      '}',
    ],
  },
  scene: { kit: 'heap', size: 7 },
  steps: [
    {
      title: 'Read the flat array as a binary tree',
      tag: 'concept',
      hl: [10],
      at: 't:0',
      body: `<p>Heap Sort needs zero pointer objects. Any flat array already encodes a complete binary tree by index math.</p>
        <p>For any node at index <code>p</code>, its left child is <code>2p + 1</code> and its right child is <code>2p + 2</code>. Look at both views: the 3D tree above and the exact same slots in <code>a[]</code> below.</p>`,
      key: { type: 'idea', text: 'Index 0 is the root; its children are 1 and 2. Children of 1 are 3 and 4; children of 2 are 5 and 6.' },
      state: {
        values: [24, 52, 36, 78, 40, 88, 18],
        heapEnd: 6,
        states: { 0: 'pivot', 1: 'compare', 2: 'compare' },
        hiEdges: ['0>1', '0>2'],
        tags: { 0: ['root [0]', 'purple'], 1: ['2*0+1', 'amber'], 2: ['2*0+2', 'amber'] },
        metrics: { 'Left child': '2p + 1', 'Right child': '2p + 2' },
      },
    },
    {
      title: 'Fix subtrees from the last parent upward',
      tag: 'concept',
      hl: [2, 3, 12],
      at: 't:2',
      body: `<p>A <b>max-heap</b> demands one rule: every parent must be ≥ both of its children. Leaves (<code>[3..6]</code>) have no children, so they already obey it.</p>
        <p>Start at the last parent <code>i = Math.floor((n - 2) / 2) = 2</code>. Here <code>36</code> sits above <code>88</code> — violation!</p>`,
      state: {
        values: [24, 52, 36, 78, 40, 88, 18],
        heapEnd: 6,
        states: { 2: 'bad', 5: 'compare' },
        badEdges: ['2>5'],
        tags: { 2: ['36 < 88!', 'bad'], 5: ['bigger child', 'amber'] },
        metrics: { Phase: 'Build heap', 'Start i': '2' },
      },
    },
    {
      title: 'Sift down swaps parents with their bigger child',
      tag: 'concept',
      hl: [12, 14, 15],
      hlType: 'bad',
      at: 't:1',
      body: `<p><code>siftDown</code> swaps <code>36</code> with <code>88</code>, then moves to parent <code>1</code> and swaps <code>52</code> with <code>78</code>.</p>
        <p>Always swap with the <b>larger</b> child — otherwise the new parent would still be smaller than the other child.</p>`,
      state: {
        values: [24, 78, 88, 52, 40, 36, 18],
        heapEnd: 6,
        states: { 1: 'ok', 2: 'ok', 0: 'bad' },
        hiEdges: ['1>3', '1>4', '2>5', '2>6'],
        tags: { 0: ['24 next', 'bad'], 1: ['78 ✓', 'ok'], 2: ['88 ✓', 'ok'] },
        metrics: { 'Left subtree': 'valid ✓', 'Right subtree': 'valid ✓' },
      },
    },
    {
      title: 'Root 24 sifts all the way down — max-heap ready',
      tag: 'fix',
      hl: [3, 14, 15],
      hlType: 'good',
      at: 't:0',
      guess: {
        q: 'With [24, 78, 88, 52, 40, 36, 18], we call siftDown at root index 0. Which value rises to the peak at index 0?',
        opts: ['78 (the left child of 0)', '88 (the larger child of 0)', '52 (the deepest leaf on the left)'],
        a: 1,
        why: 'siftDown compares children 78 and 88, picks 88 as big, swaps 88 into slot 0, then swaps 24 down past 36 into slot 5.',
      },
      body: `<p><code>88</code> rises to index 0, and <code>24</code> sinks through index 2 down to index 5. Every parent now dominates its children.</p>
        <p>Surprise fact: building the whole max-heap from the bottom up takes only <b>O(n)</b> time, not O(n log n), because most nodes sit near the leaves.</p>`,
      key: { type: 'know', text: 'You now know the single biggest element sits at a[0] — in O(1) lookup time.' },
      state: {
        values: [88, 78, 36, 52, 40, 24, 18],
        heapEnd: 6,
        states: { 0: 'pivot' },
        hiEdges: ['0>1', '0>2', '1>3', '1>4', '2>5', '2>6'],
        tags: { 0: ['MAX = 88', 'purple'] },
        metrics: { 'Build cost': 'O(n)', Peak: 'a[0] = 88' },
      },
    },
    {
      title: 'Swap the peak into the sorted tail',
      tag: 'concept',
      hl: [4, 5],
      hlType: 'good',
      at: 'b:6',
      body: `<p>Now the extraction loop begins. Swap the peak <code>a[0] = 88</code> with the last heap element <code>a[6] = 18</code>.</p>
        <p>Shrink the heap boundary by one (<code>end - 1</code>). Index 6 dims out of the tree and turns green in the array — <code>88</code> is permanently sorted.</p>`,
      state: {
        values: [18, 78, 36, 52, 40, 24, 88],
        heapEnd: 5,
        sorted: [6],
        states: { 0: 'bad', 6: 'sorted' },
        tags: { 0: ['18 broke heap', 'bad'], 6: ['locked ✓', 'ok'] },
        metrics: { 'Heap size': '6', Sorted: '1 / 7' },
      },
    },
    {
      title: 'Sift the new root down in O(log n)',
      tag: 'deep',
      hl: [6, 13, 14],
      at: 't:0',
      guess: {
        q: 'After swapping 88 out, 18 sits at the root. How many swaps at most does siftDown need to repair a heap of n items?',
        opts: [
          'Up to n swaps across every array slot',
          'Always exactly 1 swap at the root',
          'At most the tree height: log₂(n) swaps',
        ],
        a: 2,
        why: 'siftDown follows one single path from the root toward a leaf, so its work is bounded by tree height ⌊log₂(n)⌋.',
      },
      body: `<p><code>18</code> sinks past <code>78</code> and <code>52</code>. In two swaps, the next maximum (<code>78</code>) sits at the peak, ready for the next extraction.</p>
        <p>Repeating n - 1 extractions × O(log n) repair each gives guaranteed <b>O(n log n)</b> total time.</p>`,
      state: {
        values: [78, 52, 36, 18, 40, 24, 88],
        heapEnd: 5,
        sorted: [6],
        states: { 0: 'pivot', 6: 'sorted' },
        hiEdges: ['0>1', '1>3'],
        tags: { 0: ['next MAX = 78', 'purple'], 6: ['sorted', 'ok'] },
        metrics: { 'Repair cost': 'O(log n)', 'Next peak': '78' },
      },
    },
    {
      title: 'Guaranteed O(n log n) with zero extra RAM',
      tag: 'recap',
      hl: [4, 5, 6],
      hlType: 'good',
      at: 'b:0',
      body: `<p>Peel off <code>78, 52, 40, 36, 24</code> and the flat array finishes completely sorted in place — zero recursion stack, zero auxiliary buffer.</p>
        <p>Why isn't Heap Sort always #1 in speed? Jumping from <code>p</code> to <code>2p + 1</code> hops around RAM, causing more CPU cache misses than Quick Sort — and it is <b>not stable</b>.</p>`,
      key: { type: 'idea', text: 'Heap Sort: O(n log n) best/average/worst, O(1) space, in-place, unstable.' },
      state: {
        values: [18, 24, 36, 40, 52, 78, 88],
        heapEnd: -1,
        sorted: [0, 1, 2, 3, 4, 5, 6],
        metrics: { Time: 'O(n log n)', Space: 'O(1)' },
      },
    },
  ],
  quiz: [
    {
      q: 'In a 0-indexed binary heap stored in an array, where are the children of index 2?',
      opts: ['Indices 5 and 6', 'Indices 3 and 4', 'Indices 4 and 5', 'Indices 2 and 3'],
      a: 0,
      why: 'Left child is 2*2 + 1 = 5 and right child is 2*2 + 2 = 6.',
      scene: 0,
    },
    {
      q: 'Why does buildMaxHeap start at Math.floor((n - 2) / 2) instead of n - 1?',
      opts: ['Leaf nodes have no children to sift down', 'Only even indices can violate the heap rule', 'The second half is already globally sorted', 'siftDown only works on the first 3 indices'],
      a: 0,
      why: 'Every index past the last parent is a leaf, which is already a valid 1-node max-heap.',
      scene: 1,
    },
    {
      q: 'Why must siftDown swap a parent with the LARGER of its two children?',
      opts: ['So the promoted child is >= both children', 'So the left subtree always stays heavier', 'To preserve stability among equal elements', 'To keep the array strictly sorted at all times'],
      a: 0,
      why: 'If you promoted the smaller child, it would immediately violate the max-heap rule against its bigger sibling.',
      scene: 2,
    },
    {
      q: 'What is Heap Sort\'s biggest theoretical advantage over BOTH Merge Sort and Quick Sort?',
      opts: ['Worst-case O(n log n) AND O(1) space', 'It is stable on duplicate elements', 'It runs in O(n) on nearly sorted input', 'It has the highest CPU cache locality'],
      a: 0,
      why: 'Merge Sort needs O(n) space and Quick Sort has an O(n²) worst case; Heap Sort guarantees O(n log n) in O(1) space.',
      scene: 6,
    },
    {
      q: 'Why is Quick Sort usually faster than Heap Sort in real benchmarks?',
      opts: ['Heap jumps (2p + 1) miss CPU caches more', 'Heap Sort has O(n²) worst-case time', 'Heap Sort allocates an auxiliary array', 'Quick Sort skips building any partitions'],
      a: 0,
      why: 'Sequential scans in Quick Sort stay inside cache lines, whereas tree-index hops scatter reads across memory.',
      scene: 6,
    },
  ],
};

export default heapSort;

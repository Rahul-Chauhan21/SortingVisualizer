// Lesson 3: Merge Sort
import { C } from '../colors.js';

const mergeSort = {
  lang: 'JavaScript',
  learn: [
    'How divide-and-conquer splits an array in O(log n) levels',
    'How two sorted halves merge in linear O(n) time',
    'Why Merge Sort needs an O(n) auxiliary buffer',
    'Why its worst case is guaranteed O(n log n) on every input',
  ],
  codes: {
    main: [
      'function mergeSort(a, lo, hi, aux) {',
      '  if (lo >= hi) return',
      '  const mid = Math.floor((lo + hi) / 2)',
      '  mergeSort(a, lo, mid, aux)',
      '  mergeSort(a, mid + 1, hi, aux)',
      '  for (let p = lo; p <= hi; p++) aux[p] = a[p]',
      '  let i = lo, j = mid + 1, k = lo',
      '  while (i <= mid && j <= hi) {',
      '    if (aux[i] <= aux[j]) a[k++] = aux[i++]',
      '    else a[k++] = aux[j++]',
      '  }',
      '  while (i <= mid) a[k++] = aux[i++]',
      '  while (j <= hi) a[k++] = aux[j++]',
      '}',
    ],
  },
  scene: { kit: 'bars', auxLane: true, trayLabel: 'main array a[]' },
  steps: [
    {
      title: 'Split the array down the middle',
      tag: 'concept',
      hl: [3, 4, 5],
      at: 'b:2',
      body: `<p>Instead of scanning the whole array repeatedly, Merge Sort cuts the problem in half at <code>mid</code>.</p>
        <p>It recursively sorts the left half <code>[0..2]</code> and right half <code>[3..5]</code> before touching a single comparison.</p>`,
      key: { type: 'idea', text: 'Halving n elements until size 1 takes only log₂(n) levels of recursion.' },
      state: {
        values: [64, 24, 50, 76, 18, 42],
        zones: [
          { from: 0, to: 2, label: 'left half', color: C.blue },
          { from: 3, to: 5, label: 'right half', color: C.purple },
        ],
        ptrs: { 2: ['mid', 'ink'] },
        metrics: { Levels: '⌈log₂ 6⌉ = 3', Split: '[0..2] | [3..5]' },
      },
    },
    {
      title: 'Single bars are already sorted',
      tag: 'concept',
      hl: [2],
      at: 'b:0',
      body: `<p>Recursion bottoms out when <code>lo &gt;= hi</code>. A one-element slice is trivially sorted — zero comparisons required.</p>
        <p>Now the call stack unwinds upward, merging sorted pairs into sorted runs of 2, then 3, then 6.</p>`,
      state: {
        values: [64, 24, 50, 76, 18, 42],
        range: [0, 1],
        active: [0, 1],
        type: 'compare',
        ptrs: { 0: ['lo', 'amber'], 1: ['hi', 'ink'] },
        metrics: { 'Base case': 'size 1', Merging: '[0..1]' },
      },
    },
    {
      title: 'Both halves come back sorted',
      tag: 'concept',
      hl: [4, 5],
      hlType: 'good',
      at: 'b:3',
      body: `<p>After the recursive calls return, the left half is sorted (<code>[24, 50, 64]</code>) and the right half is sorted (<code>[18, 42, 76]</code>).</p>
        <p>All that remains is the final merge across <code>[0..5]</code>.</p>`,
      state: {
        values: [24, 50, 64, 18, 42, 76],
        zones: [
          { from: 0, to: 2, label: 'sorted left', color: C.green },
          { from: 3, to: 5, label: 'sorted right', color: C.teal },
        ],
        ptrs: { 0: ['lo', 'ok'], 3: ['mid+1', 'teal'] },
        metrics: { 'Left half': 'sorted ✓', 'Right half': 'sorted ✓' },
      },
    },
    {
      title: 'Copy into the aux[] buffer first',
      tag: 'concept',
      hl: [6, 7],
      at: 'aux:0',
      guess: {
        q: 'Why does Merge Sort copy [lo..hi] into an auxiliary array aux[] before writing back to a[]?',
        opts: [
          'Because JavaScript arrays cannot track two indices at once',
          'So writing into a[k] does not clobber unread left elements',
          'To skip comparing any values inside the right half completely',
        ],
        a: 1,
        why: 'If right-half elements belong at index 0, writing them directly to a[0] would clobber left-half values you have not merged yet.',
      },
      body: `<p>The orange lane in front is <code>aux[]</code> — a temporary copy of both sorted halves. Now <code>i</code> walks the left half and <code>j</code> walks the right half.</p>
        <p>Reading from <code>aux[]</code> lets you write freely into <code>a[k]</code> without losing unmerged bars.</p>`,
      key: { type: 'warn', text: 'That buffer is why Merge Sort costs O(n) extra space — its main trade-off against Quick Sort and Heap Sort.' },
      state: {
        values: [24, 50, 64, 18, 42, 76],
        aux: [24, 50, 64, 18, 42, 76],
        auxActive: [0, 3],
        ptrs: { 0: ['k = 0', 'teal'] },
        metrics: { 'Extra RAM': 'O(n)', Compare: '24 vs 18' },
      },
    },
    {
      title: 'Zip the smaller front element into a[k]',
      tag: 'deep',
      hl: [8, 9, 10],
      hlType: 'good',
      at: 'b:0',
      body: `<p>Compare the fronts: <code>aux[0] = 24</code> vs <code>aux[3] = 18</code>. <code>18</code> is smaller, so write <code>18</code> into <code>a[0]</code> and advance <code>j</code> and <code>k</code>.</p>
        <p>Using <code>&lt;=</code> on line 9 picks the left half first on ties, keeping Merge Sort <b>stable</b>.</p>`,
      state: {
        values: [18, 50, 64, 18, 42, 76],
        aux: [24, 50, 64, 18, 42, 76],
        auxActive: [3],
        active: [0],
        sorted: [0],
        type: 'write',
        ptrs: { 0: ['wrote 18', 'ok'] },
        metrics: { Placed: '1 / 6', Stable: '<= tie-break' },
      },
    },
    {
      title: 'Drain whichever half still has leftovers',
      tag: 'concept',
      hl: [12, 13],
      hlType: 'good',
      at: 'b:5',
      guess: {
        q: 'Every merge across all n elements at one recursion level takes O(n) work, and there are log₂(n) levels. What is the worst-case time?',
        opts: [
          'O(n²) whenever input starts in reverse order',
          'O(n) because each half is already sorted',
          'O(n log n) — even on reverse-sorted input',
        ],
        a: 2,
        why: 'Merge Sort always splits strictly at the midpoint, so tree depth is always log₂(n) regardless of input order.',
      },
      body: `<p>After placing <code>18, 24, 42, 50, 64</code>, the left half is empty while <code>76</code> remains in the right half.</p>
        <p>The trailing <code>while</code> loop copies leftovers straight into <code>a[]</code> with zero extra comparisons.</p>`,
      state: {
        values: [18, 24, 42, 50, 64, 76],
        aux: [24, 50, 64, 18, 42, 76],
        auxActive: [5],
        sorted: [0, 1, 2, 3, 4, 5],
        active: [5],
        type: 'write',
        ptrs: { 5: ['leftover 76', 'ok'] },
        metrics: { Comparisons: '5', 'Work / level': 'O(n)' },
      },
    },
    {
      title: 'Predictable O(n log n), every single time',
      tag: 'recap',
      hl: [3, 8, 9],
      hlType: 'good',
      at: 'b:2',
      body: `<p>Merge Sort has no bad input. Random, reversed, or all-duplicate arrays all finish in <b>O(n log n)</b>.</p>
        <p>It is also the foundation of external sorting (sorting files bigger than RAM) and stable library sorts like Java's object sort.</p>`,
      key: { type: 'idea', text: 'Merge Sort: O(n log n) best/average/worst, O(n) space, stable.' },
      state: {
        values: [18, 24, 42, 50, 64, 76],
        sorted: [0, 1, 2, 3, 4, 5],
        zones: [{ from: 0, to: 5, label: 'sorted', color: C.green }],
        metrics: { Time: 'O(n log n)', Space: 'O(n)' },
      },
    },
  ],
  quiz: [
    {
      q: 'Why does Merge Sort never degrade to O(n²) like Quick Sort can?',
      opts: ['It always splits strictly at the midpoint', 'It uses a random pivot on every call', 'It skips already sorted adjacent pairs', 'It stores elements inside a max-heap'],
      a: 0,
      why: 'Splitting at (lo + hi) / 2 guarantees the recursion tree is always balanced at height log₂(n).',
      scene: 0,
    },
    {
      q: 'What is the main cost of standard top-down Merge Sort?',
      opts: ['O(n) extra memory for aux[]', 'O(n²) worst-case comparisons', 'Unstable ordering of equal items', 'Inability to sort linked lists'],
      a: 0,
      why: 'Merging arrays needs a temporary buffer of size n to avoid overwriting unread elements.',
      scene: 3,
    },
    {
      q: 'Which comparison keeps Merge Sort stable during the merge step?',
      opts: ['aux[i] <= aux[j] picks left first', 'aux[i] < aux[j] picks right first', 'aux[i] == aux[j] skips both items', 'Swapping aux[i] and aux[j] in place'],
      a: 0,
      why: 'Taking from the left half on <= ensures earlier equal elements always stay ahead of later ones.',
      scene: 4,
    },
    {
      q: 'How much total work happens across all merges at a single recursion depth?',
      opts: ['O(n) across all slices at that depth', 'O(log n) total comparisons per level', 'O(n²) because slices overlap in memory', 'O(1) since halves are pre-sorted'],
      a: 0,
      why: 'Every element in the array belongs to exactly one slice per level and is copied once.',
      scene: 5,
    },
    {
      q: 'When do the two leftover while loops at the bottom of merge run?',
      opts: ['After one half runs out of items', 'Before any comparisons are made', 'Only when the array length is odd', 'When two adjacent elements are equal'],
      a: 0,
      why: 'Once either i or j passes its half boundary, the remaining items in the other half are copied directly.',
      scene: 5,
    },
  ],
};

export default mergeSort;

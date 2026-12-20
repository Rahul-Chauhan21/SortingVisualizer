// Lesson 6: Choosing the right sort in practice (uses compare 3D kit)
import { C } from '../colors.js';

const choosingASort = {
  lang: 'JavaScript',
  learn: [
    'Why O(n log n) pulls miles ahead of O(n²) as n grows',
    'When Insertion Sort beats every O(n log n) algorithm',
    'How memory limits and stability narrow the right pick',
    'How Introsort and Timsort combine these five ideas',
  ],
  codes: {
    main: [
      '// Real-world hybrid sorting cheat sheet',
      'function smartSort(a) {',
      '  if (a.length <= 16)',
      '    return insertionSort(a)   // cache-friendly',
      '',
      '  if (mustStayStable(a))',
      '    return timSort(a)         // Insertion + Merge',
      '',
      '  // Introsort: Quick + Heap fallback + Insertion',
      '  return introSort(a, maxDepth = 2 * Math.log2(a.length))',
      '}',
    ],
  },
  scene: { kit: 'compare' },
  steps: [
    {
      title: 'At n = 1,000, O(n²) towers over O(n log n)',
      tag: 'concept',
      hl: [1],
      at: 'bubble',
      body: `<p>Look at approximate comparisons for 1,000 random numbers. Bubble and Insertion Sort do roughly <b>250k–500k</b> checks.</p>
        <p>Merge, Quick and Heap Sort finish in about <b>10,000</b> checks — up to 50× less work, and the gap explodes to 50,000× at one million items.</p>`,
      key: { type: 'idea', text: 'Doubling n makes O(n²) take 4× longer, while O(n log n) barely takes more than 2× longer.' },
      state: {
        title: 'random · n = 1,000 (lower = faster)',
        bars: {
          bubble: { h: 500, text: '~500k', tag: ['n²', 'bad'], st: 'bad' },
          insertion: { h: 250, text: '~250k', tag: ['n²', 'amber'], st: 'compare' },
          merge: { h: 10, text: '~10k', tag: ['n log n', 'ok'], st: 'ok' },
          quick: { h: 11, text: '~11k', tag: ['n log n', 'ok'], st: 'ok' },
          heap: { h: 18, text: '~18k', tag: ['n log n', 'ok'], st: 'ok' },
        },
        metrics: { 'n = 1,000': '50× gap', 'n = 10⁶': '50,000× gap' },
      },
    },
    {
      title: 'Nearly sorted? Insertion Sort wins outright',
      tag: 'deep',
      hl: [3, 4],
      hlType: 'good',
      at: 'insertion',
      guess: {
        q: 'You have 1,000 log entries that arrive almost in timestamp order (only 5 pairs swapped). Which sort does the fewest operations?',
        opts: [
          'Heap Sort (~18,000 ops)',
          'Insertion Sort (~1,005 ops)',
          'Merge Sort (~10,000 ops)',
        ],
        a: 1,
        why: 'Insertion Sort scales with n + inversions, finishing in ~1,005 steps. Merge and Heap Sort always do full O(n log n) work.',
      },
      body: `<p>Real data is rarely pure random noise. Appending a few new rows to an already sorted list makes Insertion Sort (and flagged Bubble Sort) run in near <b>O(n)</b>.</p>
        <p>Merge and Heap Sort ignore existing order and still run all <code>log₂(n)</code> levels.</p>`,
      state: {
        title: 'nearly sorted · n = 1,000 (lower = faster)',
        bars: {
          bubble: { h: 18, text: '~2k', tag: ['flagged', 'ok'], st: 'ok' },
          insertion: { h: 8, text: '~1k', tag: ['fastest', 'ok'], st: 'ok' },
          merge: { h: 100, text: '~10k', tag: ['splits', 'ink'], st: 'idle' },
          quick: { h: 110, text: '~11k', tag: ['rand', 'ink'], st: 'idle' },
          heap: { h: 180, text: '~18k', tag: ['heapify', 'amber'], st: 'compare' },
        },
        metrics: { Winner: 'Insertion', Cost: 'O(n + k)' },
      },
    },
    {
      title: 'Watch out for worst-case spikes',
      tag: 'problem',
      hl: [9, 10],
      hlType: 'bad',
      at: 'quick',
      body: `<p>In adversarial or already-sorted inputs, naive Quick Sort spikes to <b>O(n²)</b> right alongside Bubble and Insertion Sort.</p>
        <p>Merge Sort and Heap Sort stay flat at <b>O(n log n)</b> no matter what an attacker feeds them.</p>`,
      state: {
        title: 'worst-case time · n = 1,000',
        bars: {
          bubble: { h: 500, text: 'O(n²)', tag: ['slow', 'bad'], st: 'bad' },
          insertion: { h: 500, text: 'O(n²)', tag: ['slow', 'bad'], st: 'bad' },
          merge: { h: 20, text: 'n log n', tag: ['safe ✓', 'ok'], st: 'ok' },
          quick: { h: 500, text: 'O(n²)', tag: ['bad pivot', 'bad'], st: 'bad' },
          heap: { h: 25, text: 'n log n', tag: ['safe ✓', 'ok'], st: 'ok' },
        },
        metrics: { 'Guaranteed safe': 'Merge & Heap' },
      },
    },
    {
      title: 'Extra memory: Merge Sort pays O(n)',
      tag: 'concept',
      hl: [6, 7],
      at: 'merge',
      body: `<p>If RAM is tight (embedded systems or giant primitive arrays), Merge Sort's <code>aux[]</code> buffer doubles memory usage.</p>
        <p>Heap Sort, Insertion Sort and Bubble Sort run in <b>O(1)</b> space; Quick Sort uses only <b>O(log n)</b> stack frames.</p>`,
      state: {
        title: 'extra memory needed (lower = leaner)',
        bars: {
          bubble: { h: 10, text: 'O(1)', tag: ['in-place', 'ok'], st: 'ok' },
          insertion: { h: 10, text: 'O(1)', tag: ['in-place', 'ok'], st: 'ok' },
          merge: { h: 100, text: 'O(n)', tag: ['aux[]', 'bad'], st: 'bad' },
          quick: { h: 28, text: 'O(log n)', tag: ['stack', 'amber'], st: 'compare' },
          heap: { h: 10, text: 'O(1)', tag: ['in-place', 'ok'], st: 'ok' },
        },
        metrics: { 'Zero buffer': 'Heap / Ins / Bub' },
      },
    },
    {
      title: 'Stability matters when sorting objects',
      tag: 'concept',
      hl: [6, 7],
      hlType: 'good',
      at: 'merge',
      guess: {
        q: 'You sort a table of orders by Date, then sort it again by Status so ties keep their Date order. Which fast sort preserves the first sort?',
        opts: ['Quick Sort (unstable)', 'Heap Sort (unstable)', 'Merge Sort (stable)'],
        a: 2,
        why: 'Only a stable sort preserves the relative order of equal keys. Merge Sort is stable; standard Quick Sort and Heap Sort are not.',
      },
      body: `<p>When sorting plain integers, stability does not matter: one <code>42</code> looks like another <code>42</code>.</p>
        <p>When sorting records by multiple columns, stability is mandatory — that is why JavaScript's <code>Array.prototype.sort</code> and Python's <code>sorted()</code> guarantee stability using <b>Timsort</b> (Insertion + Merge).</p>`,
      state: {
        title: 'stability check (green = preserves ties)',
        bars: {
          bubble: { h: 70, text: 'Stable', tag: ['slow', 'ink'], st: 'ok' },
          insertion: { h: 70, text: 'Stable', tag: ['small n', 'ok'], st: 'ok' },
          merge: { h: 100, text: 'Stable', tag: ['fast ✓', 'ok'], st: 'ok' },
          quick: { h: 25, text: 'Unstable', tag: ['swaps', 'bad'], st: 'dim' },
          heap: { h: 25, text: 'Unstable', tag: ['hops', 'bad'], st: 'dim' },
        },
        metrics: { 'Stable O(n log n)': 'Merge / Timsort' },
      },
    },
    {
      title: 'How production libraries combine all three',
      tag: 'recap',
      hl: [3, 7, 10],
      hlType: 'good',
      at: 'quick',
      body: `<p>You rarely pick just one! C++'s <b>Introsort</b> starts with Quick Sort for speed, switches to <b>Heap Sort</b> if recursion gets too deep (preventing O(n²)), and finishes tiny runs with <b>Insertion Sort</b>.</p>
        <p>Python, Java and V8 use <b>Timsort</b>: find existing sorted runs with Insertion Sort, then zip them with Merge Sort. Now jump into the <b>3D Sandbox</b> to race all 5 yourself!</p>`,
      key: { type: 'idea', text: 'Timsort = Insertion + Merge (stable). Introsort = Quick + Heap + Insertion (in-place).' },
      state: {
        title: 'role in modern hybrid libraries',
        bars: {
          bubble: { h: 20, text: 'Teaching', tag: ['baseline', 'grey'], st: 'dim' },
          insertion: { h: 85, text: 'Tiny runs', tag: ['both', 'ok'], st: 'ok' },
          merge: { h: 95, text: 'Timsort', tag: ['JS / Py', 'ok'], st: 'ok' },
          quick: { h: 95, text: 'Introsort', tag: ['C++/.NET', 'ok'], st: 'ok' },
          heap: { h: 80, text: 'Fallback', tag: ['guards n²', 'amber'], st: 'compare' },
        },
        metrics: { 'JS / Python': 'Timsort', 'C++ std::sort': 'Introsort' },
      },
    },
  ],
  quiz: [
    {
      q: 'Which two algorithms combine to form Timsort (used in Python and JS V8)?',
      opts: ['Insertion Sort and Merge Sort', 'Bubble Sort and Quick Sort', 'Heap Sort and Bubble Sort', 'Quick Sort and Merge Sort'],
      a: 0,
      why: 'Timsort uses Insertion Sort on small/natural runs and Merge Sort to stably merge them together.',
      scene: 5,
    },
    {
      q: 'Why does C++ Introsort fall back to Heap Sort when Quick Sort recurses too deeply?',
      opts: ['To guarantee O(n log n) worst case in O(1) space', 'To make Introsort stable on equal objects', 'Because Heap Sort is faster on 8-item slices', 'To double the speed of nearly sorted arrays'],
      a: 0,
      why: 'If bad pivots push Quick Sort past 2·log₂(n) depth, Heap Sort finishes the slice in guaranteed O(n log n) without extra RAM.',
      scene: 5,
    },
    {
      q: 'Which sort is fastest when an array of 10,000 items has only 3 out-of-order pairs?',
      opts: ['Insertion Sort', 'Heap Sort', 'Merge Sort', 'Standard Quick Sort'],
      a: 0,
      why: 'Insertion Sort does O(n + k) work where k is inversions — almost linear time.',
      scene: 1,
    },
    {
      q: 'You need a guaranteed O(n log n) sort that must stay stable for multi-column UI tables. Which classic algorithm fits?',
      opts: ['Merge Sort', 'Heap Sort', 'Quick Sort', 'Bubble Sort'],
      a: 0,
      why: 'Merge Sort is both guaranteed O(n log n) and stable.',
      scene: 4,
    },
    {
      q: 'If RAM is strictly limited and O(n) extra buffer space is forbidden, which O(n log n) worst-case sort fits?',
      opts: ['Heap Sort', 'Merge Sort', 'Timsort', 'Bubble Sort'],
      a: 0,
      why: 'Heap Sort runs completely in place with O(1) extra space and guaranteed O(n log n) worst-case time.',
      scene: 3,
    },
  ],
};

export default choosingASort;

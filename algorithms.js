// Pure sorting algorithms (all 5 from the original SortingVisualizer) with
// deterministic step-by-step trace generation for the 3D Sandbox and unit tests.
// Every step snapshot is immutable so users can play, pause, scrub, and step backward.

export const ALGO_META = {
  merge: {
    id: 'merge',
    name: 'Merge Sort',
    short: 'Merge',
    emoji: '✂️',
    best: 'O(n log n)',
    avg: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: true,
    lessonId: 'merge-sort',
    code: [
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
  quick: {
    id: 'quick',
    name: 'Quick Sort (2-Pointer)',
    short: 'Quick',
    emoji: '⚡',
    best: 'O(n log n)',
    avg: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: false,
    lessonId: 'quick-sort',
    code: [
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
  heap: {
    id: 'heap',
    name: 'Heap Sort',
    short: 'Heap',
    emoji: '⛰️',
    best: 'O(n log n)',
    avg: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    stable: false,
    lessonId: 'heap-sort',
    code: [
      'function heapSort(a) {',
      '  for (let i = Math.floor((a.length - 2) / 2); i >= 0; i--)',
      '    siftDown(a, i, a.length - 1)',
      '  for (let end = a.length - 1; end > 0; end--) {',
      '    swap(a, 0, end)           // peak to sorted tail',
      '    siftDown(a, 0, end - 1)   // restore max-heap',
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
  insertion: {
    id: 'insertion',
    name: 'Insertion Sort',
    short: 'Insertion',
    emoji: '🃏',
    best: 'O(n)',
    avg: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    lessonId: 'insertion-sort',
    code: [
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
  bubble: {
    id: 'bubble',
    name: 'Bubble Sort',
    short: 'Bubble',
    emoji: '🌊',
    best: 'O(n)',
    avg: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    lessonId: 'bubble-sort',
    code: [
      'function bubbleSort(a) {',
      '  let sorted = false, pass = 0',
      '  while (!sorted) {',
      '    sorted = true',
      '    for (let i = 0; i < a.length - 1 - pass; i++) {',
      '      if (a[i] > a[i + 1]) {',
      '        swap(a, i, i + 1)',
      '        sorted = false',
      '      }',
      '    }',
      '    pass++',
      '  }',
      '}',
    ],
  },
};

export const ALGO_LIST = Object.values(ALGO_META);

function swap(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

function makeRecorder(input) {
  const a = input.slice();
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let writes = 0;
  const push = (extra) => {
    steps.push({
      values: a.slice(),
      comparisons,
      swaps,
      writes,
      ...extra,
    });
  };
  push({
    type: 'init',
    active: [],
    sorted: [],
    line: 1,
    hlType: 'hl',
    note: 'Starting array ready to sort.',
  });
  return {
    a,
    steps,
    incCmp: () => ++comparisons,
    incSwap: () => { swaps++; writes += 2; },
    incWrite: () => ++writes,
    push,
    done: () => {
      push({
        type: 'done',
        active: [],
        sorted: a.map((_, idx) => idx),
        line: null,
        hlType: 'good',
        note: `Sorted ${a.length} items in ${comparisons} comparisons and ${swaps} swaps (${writes} writes).`,
      });
      return steps;
    },
  };
}

export function traceBubbleSort(input) {
  const r = makeRecorder(input);
  const { a } = r;
  const sortedSet = new Set();
  if (a.length <= 1) return r.done();
  let isSorted = false;
  let pass = 0;
  while (!isSorted) {
    isSorted = true;
    for (let i = 0; i < a.length - 1 - pass; i++) {
      r.incCmp();
      r.push({
        type: 'compare',
        active: [i, i + 1],
        sorted: [...sortedSet],
        ptrs: { [i]: ['i', 'amber'], [i + 1]: ['i+1', 'ink'] },
        line: 6,
        hlType: 'hl',
        at: `b:${i}`,
        note: `Compare ${a[i]} and ${a[i + 1]}.`,
      });
      if (a[i] > a[i + 1]) {
        swap(a, i, i + 1);
        r.incSwap();
        isSorted = false;
        r.push({
          type: 'swap',
          active: [i, i + 1],
          sorted: [...sortedSet],
          ptrs: { [i]: ['i', 'bad'], [i + 1]: ['i+1', 'bad'] },
          arc: [i, i + 1, 'swap', true],
          line: 7,
          hlType: 'bad',
          at: `b:${i + 1}`,
          note: `Swap ${a[i + 1]} right past ${a[i]}.`,
        });
      }
    }
    sortedSet.add(a.length - 1 - pass);
    pass++;
  }
  return r.done();
}

export function traceInsertionSort(input) {
  const r = makeRecorder(input);
  const { a } = r;
  if (a.length <= 1) return r.done();
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0) {
      const sortedPrefix = Array.from({ length: j < i ? i + 1 : i }, (_, idx) => idx).filter((k) => k !== j && k !== j - 1);
      r.incCmp();
      r.push({
        type: 'compare',
        active: [j - 1, j],
        sorted: sortedPrefix,
        ptrs: { [j]: ['j', 'amber'], [j - 1]: ['j-1', 'ink'] },
        line: 4,
        hlType: 'hl',
        at: `b:${j}`,
        note: `Check if ${a[j]} belongs before ${a[j - 1]}.`,
      });
      if (a[j] < a[j - 1]) {
        swap(a, j, j - 1);
        r.incSwap();
        const afterPrefix = Array.from({ length: i + 1 }, (_, idx) => idx).filter((k) => k !== j && k !== j - 1);
        r.push({
          type: 'swap',
          active: [j - 1, j],
          sorted: afterPrefix,
          ptrs: { [j - 1]: ['j', 'bad'] },
          arc: [j, j - 1, 'shift', true],
          line: 5,
          hlType: 'bad',
          at: `b:${j - 1}`,
          note: `Shift ${a[j - 1]} left past ${a[j]}.`,
        });
        j--;
      } else {
        break;
      }
    }
  }
  return r.done();
}

export function traceMergeSort(input) {
  const r = makeRecorder(input);
  const { a } = r;
  if (a.length <= 1) return r.done();
  const aux = a.slice();
  const showAux = a.length <= 12;

  function sort(lo, hi) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    sort(lo, mid);
    sort(mid + 1, hi);
    for (let p = lo; p <= hi; p++) aux[p] = a[p];
    const auxSlice = showAux ? aux.map((v, idx) => (idx >= lo && idx <= hi ? v : null)) : null;
    let i = lo;
    let j = mid + 1;
    let k = lo;
    const isFinal = lo === 0 && hi === a.length - 1;
    const placed = [];

    while (i <= mid && j <= hi) {
      r.incCmp();
      r.push({
        type: 'compare',
        // When aux[] lane is visible, highlight aux[i] & aux[j] directly so already-written main slots stay green
        active: showAux ? [] : [k],
        range: [lo, hi],
        aux: auxSlice ? auxSlice.slice() : null,
        auxActive: showAux ? [i, j] : [],
        sorted: isFinal ? placed.slice() : [],
        ptrs: { [k]: ['k', 'teal'] },
        line: 9,
        hlType: 'hl',
        at: showAux ? `aux:${i}` : `b:${k}`,
        note: `Compare left ${aux[i]} vs right ${aux[j]}.`,
      });
      if (aux[i] <= aux[j]) {
        a[k] = aux[i];
        r.incWrite();
        if (isFinal) placed.push(k);
        r.push({
          type: 'write',
          active: [k],
          range: [lo, hi],
          aux: auxSlice ? auxSlice.slice() : null,
          auxActive: showAux ? [i] : [],
          sorted: isFinal ? placed.slice() : [],
          ptrs: { [k]: ['k', 'ok'] },
          line: 9,
          hlType: 'good',
          at: `b:${k}`,
          note: `Write ${aux[i]} from left half into slot ${k}.`,
        });
        i++;
        k++;
      } else {
        a[k] = aux[j];
        r.incWrite();
        if (isFinal) placed.push(k);
        r.push({
          type: 'write',
          active: [k],
          range: [lo, hi],
          aux: auxSlice ? auxSlice.slice() : null,
          auxActive: showAux ? [j] : [],
          sorted: isFinal ? placed.slice() : [],
          ptrs: { [k]: ['k', 'ok'] },
          line: 10,
          hlType: 'good',
          at: `b:${k}`,
          note: `Write ${aux[j]} from right half into slot ${k}.`,
        });
        j++;
        k++;
      }
    }
    while (i <= mid) {
      a[k] = aux[i];
      r.incWrite();
      if (isFinal) placed.push(k);
      r.push({
        type: 'write',
        active: [k],
        range: [lo, hi],
        aux: auxSlice ? auxSlice.slice() : null,
        auxActive: showAux ? [i] : [],
        sorted: isFinal ? placed.slice() : [],
        ptrs: { [k]: ['k', 'ok'] },
        line: 12,
        hlType: 'good',
        at: `b:${k}`,
        note: `Copy leftover ${aux[i]} from left half into slot ${k}.`,
      });
      i++;
      k++;
    }
    while (j <= hi) {
      a[k] = aux[j];
      r.incWrite();
      if (isFinal) placed.push(k);
      r.push({
        type: 'write',
        active: [k],
        range: [lo, hi],
        aux: auxSlice ? auxSlice.slice() : null,
        auxActive: showAux ? [j] : [],
        sorted: isFinal ? placed.slice() : [],
        ptrs: { [k]: ['k', 'ok'] },
        line: 13,
        hlType: 'good',
        at: `b:${k}`,
        note: `Copy leftover ${aux[j]} from right half into slot ${k}.`,
      });
      j++;
      k++;
    }
  }

  sort(0, a.length - 1);
  return r.done();
}

export function traceQuickSort(input) {
  const r = makeRecorder(input);
  const { a } = r;
  const settled = new Set();
  if (a.length <= 1) return r.done();

  function qs(lo, hi) {
    if (lo > hi) return;
    if (lo === hi) {
      settled.add(lo);
      return;
    }
    const pivot = lo;
    let left = lo + 1;
    let right = hi;
    while (left <= right) {
      r.incCmp();
      const ptrs = { [pivot]: ['pivot', 'purple'] };
      if (left <= hi) ptrs[left] = left === right ? ['L/R', 'amber'] : ['L', 'amber'];
      if (right >= lo && right !== left) ptrs[right] = ['R', 'ink'];
      r.push({
        type: 'compare',
        active: [left, right],
        pivot,
        range: [lo, hi],
        sorted: [...settled],
        ptrs,
        line: 6,
        hlType: 'hl',
        at: `b:${pivot}`,
        note: `Compare L=${a[left]} and R=${a[right]} against pivot ${a[pivot]}.`,
      });
      if (a[left] > a[pivot] && a[right] < a[pivot]) {
        swap(a, left, right);
        r.incSwap();
        r.push({
          type: 'swap',
          active: [left, right],
          pivot,
          range: [lo, hi],
          sorted: [...settled],
          ptrs: { [pivot]: ['pivot', 'purple'], [left]: ['L', 'bad'], [right]: ['R', 'bad'] },
          arc: [left, right, 'swap', true],
          line: 7,
          hlType: 'bad',
          at: `b:${left}`,
          note: `Swap ${a[right]} and ${a[left]} across pivot ${a[pivot]}.`,
        });
        left++;
        right--;
      } else {
        if (a[left] <= a[pivot]) left++;
        if (a[right] >= a[pivot]) right--;
      }
    }
    if (pivot !== right) {
      swap(a, pivot, right);
      r.incSwap();
    }
    settled.add(right);
    r.push({
      type: 'swap',
      active: [pivot, right],
      pivot: right,
      range: [lo, hi],
      sorted: [...settled],
      ptrs: { [right]: ['pivot ✓', 'ok'] },
      arc: pivot !== right ? [pivot, right, 'place pivot', false] : null,
      line: 14,
      hlType: 'good',
      at: `b:${right}`,
      note: `Pivot ${a[right]} lands in its final sorted slot ${right}.`,
    });

    const leftSmaller = right - 1 - lo < hi - (right + 1);
    if (leftSmaller) {
      qs(lo, right - 1);
      qs(right + 1, hi);
    } else {
      qs(right + 1, hi);
      qs(lo, right - 1);
    }
  }

  qs(0, a.length - 1);
  return r.done();
}

export function traceHeapSort(input) {
  const r = makeRecorder(input);
  const { a } = r;
  const sortedSet = new Set();
  if (a.length <= 1) return r.done();

  function siftDown(parent, end) {
    let left = parent * 2 + 1;
    while (left <= end) {
      const right = parent * 2 + 2 <= end ? parent * 2 + 2 : -1;
      let big = left;
      if (right !== -1) {
        r.incCmp();
        if (a[right] > a[left]) big = right;
      }
      r.incCmp();
      r.push({
        type: 'compare',
        active: [parent, big],
        range: [0, end],
        sorted: [...sortedSet],
        ptrs: { [parent]: ['parent', 'purple'], [big]: ['child', 'amber'] },
        line: 13,
        hlType: 'hl',
        at: `b:${parent}`,
        note: `Compare parent ${a[parent]} with larger child ${a[big]}.`,
      });
      if (a[parent] >= a[big]) return;
      swap(a, parent, big);
      r.incSwap();
      r.push({
        type: 'swap',
        active: [parent, big],
        range: [0, end],
        sorted: [...sortedSet],
        ptrs: { [parent]: ['up', 'bad'], [big]: ['down', 'bad'] },
        arc: [parent, big, 'sift', true],
        line: 14,
        hlType: 'bad',
        at: `b:${big}`,
        note: `Swap ${a[parent]} up into parent slot ${parent}.`,
      });
      parent = big;
      left = parent * 2 + 1;
    }
  }

  for (let i = Math.floor((a.length - 2) / 2); i >= 0; i--) {
    siftDown(i, a.length - 1);
  }
  for (let end = a.length - 1; end > 0; end--) {
    swap(a, 0, end);
    r.incSwap();
    sortedSet.add(end);
    r.push({
      type: 'swap',
      active: [0, end],
      range: [0, end - 1],
      sorted: [...sortedSet],
      ptrs: { 0: ['new root', 'amber'], [end]: ['max ✓', 'ok'] },
      arc: [0, end, 'extract max', false],
      line: 5,
      hlType: 'good',
      at: `b:${end}`,
      note: `Extract peak ${a[end]} into sorted slot ${end}.`,
    });
    siftDown(0, end - 1);
  }
  return r.done();
}

export const TRACERS = {
  merge: traceMergeSort,
  quick: traceQuickSort,
  heap: traceHeapSort,
  insertion: traceInsertionSort,
  bubble: traceBubbleSort,
};

export function runSort(algoId, array) {
  const trace = TRACERS[algoId](array);
  return trace[trace.length - 1].values;
}

export function generateArray(size, preset = 'random') {
  const n = Math.max(4, Math.min(40, size));
  const vals = [];
  if (preset === 'reversed') {
    for (let i = 0; i < n; i++) vals.push(Math.round(95 - (i * 80) / Math.max(1, n - 1)));
    return vals;
  }
  if (preset === 'nearly') {
    for (let i = 0; i < n; i++) vals.push(Math.round(15 + (i * 80) / Math.max(1, n - 1)));
    const swaps = Math.max(1, Math.floor(n / 5));
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(Math.random() * (n - 1));
      swap(vals, i, i + 1);
    }
    return vals;
  }
  if (preset === 'few') {
    const pool = [20, 40, 60, 80, 95];
    for (let i = 0; i < n; i++) vals.push(pool[Math.floor(Math.random() * pool.length)]);
    return vals;
  }
  for (let i = 0; i < n; i++) vals.push(12 + Math.floor(Math.random() * 86));
  return vals;
}

export function runSelfTests(trials = 100) {
  const results = [];
  for (const algo of ALGO_LIST) {
    const t0 = performance.now();
    let passed = 0;
    for (let t = 0; t < trials; t++) {
      const len = Math.floor(Math.random() * 45);
      const arr = Array.from({ length: len }, () => Math.floor(Math.random() * 201) - 100);
      const expected = arr.slice().sort((a, b) => a - b);
      const actual = runSort(algo.id, arr);
      if (actual.length === expected.length && actual.every((v, idx) => v === expected[idx])) {
        passed++;
      }
    }
    results.push({
      id: algo.id,
      name: algo.short,
      passed,
      trials,
      ok: passed === trials,
      ms: Math.round(performance.now() - t0),
    });
  }
  return results;
}

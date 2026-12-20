import test from 'node:test';
import assert from 'node:assert/strict';
import { ALGO_LIST, ALGO_META, TRACERS, runSort, generateArray, runSelfTests } from '../algorithms.js';
import { LESSONS, HERO } from '../lessons/index.js';

const EDGE_CASES = [
  [],
  [42],
  [2, 1],
  [1, 2],
  [5, 5, 5, 5, 5],
  [9, 8, 7, 6, 5, 4, 3, 2, 1],
  [1, 2, 3, 4, 5, 6, 7, 8, 9],
  [-10, 0, 10, -5, 5, -10, 0],
  [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5],
];

for (const algo of ALGO_LIST) {
  test(`${algo.name}: handles edge cases & preserves input immutability`, () => {
    for (const input of EDGE_CASES) {
      const snapshot = input.slice();
      const expected = input.slice().sort((a, b) => a - b);
      const trace = TRACERS[algo.id](input);
      assert.deepEqual(input, snapshot, 'input array should not be mutated');
      assert.ok(trace.length >= 2, 'trace should contain at least init and done frames');
      const finalVals = trace[trace.length - 1].values;
      assert.deepEqual(finalVals, expected);
      assert.equal(trace[trace.length - 1].type, 'done');
      assert.equal(trace[trace.length - 1].sorted.length, input.length);
      for (const frame of trace) {
        assert.equal(frame.values.length, input.length);
        if (frame.line != null) {
          assert.ok(
            frame.line >= 1 && frame.line <= ALGO_META[algo.id].code.length,
            `line ${frame.line} out of bounds for ${algo.id}`
          );
        }
      }
    }
  });

  test(`${algo.name}: passes 100 random fuzz arrays`, () => {
    for (let i = 0; i < 100; i++) {
      const len = Math.floor(Math.random() * 40);
      const arr = Array.from({ length: len }, () => Math.floor(Math.random() * 200) - 100);
      const expected = arr.slice().sort((a, b) => a - b);
      assert.deepEqual(runSort(algo.id, arr), expected);
    }
  });
}

test('generateArray presets return bounded arrays of exact length', () => {
  for (const preset of ['random', 'nearly', 'reversed', 'few']) {
    const arr = generateArray(16, preset);
    assert.equal(arr.length, 16);
    assert.ok(arr.every((v) => typeof v === 'number' && v > 0));
  }
});

test('runSelfTests verifies all 5 algorithms cleanly', () => {
  const results = runSelfTests(20);
  assert.equal(results.length, 5);
  assert.ok(results.every((r) => r.ok && r.passed === 20));
});

test('all lessons match metadata, hl bounds, at targets, and quiz bounds', async () => {
  assert.ok(LESSONS.length >= 5);
  assert.ok(LESSONS.some((l) => l.id === HERO.lesson), 'HERO lesson exists');
  const evalVal = (v, fix) => (typeof v === 'function' ? v(fix) : v);

  for (const meta of LESSONS) {
    const mod = await import(`../lessons/${meta.id}.js`);
    const L = mod.default;
    assert.equal(L.steps.length, meta.steps, `step count mismatch for ${meta.id}`);
    assert.ok(L.learn.length >= 3, `learn list too short for ${meta.id}`);
    assert.ok(L.codes.main.length > 0, `main code missing for ${meta.id}`);
    assert.ok(L.quiz.length >= 4, `quiz too short for ${meta.id}`);

    for (const [idx, s] of L.steps.entries()) {
      for (const fix of [false, true]) {
        const st = evalVal(s.state, fix);
        assert.ok(st && typeof st === 'object', `step ${idx} state invalid in ${meta.id}`);
        const codeKey = evalVal(s.code, fix) || (fix && L.codes.fixed ? 'fixed' : 'main');
        const lines = L.codes[codeKey];
        assert.ok(Array.isArray(lines) && lines.length > 0, `missing code ${codeKey} in ${meta.id}`);

        const hl = evalVal(s.hl, fix) || [];
        for (const ln of hl) {
          assert.ok(ln >= 1 && ln <= lines.length, `hl line ${ln} out of bounds in ${meta.id} step ${idx} (fix=${fix})`);
        }

        const at = evalVal(s.at, fix);
        if (at) {
          if (L.scene.kit === 'bars') {
            if (at.startsWith('b:')) {
              const bi = +at.slice(2);
              assert.ok(bi >= 0 && bi < st.values.length, `at ${at} out of bounds in ${meta.id} step ${idx}`);
            } else if (at.startsWith('aux:')) {
              const ai = +at.slice(4);
              assert.ok(st.aux && st.aux[ai] != null, `at ${at} missing aux in ${meta.id} step ${idx}`);
            }
          } else if (L.scene.kit === 'heap') {
            const hi = +at.slice(2);
            assert.ok(hi >= 0 && hi < st.values.length, `at ${at} out of bounds in ${meta.id} step ${idx}`);
          } else if (L.scene.kit === 'compare') {
            assert.ok(st.bars && st.bars[at], `at ${at} missing in compare bars of ${meta.id} step ${idx}`);
          }
        }

        if (s.guess) {
          const opts = evalVal(s.guess.opts, fix);
          const ans = evalVal(s.guess.a, fix);
          assert.ok(Array.isArray(opts) && opts.length >= 2, `guess opts invalid in ${meta.id} step ${idx}`);
          assert.ok(ans >= 0 && ans < opts.length, `guess answer out of bounds in ${meta.id} step ${idx}`);
        }
      }
    }

    for (const [qi, q] of L.quiz.entries()) {
      assert.ok(q.a >= 0 && q.a < q.opts.length, `quiz answer out of bounds in ${meta.id} q${qi}`);
      assert.ok(q.scene >= 0 && q.scene < L.steps.length, `quiz scene out of bounds in ${meta.id} q${qi}`);
    }
  }
});

// Invented scores are used here only to test the code. They are not results.
const test = require('node:test'), assert = require('node:assert');
const E = require('../evaluation/evaluate.js'), { A } = E;

function invented(rng, pick) {
  const out = [], teams = Object.keys(A.TEAMS);
  const add = (a, b, group) => { const p = A.predict(a, b); out.push({ a, b, group, date: '2026-06-20', ft: pick(p, rng) }); };
  for (const [g, t] of Object.entries(A.GROUPS)) for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) add(t[i], t[j], g);
  for (let i = 0; i < 32; i++) add(teams[i], teams[i + 16], null);
  return out;
}
const fromModel = (p, rng) => { const u = rng(); return u < p.probs.home ? [1, 0] : u < p.probs.home + p.probs.draw ? [0, 0] : [0, 1]; };

test('RPS: known values', () => {
  assert.strictEqual(E.rps([1, 0, 0], 0), 0); assert.strictEqual(E.rps([1, 0, 0], 2), 1);
  assert.ok(Math.abs(E.rps([1 / 3, 1 / 3, 1 / 3], 1) - 1 / 9) < 1e-12);
});
test('data check accepts a complete file and finds errors', () => {
  const m = invented(E.seeded(1), fromModel); assert.deepStrictEqual(E.check(m), []);
  assert.ok(E.check(m.slice(1)).length); m[0].a = 'Atlantis'; m[1].ft = undefined; assert.ok(E.check(m).length >= 2);
});
test('when results follow the model, it beats no skill and the favourite rate agrees', () => {
  const rng = E.seeded(7), many = Array.from({ length: 30 }, () => invented(rng, fromModel)).flat();
  const r = E.score(many), k = E.marks(r);
  assert.ok(k['1 better than no skill'] && k['2 better than the old formula'] && k['3 better than FIFA points only']);
  assert.ok(Math.abs(r.favourite.predicted - r.favourite.won) < 0.03);
});
test('when results are the opposite of the model, the marks fail', () => {
  const r = E.score(invented(E.seeded(3), p => p.probs.home > p.probs.away ? [0, 1] : [1, 0]));
  assert.ok(!E.marks(r)['1 better than no skill'] && !E.marks(r)['4 favourite within 10 points']);
});

// Run: node --test
const test = require('node:test'), assert = require('node:assert');
const A = require('../evaluation/load_app.js')();
const teams = Object.keys(A.TEAMS);
const pairs = teams.flatMap(a => teams.filter(b => b !== a).map(b => [a, b]));
function seeded(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

test('swapping the teams gives exactly the same prediction, for all pairs', () => {
  for (const stage of ['Group Stage', 'Final']) for (const [a, b] of pairs) {
    const x = A.predict(a, b, stage), y = A.predict(b, a, stage);
    assert.strictEqual(x.probs.home, y.probs.away); assert.strictEqual(x.probs.draw, y.probs.draw);
    assert.strictEqual(x.winner, y.winner); assert.deepStrictEqual([x.hG, x.aG], [y.aG, y.hG]);
    if (x.advance) assert.strictEqual(x.advance.home, y.advance.away);
  }
});
test('the score always agrees with the named result, and it is stable', () => {
  for (const [a, b] of pairs) {
    const p = A.predict(a, b), s = Math.sign(p.hG - p.aG);
    assert.strictEqual(s, p.winner === a ? 1 : p.winner === b ? -1 : 0);
    assert.deepStrictEqual(p, A.predict(a, b));
  }
});
test('chances add to 1 and the goal model returns the blend', () => {
  for (const [a, b] of pairs) {
    const { probs: q, goalsH, goalsA } = A.predict(a, b);
    assert.ok(Math.abs(q.home + q.draw + q.away - 1) < 1e-9);
    assert.ok(Math.abs(q.home + q.draw / 2 - A.blend(A.TEAMS[a], A.TEAMS[b])) < 1e-9);
    assert.ok(Math.abs(goalsH + goalsA - 512 / 192) < 1e-9);
  }
});
test('two equal teams: equal chances, and a stronger team has the higher chance', () => {
  A.TEAMS.X = { ...A.TEAMS.Japan }; A.TEAMS.Y = { ...A.TEAMS.Japan };
  const p = A.predict('X', 'Y'); assert.strictEqual(p.winner, 'Draw');
  assert.strictEqual(p.hG, p.aG); assert.ok(Math.abs(p.probs.home - p.probs.away) < 1e-9);
  A.TEAMS.X.fifa += 50; assert.strictEqual(A.predict('X', 'Y').winner, 'X');
  delete A.TEAMS.X; delete A.TEAMS.Y;
});
test('goal model agrees with a hand calculation', () => {
  // Poisson(1) v Poisson(1): P(draw) = e^-2 * I0(2) = 0.308508
  assert.ok(Math.abs(A.scoreTable(1, 1).draw - 0.308508) < 1e-5);
});
test('group order: matches between level teams count before total goal difference', () => {
  const g = (i, j, x, y) => ({ i, j, x, y });
  // 0 and 1 both have 6 points. 1 has the better goal difference, but 0 beat 1.
  const r = A.rankGroup([g(0, 1, 1, 0), g(0, 2, 0, 1), g(0, 3, 1, 0), g(1, 2, 5, 0), g(1, 3, 5, 0), g(2, 3, 0, 1)], [1, 1, 1, 1]);
  assert.deepStrictEqual([...r.order].slice(0, 2), [0, 1]);
  // 0, 1, 2 beat each other by the same score; total goal difference decides.
  const c = A.rankGroup([g(0, 1, 1, 0), g(1, 2, 1, 0), g(0, 2, 0, 1), g(0, 3, 1, 0), g(1, 3, 3, 0), g(2, 3, 2, 0)], [1, 1, 1, 1]);
  assert.deepStrictEqual([...c.order], [1, 2, 0, 3]);
});
test('10,000 simulations: totals are correct and agree with exact chances', () => {
  const s = A.simulateGroups(10000, seeded(2026)), rows = Object.values(s).flat();
  const sum = k => rows.reduce((x, r) => x + r[k], 0);
  assert.ok(Math.abs(sum('first') - 12) < 1e-6); assert.ok(Math.abs(sum('top2') - 24) < 1e-6);
  assert.ok(Math.abs(sum('advance') - 32) < 1e-6);
  for (const [g, list] of Object.entries(s)) for (const r of list) {
    const exact = A.GROUPS[g].filter(o => o !== r.t)
      .reduce((x, o) => { const q = A.predict(r.t, o).probs; return x + 3 * q.home + q.draw; }, 0);
    assert.ok(Math.abs(r.pts - exact) < 0.12, `${r.t} ${r.pts} ${exact}`);
  }
});
test('team data is complete: 48 teams, 4 different players each, no coach used twice', () => {
  assert.strictEqual(teams.length, 48);
  assert.deepStrictEqual(Object.values(A.GROUPS).flat().sort(), [...teams].sort());
  assert.strictEqual(new Set(teams.map(t => A.TEAMS[t].coach)).size, 48);
  const stars = teams.flatMap(t => [...A.TEAMS[t].stars]);
  assert.strictEqual(stars.length, 192); assert.strictEqual(new Set(stars).size, 192);
  for (const t of teams) assert.match(A.TEAMS[t].form.join(''), /^[wdl]{5}$/);
});

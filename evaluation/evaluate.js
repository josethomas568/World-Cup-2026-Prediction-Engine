// Compares the predictions with the real results. See EVALUATION_PLAN.md.
// Run: node evaluation/evaluate.js results.json
// Input format: openfootball worldcup.json (score.ft = score after 90 minutes).
const fs = require('fs');
const { predictOld } = require('./old_model.js');
const A = require('./load_app.js')();
// The planned score uses the team data of June 18, 2026. The app data was corrected later.
const JUNE18 = require('./team_inputs_2026-06-18.json');
const CURRENT = Object.fromEntries(Object.entries(A.TEAMS).map(([k, d]) => [k, { fifa: d.fifa, str: d.str, form: d.form }]));
function useInputs(data) { for (const k of Object.keys(data)) Object.assign(A.TEAMS[k], data[k]); }
useInputs(JUNE18);
const MAIN_SET_START = '2026-06-19', BOOT = 10000, SEED = 2026;
const ALIAS = { 'USA': 'United States', 'Bosnia & Herzegovina': 'Bosnia and Herzegovina',
  'Bosnia-Herzegovina': 'Bosnia and Herzegovina', 'Czech Republic': 'Czechia', 'Türkiye': 'Turkey',
  "Côte d'Ivoire": 'Ivory Coast', 'Korea Republic': 'South Korea', 'IR Iran': 'Iran', 'Cabo Verde': 'Cape Verde',
  'Congo DR': 'DR Congo' };
const name = t => ALIAS[t] || t;

function seeded(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mean = x => x.reduce((a, b) => a + b, 0) / x.length;

// Ranked probability score for home, draw, away. o: 0 home win, 1 draw, 2 away win.
function rps(p, o) {
  const c1 = p[0] - (o === 0), c2 = p[0] + p[1] - (o <= 1);
  return (c1 * c1 + c2 * c2) / 2;
}

function check(matches) {
  const bad = [], group = matches.filter(m => m.group);
  if (matches.length !== 104) bad.push(`${matches.length} matches, expected 104`);
  if (group.length !== 72) bad.push(`${group.length} group matches, expected 72`);
  for (const m of matches) {
    if (!A.TEAMS[m.a] || !A.TEAMS[m.b]) bad.push(`unknown team: ${m.a} - ${m.b}`);
    if (!Array.isArray(m.ft) || m.ft.length !== 2 || !m.ft.every(Number.isInteger)) bad.push(`no score: ${m.a} - ${m.b}`);
    if (!/^2026-0[67]-\d\d$/.test(m.date)) bad.push(`bad date: ${m.date}`);
    if (m.group && (A.TEAM_GROUP[m.a] !== m.group || A.TEAM_GROUP[m.b] !== m.group)) bad.push(`wrong group: ${m.a} - ${m.b}`);
  }
  if (new Set(matches.flatMap(m => [m.a, m.b])).size !== 48) bad.push('not 48 teams');
  return bad;
}

function forecasts(m) {
  const stage = m.group ? 'Group Stage' : 'Final', three = p => [p.home, p.draw, p.away];
  const q = A.predict(m.a, m.b, stage);
  const old = predictOld(A.TEAMS, A.formScore, m.a, m.b, stage);
  const fifa = 1 / (1 + 10 ** ((A.TEAMS[m.b].fifa - A.TEAMS[m.a].fifa) / 400));
  const fromTarget = x => { const t = A.scoreTable(...A.goalRates(x)); return [t.win, t.draw, t.loss]; };
  const o = [+old.homeWin, +old.draw, +old.awayWin], sum = o[0] + o[1] + o[2];
  return { model: three(q.probs), noSkill: fromTarget(0.5), old: o.map(x => x / sum), fifaOnly: fromTarget(fifa) };
}

function score(matches) {
  const rows = matches.map(m => ({ o: m.ft[0] > m.ft[1] ? 0 : m.ft[0] === m.ft[1] ? 1 : 2, f: forecasts(m) }));
  const out = { matches: rows.length, draws: rows.filter(r => r.o === 1).length, methods: {} };
  for (const k of ['model', 'noSkill', 'old', 'fifaOnly']) {
    const s = rows.map(r => rps(r.f[k], r.o));
    out.methods[k] = { rps: mean(s), logLoss: mean(rows.map(r => -Math.log(r.f[k][r.o]))),
      accuracy: k === 'noSkill' ? null : mean(rows.map(r => +(r.f[k].indexOf(Math.max(...r.f[k])) === r.o))) };
    if (k === 'model') continue;
    const d = rows.map((r, i) => rps(r.f.model, r.o) - s[i]), rng = seeded(SEED), b = [];
    for (let n = 0; n < BOOT; n++) { let t = 0; for (let i = 0; i < d.length; i++) t += d[Math.floor(rng() * d.length)]; b.push(t / d.length); }
    b.sort((x, y) => x - y);
    out.methods[k].modelMinusThis = { diff: mean(d), low: b[Math.floor(BOOT * 0.025)], high: b[Math.ceil(BOOT * 0.975) - 1] };
  }
  const fav = rows.map(r => { const [h, , a] = r.f.model; return { p: Math.max(h, a), won: +(r.o === (h >= a ? 0 : 2)) }; });
  out.favourite = { predicted: mean(fav.map(x => x.p)), won: mean(fav.map(x => x.won)) };
  return out;
}

function marks(r) {
  const m = r.methods;
  return {
    '1 better than no skill': m.model.rps < m.noSkill.rps && m.noSkill.modelMinusThis.high < 0,
    '2 better than the old formula': m.model.rps < m.old.rps,
    '3 better than FIFA points only': m.model.rps < m.fifaOnly.rps,
    '4 favourite within 10 points': Math.abs(r.favourite.predicted - r.favourite.won) <= 0.10,
  };
}

function load(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8')).matches.map(m => ({ date: m.date, a: name(m.team1), b: name(m.team2),
    group: m.group ? m.group.replace('Group ', '') : null, ft: m.score && m.score.ft }));
}

if (require.main === module) {
  const matches = load(process.argv[2]), bad = check(matches);
  if (bad.length) { console.error('Data check failed:\n' + bad.join('\n')); process.exit(1); }
  const late = matches.filter(m => m.date >= MAIN_SET_START), main = score(late);
  const out = { mainSet: main, passMarks: marks(main), allMatches: score(matches) };
  useInputs(CURRENT);
  out.notPlanned = { note: 'App data after the corrections of January 2027. Not a planned test.',
    mainSet: score(late), allMatches: score(matches) };
  console.log(JSON.stringify(out, null, 2));
}
module.exports = { rps, check, score, marks, forecasts, seeded, A };

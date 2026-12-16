// Self-check for the game answer logic in index.html. Run: node tests/check_games.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const cut = (a, b) => js.slice(js.indexOf(a), js.indexOf(b));
eval((cut('const STOP=', 'const LINK=') + cut('/* ---------- game checks ---------- */', '/* ---------- games ---------- */')).replace(/^const /gm, 'var '));
var shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ECAT_KEYS = Object.keys(eval('(' + js.match(/const ECAT=(\{[^}]*\})/)[1] + ')'));
const GD = JSON.parse(fs.readFileSync(path.join(root, 'games.json'), 'utf8'));
let fails = 0;
const check = (cond, msg) => { if (!cond) { fails++; console.log('FAIL', msg); } };

// Synonym Rush: every listed answer is accepted, the prompt itself is not
for (const it of GD.rush) {
  for (const a of it.a) check(rushCheck(it, a).ok, `rush ${it.id} "${it.p}" should accept "${a}"`);
  check(!rushCheck(it, it.p).ok, `rush ${it.id} should reject the prompt itself`);
}
const imp = GD.rush.find(x => x.p === 'important');
assert(rushCheck(imp, 'Crucial ').ok && rushCheck(imp, 'curcial').near && !rushCheck(imp, 'nice').ok);
const inc = GD.rush.find(x => x.p === 'go up');
assert(rushCheck(inc, 'increases').ok && rushCheck(inc, 'to rise').ok);

// Paraphrase Boss: models score 3 stars; copying or dropping ideas scores less
for (const it of GD.boss) {
  for (const m of it.m) { const r = bossCheck(it, m); check(r.stars === 3, `boss ${it.id} model got ${r.stars}: "${m}" missing=${r.missing.map(c => c.l)} copied=${r.copied} chunk=${r.chunk}`); }
  const copy = bossCheck(it, it.s);
  check(copy.stars <= 1, `boss ${it.id} copying the original got ${copy.stars} stars`);
  const half = bossCheck(it, it.m[0].split(' ').slice(0, 3).join(' '));
  check(half.stars <= 1, `boss ${it.id} a 3-word fragment got ${half.stars} stars`);
}
// Flashcards: one gap-fill card per model-essay phrase, and word decks built from the rush lists
var CATS = { formal: '', syn: '', colloc: '', link: '' };
const models = JSON.parse(fs.readFileSync(path.join(root, 'essays.json'), 'utf8'));
const pc = phraseCards(models), nPhrases = models.reduce((n, m) => n + (m.p || []).length, 0);
check(pc.length >= nPhrases * 0.95, `phrase cards ${pc.length} of ${nPhrases} phrases`);
for (const c of pc) check(c.front.includes('_____') && c.back && c.front.length > c.back.length, `phrase card ${c.id} is not a gap-fill`);
for (const cat of Object.keys(CATS)) check(wordCards(GD.rush, cat).length === GD.rush.filter(x => x.c === cat).length, `word deck ${cat}`);

// Spell Catcher: the answer shown after each item is accepted, common other ways of writing it too, and near misses are not
eval((cut('const SURN=', 'let VOICES=')).replace(/^const /gm, 'var '));
for (let n = 0; n < 400; n++) for (const t of ['name', 'post', 'phone', 'date', 'time', 'price', 'change']) {
  const it = spItem(t);
  check(spCheck(it, it.show), `spell ${it.t} should accept its own answer "${it.show}" (said: ${it.say})`);
  check(spCheck(it, ' ' + it.show.toLowerCase() + ' '), `spell ${it.t} should ignore case and spaces: "${it.show}"`);
  if (it.t === 'name') check(!spCheck(it, it.show.slice(0, -1)), `spell name: a missing letter must fail "${it.show}"`);
  if (it.t === 'phone') check(!spCheck(it, it.show.replace(/\d$/, d => (+d + 1) % 10)), `spell phone: a wrong digit must fail`);
  if (it.t === 'ctime' || it.t === 'cprice' || it.t === 'cday') check(/sorry|wait|actually/i.test(it.say), `spell ${it.t}: the speaker must change their mind`);
}
const dt = { t: 'date', ans: { d: 3, m: 2 } };
assert(['3 March', 'March 3rd', '3rd of march', '03/03', '3.3'].every(v => spCheck(dt, v)) && !spCheck(dt, '3 May') && !spCheck(dt, '13 March'));
const tm = { t: 'time', ans: { h: 7, m: 45 } };
assert(['7:45', '7.45', '19:45', '7:45 pm'].every(v => spCheck(tm, v)) && !spCheck(tm, '8:45') && !spCheck(tm, '7:15'));
assert(spCheck({ t: 'time', ans: { h: 8, m: 0 } }, '8') && spCheck({ t: 'time', ans: { h: 8, m: 0 } }, "8 o'clock"));
const pr = { t: 'price', ans: 12.5 };
assert(['£12.50', '12.5', '12 pounds 50', '12.50 pounds'].every(v => spCheck(pr, v)) && !spCheck(pr, '1250') && !spCheck(pr, '12'));
assert(spellOut('Abbott') === 'A, double B, O, double T' && ord(21) === 'twenty-first' && ord(12) === 'twelfth' && digitsOut('0779') === 'oh double seven nine');

// Error Hunter and T/F/NG Court content
for (const x of GD.err) check(x.w && x.r && x.d.length === 2 && !x.d.includes(x.r) && x.rule && ECAT_KEYS.includes(x.c), `err ${x.id} is malformed`);
for (const p of GD.tfng) {
  const v = p.s.map(s => s.v).sort().join();
  check(v === 'F,NG,T', `tfng ${p.id} should have one T, one F and one NG (has ${v})`);
  for (const s of p.s) check(s.v === 'NG' ? s.e == null : Number.isInteger(s.e) && s.e >= 0 && s.e < p.p.length, `tfng ${p.id} "${s.t}" evidence index`);
}
for (const c of GD.cue) check(c.t && c.b.length >= 3, `cue ${c.id} needs a topic and 3 bullet points`);
console.log(fails ? `${fails} failures` : `all game checks passed (${GD.rush.length} rush items, ${GD.boss.length} boss sentences, ${pc.length} phrase cards, ${GD.err.length} error sentences, ${GD.tfng.length} passages, ${GD.cue.length} cue cards; Spell Catcher 2,800 items)`);
process.exit(fails ? 1 : 0);

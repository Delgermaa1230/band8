// Self-check for the game answer logic in index.html. Run: node tests/check_games.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const cut = (a, b) => js.slice(js.indexOf(a), js.indexOf(b));
eval((cut('const STOP=', 'const LINK=') + cut('/* ---------- game checks ---------- */', '/* ---------- games ---------- */')).replace(/^const /gm, 'var '));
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
console.log(fails ? `${fails} failures` : `all game checks passed (${GD.rush.length} rush items, ${GD.boss.length} boss sentences, ${pc.length} phrase cards)`);
process.exit(fails ? 1 : 0);

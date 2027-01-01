// Kontrola i wgrywanie szkiców PRO.
//   node redakcja/szkic.mjs sprawdz <folder szkicu>...              kontrola i próbna budowa na kopii repo
//   node redakcja/szkic.mjs wgraj <folder szkicu>... --pub <ISO>    wgranie do repo i budowa (tylko po „go!”)
// Układ folderu szkicu: redakcja/ZESPOL.md.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const [tryb, ...reszta] = process.argv.slice(2);
const iPub = reszta.indexOf('--pub');
const pub = iPub >= 0 ? reszta.splice(iPub, 2)[1] : null;
const foldery = reszta.map((f) => path.resolve(f));
const stop = (m) => { console.error(m); process.exit(1); };
if (!['sprawdz', 'wgraj'].includes(tryb) || !foldery.length) stop('Użycie: node redakcja/szkic.mjs sprawdz|wgraj <folder>... [--pub ISO]');
if (tryb === 'wgraj' && !/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?[+-]\d\d:\d\d$/.test(pub || '')) stop('wgraj wymaga --pub, np. 2027-01-04T10:00:00+01:00');

if (pub && Date.parse(pub) > Date.now()) stop('--pub nie może być w przyszłości: generator EN pomija teksty, których wersja PL jeszcze się nie ukazała');

const wczytaj = (plik, nazwa) => { const w = {}; new Function('window', fs.readFileSync(path.join(REPO, plik), 'utf8'))(w); return w[nazwa]; };
const PRO = wczytaj('pro-data.js', 'PRO');
const kategorie = new Set(PRO.categories.map((c) => c.id));
const IMAGES = require(path.join(REPO, 'build/images.js'));
const uzyciaZdjec = {};
Object.values(IMAGES).forEach((i) => { uzyciaZdjec[i.img] = (uzyciaZdjec[i.img] || 0) + 1; });
const adresy = (s) => new Set((s.match(/https?:\/\/[^\s)\]"']+/g) || []).map((u) => u.replace(/[.,;]+$/, '')));

const bledy = [], uwagi = [], szkice = [];
for (const D of foldery) {
  const jsPlik = fs.existsSync(D) && fs.readdirSync(D).find((f) => /^new_p\d+\.js$/.test(f));
  if (!jsPlik) { bledy.push(`${D}: brak new_pNN.js`); continue; }
  const id = jsPlik.slice(4, -3);
  const E = (m) => bledy.push(`${id}: ${m}`), U = (m) => uwagi.push(`${id}: ${m}`);
  let a, il, en = '';
  try { a = require(path.join(D, jsPlik)); } catch (e) { E('błąd składni JS: ' + e.message); continue; }
  try { il = JSON.parse(fs.readFileSync(path.join(D, 'ilustracja.json'), 'utf8')); } catch { E('brak lub zły ilustracja.json'); }
  try { en = fs.readFileSync(path.join(D, id + '.md'), 'utf8'); } catch { E(`brak wersji EN (${id}.md)`); }

  if (a.id !== id) E(`id w pliku to ${a.id}`);
  if (fs.existsSync(path.join(REPO, 'build', jsPlik)) || szkice.some((s) => s.id === id)) E('numer jest już zajęty');
  for (const k of ['pub', 'date', 'cat', 'cats', 'author', 'title', 'lead', 'body', 'sources']) if (!a[k] || !a[k].length) E('brak pola ' + k);
  if (!Array.isArray(a.body) || !Array.isArray(a.sources) || !Array.isArray(a.cats)) { E('body, sources i cats muszą być listami'); continue; }
  for (const c of [a.cat, ...a.cats]) if (!kategorie.has(c)) E('nieznana kategoria ' + c);
  a.sources.forEach((s) => { if (!/https?:\/\//.test(s)) E('źródło bez adresu: ' + s.slice(0, 60)); });

  if (il) {
    if (!/^pro\/[a-z0-9-]+\.(jpg|png)$/.test(il.img || '') || !il.pl || !il.en) E('ilustracja.json: potrzebne img (ASCII), pl, en');
    else {
      for (const p of [il.img, 'thumbs/' + il.img]) if (![D, REPO].some((d) => fs.existsSync(path.join(d, p)))) E('brak pliku ' + p);
      if (path.basename(il.img).startsWith('c-') && !/Wikimedia Commons, (CC|public|domena|Public)/.test(il.pl)) E('zdjęcie z Commons bez autora i licencji w podpisie');
      uzyciaZdjec[il.img] = (uzyciaZdjec[il.img] || 0) + 1;
      if (uzyciaZdjec[il.img] > 2) E('zdjęcie użyte już w dwóch tekstach');
    }
  }
  if (en && !/^---\n[\s\S]*?^translated: .+$[\s\S]*?^---$/m.test(en.replace(/\r/g, ''))) E('EN: brak pola translated w nagłówku');

  const pl = [a.title, a.lead, ...a.body].join('\n');
  if (/TaxiPortal/i.test(pl + en)) E('zła nazwa marki (TaxiPortal)');
  if (/^(##|>)\s*\**Pojęcia/m.test(pl)) E('ramka „Pojęcia” nie obowiązuje w PRO');
  const klisze = pl.match(/rewolucyjn\w*|przełomow\w*|warto zauważyć|warto podkreślić|zwróć uwagę|w dzisiejszym \w+ świecie|na pierwszy rzut oka/gi);
  if (klisze) U('klisze: ' + [...new Set(klisze)].join(', '));
  if (a.body.filter((b) => b.startsWith('>')).length > 3) U('więcej niż 3 ramki');
  if (en) {
    const A = adresy(a.body.join('\n')), B = adresy(en.split(/^## Sources/m)[0]);
    const tylkoPL = [...A].filter((x) => !B.has(x)), tylkoEN = [...B].filter((x) => !A.has(x));
    if (tylkoPL.length) U('linki tylko w PL: ' + tylkoPL.join(' '));
    if (tylkoEN.length) U('linki tylko w EN: ' + tylkoEN.join(' '));
  }
  if (!fs.existsSync(path.join(D, 'weryfikacja.md'))) (tryb === 'wgraj' ? E : U)('brak weryfikacja.md');
  szkice.push({ D, id, jsPlik, il, slowa: a.body.join(' ').split(/\s+/).length });
}
if (bledy.length) stop('BŁĘDY\n- ' + bledy.join('\n- ') + (uwagi.length ? '\nUWAGI\n- ' + uwagi.join('\n- ') : ''));

const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
function wgraj(cel) {
  const p = (...x) => path.join(cel, ...x);
  const zamien = (plik, wzor, na) => {
    const t = fs.readFileSync(plik, 'utf8');
    if (!wzor.test(t)) throw new Error(`${plik}: nie znaleziono miejsca do zmiany`);
    fs.writeFileSync(plik, t.replace(wzor, na));
  };
  for (const s of szkice) {
    fs.copyFileSync(path.join(s.D, s.jsPlik), p('build', s.jsPlik));
    fs.copyFileSync(path.join(s.D, s.id + '.md'), p('build/en', s.id + '.md'));
    for (const f of [s.il.img, 'thumbs/' + s.il.img]) if (fs.existsSync(path.join(s.D, f))) {
      if (fs.existsSync(p(f)) && !fs.readFileSync(p(f)).equals(fs.readFileSync(path.join(s.D, f)))) throw new Error(`${f}: inny plik o tej nazwie jest już w repo`);
      fs.copyFileSync(path.join(s.D, f), p(f));
    }
    if (pub) {
      const [r, m, d] = pub.slice(0, 10).split('-').map(Number);
      zamien(p('build', s.jsPlik), /^(\s*pub:\s*)(['"]).*?\2/m, (_, k) => `${k}'${pub}'`);
      zamien(p('build', s.jsPlik), /^(\s*date:\s*)(['"]).*?\2/m, (_, k) => `${k}'${d} ${MIES[m - 1]} ${r}'`);
    }
    zamien(p('build/new.js'), /\n\];\s*$/, () => `\nrequire('./${s.jsPlik}'),\n];\n`);
    zamien(p('build/images.js'), /\n\};\s*$/, () => `\n  ${s.id}: { img: '${s.il.img}',\n    pl: ${JSON.stringify(s.il.pl)},\n    en: ${JSON.stringify(s.il.en)} },\n};\n`);
  }
  const node = (...arg) => execFileSync(process.execPath, arg, { cwd: cel, stdio: ['ignore', 'pipe', 'inherit'] });
  node('build/build.js', 'build/pro-data.base.js', 'pro-data.js');
  node('build/en/build-en.js');
  const html = fs.readFileSync(p('index.html'), 'utf8');
  const stara = html.match(/\?v=(\d{8})([a-z])/);
  const dzien = (pub || new Date().toISOString()).slice(0, 10).replace(/-/g, '');
  const nowa = dzien + (stara && stara[1] === dzien ? String.fromCharCode(stara[2].charCodeAt(0) + 1) : 'a');
  fs.writeFileSync(p('index.html'), html.replace(/\?v=\d{8}[a-z]/g, '?v=' + nowa));
}

try {
  // Zawsze najpierw na kopii, żeby błąd budowy nie zostawił repo w połowie zmiany.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pro-'));
  try {
    for (const f of ['build', 'index.html', 'pro-data.js', 'pro-data-en.js']) fs.cpSync(path.join(REPO, f), path.join(tmp, f), { recursive: true });
    for (const f of ['pro', 'thumbs/pro']) fs.mkdirSync(path.join(tmp, f), { recursive: true });
    for (const s of szkice) for (const f of [s.il.img, 'thumbs/' + s.il.img]) if (fs.existsSync(path.join(REPO, f))) fs.copyFileSync(path.join(REPO, f), path.join(tmp, f));
    wgraj(tmp);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  if (tryb === 'wgraj') wgraj(REPO);
} catch (e) { stop('BŁĄD BUDOWY: ' + e.message); }
szkice.forEach((s) => console.log(`OK ${s.id}: ${s.slowa} słów PL`));
if (uwagi.length) console.log('UWAGI\n- ' + uwagi.join('\n- '));
console.log(tryb === 'wgraj' ? 'Wgrane do repo i zbudowane. Jeszcze nieopublikowane.' : 'Próbna budowa PL i EN przeszła, repo bez zmian.');

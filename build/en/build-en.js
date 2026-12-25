// Buduje pro-data-en.js (wersja EN serwisu) z plików w build/en/.
// Uruchom z katalogu repo:  node build/en/build-en.js
// Źródła treści: articles.json (p54, p57, p50), pliki <id>.md z listy meta.mdArticles, content-guide.md, meta.json
// oraz pliki <id>.md z nagłówkiem (--- slug, title, lead, opcjonalnie img, imgCaption, translated, hot ---).
// Teksty z nagłówkiem dziedziczą datę, kategorie, ilustrację i źródła z wersji PL (pro-data.js),
// chyba że podają własne (img w nagłówku, sekcja "## Sources" na końcu),
// więc najpierw uruchom build/build.js. Link do tekstu EN: [opis](@p66).
// Kolejność: meta.pinned, potem jak w wersji PL (od najnowszych).
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const OUT = path.join(DIR, '..', '..', 'pro-data-en.js');

const meta = JSON.parse(fs.readFileSync(path.join(DIR, 'meta.json'), 'utf8'));
const PL = (() => {
  const w = {};
  new Function('window', fs.readFileSync(path.join(DIR, '..', '..', 'pro-data.js'), 'utf8'))(w);
  return w.PRO.articles;
})();
const plById = Object.fromEntries(PL.map((a) => [a.id, a]));

const MONTHS = { stycznia: 'January', lutego: 'February', marca: 'March', kwietnia: 'April', maja: 'May', czerwca: 'June', lipca: 'July', sierpnia: 'August', września: 'September', października: 'October', listopada: 'November', grudnia: 'December' };
const enDate = (s) => s.replace(/^(\d+) (\S+) (\d{4})$/, (m, d, mon, y) => {
  if (!MONTHS[mon]) throw new Error('Nieznany miesiąc: ' + s);
  return d + ' ' + MONTHS[mon] + ' ' + y;
});

// Podpisy ilustracji dziedziczone z PL; nowy podpis trzeba tu przetłumaczyć.
const CAPTIONS = {
  'Ilustracja wygenerowana przez AI': 'AI-generated illustration',
  'Autonomiczny Jaguar I-Pace firmy Waymo w San Francisco, styczeń 2026 r. (ilustracyjne). Fot. 4300streetcar / Wikimedia Commons, CC BY 4.0': 'Autonomous Waymo Jaguar I-Pace in San Francisco, January 2026 (illustrative). Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0',
};
// Podpisy ilustracji z build/images.js (wspólne dla PL i EN)
const IMAGES = require('../images.js');
Object.values(IMAGES).forEach((i) => { CAPTIONS[i.pl] = i.en; });
const enCaption = (id, s) => {
  if (!s) return undefined;
  if (!CAPTIONS[s]) throw new Error('Brak tłumaczenia podpisu ilustracji (CAPTIONS) dla ' + id + ': ' + s);
  return CAPTIONS[s];
};

// Dopiski redakcyjne w źródłach; tytuły źródeł zostają w oryginale.
const SOURCE_NOTES = [
  [/\(stan na ([\d.]+)\)/g, '(as of $1)'], [/\(dostęp ([\d.]+)\)/g, '(accessed $1)'], [/\(po grecku\)/g, '(in Greek)'],
  ['ustawa 262/2026 Z.z.', 'Act No. 262/2026 Z. z., full text (in Slovak)'],
  ['komunikat prasowy 100/2026, sprawa I ZR 123/25', 'press release 100/2026, case I ZR 123/25 (in German)'], ['(sygn. I ZR 123/25)', '(case I ZR 123/25)'],
  ['Pony.ai i Verne wchodzą do Niemiec', 'Pony.ai and Verne enter Germany'], ['testy robotaxi Ubera i Momenty w Monachium', 'Uber and Momenta robotaxi tests in Munich (in German)'],
  ['Pony.ai i Uber rozszerzają współpracę, grudzień 2026', 'Pony.ai and Uber expand their cooperation, December 2026'], ['Uber i WeRide rozszerzają współpracę na Londyn', 'Uber and WeRide extend their cooperation to London'],
  ['Analiza własna PRO.portaltaxi.pl na podstawie danych operatorów (szacunki, nie dane rejestrowe).', 'PRO.portaltaxi.pl analysis based on information from operators (estimates, not registry data).'],
  ['Analiza własna PRO.portaltaxi.pl na podstawie danych operatorów (model i szacunki).', 'PRO.portaltaxi.pl analysis based on information from operators (model and estimates).'],
  ['ustawa 5290/2026, art. 67', 'Law 5290/2026, Article 67'], ['komunikat o strajku', 'strike announcement'],
  ['strajk 2–3 grudnia 2025 r.', 'strike of 2–3 December 2025'], ['strajk 20–21 stycznia 2026 r.', 'strike of 20–21 January 2026'], ['strajk w lutym 2026 r.', 'strike in February 2026'],
  ['(postanowienie VG München, sygn. ', '(Administrative Court of Munich order, case '], ['(plany Eternis)', '(Eternis plans)'],
  ['(materiał partnera: Natviol)', '(partner material: Natviol)'], ['Komisja Europejska (DG MOVE)', 'European Commission (DG MOVE)'],
];
const enSource = (s) => SOURCE_NOTES.reduce((x, [a, b]) => x.replace(a, b), s);

// Pliki <id>.md z nagłówkiem
const front = fs.readdirSync(DIR).filter((f) => /^[ap]\d+\.md$/.test(f)).map((f) => {
  const m = fs.readFileSync(path.join(DIR, f), 'utf8').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const h = { id: f.slice(0, -3), body: m[2] };
  m[1].split('\n').forEach((l) => { const i = l.indexOf(': '); h[l.slice(0, i)] = l.slice(i + 2).trim(); });
  if (!h.slug || !h.title || !h.lead) throw new Error('Niepełny nagłówek: ' + f);
  if (!plById[h.id]) throw new Error('Brak wersji PL: ' + f);
  return h;
}).filter(Boolean);

const arts = JSON.parse(fs.readFileSync(path.join(DIR, 'articles.json'), 'utf8'));

const slugs = { [meta.guide.slug]: 'guide' };
arts.forEach((a) => { slugs[a.slug] = 'article'; });
(meta.mdArticles || []).forEach((id) => { slugs[meta[id].slug] = 'article'; });
front.forEach((h) => { if (slugs[h.slug]) throw new Error('Powtórzony slug: ' + h.slug); slugs[h.slug] = 'article'; });
const slugById = { [meta.guide.id]: meta.guide.slug };
arts.forEach((a) => { slugById[a.id] = a.slug; });
(meta.mdArticles || []).forEach((id) => { slugById[id] = meta[id].slug; });
front.forEach((h) => { slugById[h.id] = h.slug; });

// /en/<slug> -> /en/article/<slug> lub /en/guide/<slug>
const fixLinks = (s) => s.replace(/\]\(@([a-z]+\d+)\)/g, (m, id) => {
  if (!slugById[id]) throw new Error('Link do tekstu bez wersji EN: ' + id);
  return '](/en/' + slugById[id] + ')';
}).replace(/\]\(\/en\/([a-z0-9-]+)\)/g, (m, slug) => {
  const kind = slugs[slug];
  if (!kind) throw new Error('Nieznany link EN: ' + slug);
  return '](/en/' + kind + '/' + slug + ')';
});

// markdown -> tablica bloków w konwencji ProBlock (akapity rozdzielone pustą linią)
const toBlocks = (md) => fixLinks(md.replace(/\r/g, '')).split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

const words = (blocks) => blocks.join(' ').split(/\s+/).length;
const readMin = (blocks) => Math.max(2, Math.round(words(blocks) / 200));
const img = (s) => (s || '').replace(/^\//, '');

const out = [];

// sekcja "## Sources" na końcu tekstu -> pole sources
const splitSources = (all) => {
  const si = all.findIndex((b) => /^##\s+Sources\s*$/.test(b));
  if (si < 0) return { blocks: all, sources: [] };
  return {
    blocks: all.slice(0, si),
    sources: all.slice(si + 1).join('\n').split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).replace(/\*/g, '').trim()),
  };
};

// Przewodnik
{
  const g = meta.guide;
  const { blocks, sources } = splitSources(toBlocks(fs.readFileSync(path.join(DIR, g.bodyFile), 'utf8')));
  out.push({
    id: g.id, type: 'guide', slug: g.slug, cat: g.cat, cats: g.cats, date: g.date, img: img(g.img),
    featured: !meta.leadOverride, hot: true, author: 'PRO.portaltaxi.pl editorial team',
    title: g.title, lead: g.lead, body: blocks, sources, read: readMin(blocks),
  });
}

const fromJson = (a) => {
  const blocks = toBlocks(a.body);
  return {
    id: a.id, plId: a.id, slug: a.slug, cat: meta.catMap[a.cat], cats: meta.cats[a.id], date: (meta.dates && meta.dates[a.id]) || a.date,
    img: img(a.img), imgCaption: a.imgCaption || undefined, hot: meta.hot.includes(a.id) || undefined,
    author: 'PRO.portaltaxi.pl editorial team', title: a.title, lead: a.lead, body: blocks,
    sources: a.sources, read: readMin(blocks), translated: meta.translated,
  };
};
arts.forEach((a) => out.push(fromJson(a)));
// Artykuły z osobnym plikiem .md (meta.<id> z polem bodyFile)
(meta.mdArticles || []).forEach((id) => {
  const m = meta[id];
  const blocks = toBlocks(fs.readFileSync(path.join(DIR, m.bodyFile), 'utf8'));
  out.push({
    id: m.id, plId: m.id, slug: m.slug, cat: meta.catMap[m.cat], cats: meta.cats[m.id], date: m.date,
    img: img(m.img), imgCaption: m.imgCaption || undefined, imgHome: m.imgHome ? img(m.imgHome) : undefined, imgHomeCaption: m.imgHomeCaption,
    hot: m.hot === false ? undefined : true, live: m.live || undefined, updated: m.updated || undefined, featured: m.featured || undefined,
    author: 'PRO.portaltaxi.pl editorial team', title: m.title, lead: m.lead, body: blocks,
    sources: m.sources, read: readMin(blocks), translated: m.translated || meta.translated,
  });
});

front.forEach((h) => {
  const p = plById[h.id];
  const { blocks, sources } = splitSources(toBlocks(h.body));
  out.push({
    id: h.id, plId: h.id, slug: h.slug, cat: p.cat, cats: p.cats || [p.cat], date: enDate(p.date),
    img: img(h.img || p.img), imgCaption: h.img ? h.imgCaption : enCaption(h.id, p.imgCaption),
    hot: h.hot === 'true' || undefined, author: 'PRO.portaltaxi.pl editorial team', title: h.title, lead: h.lead, body: blocks,
    sources: sources.length ? sources : (p.sources || []).map(enSource), read: readMin(blocks), translated: h.translated || '24 December 2026',
  });
});

out.forEach((a) => {
  const i = IMAGES[a.plId || a.id]; if (!i) return;
  a.img = i.img; a.imgCaption = i.en;
  delete a.imgHome; delete a.imgHomeCaption;
});

const byId = Object.fromEntries(out.map((a) => [a.id, a]));
const order = meta.pinned.concat(PL.map((a) => a.id).filter((id) => byId[id] && !meta.pinned.includes(id)));
const articles = order.map((id) => { if (!byId[id]) throw new Error('Brak ' + id); return byId[id]; });
if (articles.length !== out.length) throw new Error('Tekst EN bez odpowiednika PL: ' + out.filter((a) => !order.includes(a.id)).map((a) => a.id));
articles.forEach((a) => { if (!a.cat || !a.cats) throw new Error('Brak kategorii: ' + a.id); });

const PRO_EN = {
  brand: 'PRO.portaltaxi.pl',
  lang: 'en',
  categories: [
    { id: 'guide', label: 'Market guide', desc: 'A standing guide to how the Polish taxi and ride-hailing market works, updated every quarter.' },
    { id: 'rynek-polski', label: 'Polish market', desc: 'Taxi companies and fleets in Polish cities, consolidation, operating costs and competition between taxi firms and platforms.' },
    { id: 'regulacje-ue', label: 'Regulation & EU', desc: 'New duties for platforms, the EU Platform Work Directive, licences, inspections and the obligations of intermediaries.' },
    { id: 'newsy-platform', label: 'Platforms', desc: 'Changes at Uber, Bolt, Freenow by Lyft and iTaxi that matter for fleets and partners in Poland.' },
    { id: 'bezpieczenstwo', label: 'Safety & licensing', desc: 'Driver verification, licensing rules, police and Road Transport Inspection checks, passenger safety.' },
    { id: 'rynki-zagraniczne', label: 'Foreign markets', desc: 'Regulation, protests and new services on ride-hailing markets outside Poland, chosen for their relevance to fleets.' },
    { id: 'autonomiczne', label: 'Autonomous taxis', desc: 'Robotaxi projects in Europe, rules for testing autonomous vehicles and plans for Poland.' },
    { id: 'analizy', label: 'Analysis', desc: 'Fleet costs, profitability and market data, with assumptions stated.' },
    { id: 'przeglad-prasy', label: 'Press and monthly reviews', desc: 'Monthly summaries and reviews of press coverage of the Polish taxi market.' },
  ],
  articles,
  about: {
    title: 'About the English edition',
    body: [
      'PRO.portaltaxi.pl is an independent B2B news service on the Polish taxi and ride-hailing market.',
      'The English edition carries our own articles on regulation, platforms, fleets, foreign markets and key data. Short notes that only link to articles in Polish media appear in the Polish edition. The Polish edition remains our main service; each English article links to its Polish original and states when it was translated.',
      'We use only data from verifiable sources and give a source for every figure. Where a figure is an estimate, we say so.',
    ],
  },
  newsletter: {
    heading: 'Follow the Polish taxi market',
    text: 'Get key industry news, analysis and regulatory changes from the Polish taxi market by e-mail. Please note: the newsletter is written in Polish.',
  },
  scheduled: 0,
};
PRO_EN.slider = articles.filter((a) => a.img).slice(0, 5);

const header = '// pro-data-en.js — TREŚĆ wersji EN (generowany: node build/en/build-en.js). Nie edytuj ręcznie — zmieniaj build/en/*.\n';
fs.writeFileSync(OUT, header + 'window.PRO_EN = ' + JSON.stringify(PRO_EN, null, 2) + ';\n');
console.log('OK', OUT, articles.map((a) => a.id + ':' + a.body.length + 'bl/' + a.read + 'min').join(' '));

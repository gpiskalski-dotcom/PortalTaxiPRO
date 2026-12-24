// pro-pages.jsx — category listing, single article view, static pages

const { useEffect: pgUseEffect } = React;

// ===== Category listing =====
const CategoryPage = ({ catId, onOpen, onOpenAI }) => {
  const T = window.T;
  const cat = window.PRO.categories.find((c) => c.id === catId)
    || (catId === 'all' ? { id: 'all', label: window.t('Wszystkie artykuły'), desc: window.t('Wybrane artykuły o polskim rynku taxi w języku angielskim.') } : { id: catId, label: catId, desc: '' });
  const arts = catId === 'all' ? window.PRO.articles : window.PRO.articles.filter((a) => (a.cats || [a.cat]).includes(catId));
  const [lead, ...rest] = arts;

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '36px 24px 0' }}>
      {/* Category header */}
      <div style={{ borderBottom: `2px solid ${T.ink}`, paddingBottom: 18, marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <span style={{ width: 18, height: 18, background: window.catColor(catId), display: 'inline-block' }} />
          <h1 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 34, letterSpacing: '-0.025em', color: T.ink, margin: 0 }}>{cat.label}</h1>
        </div>
        <p style={{ fontFamily: T.serif, fontSize: 16.5, lineHeight: 1.5, color: T.ink2, margin: 0, maxWidth: 720 }}>{cat.desc}</p>
      </div>

      <div className="pro-home-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 48 }}>
        <div>
          {/* Lead article — big */}
          {lead &&
          <article onClick={() => onOpen(lead)} style={{ cursor: 'pointer', marginBottom: 8, paddingBottom: 28, borderBottom: `1px solid ${T.line}` }}
          onMouseEnter={(e) => e.currentTarget.querySelector('h2').style.color = window.catColor(catId)}
          onMouseLeave={(e) => e.currentTarget.querySelector('h2').style.color = T.ink}>
              <div style={{ aspectRatio: '16/8', overflow: 'hidden', background: T.paper3, marginBottom: 16 }}>
                <img src={window.proImg(lead.imgHome || lead.img)} onError={function(e){e.currentTarget.style.opacity='0.1';}} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <window.Badge cat={lead.cat} small /><span style={{ fontFamily: T.mono, fontSize: 11, letterSpacing: '0.04em', color: T.inkFaint }}>{lead.date} · {lead.read} MIN</span>
              </div>
              <h2 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 28, lineHeight: 1.15, letterSpacing: '-0.02em', color: T.ink, margin: '0 0 10px', transition: 'color .15s' }}>{lead.title}</h2>
              <p style={{ fontFamily: T.serif, fontSize: 16, lineHeight: 1.55, color: T.ink2, margin: 0 }}>{lead.lead}</p>
            </article>
          }
          {rest.map((a) => <window.ArticleRow key={a.id} a={a} onOpen={onOpen} />)}
          {arts.length === 0 &&
          <p style={{ fontFamily: T.serif, fontSize: 16, color: T.inkSoft }}>{window.t('Brak artykułów w tej kategorii.')}</p>
          }
        </div>

        {/* Sidebar: popular (asystent AI wyłączony 5.11.2026) */}
        <aside>
          <div style={{ border: `1px solid ${T.line}` }}>
            <div style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 14, letterSpacing: '0.02em', color: T.ink, padding: '14px 16px', borderBottom: `2px solid ${T.ink}`, textTransform: 'uppercase' }}>{window.t('Popularne')}</div>
            {window.PRO.articles.filter((a) => a.hot).slice(0, 5).map((a, idx) =>
            <div key={a.id} onClick={() => onOpen(a)} style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: 12, padding: '14px 16px', borderBottom: idx < 4 ? `1px solid ${T.lineSoft}` : 'none', cursor: 'pointer' }}>
                <span style={{ fontFamily: T.mono, fontWeight: 800, fontSize: 16, color: T.goldText, lineHeight: 1 }}>{idx + 1}</span>
                <div style={{ fontFamily: T.ui, fontWeight: 600, fontSize: 14, lineHeight: 1.3, color: T.ink }}>{a.title}</div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>);

};
window.CategoryPage = CategoryPage;

// ===== Blok treści artykułu =====
// Konwencje w body (tablica stringów):
//  "## Tytuł" / "### Tytuł" lub "1. Tytuł" -> śródtytuł; "> tekst" -> ramka (wyróżnienie);
//  linie zaczynające się od "|" -> tabela; linie "- " -> lista; "Zastrzeżenie…" -> przypis;
//  **pogrubienie**, [tekst](https://adres) -> link.
const proInline = (text) => {
  const T = window.T;
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/);
  return parts.map((part, j) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={j}>{part.slice(2, -2)}</strong>;
    if (/^\*[^*\s][^*]*\*$/.test(part)) return <em key={j}>{part.slice(1, -1)}</em>;
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) {
      const intId = (m[2].match(/^\/artykul\/([pa]\d+)/) || [])[1];
      if (intId && !window.PRO.articles.some((a) => a.id === intId)) return m[1]; // tekst jeszcze nieopublikowany
      const ext = /^https?:\/\//.test(m[2]);
      return <a key={j} href={m[2]} target={ext ? '_blank' : undefined} rel={ext ? 'noopener noreferrer' : undefined} style={{ color: T.ink, textDecoration: 'underline', textDecorationThickness: 1, textUnderlineOffset: 3 }}>{m[1]}</a>;
    }
    return part;
  });
};
window.proInline = proInline;

const ProBlock = ({ p }) => {
  const T = window.T;
  const txt = String(p);
  const lines = txt.split('\n');
  if (/^###\s/.test(txt)) {
    // wpis w artykule live / podtytuł 3. stopnia
    return <h3 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 17, letterSpacing: '-0.005em', color: T.ink, margin: '28px 0 8px', paddingLeft: 12, borderLeft: '4px solid #c8102e' }}>{proInline(txt.replace(/^###\s+/, ''))}</h3>;
  }
  if (/^#{2,3}\s/.test(txt) || /^\d+\.\s/.test(txt)) {
    const h = txt.replace(/^#{2,3}\s+/, '').replace(/^\d+\.\s+/, '');
    return <h2 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 20, letterSpacing: '-0.01em', color: T.ink, margin: '32px 0 12px' }}>{proInline(h)}</h2>;
  }
  const imgM = txt.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
  if (imgM) {
    return (
      <figure style={{ margin: '4px 0 26px' }}>
        <img src={window.proImg(imgM[2])} alt={imgM[1]} onError={function(e){e.currentTarget.style.opacity='0.1';}} style={{ width: '100%', display: 'block' }} />
        {imgM[1] && <figcaption style={{ fontFamily: T.ui, fontSize: 12, color: T.inkSoft, marginTop: 8 }}>{imgM[1]}</figcaption>}
      </figure>);
  }
  if (txt.startsWith('> ')) {
    return <blockquote style={{ borderLeft: `4px solid ${T.yellow}`, background: T.paper2, margin: '0 0 24px', padding: '14px 18px', fontFamily: T.ui, fontSize: 16.5, lineHeight: 1.55, color: T.ink }}>{proInline(txt.slice(2))}</blockquote>;
  }
  if (lines.every((l) => l.trim().startsWith('|'))) {
    const rows = lines.filter((l) => !/^\|\s*:?-{2,}/.test(l.trim())).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
    const [head, ...body] = rows;
    const cell = { padding: '9px 10px', borderBottom: `1px solid ${T.line}`, textAlign: 'left', verticalAlign: 'top' };
    return (
      <div style={{ overflowX: 'auto', margin: '0 0 24px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: T.ui, fontSize: 14, lineHeight: 1.45, color: T.ink }}>
          <thead><tr>{head.map((c, k) => <th key={k} style={{ ...cell, fontWeight: 800, borderBottom: `2px solid ${T.ink}` }}>{proInline(c)}</th>)}</tr></thead>
          <tbody>{body.map((r, k) => <tr key={k}>{r.map((c, n) => <td key={n} style={cell}>{proInline(c)}</td>)}</tr>)}</tbody>
        </table>
      </div>);
  }
  if (lines.every((l) => l.startsWith('- '))) {
    return <ul style={{ margin: '0 0 22px', paddingLeft: 22 }}>{lines.map((l, k) => <li key={k} style={{ fontFamily: T.serif, fontSize: 18, lineHeight: 1.6, color: T.ink, marginBottom: 8 }}>{proInline(l.slice(2))}</li>)}</ul>;
  }
  const isDisclaimer = /^(Zastrzeżenie|Disclaimer)/.test(txt);
  return <p style={{ fontFamily: T.serif, fontSize: isDisclaimer ? 14 : 18, lineHeight: 1.7, color: isDisclaimer ? T.inkSoft : T.ink, margin: '0 0 22px', fontStyle: isDisclaimer ? 'italic' : 'normal' }}>{proInline(txt)}</p>;
};
window.ProBlock = ProBlock;

// ===== Single article view =====
const ArticlePage = ({ article, onOpen, onNav, onOpenAI }) => {
  const T = window.T;
  pgUseEffect(() => {window.scrollTo(0, 0);}, [article && article.id]);
  if (!article) return null;
  const myCats = article.cats || [article.cat];
  const related = window.PRO.articles.filter((a) => a.id !== article.id && (a.cats || [a.cat]).some((c) => myCats.includes(c))).slice(0, 3);

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 24px' }}>
      {/* Breadcrumb */}
      <div style={{ fontFamily: T.ui, fontSize: 12.5, color: T.inkSoft, padding: '20px 0 0' }}>
        <button onClick={() => onNav({ type: 'home' })} style={crumbBtn}>{window.t('Strona główna')}</button>
        <span style={{ margin: '0 8px' }}>›</span>
        <button onClick={() => onNav({ type: 'category', id: article.cat })} style={crumbBtn}>{window.catLabel(article.cat)}</button>
      </div>

      <div className="pro-article-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,760px) 1fr', gap: 56, padding: '24px 0 0' }}>
        <article>
          <div style={{ marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><window.LiveBadge a={article} /><window.Badge cat={article.cat} /></div>
          <h1 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 38, lineHeight: 1.12, letterSpacing: '-0.025em', color: T.ink, margin: '0 0 18px' }}>
            {article.title}
          </h1>
          <p style={{ fontFamily: T.ui, fontSize: 20, lineHeight: 1.5, color: T.ink2, fontWeight: 500, margin: '0 0 22px' }}>
            {article.lead}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderTop: `1px solid ${T.line}`, borderBottom: `1px solid ${T.line}`, marginBottom: 28 }}>
            <span style={{ fontFamily: T.mono, fontSize: 11.5, letterSpacing: '0.03em', color: T.inkSoft }}>
              {article.author ?
              article.author :
              article.source ?
              article.source + (article.sourceAuthor && !/redakcja|komunikat/i.test(article.sourceAuthor) ? ' · ' + article.sourceAuthor : '') :
              window.t('Redakcja PortalTaxiPRO')}
            </span>
            <span style={{ width: 3, height: 3, borderRadius: '50%', background: T.inkSoft }} />
            <span style={{ fontFamily: T.mono, fontSize: 11.5, letterSpacing: '0.03em', color: T.inkSoft }}>{article.date}{article.live && article.updated ? ' · ' + window.t('aktualizacja') + ' ' + window.proLiveTime(article.updated) : ''}</span>
            <span style={{ width: 3, height: 3, borderRadius: '50%', background: T.inkSoft }} />
            <span style={{ fontFamily: T.mono, fontSize: 11.5, letterSpacing: '0.03em', color: T.inkSoft }}>{article.read} {window.t('min czytania')}</span>
          </div>
          <div style={{ aspectRatio: '16/9', overflow: 'hidden', background: T.paper3, marginBottom: article.imgCaption ? 8 : 28 }}>
            <img src={window.proImg(article.img)} onError={function(e){e.currentTarget.style.opacity='0.1';}} alt={article.imgCaption || ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {article.imgCaption && <div style={{ fontFamily: T.ui, fontSize: 12, color: T.inkSoft, margin: '0 0 28px' }}>{article.imgCaption}</div>}
          {(article.body || [article.lead]).map((p, i) => <window.ProBlock key={i} p={p} />)}

          {article.author && (
            <p style={{ fontFamily: T.ui, fontWeight: 700, fontSize: 16, color: T.ink, margin: '8px 0 28px', textAlign: 'right', letterSpacing: '-0.01em' }}>
              — {article.author}
            </p>
          )}

          {article.sources && article.sources.length > 0 && (
            <div style={{ marginTop: 40, paddingTop: 24, borderTop: `1px solid ${T.line}` }}>
              <h3 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 15, letterSpacing: '0.04em', textTransform: 'uppercase', color: T.inkSoft, margin: '0 0 16px' }}>{window.t('Źródła')}</h3>
              <ol style={{ margin: 0, padding: '0 0 0 20px' }}>
                {article.sources.map((src, i) => {
                  const urlMatch = src.match(/https?:\/\/\S+/);
                  const url = urlMatch ? urlMatch[0] : null;
                  const text = url ? src.replace(url, '').replace(/\s*—\s*$/, '').trim() : src;
                  return (
                    <li key={i} style={{ fontFamily: T.ui, fontSize: 12.5, lineHeight: 1.6, color: T.inkSoft, marginBottom: 6 }}>
                      {text}{url && <> — <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: T.ink, fontWeight: 600, textDecoration: 'underline' }}>{url.replace(/https?:\/\//, '').slice(0, 60)}{url.length > 63 ? '…' : ''}</a></>}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          <window.ProTranslationNote article={article} />

          {article.link &&
          <div style={{ border: `1px solid ${T.line}`, background: T.paper2, padding: '18px 20px', margin: '4px 0 8px' }}>
              <div style={{ fontFamily: T.ui, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: T.inkSoft, marginBottom: 8 }}>{window.t('Źródło materiału')}</div>
              <div style={{ fontFamily: T.ui, fontSize: 15, fontWeight: 700, color: T.ink }}>{article.source}{article.sourceAuthor && !/redakcja|komunikat/i.test(article.sourceAuthor) ? ' — ' + article.sourceAuthor : ''}</div>
              {article.region && <div style={{ fontFamily: T.ui, fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>{article.region} · {article.date}</div>}
              <a href={article.link} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 12, fontFamily: T.ui, fontWeight: 700, fontSize: 13, color: T.paper3, background: T.ink, borderRadius: 8, padding: '11px 18px', textDecoration: 'none' }}>{window.t('Czytaj w oryginale →')}</a>
            </div>
          }

          {/* Tags / share */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '24px 0', borderTop: `1px solid ${T.line}`, marginTop: 12 }}>
            <span style={{ fontFamily: T.ui, fontSize: 12.5, color: T.inkSoft }}>{(article.cats || [article.cat]).length > 1 ? window.t('Kategorie:') : window.t('Kategoria:')}</span>
            {(article.cats || [article.cat]).map((cid) =>
            <button key={cid} onClick={() => onNav({ type: 'category', id: cid })} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}>
                <window.Badge cat={cid} small />
              </button>
            )}
          </div>
        </article>

        {/* Sidebar */}
        <aside>
          <div style={{ position: 'sticky', top: 130 }}>
            {related.length > 0 &&
            <div style={{ border: `1px solid ${T.line}` }}>
                <div style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 14, letterSpacing: '0.02em', color: T.ink, padding: '14px 16px', borderBottom: `2px solid ${T.ink}`, textTransform: 'uppercase' }}>{window.t('Powiązane')}</div>
                {related.map((a, idx) =>
              <div key={a.id} onClick={() => onOpen(a)} style={{ padding: '14px 16px', borderBottom: idx < related.length - 1 ? `1px solid ${T.lineSoft}` : 'none', cursor: 'pointer' }}
              onMouseEnter={(e) => e.currentTarget.style.background = T.paper2}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <div style={{ fontFamily: T.ui, fontSize: 11, color: T.inkSoft, marginBottom: 4 }}>{a.date}</div>
                    <div style={{ fontFamily: T.ui, fontWeight: 600, fontSize: 14, lineHeight: 1.3, color: T.ink }}>{a.title}</div>
                  </div>
              )}
              </div>
            }
          </div>
        </aside>
      </div>

      {/* More from category */}
      <div style={{ marginTop: 24, paddingTop: 32, borderTop: `2px solid ${T.ink}` }}>
        <window.SectionHead accent={window.catColor(article.cat)}>{window.t('Więcej:')} {window.catLabel(article.cat)}</window.SectionHead>
        <div className="pro-cat-strip" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 20 }}>
          {related.map((a) =>
          <article key={a.id} onClick={() => onOpen(a)} style={{ cursor: 'pointer', borderTop: `3px solid ${T.ink}`, paddingTop: 14 }}>
              <div style={{ aspectRatio: '3/2', overflow: 'hidden', background: T.paper3, borderRadius: 8, marginBottom: 12 }}>
                <img src={window.proThumb(a.img)} onError={function(e){e.currentTarget.style.opacity='0.1';}} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ fontFamily: T.mono, fontSize: 11, letterSpacing: '0.04em', color: T.inkFaint, marginBottom: 6 }}>{a.date}</div>
              <h3 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 16, lineHeight: 1.25, color: T.ink, margin: 0 }}>{a.title}</h3>
            </article>
          )}
        </div>
      </div>
    </div>);

};
// Ramka tłumaczenia: w EN — link do polskiego oryginału i data tłumaczenia; w PL — link do wersji EN, jeśli istnieje.
const ProTranslationNote = ({ article }) => {
  const T = window.T;
  const box = { border: `1px solid ${T.line}`, borderLeft: `4px solid ${T.yellow}`, background: T.paper2, padding: '16px 20px', margin: '28px 0 8px', fontFamily: T.ui, fontSize: 14, lineHeight: 1.55, color: T.ink2 };
  const link = { color: T.ink, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3 };
  if (window.PRO_LANG === 'en') {
    if (article.type === 'guide') {
      return <div style={box}>This guide is written for the English edition and updated every quarter. Facts as of the dates given in the text. For information only; not legal or investment advice.</div>;
    }
    const pl = window.proPlArticle(article);
    return (
      <div style={box}>
        Translated and adapted from the Polish original{article.translated ? ' on ' + article.translated : ''}. Facts as of the dates given in the text. For information only; not legal advice.
        {pl && <> <a href={'/artykul/' + pl.id + '-' + window.proSlug(pl.title)} hrefLang="pl" lang="pl" style={link}>Polish original →</a></>}
      </div>
    );
  }
  const en = window.proEnArticle(article.id);
  if (!en) return null;
  return (
    <div style={box} lang="en">
      This article is also available in English. <a href={'/en/article/' + en.slug} hrefLang="en" style={link}>Read in English →</a>
    </div>
  );
};
window.ProTranslationNote = ProTranslationNote;

const crumbBtn = { fontFamily: '"Archivo", sans-serif', fontSize: 12.5, color: '#5c5648', background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 };
window.ArticlePage = ArticlePage;

// ===== Static pages (O nas / Kontakt / legal) =====
// Bot-safe e-mail: adres redakcji i schemat linku skladane w przegladarce z kodow znakow
// (w zrodle nie wystepuje jawny adres ani slowo mailto), wiec roboty skanujace kod/HTML go nie znajda.
const ContactMail = () => {
  const T = window.T;
  const addr = String.fromCharCode(112,114,111,64,112,111,114,116,97,108,116,97,120,105,46,112,108);
  const href = String.fromCharCode(109,97,105,108,116,111,58) + addr;
  return (
    <a href={href}
       style={{ fontFamily: T.ui, fontWeight: 700, color: T.ink, textDecoration: 'none', borderBottom: `2px solid ${T.yellow}` }}
       onMouseEnter={e => { e.currentTarget.style.color = T.yellow; }}
       onMouseLeave={e => { e.currentTarget.style.color = T.ink; }}>{addr}</a>);
};
window.ContactMail = ContactMail;

const StaticPage = ({ pageId }) => {
  const T = window.T;
  pgUseEffect(() => {window.scrollTo(0, 0);}, [pageId]);
  const contentEN = {
    'o-nas': { title: window.PRO.about.title, body: window.PRO.about.body },
    'kontakt': { title: 'Contact', body: ['The PRO.portaltaxi.pl editorial team welcomes tips, materials and industry cooperation.', 'Contact the editors, including about advertising and partnerships:'] },
    'reklama': { title: 'Advertising', body: ['PRO.portaltaxi.pl offers advertising formats for companies in mobility, fleets, insurance and technology.', 'Get in touch:'] },
  };
  const content = (window.PRO_LANG === 'en' && contentEN[pageId]) || {
    'o-nas': {
      title: window.PRO.about.title,
      body: window.PRO.about.body
    },
    'kontakt': {
      title: 'Kontakt',
      body: ['Redakcja pro.portaltaxi.pl jest otwarta na sygnały, materiały i współpracę branżową.', 'Kontakt z redakcją oraz w sprawie reklamy i współpracy:']
    },
    'regulamin': { title: 'Regulamin', body: ['Treść regulaminu serwisu zostanie opublikowana wraz z uruchomieniem produkcyjnym portalu.'] },
    'reklama': { title: 'Oferta reklamowa', body: ['pro.portaltaxi.pl oferuje formaty reklamowe dla firm z sektora mobilności, flot, ubezpieczeń i technologii.', 'Skontaktuj się z nami:'] },
    'prywatnosc': { title: 'Polityka prywatności', body: ['Pełna polityka prywatności zostanie opublikowana wraz z uruchomieniem produkcyjnym.'] },
    'ustawienia': { title: 'Ustawienia prywatności', body: ['Panel zarządzania zgodami będzie dostępny w wersji produkcyjnej.'] },
    'cookies': { title: 'Polityka cookies', body: ['Informacje o plikach cookies zostaną opublikowane wraz z uruchomieniem produkcyjnym.'] }
  }[pageId] || (window.PRO_LANG === 'en' ? { title: 'Page', body: ['Content in preparation.'] } : { title: 'Strona', body: ['Treść w przygotowaniu.'] });

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 0' }}>
      <h1 style={{ fontFamily: T.ui, fontWeight: 800, fontSize: 38, letterSpacing: '-0.025em', color: T.ink, margin: '0 0 24px', paddingBottom: 18, borderBottom: `2px solid ${T.ink}` }}>{content.title}</h1>
      {content.body.map((p, i) =>
      <p key={i} style={{ fontFamily: T.serif, fontSize: i === 0 ? 19 : 17, lineHeight: 1.65, color: i === 0 ? T.ink : T.ink2, margin: '0 0 20px', fontWeight: i === 0 ? 500 : 400 }}>{p}</p>
      )}
      {(pageId === 'kontakt' || pageId === 'reklama') &&
      <p style={{ fontFamily: T.ui, fontSize: 22, fontWeight: 700, margin: '2px 0 30px' }}><ContactMail /></p>}
    </div>);

};
window.StaticPage = StaticPage;
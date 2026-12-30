// Builds site/ from src/pages/*.html. Run: node build.js
// Each page starts with a JSON comment: <!-- {"title": "...", "description": "...", "path": "/services", "nav": "services"} -->
const fs = require('fs');
const path = require('path');

// Render apna URL khud deta hai. Apna domain lene ke baad Render mein SITE_URL environment variable set karein.
const SITE_URL = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.example.com').replace(/\/+$/, '');
const WA = 'https://wa.me/919303872507';
const SRC = path.join(__dirname, 'src', 'pages');
const OUT = path.join(__dirname, 'site');

const NAV = [
  ['home', '/', 'Home'],
  ['services', '/services', 'Services'],
  ['work', '/our-work', 'Our Work'],
  ['explore', '/explore-delhi/', 'Explore Delhi'],
  ['about', '/about', 'About'],
  ['contact', '/contact', 'Contact'],
];

const ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.7-2.7-1.1-4.4-3.8-4.6-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z"/></svg>';

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'The Delhi Vibes',
  description: 'Delhi promotion page and digital marketing partner for cafes, restaurants, boutiques, salons and local businesses.',
  url: SITE_URL + '/',
  logo: SITE_URL + '/images/logo.png',
  telephone: '+91-93038-72507',
  email: 'thedelhivibes0@gmail.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Okhla Industrial Estate',
    addressLocality: 'New Delhi',
    addressRegion: 'Delhi',
    addressCountry: 'IN',
  },
  areaServed: { '@type': 'City', name: 'Delhi' },
  sameAs: [
    'https://www.instagram.com/thedelhi_vibes/',
    'https://www.facebook.com/profile.php?id=61571803951978',
    'https://www.linkedin.com/company/thedelhivibes/',
  ],
};

// Google Sheet (Apps Script) aur Razorpay ke link src/config.json mein aate hain. Khaali ho to booking WhatsApp se jaati hai.
const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'config.json'), 'utf8'));
for (const k of ['bookingUrl', 'adminUrl']) {
  if (CONFIG[k] && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(CONFIG[k])) throw new Error(k + ' should end with /exec');
}
const ADMIN = CONFIG.adminUrl ? `<p>Sign in with the Google account that owns the booking sheet.</p><p><a class="btn btn-maroon" href="${CONFIG.adminUrl}" rel="noopener">Open admin panel</a></p>` : '<p>The admin panel is not connected yet.</p>';
if (CONFIG.paymentUrl && !/^https:\/\/(pages\.razorpay\.com|rzp\.io|razorpay\.me)\/[\w@/.-]+$/.test(CONFIG.paymentUrl)) throw new Error('paymentUrl should be a Razorpay link');
const BOOKING_NOTE = CONFIG.bookingUrl ? 'We use these details only for your booking.' : 'This opens WhatsApp with your details ready. Just press send.';
const PAYMENT = CONFIG.paymentUrl ? `<div class="note-box"><p><strong>Already confirmed with us?</strong> Pay safely on Razorpay and enter your booking ID there.</p><p><a class="btn btn-maroon" href="${CONFIG.paymentUrl}" target="_blank" rel="noopener">Pay online</a></p></div>` : '';

const REELS = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'reels.json'), 'utf8'));
const PLAY = '<span class="play"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>';
const esc = t => t.replace(/&/g, '&amp;');
const ICON_IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
// igOnly: licensed music wali reels ko Instagram website ke andar chalne nahi deta
const reelCards = list => list.map(r => {
  const url = `https://www.instagram.com/reel/${r.id}/`;
  return `<article class="work-item" data-cat="${r.cat}">
  <a class="reel-img" href="${url}" target="_blank" rel="noopener"${r.igOnly ? '' : ` data-reel="${r.id}" data-name="${esc(r.name)}"`} aria-label="${r.igOnly ? 'Watch on Instagram' : 'Play reel'}: ${esc(r.name)}"><img src="/images/work/${r.img}.webp" width="540" height="960" loading="lazy" alt="${esc(r.name)}, ${esc(r.place)}: reel cover">${r.igOnly ? `<span class="play">${ICON_IG}</span>` : PLAY}</a>
  <div class="cap"><strong>${esc(r.name)}</strong><small>${esc(r.place)}</small>${esc(r.text)}</div>
  <a class="ig-link" href="${url}" target="_blank" rel="noopener">${ICON_IG} View on Instagram</a>
</article>`;
}).join('\n');

// /about -> /about/ : har page apne folder ki index.html hai, isliye link har static host par chalta hai.
const slash = p => p.replace(/^(\/[^#?.]*[^\/#?.])(?=$|[#?])/, '$1/');

const GUIDES = require('./src/guides.js');
const DETAILS = require('./src/details.js');
// Har photo ka source aur licence: { naam: { by, lic, licUrl, page, sample } }. sample = sirf dish ki photo, us dukaan ki nahi.
const PHOTOS = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'photos.json'), 'utf8'));
const guidePath = g => '/explore-delhi/' + g.slug;
const anchor = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Photo wale cards pehle. Festivals saal ke kram mein hi rehte hain.
GUIDES.filter(g => g.tag !== 'Festivals').forEach(g => g.sections.forEach(s => s[1].sort((a, b) => !!PHOTOS[b[0]] - !!PHOTOS[a[0]])));
const placeCount = new Set(GUIDES.flatMap(g => g.sections.flatMap(s => s[1].map(p => p[0])))).size;
const attr = t => esc(t).replace(/"/g, '&quot;');
const CREDITS = Object.entries(PHOTOS).filter(([, p]) => p.lic !== 'Pexels License').map(([n, p]) => `<li>${esc(n)}: <a href="${p.page}" target="_blank" rel="noopener">${esc(p.by)}</a>, ${p.licUrl ? `<a href="${p.licUrl}" target="_blank" rel="noopener">${esc(p.lic)}</a>` : esc(p.lic)}</li>`).join('');
const guideTiles = GUIDES.map(g => `<a class="tile" href="${guidePath(g)}"><img src="/images/explore/${g.img}.webp" width="1080" height="675" loading="lazy" alt=""><span class="tile-text"><strong>${g.tag}</strong><small>${g.sections.reduce((n, s) => n + s[1].length, 0)} ${g.tag === 'Festivals' ? 'events' : 'places'}</small></span></a>`).join('\n');
// Explore page ke liye saari jagahein: [naam, metro, detail, guide, link, photo hai ya nahi]
const PLACES = JSON.stringify(GUIDES.flatMap(g => g.sections.flatMap(([, places]) =>
  places.map(p => [p[0], p[1], p[2], g.tag, slash(guidePath(g)) + '#' + anchor(p[0]), PHOTOS[p[0]] ? 1 : 0])))).replace(/</g, '\\u003c');

function photo(name) {
  const p = PHOTOS[name];
  if (!p) return '<div class="place-img motif" aria-hidden="true"></div>';
  const lic = p.licUrl ? `<a href="${p.licUrl}" target="_blank" rel="noopener">${esc(p.lic)}</a>` : esc(p.lic);
  return `<img class="place-img" src="/images/places/${anchor(name)}.webp" width="640" height="440" loading="lazy" alt="${attr(p.alt || name + (/Delhi/.test(name) ? '' : ', Delhi'))}">
  <p class="credit">${p.sample ? 'Sample photo, not this exact place. ' : ''}Photo: <a href="${p.page}" target="_blank" rel="noopener">${esc(p.by || 'Source')}</a>, ${lic}</p>`;
}
function placeCard(p) {
  const [name, metro, text, closed] = p, [more, best] = DETAILS[name] || ['', ''];
  const spot = metro.includes('(');
  return `<article class="place" id="${anchor(name)}">${photo(name)}
  <div class="place-body"><h3>${esc(name)}</h3><p class="place-lead">${esc(text)}</p><p>${esc(more)}</p>
  <dl><div><dt>${spot ? 'Metro' : 'Where'}</dt><dd>${esc(metro)}</dd></div>${best ? `<div><dt>Good for</dt><dd>${esc(best)}</dd></div>` : ''}${closed ? `<div><dt>Usually closed</dt><dd>${closed}</dd></div>` : ''}</dl>
  ${spot && g_maps(name) || ''}</div></article>`;
}
const EVENTS = new Set(GUIDES.filter(g => g.tag === 'Festivals').flatMap(g => g.sections.flatMap(s => s[1].map(p => p[0]))));
const g_maps = name => EVENTS.has(name) ? '' : `<a class="map-link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(name + ' Delhi')}" target="_blank" rel="noopener">Open in Google Maps</a>`;

function guidePage(g) {
  return `<section class="page-hero photo-hero" style="--bg:url(/images/explore/${g.img}.webp)">
  <div class="wrap">
    <div class="crumbs"><a href="/explore-delhi/">Explore Delhi</a> / ${g.tag}</div>
    <h1>${esc(g.h1)}</h1>
    <p>${esc(g.intro)}</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <nav class="jump" aria-label="On this page">${g.sections.map(([t]) => `<a href="#${anchor(t)}">${esc(t)}</a>`).join('')}</nav>
    ${g.sections.map(([t, places]) => `<h2 class="guide-h" id="${anchor(t)}">${esc(t)}</h2>
    <div class="grid grid-3">${places.map(placeCard).join('\n')}</div>`).join('\n')}
    <div class="prose">
      <h2>Tips</h2>
      <ul>${g.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="updated">Timings, tickets and closing days can change. Please check before you go. Some places need a short auto ride from the metro. Photos are free-licence pictures from the people named under them. We resized and cropped them, and they stay under the same licence. Many places in this guide were picked with help from the <a href="https://delhitourism.gov.in/" target="_blank" rel="noopener">Delhi Tourism website</a>. We are not linked with Delhi Tourism.</p>
      <h2>More guides</h2>
      <div class="jump">${GUIDES.filter(x => x !== g).map(x => `<a href="${guidePath(x)}">${x.tag}</a>`).join('')}</div>
      <div class="note-box" style="margin-top:32px"><p><strong>Run a cafe, shop or venue in Delhi?</strong> Let us feature it on The Delhi Vibes. <a href="{{WA}}">WhatsApp us</a>.</p></div>
    </div>
  </div>
</section>`;
}

function header(active) {
  const links = NAV.map(([key, href, label]) =>
    `<li><a href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-row">
    <a class="logo" href="/" aria-label="The Delhi Vibes home">
      <img class="logo-mark" src="/images/logo-small.png" width="56" height="56" alt="">
      <span class="logo-text">The Delhi <span>Vibes</span></span>
    </a>
    <nav class="main-nav" id="main-nav" aria-label="Main"><ul>${links}<li class="nav-book"><a href="/book">Book a Shoot</a></li></ul></nav>
    <a class="btn btn-gold nav-cta" href="/book">Book a Shoot</a>
    <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
  </div>
</header>`;
}

const FOOTER = `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <a class="logo" href="/"><img class="logo-mark logo-mark-lg" src="/images/logo-small.png" width="84" height="84" alt="The Delhi Vibes logo"><span class="logo-text" style="color:var(--cream)">The Delhi <span>Vibes</span></span></a>
        <p style="margin-top:16px">Delhi's local promotion page and digital marketing partner.</p>
        <div class="socials">
          <a href="https://www.instagram.com/thedelhi_vibes/" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
          <a href="https://www.facebook.com/profile.php?id=61571803951978" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V5h-3c-2.2 0-4 1.8-4 4v2H8v4h2v7h4v-7h3l1-4h-4V9.5c0-.3.2-.5.5-.5Z"/></svg></a>
          <a href="https://www.linkedin.com/company/thedelhivibes/" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm4 6h4v1.7c.6-1 1.9-2 3.9-2 4 0 4.1 2.7 4.1 6.1V21h-4v-5.5c0-1.4 0-3.1-2-3.1s-2 1.4-2 3V21h-4Z"/></svg></a>
        </div>
      </div>
      <div>
        <h4>Pages</h4>
        <ul><li><a href="/services">Services</a></li><li><a href="/our-work">Our Work</a></li><li><a href="/book">Book a Shoot</a></li><li><a href="/explore-delhi/">Explore Delhi</a></li><li><a href="/about">About</a></li><li><a href="/contact">Contact</a></li></ul>
      </div>
      <div>
        <h4>Contact</h4>
        <ul><li><a href="${WA}">+91 93038 72507</a></li><li><a href="mailto:thedelhivibes0@gmail.com">thedelhivibes0@gmail.com</a></li><li>Okhla Industrial Estate, New Delhi</li></ul>
      </div>
      <div>
        <h4>Legal</h4>
        <ul><li><a href="/terms">Terms &amp; Conditions</a></li><li><a href="/privacy">Privacy Policy</a></li><li><a href="/photo-credits">Photo Credits</a></li></ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} The Delhi Vibes. All rights reserved.</span>
      <span>We shoot at your location across Delhi.</span>
    </div>
  </div>
</footer>
<a class="wa-float" href="${WA}" aria-label="Chat on WhatsApp">${ICON_WA}</a>
<dialog class="reel-box" id="reel-box" aria-label="Reel player">
  <div class="reel-top"><strong id="reel-name"></strong><button type="button" id="reel-close" aria-label="Close">&times;</button></div>
  <div class="reel-frame" id="reel-frame"></div>
  <div class="reel-actions"><a class="btn btn-outline-light" id="reel-ig" target="_blank" rel="noopener">${ICON_IG} Instagram</a><a class="btn btn-gold" href="/book">Book a shoot</a></div>
</dialog>
<script src="/js/main.js"></script>`;


function layout(meta, body) {
  const url = SITE_URL + slash(meta.path);
  const schema = meta.schema ? `<script type="application/ld+json">${JSON.stringify(SCHEMA)}</script>` : '';
  const extraSchema = meta.article ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Article', headline: meta.h1 || meta.title,
    description: meta.description, mainEntityOfPage: url,
    publisher: { '@type': 'Organization', name: 'The Delhi Vibes' },
  })}</script>` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
${meta.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="${meta.article ? 'article' : 'website'}">
<meta property="og:site_name" content="The Delhi Vibes">
<meta property="og:title" content="${meta.title}">
<meta property="og:description" content="${meta.description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}/images/og-cover.jpg">
<meta name="theme-color" content="#4A1420">
<link rel="icon" href="/images/icon.png" type="image/png">
<link rel="apple-touch-icon" href="/images/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Work+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/style.css">
${schema}${extraSchema}
</head>
<body>
${header(meta.nav)}
<main id="main">
${body.replace('{{REELS_HOME}}', () => reelCards(REELS.filter(r => r.home))).replace('{{REELS_ALL}}', () => reelCards(REELS)).replace('{{BOOKING_URL}}', CONFIG.bookingUrl).replace('{{BOOKING_NOTE}}', BOOKING_NOTE).replace('{{ADMIN}}', () => ADMIN).replace('{{PAYMENT}}', () => PAYMENT).replace('{{TILES}}', () => guideTiles).replace('{{CREDITS}}', () => CREDITS).replace(/\{\{PLACE_COUNT\}\}/g, placeCount).replace('{{PLACES}}', () => PLACES).replace(/\{\{WA\}\}/g, WA).replace(/\{\{ICON_WA\}\}/g, ICON_WA)}
</main>
${FOOTER}
</body>
</html>
`;
}

const urls = [];
for (const file of fs.readdirSync(SRC, { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  const raw = fs.readFileSync(path.join(SRC, file), 'utf8');
  const m = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!m) throw new Error('Missing meta comment in ' + file);
  const meta = JSON.parse(m[1]);
  const isRoot = file === '404.html' || path.basename(file) === 'index.html';
  const out = path.join(OUT, isRoot ? file : file.replace(/\.html$/, '/index.html'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const html = layout(meta, raw.slice(m[0].length)).replace(/href="(\/[^"]*)"/g, (_, h) => `href="${slash(h)}"`);
  fs.writeFileSync(out, html);
  if (!meta.noindex) urls.push(slash(meta.path));
}

for (const g of GUIDES) {
  const meta = { ...g, path: guidePath(g), nav: 'explore', article: true };
  const out = path.join(OUT, 'explore-delhi', g.slug, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, layout(meta, guidePage(g)).replace(/href="(\/[^"]*)"/g, (_, h) => `href="${slash(h)}"`));
  urls.push(slash(meta.path));
}

urls.sort();
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n') + `\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log('Built ' + urls.length + ' pages into site/');

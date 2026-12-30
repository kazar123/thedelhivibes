const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('main-nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});

const filters = document.querySelectorAll('.filter');
filters.forEach(btn => btn.addEventListener('click', () => {
  filters.forEach(b => b.setAttribute('aria-pressed', b === btn));
  const cat = btn.dataset.cat;
  document.querySelectorAll('.work-item').forEach(item => {
    item.hidden = cat !== 'all' && item.dataset.cat !== cat;
  });
}));

const form = document.getElementById('enquiry');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const lines = [...form.querySelectorAll('[data-label]')]
    .filter(f => f.value.trim())
    .map(f => f.dataset.label[0].toUpperCase() + f.dataset.label.slice(1) + ': ' + f.value.trim());
  window.open(form.action + '?text=' + encodeURIComponent('Hi The Delhi Vibes!\n' + lines.join('\n')), '_blank');
});

const box = document.getElementById('reel-box');
const frame = document.getElementById('reel-frame');
document.querySelectorAll('[data-reel]').forEach(a => a.addEventListener('click', e => {
  if (!box.showModal || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  document.getElementById('reel-name').textContent = a.dataset.name;
  document.getElementById('reel-ig').href = a.href;
  const f = document.createElement('iframe');
  f.src = 'https://www.instagram.com/reel/' + a.dataset.reel + '/embed/';
  f.scrolling = 'no';
  f.title = a.dataset.name + ' reel';
  f.allow = 'autoplay; encrypted-media; fullscreen';
  frame.replaceChildren(f);
  box.showModal();
}));
document.getElementById('reel-close').addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('close', () => frame.replaceChildren());

const search = document.getElementById('place-search');
if (search) {
  // Photo wali jagahein pehle, aur har guide se baari-baari ek.
  const all = JSON.parse(document.getElementById('places').textContent), turn = {};
  const places = all.map(p => [p, turn[p[3] + p[5]] = (turn[p[3] + p[5]] || 0) + 1]).sort((a, b) => b[0][5] - a[0][5] || a[1] - b[1]).map(x => x[0]);
  const list = document.getElementById('place-results'), count = document.getElementById('place-count');
  const line = document.getElementById('place-line'), more = document.getElementById('place-more'), tabs = document.getElementById('place-tabs');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  let tag = 'All', shown = 12;
  const card = ([name, metro, text, kind, href, hasPhoto]) => {
    const a = el('a', 'find'), body = el('div', 'find-body');
    a.href = href;
    if (hasPhoto) {
      const img = el('img');
      img.loading = 'lazy'; img.width = 640; img.height = 440; img.alt = '';
      img.src = '/images/places/' + href.split('#')[1] + '.webp';
      a.append(img);
    } else a.append(el('div', 'find-blank motif'));
    body.append(el('span', 'tag', kind), el('strong', '', name), el('span', 'find-text', text), el('small', '', (metro.includes('(') ? 'Metro: ' : '') + metro));
    a.append(body);
    return a;
  };
  const draw = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const found = places.filter(p => {
      const t = p.slice(0, 4).join(' ').toLowerCase();
      return (tag === 'All' || p[3] === tag) && (!line.value || p[1].includes(line.value)) && words.every(w => t.includes(w));
    });
    count.textContent = found.length ? found.length + (found.length === 1 ? ' result' : ' results') : 'Nothing found. Try another word.';
    list.replaceChildren(...found.slice(0, shown).map(card));
    more.hidden = found.length <= shown;
  };
  const reset = () => { shown = 12; draw(); };
  ['All', ...new Set(places.map(p => p[3]))].forEach(t => {
    const b = el('button', '', t);
    b.type = 'button';
    b.setAttribute('aria-pressed', t === tag);
    b.addEventListener('click', () => { tag = t; [...tabs.children].forEach(x => x.setAttribute('aria-pressed', x === b)); reset(); });
    tabs.append(b);
  });
  search.addEventListener('input', reset);
  line.addEventListener('change', reset);
  more.addEventListener('click', () => { const at = shown; shown += 12; draw(); list.children[at].focus({ preventScroll: true }); });
  draw();
}

const booking = document.getElementById('booking');
if (booking) {
  const date = booking.elements.date, phone = booking.elements.phone, error = document.getElementById('b-error');
  const button = booking.querySelector('button[type=submit]');
  // Kal se aage ki date hi chun sakte hain (India time).
  const india = days => new Date(Date.now() + 5.5 * 3600e3 + days * 864e5).toISOString().slice(0, 10);
  date.min = india(1);
  date.max = india(180);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const id = 'TDV-' + india(0).slice(2).replace(/-/g, '') + '-' + [...crypto.getRandomValues(new Uint8Array(5))].map(n => letters[n % 32]).join('');
  const waLink = () => booking.dataset.wa + '?text=' + encodeURIComponent('Hi The Delhi Vibes! I want to book a shoot.\nBooking ID: ' + id + '\n' +
    [...booking.querySelectorAll('[data-label]')].filter(f => f.value.trim()).map(f => f.dataset.label + ': ' + f.value.trim()).join('\n'));
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  button.addEventListener('click', () => {
    const digits = phone.value.replace(/\D/g, '');
    phone.setCustomValidity(!phone.value || (digits.length >= 10 && digits.length <= 13) ? '' : 'Please enter a valid phone number.');
  });
  booking.addEventListener('submit', async e => {
    e.preventDefault();
    error.hidden = true;
    if (!booking.dataset.endpoint) { window.open(waLink(), '_blank'); return; }
    const data = Object.fromEntries(new FormData(booking));
    data.id = id;
    data.agree = booking.elements.agree.checked;
    button.disabled = true;
    button.textContent = 'Sending...';
    try {
      // text/plain: Apps Script CORS preflight ka jawab nahi deta
      const res = await fetch(booking.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), signal: AbortSignal.timeout(40000) });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error);
      document.getElementById('b-id').textContent = id;
      document.getElementById('b-wa').href = waLink();
      booking.hidden = true;
      const done = document.getElementById('booked');
      done.hidden = false;
      done.focus();
    } catch (err) {
      const a = document.createElement('a');
      a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'send it on WhatsApp';
      error.replaceChildren('We could not confirm your request. Please try again, or ', a, '.');
      error.hidden = false;
    }
    button.disabled = false;
    button.textContent = 'Send booking request';
  });
}

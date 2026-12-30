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
  const places = JSON.parse(document.getElementById('places').textContent);
  const list = document.getElementById('place-results');
  const count = document.getElementById('place-count');
  search.addEventListener('input', () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const found = words.length ? places.filter(p => { const t = p.slice(0, 4).join(' ').toLowerCase(); return words.every(w => t.includes(w)); }) : [];
    count.textContent = !words.length ? '' : found.length ? found.length + (found.length === 1 ? ' place found' : ' places found') : 'Nothing found. Try another word.';
    list.replaceChildren(...found.slice(0, 12).map(([name, metro, text, , href]) => {
      const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('strong'), d = document.createElement('span'), m = document.createElement('small');
      a.href = href; b.textContent = name; d.textContent = text; m.textContent = 'Metro: ' + metro;
      a.append(b, d, m); li.append(a); return li;
    }));
  });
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

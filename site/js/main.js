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

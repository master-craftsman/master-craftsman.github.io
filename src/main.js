const doc = document.documentElement;
const saved = () => { try { return localStorage.getItem('lang'); } catch { return null; } };

if (doc.dataset.root !== undefined) {
  const lang = saved() ?? (navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en');
  if (lang === 'ru') location.replace('ru/' + location.hash);
}

// Переключатель языка: запомнить выбор и остаться в том же разделе.
for (const link of document.querySelectorAll('[data-lang]')) {
  link.addEventListener('click', () => {
    try { localStorage.setItem('lang', link.dataset.lang); } catch { /* хранилище недоступно */ }
    const current = [...document.querySelectorAll('main section[id]')]
      .filter((s) => s.getBoundingClientRect().top <= innerHeight / 3).pop();
    link.hash = current ? current.id : '';
  });
}

const menu = document.querySelector('.menu-button');
const nav = document.getElementById('nav');
const toggle = (open) => {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
};
menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); }
});

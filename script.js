const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelector('.theme').onclick = () => {
  const dark = root.dataset.theme === 'dark';
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
};

// Mark the section on screen in the menu
const links = [...document.querySelectorAll('nav a')];
const parts = links.map(a => document.querySelector(a.hash));
const mark = () => {
  const bottom = innerHeight + scrollY >= root.scrollHeight - 4;
  let now = bottom ? parts.length - 1 : -1;
  if (!bottom) parts.forEach((p, i) => { if (p.getBoundingClientRect().top < 160) now = i; });
  links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
};
addEventListener('scroll', mark, { passive: true });
mark();

const arrow = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d}"/></svg>`;
const arrows = `<button type="button" aria-label="Previous picture">${arrow('M15 5l-7 7 7 7')}</button><button type="button" aria-label="Next picture">${arrow('M9 5l7 7-7 7')}</button>`;

// Larger view of a picture
const big = document.createElement('dialog');
big.className = 'big';
big.setAttribute('aria-label', 'Larger picture');
big.innerHTML = `<div tabindex="0"><img alt=""></div><div class="ctrl"><p></p>${arrows}<button type="button" aria-label="Close">${arrow('M6 6l12 12M18 6L6 18')}</button></div>`;
document.body.append(big);
let group = [], pos = 0;
const view = i => {
  pos = (i + group.length) % group.length;
  const from = group[pos], to = big.querySelector('img');
  to.src = from.src; to.alt = from.alt;
  big.querySelector('p').textContent = from.closest('figure').querySelector('figcaption').textContent;
  big.firstChild.scrollTo(0, 0);
};
const [back, fwd, shut] = big.querySelectorAll('button');
back.onclick = () => view(pos - 1);
fwd.onclick = () => view(pos + 1);
shut.onclick = () => big.close();
big.onclick = e => { if (e.target === big) big.close(); };
big.onkeydown = e => {
  if (e.target === big.firstChild && big.firstChild.scrollWidth > big.firstChild.clientWidth) return;
  if (e.key === 'ArrowLeft') view(pos - 1);
  if (e.key === 'ArrowRight') view(pos + 1);
};

// Previous and next buttons for screenshots
document.querySelectorAll('[data-shots]').forEach(box => {
  const track = box.querySelector('.track'), n = track.children.length;
  const ctrl = document.createElement('div');
  ctrl.className = 'ctrl';
  ctrl.innerHTML = `<span></span>${arrows}`;
  const at = () => Math.round(track.scrollLeft / track.clientWidth);
  const show = () => ctrl.firstChild.textContent = `${at() + 1} of ${n}`;
  const go = d => track.scrollTo({ left: (at() + d + n) % n * track.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  const [prev, next] = ctrl.querySelectorAll('button');
  prev.onclick = () => go(-1);
  next.onclick = () => go(1);
  track.addEventListener('scroll', show, { passive: true });
  box.append(ctrl);
  const pics = [...track.querySelectorAll('img')];
  pics.forEach((img, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'zoom';
    b.setAttribute('aria-label', 'Enlarge: ' + img.alt);
    img.replaceWith(b); b.append(img);
    b.onclick = () => { group = pics; view(i); big.showModal(); };
  });
  show();
});

// Replay of the 15 second listen
const play = document.getElementById('play'), tiles = [...document.querySelectorAll('#devices li')];
const set = (id, v) => document.getElementById(id).textContent = v;
play.onclick = () => {
  play.disabled = true;
  tiles.forEach(t => t.classList.add('wait'));
  set('sec', 0); set('found', 0); set('named', 0);
  const start = performance.now(), length = 6000;
  const timer = setInterval(() => {
    const p = Math.min(1, (performance.now() - start) / length);
    const heard = Math.min(10, Math.floor(p * 11));
    tiles.forEach((t, i) => { t.classList.toggle('wait', i >= heard); t.classList.toggle('new', p < 1 && i === heard - 1); });
    set('sec', Math.round(p * 15)); set('found', heard); set('named', Math.max(0, heard - 1));
    if (p === 1) {
      clearInterval(timer);
      play.disabled = false;
      set('say', 'Found 10 of 10 devices, named 9, sent 0 packets.');
    }
  }, 60);
};

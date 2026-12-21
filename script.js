// ---------- window switching ----------
const windows = document.querySelectorAll('.window');
const icons = document.querySelectorAll('.icon');

function show(id) {
  if (!document.getElementById(id)) id = 'home';
  windows.forEach(w => w.classList.toggle('is-active', w.id === id));
  icons.forEach(i => i.classList.toggle('is-active', i.dataset.target === id));
  history.replaceState(null, '', id === 'home' ? location.pathname : '#' + id);
}

document.querySelectorAll('[data-target]').forEach(el =>
  el.addEventListener('click', () => show(el.dataset.target))
);
show(location.hash.slice(1) || 'home');

// ---------- day / night ----------
const root = document.documentElement;
try {
  if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark';
} catch (e) {}
document.getElementById('theme-toggle').addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
});

// ---------- wandering bunny ----------
const field = document.getElementById('field');
const bunny = document.getElementById('bunny');
const heart = document.getElementById('heart');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SPEED = 55;     // px per second
const W = 64;
let x = 120, targetX = null, hopY = 0, jump = 0, idleUntil = performance.now() + 1200;
let last = performance.now();

const maxX = () => Math.max(0, field.clientWidth - W);
const clamp = v => Math.min(maxX(), Math.max(0, v));

function chooseTarget() {
  targetX = clamp(x + (Math.random() * 2 - 1) * 320);
  if (Math.abs(targetX - x) < 40) targetX = clamp(x + 120 * (Math.random() < .5 ? -1 : 1));
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (targetX === null && !reduced && now > idleUntil) chooseTarget();

  let moving = false;
  if (targetX !== null) {
    const dx = targetX - x;
    if (Math.abs(dx) < 2) {
      targetX = null;
      idleUntil = now + 1500 + Math.random() * 3000;
    } else {
      x += Math.sign(dx) * Math.min(Math.abs(dx), SPEED * dt);
      bunny.classList.toggle('left', dx < 0);
      moving = true;
    }
  }

  // little hops while moving, plus a bigger jump when petted
  hopY = moving ? Math.abs(Math.sin(now / 110)) * 9 : 0;
  if (jump > 0) { jump -= dt; hopY += Math.sin((1 - jump / 0.45) * Math.PI) * 26; }

  bunny.style.transform = `translate(${x}px, ${-hopY}px)`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// click the field: bunny hops over to that spot
field.addEventListener('click', e => {
  if (bunny.contains(e.target)) return;
  targetX = clamp(e.clientX - W / 2);
});

// click the bunny: happy jump and a heart
bunny.addEventListener('click', () => {
  jump = 0.45;
  heart.classList.remove('go');
  void heart.offsetWidth;
  heart.classList.add('go');
});

window.addEventListener('resize', () => { x = clamp(x); });

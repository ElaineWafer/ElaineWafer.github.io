// Wandering bunny. Its position is remembered between pages.
(function () {
  const field = document.getElementById('field');
  const bunny = document.getElementById('bunny');
  const heart = document.getElementById('heart');
  if (!field || !bunny) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEED = 55; // px per second
  const W = 62;

  let x = 120, targetX = null, jump = 0, facingRight = false;
  let idleUntil = performance.now() + 1500;
  let last = performance.now(), lastSave = 0;

  try {
    const s = JSON.parse(sessionStorage.getItem('bunny') || 'null');
    if (s && typeof s.x === 'number') { x = s.x; facingRight = !!s.r; }
  } catch (e) {}

  const maxX = () => Math.max(0, window.innerWidth - W);
  const clamp = v => Math.min(maxX(), Math.max(0, v));
  x = clamp(x);
  bunny.classList.toggle('right', facingRight);

  function save() {
    try { sessionStorage.setItem('bunny', JSON.stringify({ x: x, r: facingRight })); } catch (e) {}
  }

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
        facingRight = dx > 0;
        bunny.classList.toggle('right', facingRight);
        moving = true;
      }
    }

    let hop = moving ? Math.abs(Math.sin(now / 110)) * 8 : 0;
    if (jump > 0) { jump -= dt; hop += Math.sin((1 - jump / 0.45) * Math.PI) * 26; }

    bunny.style.transform = 'translate(' + x + 'px,' + (-hop) + 'px)';

    if (now - lastSave > 400) { save(); lastSave = now; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // click the field: the bunny hops over to that spot
  field.addEventListener('click', function (e) {
    targetX = clamp(e.clientX - W / 2);
  });

  // click the bunny: happy jump and a little heart
  bunny.addEventListener('click', function (e) {
    e.stopPropagation();
    jump = 0.45;
    heart.classList.remove('go');
    void heart.offsetWidth;
    heart.classList.add('go');
  });

  window.addEventListener('resize', function () { x = clamp(x); });
  window.addEventListener('pagehide', save);
})();

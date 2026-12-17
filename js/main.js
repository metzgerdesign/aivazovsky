import { LandingMotion } from './motion.js';

/* Ticket cards: one selected at a time; the selected card shows its "Buy ticket" link.
   Keyboard works like native radio buttons: Tab reaches the selected card, arrow keys move and select. */
function initTickets() {
  const cards = Array.from(document.querySelectorAll('.tier'));
  const buttons = cards.map((card) => card.querySelector('.tierbtn'));
  const select = (index) => {
    cards.forEach((card, i) => {
      const on = i === index;
      card.classList.toggle('tier-on', on);
      buttons[i].setAttribute('aria-checked', on ? 'true' : 'false');
      buttons[i].tabIndex = on ? 0 : -1;
    });
  };
  const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  buttons.forEach((btn, i) => {
    btn.tabIndex = btn.getAttribute('aria-checked') === 'true' ? 0 : -1;
    btn.addEventListener('click', () => select(i));
    btn.addEventListener('keydown', (e) => {
      const step = steps[e.key];
      if (!step || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const next = (i + step + buttons.length) % buttons.length;
      select(next);
      buttons[next].focus();
    });
  });
}

/* Newsletter form: demo only. It validates the address, then says plainly that nothing was sent. */
function initNewsletter() {
  const form = document.querySelector('form.subscribe');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('input[type="email"]');
    if (!email.value || !email.checkValidity()) { email.focus(); email.reportValidity(); return; }
    form.querySelector('.demo-note').textContent = 'That’s where you’d be subscribed. This is a demo, so nothing was sent or stored.';
    email.value = '';
  });
}

/* "Buy ticket" and "Book" links explain that the exhibition is fictional. Without JS they jump to the footer note. */
function initDemoLinks() {
  const dialog = document.getElementById('demo-dialog');
  if (!dialog || !dialog.showModal) return;
  document.querySelectorAll('[data-demo]').forEach((link) => {
    link.addEventListener('click', (e) => { e.preventDefault(); dialog.showModal(); });
  });
}

/* CTA buttons: react to the pointer as it comes close, fully once it is on the button. Eased values go to css/button.css:
   --mx/--my slide label and background apart, --glow is the strength of the underwater light. Nothing runs under reduced motion.
   Each value passes two easing steps in a row, so it starts as softly as it stops. */
function initButtons() {
  const NEAR_PX = 120;     // how far from the button's edge it starts to react
  const NEAR_SHIFT = 0.4;  // displacement just outside the edge, as a share of the hover displacement
  const NEAR_GLOW = 0.4;   // light just outside the edge, as a share of the hover light
  const EASE_MS = [110, 110, 160]; // x, y, glow: higher = slower, softer
  const NAMES = ['--mx', '--my', '--glow'];
  const clamp = (n) => Math.max(-1, Math.min(1, n));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pointer = null;

  const updates = Array.from(document.querySelectorAll('.btn')).map((btn) => {
    let target = [0, 0, 0], raf = 0, last = 0;
    const mid = [0, 0, 0], pos = [0, 0, 0];
    const step = (now) => {
      const dt = Math.min(50, Math.max(0, now - last));
      last = now;
      let moving = false;
      target.forEach((goal, i) => {
        const k = 1 - Math.exp(-dt / EASE_MS[i]);
        mid[i] += (goal - mid[i]) * k;
        pos[i] += (mid[i] - pos[i]) * k;
        if (Math.abs(goal - mid[i]) + Math.abs(goal - pos[i]) > 0.002) moving = true;
        else mid[i] = pos[i] = goal;
        btn.style.setProperty(NAMES[i], pos[i].toFixed(4));
      });
      btn.toggleAttribute('data-lit', pos[2] > 0);
      raf = moving ? requestAnimationFrame(step) : 0;
    };
    const aim = () => {
      let shift = 0, glow = 0, x = 0, y = 0;
      const r = btn.getBoundingClientRect();
      const modal = document.querySelector('dialog[open]');
      if (pointer && r.width && (!modal || modal.contains(btn))) {
        const gap = Math.hypot(Math.max(r.left - pointer.x, 0, pointer.x - r.right), Math.max(r.top - pointer.y, 0, pointer.y - r.bottom));
        const t = Math.max(0, 1 - gap / NEAR_PX);
        const near = t * t * (3 - 2 * t);
        shift = gap ? near * NEAR_SHIFT : 1;
        glow = gap ? near * NEAR_GLOW : 1;
        x = clamp((pointer.x - r.left) / r.width * 2 - 1);
        y = clamp((pointer.y - r.top) / r.height * 2 - 1);
      }
      if (btn.matches(':focus-visible')) glow = 1;
      const next = [x * shift, y * shift, glow];
      if (next.every((v, i) => v === target[i])) return;
      target = next;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    btn.addEventListener('focus', aim);
    btn.addEventListener('blur', aim);
    return aim;
  });

  const update = () => { if (!reduced.matches) updates.forEach((aim) => aim()); };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer = { x: e.clientX, y: e.clientY };
    update();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; update(); });
  window.addEventListener('scroll', () => { if (pointer) update(); }, { passive: true });
}

initButtons();
initTickets();
initDemoLinks();
initNewsletter();
new LandingMotion().start();

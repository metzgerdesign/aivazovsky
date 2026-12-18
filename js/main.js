import { LandingMotion } from './motion.js';
import { initWater } from './water.js';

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

/* "Buy" and "Book" links explain that the exhibition is fictional. Without JS they jump to the footer note. */
function initDemoLinks() {
  const dialog = document.getElementById('demo-dialog');
  if (!dialog || !dialog.showModal) return;
  document.querySelectorAll('[data-demo]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (e) => { e.preventDefault(); dialog.showModal(); });
  });
  /* A click beside the card closes it. The press must start there too, so dragging a text selection outwards doesn't. */
  const isBeside = (e) => !e.target.closest('.demo-slot');
  let pressedBeside = false;
  dialog.addEventListener('pointerdown', (e) => { pressedBeside = isBeside(e); });
  dialog.addEventListener('click', (e) => { if (pressedBeside && isBeside(e)) dialog.close(); });
}

/* Browsers leave a focused element alone if any part of it shows. When the Tab key lands on one that is cut off by the
   window's edge, bring it fully into view. */
function initFocusScroll() {
  const EDGE_PX = 24; // room for the focus ring
  let tabbing = false;
  document.addEventListener('keydown', (e) => { tabbing = e.key === 'Tab'; }, true);
  document.addEventListener('pointerdown', () => { tabbing = false; }, true);
  document.addEventListener('focusin', (e) => {
    if (!tabbing || e.target.closest('dialog, .skip')) return;
    const r = e.target.getBoundingClientRect();
    if (r.top < EDGE_PX || r.bottom > window.innerHeight - EDGE_PX) e.target.scrollIntoView({ block: 'center' });
  });
}

const clampUnit = (n) => Math.max(-1, Math.min(1, n));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Eases CSS variables on an element towards the values passed to the returned function.
   Each value passes two easing steps in a row, so it starts as softly as it stops. ms: one per variable, higher = slower, softer. */
function easeVars(el, names, ms, onStep) {
  let target = names.map(() => 0), raf = 0, last = 0;
  const mid = [...target], pos = [...target];
  const step = (now) => {
    const dt = Math.min(50, Math.max(0, now - last));
    last = now;
    let moving = false;
    target.forEach((goal, i) => {
      const k = 1 - Math.exp(-dt / ms[i]);
      mid[i] += (goal - mid[i]) * k;
      pos[i] += (mid[i] - pos[i]) * k;
      if (Math.abs(goal - mid[i]) + Math.abs(goal - pos[i]) > 0.002) moving = true;
      else mid[i] = pos[i] = goal;
      el.style.setProperty(names[i], pos[i].toFixed(4));
    });
    if (onStep) onStep(pos);
    raf = moving ? requestAnimationFrame(step) : 0;
  };
  return (next) => {
    if (next.every((v, i) => v === target[i])) return;
    target = next;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  };
}

/* Ticket cards turn to face the pointer while it is over them; the demo popup follows it across the whole window
   (css/motion.css turns --mx/--my into the tilt). */
function initCardTilt() {
  document.querySelectorAll('.tier, .demo-card').forEach((card) => {
    const slot = card.closest('dialog') || card.parentElement; // stays still while the card moves; the dialog fills the window
    const ease = easeVars(card, ['--mx', '--my'], [130, 130]);
    slot.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || reducedMotion.matches) return;
      const r = slot.getBoundingClientRect();
      ease([clampUnit((e.clientX - r.left) / r.width * 2 - 1), clampUnit((e.clientY - r.top) / r.height * 2 - 1)]);
    });
    slot.addEventListener('pointerleave', () => ease([0, 0]));
    slot.addEventListener('close', () => ease([0, 0]));
  });
}

/* CTA buttons: react to the pointer as it comes close, fully once it is on the button. Eased values go to css/button.css:
   --mx/--my slide label and background apart, --glow is the strength of the underwater light, --over lets the 3D turn in on hover only. Nothing runs under reduced motion. */
function initButtons() {
  const NEAR_PX = 120;     // how far from the button's edge it starts to react
  const NEAR_SHIFT = 0.4;  // displacement just outside the edge, as a share of the hover displacement
  const NEAR_GLOW = 0.4;   // light just outside the edge, as a share of the hover light
  const EASE_MS = [110, 110, 160, 130]; // x, y, glow, over: higher = slower, softer
  let pointer = null;

  const updates = Array.from(document.querySelectorAll('.btn')).map((btn) => {
    const ease = easeVars(btn, ['--mx', '--my', '--glow', '--over'], EASE_MS, (pos) => btn.toggleAttribute('data-lit', pos[2] > 0));
    const aim = () => {
      let shift = 0, glow = 0, over = 0, x = 0, y = 0;
      const r = btn.getBoundingClientRect();
      const modal = document.querySelector('dialog[open]');
      if (pointer && r.width && (!modal || modal.contains(btn))) {
        const gap = Math.hypot(Math.max(r.left - pointer.x, 0, pointer.x - r.right), Math.max(r.top - pointer.y, 0, pointer.y - r.bottom));
        const t = Math.max(0, 1 - gap / NEAR_PX);
        const near = t * t * (3 - 2 * t);
        shift = gap ? near * NEAR_SHIFT : 1;
        glow = gap ? near * NEAR_GLOW : 1;
        over = gap ? 0 : 1;
        x = clampUnit((pointer.x - r.left) / r.width * 2 - 1);
        y = clampUnit((pointer.y - r.top) / r.height * 2 - 1);
      }
      if (btn.matches(':focus-visible')) glow = 1;
      ease([x * shift, y * shift, glow, over]);
    };
    btn.addEventListener('focus', aim);
    btn.addEventListener('blur', aim);
    return aim;
  });

  const update = () => { if (!reducedMotion.matches) updates.forEach((aim) => aim()); };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer = { x: e.clientX, y: e.clientY };
    update();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; update(); });
  window.addEventListener('scroll', () => { if (pointer) update(); }, { passive: true });
}

initButtons();
initCardTilt();
initDemoLinks();
initFocusScroll();
initNewsletter();
initWater();
new LandingMotion().start();

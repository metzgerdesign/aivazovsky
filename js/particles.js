/* Drifting particles in the teal panels and the footer, drawn on a canvas.
   They drift with the current in the same directions as the old CSS particles, with depth: far ones are smaller, fainter, slower and out of focus.
   Replaces the CSS particles (.uw-snow) only while it runs: without JS or under reduced motion those stay, still. */

const DENSITY = 3.2;   // particles per 100×100 layout units (the CSS pattern has about 3.1)
const SPEED = [2, 5]; // drift of the farthest and nearest particles, layout units a second
const SIZE = [1, 1.3]; // smallest and largest particle, as a share of the CSS dot size
const FAR_FADE = 0.7;  // opacity of the farthest (smallest) particles, as a share of their full opacity
const FOCUS = [0.55, 0.95]; // depth that is in focus drifts between these: 0 = farthest, 1 = nearest
const FOCUS_TIME = 40;      // seconds for the focus to go there and back
const BLUR = [0.4, 0]; // blur of the farthest and of the nearest particles, px
const FRAME_MS = 31;   // about 30 drawings a second
/* The six layers of the old CSS particles: opacity, how common (dots per 100×100 units) and drift direction
   in degrees (0 = right, 90 = straight down). The first three drifted down to the left, the last three down to the right. */
const KINDS = [
  { o: 0.5, share: 0.274, dir: 129 },
  { o: 0.3, share: 0.742, dir: 125 },
  { o: 0.42, share: 0.220, dir: 144 },
  { o: 0.385, share: 0.122, dir: 40 },
  { o: 0.175, share: 1.449, dir: 57 },
  { o: 0.245, share: 0.296, dir: 57 },
];
const TOTAL = KINDS.reduce((sum, k) => sum + k.share, 0);
const LEVELS = 8;      // blur steps drawn in advance
const pickKind = () => {
  let n = Math.random() * TOTAL;
  return KINDS.find((k) => (n -= k.share) < 0) || KINDS[0];
};

/* soft round dots, like the CSS ones: solid to 1px, fading out by 1.7px.
   Blur widens the dot and spreads its light, so a blurred dot is larger and dimmer, like an out-of-focus speck. */
function makeDot(ratio, blur) {
  const r = (1.7 + blur) * ratio, c = document.createElement('canvas');
  c.width = c.height = Math.ceil(r * 2) + 2;
  const g = c.getContext('2d'), m = c.width / 2;
  const grad = g.createRadialGradient(m, m, 0, m, m, r);
  const peak = 1.7 / (1.7 + blur);
  grad.addColorStop(0, `rgba(235,250,246,${peak})`);
  grad.addColorStop(Math.max(0, 1 - blur * 0.4) / (1.7 + blur), `rgba(235,250,246,${peak})`);
  grad.addColorStop(1, 'rgba(235,250,246,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

function createField(host) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  canvas.className = 'uw-dots';
  host.append(canvas);
  host.classList.add('uw-live');
  let w = 0, h = 0, unit = 1, ratio = 1, dots = [], sprites = [], time = Math.random() * FOCUS_TIME;

  const spawn = (x, y) => {
    const kind = pickKind();
    const near = Math.random();                             // depth: 0 = farthest, 1 = nearest
    return {
      x, y,
      a: kind.dir * Math.PI / 180,                          // heading: with the current
      v: SPEED[0] + near * (SPEED[1] - SPEED[0]),           // speed: farther = slower
      o: kind.o * (FAR_FADE + (1 - FAR_FADE) * near),       // opacity: farther = fainter
      z: SIZE[0] + near * (SIZE[1] - SIZE[0]),              // size: farther = smaller
      near,
    };
  };

  return {
    host,
    visible: false,
    resize() {
      w = host.clientWidth; h = host.clientHeight;
      unit = window.innerWidth <= 860 ? 1 : Math.max(0.75, window.innerWidth / 1375); // same as --u
      ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      sprites = BLUR.map((most) => Array.from({ length: LEVELS }, (_, i) => makeDot(ratio, most * i / (LEVELS - 1))));
      const want = Math.round((w / unit) * (h / unit) / 10000 * DENSITY);
      dots = dots.filter((d) => d.x < w && d.y < h).slice(0, want);
      while (dots.length < want) dots.push(spawn(Math.random() * w, Math.random() * h));
    },
    step(dt) {
      time += dt;
      const pad = 3;
      for (const d of dots) {
        const s = d.v * unit * dt;
        d.x += Math.cos(d.a) * s; d.y += Math.sin(d.a) * s;
        if (d.x < -pad) d.x += w + pad * 2; else if (d.x > w + pad) d.x -= w + pad * 2;
        if (d.y < -pad) d.y += h + pad * 2; else if (d.y > h + pad) d.y -= h + pad * 2;
      }
    },
    draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      /* the focus moves slowly back and forth; particles sharpen as it reaches their depth and blur as it leaves */
      const focus = FOCUS[0] + (FOCUS[1] - FOCUS[0]) * (0.5 - 0.5 * Math.cos(time / FOCUS_TIME * Math.PI * 2));
      for (const d of dots) {
        const off = d.near < focus ? (focus - d.near) / focus : (d.near - focus) / (1 - focus);
        const img = sprites[d.near < focus ? 0 : 1][Math.min(LEVELS - 1, Math.round(off * (LEVELS - 1)))];
        ctx.globalAlpha = d.o;
        const side = img.width * d.z;
        ctx.drawImage(img, d.x * ratio - side / 2, d.y * ratio - side / 2, side, side);
      }
    },
    stop() { canvas.remove(); host.classList.remove('uw-live'); },
  };
}

export function initParticles() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hosts = Array.from(document.querySelectorAll('.s2text > .uw, .footer > .uw'));
  let fields = [], raf = 0, last = 0;

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (now - last < FRAME_MS) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    fields.forEach((f) => { if (f.visible) { f.step(dt); f.draw(); } });
  };
  const update = () => {
    const run = fields.some((f) => f.visible);
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!run) { cancelAnimationFrame(raf); raf = 0; }
  };
  const find = (el) => fields.find((f) => f.host === el);
  const sizes = new ResizeObserver((entries) => entries.forEach((e) => { const f = find(e.target); if (f) { f.resize(); f.draw(); } }));
  const views = new IntersectionObserver((entries) => {
    entries.forEach((e) => { const f = find(e.target); if (f) f.visible = e.isIntersecting; });
    update();
  }, { rootMargin: '80px' });

  const start = () => {
    fields = hosts.map(createField).filter(Boolean);
    fields.forEach((f) => { f.resize(); f.draw(); sizes.observe(f.host); views.observe(f.host); });
  };
  const stop = () => {
    cancelAnimationFrame(raf); raf = 0;
    fields.forEach((f) => { sizes.unobserve(f.host); views.unobserve(f.host); f.stop(); });
    fields = [];
  };
  reduced.addEventListener('change', () => (reduced.matches ? stop() : start()));
  if (!reduced.matches) start();
}

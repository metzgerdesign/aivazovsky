/*
 * Scroll-linked motion for the landing page.
 *  - Reveals: elements with .rv get [data-shown] when they enter the viewport (animated in css/motion.css).
 *  - Parallax: [data-px="speed"] drifts with scroll; data-anchor="top" measures from the page top (hero).
 *  - Painting drift: img[data-pin] shifts inside its clipping frame.
 *  - Panel lift: [data-tilt="yaw"] panels land flat mid-screen and lift/tilt as they enter or leave.
 *  - Smooth wheel: mouse-wheel scrolling eases toward its target (trackpads/touch stay native).
 * Everything stops, and inline styles are cleared, while prefers-reduced-motion is on.
 */
export class LandingMotion {
start() {
if (window.matchMedia) {
this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
this.onMq = () => { if (this.mq.matches) this.stopPx(); else this.startPx(); };
this.mq.addEventListener('change', this.onMq);
if (!this.mq.matches) this.startPx();
}
if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
this.io = new IntersectionObserver((entries) => {
entries.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute('data-shown', ''); this.io.unobserve(e.target); } });
}, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.rv').forEach((el) => this.io.observe(el));
}
destroy() { if (this.io) this.io.disconnect(); this.stopPx(); if (this.mq) this.mq.removeEventListener('change', this.onMq); }
startPx() {
if (this.pxOn) return; this.pxOn = true;
this.floats = Array.from(document.querySelectorAll('[data-px]'));
this.pins = Array.from(document.querySelectorAll('img[data-pin]'));
this.pins.forEach((img) => { img.style.scale = '1.22'; });
this.tilts = Array.from(document.querySelectorAll('[data-tilt]'));
this.tilts.forEach((el) => { el._a = 0; el.parentElement.style.perspective = '1400px'; });
this.lastY = window.scrollY || 0; this.vel = 0; this.firstPx = true;
this.tick = () => { this.raf = 0; if (this.updatePx()) this.raf = requestAnimationFrame(this.tick); };
this.onScroll = () => { if (!this.raf) this.raf = requestAnimationFrame(this.tick); };
window.addEventListener('scroll', this.onScroll, { passive: true });
window.addEventListener('resize', this.onScroll);
this.startSmooth();
this.updatePx();
}
stopPx() {
if (!this.pxOn) return; this.pxOn = false;
window.removeEventListener('scroll', this.onScroll); window.removeEventListener('resize', this.onScroll);
this.stopSmooth();
if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
(this.floats || []).concat(this.pins || []).forEach((el) => { el.style.translate = ''; el.style.scale = ''; el._py = 0; });
(this.tilts || []).forEach((el) => { el.style.rotate = ''; el.style.scale = ''; el.style.boxShadow = ''; el._a = 0; el.parentElement.style.perspective = ''; });
}
startSmooth() {
if (this.smoothOn) return; this.smoothOn = true;
this.sTarget = window.scrollY || 0; this.sCur = this.sTarget; this.sAnim = false;
this.sStep = () => {
this.sCur += (this.sTarget - this.sCur) * 0.08;
if (Math.abs(this.sTarget - this.sCur) < 0.4) { this.sCur = this.sTarget; this.sAnim = false; }
window.scrollTo({ top: this.sCur, behavior: 'instant' });
if (this.sAnim) this.sRaf = requestAnimationFrame(this.sStep);
};
this.onWheel = (e) => {
if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
const vh = window.innerHeight || 800; const max = document.documentElement.scrollHeight - vh;
if (max <= 40) return;
e.preventDefault();
const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * vh : e.deltaY;
if (!this.sAnim) { this.sCur = window.scrollY || 0; this.sTarget = this.sCur; }
this.sTarget = Math.max(0, Math.min(max, this.sTarget + d));
if (!this.sAnim) { this.sAnim = true; this.sRaf = requestAnimationFrame(this.sStep); }
};
this.onNative = () => { if (!this.sAnim) this.sTarget = window.scrollY || 0; };
/* A key press or a focus jump scrolls natively: end the glide, or it would pull the page back */
this.endGlide = () => { if (this.sAnim) { cancelAnimationFrame(this.sRaf); this.sAnim = false; } };
window.addEventListener('keydown', this.endGlide, true);
window.addEventListener('focusin', this.endGlide);
window.addEventListener('wheel', this.onWheel, { passive: false });
window.addEventListener('scroll', this.onNative, { passive: true });
}
stopSmooth() {
if (!this.smoothOn) return; this.smoothOn = false;
window.removeEventListener('keydown', this.endGlide, true); window.removeEventListener('focusin', this.endGlide);
window.removeEventListener('wheel', this.onWheel); window.removeEventListener('scroll', this.onNative);
if (this.sRaf) cancelAnimationFrame(this.sRaf); this.sAnim = false;
}
updatePx() {
const vh = window.innerHeight || 800; const mid = vh / 2;
if (document.documentElement.scrollHeight <= vh + 40) { this.floats.concat(this.pins).forEach((el) => { el.style.translate = ''; el._py = 0; }); this.tilts.forEach((el) => { el.style.rotate = ''; el.style.scale = ''; el.style.boxShadow = ''; el._a = 0; }); return false; }
this.floats.forEach((el) => {
const sp = parseFloat(el.getAttribute('data-px')) || 0; let y;
if (el.getAttribute('data-anchor') === 'top') { y = (window.scrollY || 0) * sp; }
else { const r = el.getBoundingClientRect(); const c = r.top - (el._py || 0) + r.height / 2; y = -Math.max(-vh, Math.min(vh, c - mid)) * sp; }
el._py = y; el.style.translate = '0 ' + y.toFixed(1) + 'px';
});
this.pins.forEach((img) => {
const r = img.parentElement.getBoundingClientRect();
if (r.bottom < -200 || r.top > vh + 200) return;
let t = (r.top + r.height / 2 - mid) / (mid + r.height / 2); t = Math.max(-1, Math.min(1, t));
img.style.translate = '0 ' + (-t * r.height * 0.1).toFixed(1) + 'px';
});
const sy = window.scrollY || 0;
this.vel += ((sy - this.lastY) - this.vel) * 0.25; this.lastY = sy;
const kick = Math.max(-5, Math.min(5, this.vel * 0.12));
let moving = Math.abs(this.vel) > 0.05;
this.tilts.forEach((el) => {
const r = el.getBoundingClientRect();
if (r.bottom < -300 || r.top > vh + 300) return;
let lift;
if (el.getAttribute('data-anchor') === 'top') { lift = Math.min(sy / (vh * 0.8), 1); }
else {
const c = r.top + r.height / 2;
const below = (c - vh * 0.6) / (vh * 0.4 + r.height / 2);
const above = (vh * 0.35 - c) / (vh * 0.35 + r.height / 2);
lift = Math.max(0, Math.min(1, Math.max(below, above)));
}
lift = lift * lift * (3 - 2 * lift);
const target = lift;
el._a = this.firstPx ? target : el._a + (target - el._a) * 0.09;
if (Math.abs(target - el._a) > 0.002) moving = true;
const e = el._a; const ay = parseFloat(el.getAttribute('data-tilt')) || 0;
const ang = e * (14 + kick * 0.6);
el._ty = 0;
if (e < 0.002) { el.style.rotate = ''; el.style.scale = ''; el.style.boxShadow = ''; return; }
el.style.rotate = '1 ' + ay + ' 0 ' + ang.toFixed(2) + 'deg';
el.style.scale = (1 + e * 0.07).toFixed(4);
el.style.boxShadow = '0 ' + (8 + e * 46).toFixed(0) + 'px ' + (14 + e * 70).toFixed(0) + 'px rgba(16, 52, 61, ' + (e * 0.32).toFixed(3) + ')';
});
this.firstPx = false;
if (!moving) this.vel = 0;
return moving;
}
}

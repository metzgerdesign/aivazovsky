import { LandingMotion } from './motion.js';

/* Ticket cards: one selected at a time; the selected card shows its "Buy ticket" link. */
function initTickets() {
  const cards = Array.from(document.querySelectorAll('.tier'));
  cards.forEach((card) => {
    const btn = card.querySelector('.tierbtn');
    btn.addEventListener('click', () => {
      cards.forEach((c) => {
        const on = c === card;
        c.classList.toggle('tier-on', on);
        c.querySelector('.tierbtn').setAttribute('aria-checked', on ? 'true' : 'false');
      });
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

initTickets();
initDemoLinks();
initNewsletter();
new LandingMotion().start();

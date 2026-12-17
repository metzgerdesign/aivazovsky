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

initTickets();
initDemoLinks();
initNewsletter();
new LandingMotion().start();

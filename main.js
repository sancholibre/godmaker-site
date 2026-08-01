// THE GODMAKER PROJECT — motion layer
// Progressive enhancement: without JS (or with reduced motion) everything stays visible.
// Perf rules: animate transform/opacity only; Lenis and GSAP share one ticker.

document.documentElement.classList.add('js');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- scroll reveals ---
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
  }
}, { threshold: 0.18 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// --- the book gate ---
// The address goes to the one emails table on deaconsantiago.com (the only
// cross-origin fetch on this site; that endpoint allowlists this origin). The
// download itself is a plain navigation to the attachment endpoint — no CORS
// involved, the page stays put and the PDF saves.
(() => {
  const form = document.getElementById('book-gate');
  if (!form) return;
  const open = document.getElementById('gate-open');
  const note = document.getElementById('gate-note');
  const input = document.getElementById('gate-email');
  const submit = document.getElementById('gate-submit');

  const API = 'https://deaconsantiago.com/api/subscribe';
  const BOOK = 'https://deaconsantiago.com/api/download/godmaker';
  const KEY = 'gm:book-unlocked';

  // Safari private mode throws on localStorage access; the gate still works
  // for the session either way.
  const remember = () => { try { localStorage.setItem(KEY, 'true'); } catch {} };
  const remembered = () => { try { return localStorage.getItem(KEY) === 'true'; } catch { return false; } };

  // A returning reader gets the shelf, not the form. No auto-download —
  // they asked for the page, not the file.
  if (remembered()) {
    form.hidden = true;
    open.hidden = false;
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const email = input.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      note.textContent = 'That address doesn’t look right. Check it over.';
      return;
    }

    submit.disabled = true;
    note.textContent = '';
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'godmaker' }),
      });
      if (!res.ok) throw new Error('subscribe failed');

      remember();
      // One swoop: the download starts now, on the same click that gave the
      // address. Attachment response, so this navigation never leaves the page.
      window.location.assign(BOOK);
      form.hidden = true;
      open.hidden = false;
    } catch {
      note.textContent = 'That didn’t go through. Try again in a moment.';
      submit.disabled = false;
    }
  });
})();

// --- smooth scroll + shrine choreography ---
window.addEventListener('load', () => {
  if (reduced) return;

  let lenis = null;

  if (window.Lenis && window.gsap) {
    lenis = new Lenis({ lerp: 0.14 });
    // single ticker: GSAP drives Lenis, Lenis updates ScrollTrigger
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  }

  // anchor links (through Lenis when present, native otherwise)
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (ev) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      ev.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.2 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('.shrine').forEach(shrine => {
      const doll = shrine.querySelector('.doll');
      const name = shrine.querySelector('.shrine-name span');

      // doll parallax — transform only, on a plain image layer
      gsap.fromTo(doll,
        { yPercent: 5 },
        {
          yPercent: -5, ease: 'none',
          scrollTrigger: { trigger: shrine, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        }
      );

      // name rises and fades in — transform/opacity only (never letter-spacing:
      // that forces text re-layout every frame)
      gsap.fromTo(name,
        { yPercent: 12, opacity: 0.25 },
        {
          yPercent: 0, opacity: 0.9, ease: 'none',
          scrollTrigger: { trigger: shrine, start: 'top 90%', end: 'center center', scrub: 0.5 }
        }
      );
    });

    // masthead halo drifts up as you leave
    gsap.to('.masthead-halo', {
      y: -120, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.masthead', start: 'center center', end: 'bottom top', scrub: true }
    });
  }
});

// THE GODMAKER PROJECT — motion layer
// Progressive enhancement: without JS (or with reduced motion) everything stays visible.

document.documentElement.classList.add('js');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- scroll reveals ---
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
  }
}, { threshold: 0.18 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// --- smooth scroll + shrine choreography ---
window.addEventListener('load', () => {
  if (reduced) return;

  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.09 });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);

    // anchor links through Lenis
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (ev) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        ev.preventDefault();
        lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      });
    });
  }

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('.shrine').forEach(shrine => {
      const doll = shrine.querySelector('.doll');
      const name = shrine.querySelector('.shrine-name span');

      gsap.fromTo(doll,
        { y: '6%' },
        {
          y: '-6%', ease: 'none',
          scrollTrigger: { trigger: shrine, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
        }
      );

      gsap.fromTo(name,
        { letterSpacing: '0.14em', opacity: 0.4 },
        {
          letterSpacing: '0.03em', opacity: 0.9, ease: 'none',
          scrollTrigger: { trigger: shrine, start: 'top 85%', end: 'center center', scrub: 0.6 }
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

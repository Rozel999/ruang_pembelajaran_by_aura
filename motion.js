(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll(
    '.section-heading, .objective-card, .intro-band, .material-card, .science-note, .quiz-card, .group-card, .rules-card, .timer-card, .scoreboard-card, .reflection-choice, .closing'
  );

  if (reduceMotion || !('IntersectionObserver' in window)) return;

  document.body.classList.add('motion-ready');
  targets.forEach((target, index) => {
    target.classList.add('reveal-on-scroll');
    if (target.matches('.objective-card, .material-card, .group-card, .reflection-choice')) {
      target.style.transitionDelay = `${(index % 3) * 75}ms`;
    }
  });

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' });

  targets.forEach(target => observer.observe(target));
})();

document.querySelectorAll('.diagram-view-toggle').forEach(button => {
  button.addEventListener('click', () => {
    const frame = button.closest('.diagram-frame');
    const active = frame.classList.toggle('is-3d');
    button.setAttribute('aria-pressed', String(active));
    button.innerHTML = active
      ? 'Return to flat view · Kembali <span aria-hidden="true">↺</span>'
      : 'Explore in 3D · Jelajahi 3D <span aria-hidden="true">✦</span>';
  });
});

(() => {
  const main = document.querySelector('main');
  if (!main) return;
  const pages = [...main.querySelectorAll(':scope > section')];
  if (!pages.length) return;

  pages.forEach(section => {
    if (section.querySelector('.bio-backdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.className = 'bio-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML = '<svg viewBox="0 0 160 420" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3"><path d="M42 12C134 65 26 112 118 166S26 266 118 318 42 365 42 408"/><path d="M118 12C26 65 134 112 42 166S134 266 42 318 118 365 118 408"/><path d="M55 40h50M45 82h70M46 124h68M55 166h50M45 208h70M46 250h68M55 292h50M45 334h70M50 376h60"/></g><g fill="currentColor"><circle cx="127" cy="75" r="7"/><circle cx="30" cy="226" r="9"/><circle cx="128" cy="345" r="6"/></g></svg><span class="bio-cell-orb"></span>';
    section.prepend(backdrop);
  });

  document.body.classList.add('deck-mode');
  const controls = document.createElement('nav');
  controls.className = 'page-controls';
  controls.setAttribute('aria-label', 'Navigasi halaman pembelajaran');
  controls.innerHTML = '<button type="button" class="page-button page-previous" aria-label="Halaman sebelumnya">←</button><span class="page-indicator" aria-live="polite"><strong id="page-current">01</strong><i></i><span id="page-total">09</span></span><button type="button" class="page-button page-next" aria-label="Halaman berikutnya">→</button>';
  document.body.append(controls);
  const current = controls.querySelector('#page-current');
  const previous = controls.querySelector('.page-previous');
  const next = controls.querySelector('.page-next');
  let activeIndex = 0;

  function render(index) {
    activeIndex = Math.max(0, Math.min(pages.length - 1, index));
    const page = pages[activeIndex];
    pages.forEach(section => section.classList.toggle('deck-active', section === page));
    page.classList.remove('page-entered');
    void page.offsetWidth;
    page.classList.add('page-entered');
    page.scrollTop = 0;
    current.textContent = String(activeIndex + 1).padStart(2, '0');
    previous.disabled = activeIndex === 0;
    next.disabled = activeIndex === pages.length - 1;
  }

  controls.querySelector('#page-total').textContent = String(pages.length).padStart(2, '0');
  previous.addEventListener('click', () => render(activeIndex - 1));
  next.addEventListener('click', () => render(activeIndex + 1));

  // The active lesson can scroll internally; the outer page deck never scrolls.
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    const hash = link.getAttribute('href');
    const index = pages.findIndex(page => page.id === hash.slice(1));
    if (index < 0) return;
    event.preventDefault();
    history.replaceState(null, '', hash);
    render(index);
  }));
  const initialIndex = pages.findIndex(page => page.id === location.hash.slice(1));
  render(initialIndex >= 0 ? initialIndex : 0);
})();

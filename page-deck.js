(() => {
  const main = document.querySelector('main');
  if (!main) return;
  const materialSection = main.querySelector('#materi');
  const processCard = materialSection?.querySelector('.process-card');
  if (materialSection && processCard && !main.querySelector('#proses')) {
    const processPage = document.createElement('section');
    processPage.id = 'proses';
    processPage.className = 'process-page';
    processPage.setAttribute('aria-label', 'Proses reproduksi manusia');
    processPage.append(processCard);
    materialSection.after(processPage);
  }
  const pages = [...main.querySelectorAll(':scope > section')];
  if (!pages.length) return;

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

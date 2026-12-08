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
      ? '3D effect on · Efek 3D aktif <span aria-hidden="true">↺</span>'
      : 'Tap for 3D · Ketuk untuk 3D <span aria-hidden="true">✦</span>';
  });
});

const organPositions = {
  'male-card': [[57,69],[59,75],[64,73],[63,34],[83,25],[86,37],[57,53],[30,49]],
  'female-card': [[29,49],[50,31],[50,51],[50,55],[50,70],[50,86]]
};

document.querySelectorAll('.material-card').forEach(card => {
  const positions = organPositions[card.classList.contains('male-card') ? 'male-card' : 'female-card'];
  if (!positions) return;
  const stage = card.querySelector('.diagram-stage');
  const hotspotLayer = card.querySelector('.diagram-hotspots');
  const list = card.querySelector('.organ-list');
  const explorer = card.querySelector('.organ-explorer');
  if (!stage || !hotspotLayer || !list || !explorer) return;
  const heading = explorer.querySelector('strong');
  const description = explorer.querySelector('.organ-detail');
  const originalItems = [...list.children];

  function selectOrgan(index) {
    const name = originalItems[index].querySelector('strong').textContent;
    const info = originalItems[index].querySelector('span');
    heading.textContent = name;
    description.innerHTML = info.innerHTML;
    stage.style.setProperty('--focus-x', `${positions[index][0]}%`);
    stage.style.setProperty('--focus-y', `${positions[index][1]}%`);
    stage.classList.remove('is-focused');
    void stage.offsetWidth;
    stage.classList.add('is-focused');
    list.querySelectorAll('.organ-part-button').forEach((button, buttonIndex) => {
      const selected = buttonIndex === index;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    hotspotLayer.querySelectorAll('.organ-hotspot').forEach((button, buttonIndex) => {
      const selected = buttonIndex === index;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  originalItems.forEach((item, index) => {
    const name = item.querySelector('strong').textContent;
    const partButton = document.createElement('button');
    partButton.type = 'button';
    partButton.className = 'organ-part-button';
    partButton.setAttribute('aria-pressed', 'false');
    const number = document.createElement('span');
    number.className = 'organ-part-number';
    number.textContent = String(index + 1).padStart(2, '0');
    const copy = document.createElement('span');
    copy.className = 'organ-part-copy';
    copy.append(item.querySelector('strong').cloneNode(true), item.querySelector('span').cloneNode(true));
    partButton.append(number, copy);
    partButton.addEventListener('click', () => selectOrgan(index));
    item.replaceWith(partButton);

    const [x, y] = positions[index];
    const hotspot = document.createElement('button');
    hotspot.type = 'button';
    hotspot.className = 'organ-hotspot';
    hotspot.style.left = `${x}%`;
    hotspot.style.top = `${y}%`;
    hotspot.setAttribute('aria-label', `Show ${name}`);
    hotspot.setAttribute('aria-pressed', 'false');
    hotspot.textContent = String(index + 1);
    hotspot.addEventListener('click', () => selectOrgan(index));
    hotspotLayer.append(hotspot);
  });
  selectOrgan(0);
});

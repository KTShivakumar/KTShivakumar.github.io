(() => {
  const certificate = document.querySelector('.cert');
  const dialog = document.querySelector('.certificate-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    certificate.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const preview = dialog.querySelector('img');
      if (!preview.hasAttribute('src')) preview.src = certificate.href;
      dialog.showModal();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('button')) dialog.close();
    });
    dialog.addEventListener('close', () => certificate.focus({preventScroll: true}));
  }

  const progress = document.querySelector('.read-progress');
  let previousY = window.scrollY;
  let direction = 1;
  let updating = false;
  function updateScroll() {
    const y = window.scrollY;
    if (y !== previousY) direction = y > previousY ? 1 : -1;
    previousY = y;
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = distance > 0 ? Math.max(0, Math.min(1, y / distance)) : 0;
    progress.style.transform = 'scaleX(' + fraction + ')';
    updating = false;
  }
  function schedule() {
    if (!updating) {
      updating = true;
      requestAnimationFrame(updateScroll);
    }
  }
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  updateScroll();

  if (!('IntersectionObserver' in window)) return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const blocks = [...document.querySelectorAll('h1 > span,h2,h3,.intro,.case > p,.college-copy,.metric > span')];
  const contents = new Map();
  let observer;
  function configureMotion() {
    if (observer) observer.disconnect();
    for (const [element, original] of contents) {
      element.classList.remove('replaying');
      element.textContent = original;
    }
    contents.clear();
    if (preference.matches) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.style.setProperty('--enter-y', direction > 0 ? '12px' : '-12px');
          el.classList.add('replaying');
        } else {
          el.classList.remove('replaying');
        }
      }
    }, {threshold: 0});
    for (const el of blocks) {
      if (el.childElementCount) continue;
      const original = el.textContent;
      contents.set(el, original);
      let index = 0;
      const fragment = document.createDocumentFragment();
      for (const piece of original.split(/(\s+)/)) {
        if (!piece.trim()) {
          fragment.append(piece);
          continue;
        }
        const word = document.createElement('i');
        word.className = 'motion-word';
        word.style.setProperty('--delay', Math.min(420, index++ * 50) + 'ms');
        word.textContent = piece;
        fragment.append(word);
      }
      el.replaceChildren(fragment);
      observer.observe(el);
    }
  }
  configureMotion();
  preference.addEventListener?.('change', configureMotion);
})();

/* Shared portfolio navigation and progressive, one-shot reveals. */
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav');
  if (toggle && nav) {
    const label = toggle.querySelector('.menu-label');
    const mobile = window.matchMedia('(max-width:760px)');
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    function setMenu(open) {
      open = mobile.matches && open;
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Close' : 'Menu';
      nav.inert = mobile.matches && !open;
    }
    setMenu(false);
    toggle.addEventListener('click', () => setMenu(!isOpen()));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (isOpen() && !toggle.contains(event.target) && !nav.contains(event.target)) setMenu(false);
    });
    if (mobile.addEventListener) mobile.addEventListener('change', () => setMenu(false));
    else mobile.addListener(() => setMenu(false));
  }
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = document.querySelectorAll('.section-rule, .section-head, .career-panel .job, .contact h2, .case-page .case-section h2');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('motion-reveal');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
  let jobIndex = 0;
  targets.forEach(target => {
    if (target.matches('.career-panel .job')) {
      target.style.setProperty('--reveal-delay', (jobIndex++ % 3) * 60 + 'ms');
    } else if (target.matches('.section-head')) {
      target.style.setProperty('--reveal-delay', '50ms');
    }
    // Never hide initial content, or animate content that is already visible.
    if (target.getBoundingClientRect().top >= window.innerHeight) observer.observe(target);
  });
})();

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
  const lead = 72;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('motion-reveal');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px ' + lead + 'px 0px', threshold: 0 });
  let jobIndex = 0;
  const armed = [];
  targets.forEach(target => {
    const delay = target.matches('.career-panel .job') ? (jobIndex++ % 3) * 60 : target.matches('.section-head') ? 40 : 0;
    // Leave content near the initial viewport, or already visible, untouched.
    if (target.getBoundingClientRect().top <= window.innerHeight + lead + 48) return;
    target.style.setProperty('--reveal-delay', delay + 'ms');
    target.classList.add('motion-armed');
    armed.push(target);
  });
  // Commit the initial style before observation so Safari transitions from
  // the prepared state, not from content which has already painted.
  if (armed.length) {
    void document.documentElement.offsetHeight;
    armed.forEach(target => observer.observe(target));
  }
  // Restore hidden elements before browser history restores a scroll position.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    armed.forEach(target => {
      if (target.getBoundingClientRect().top < window.innerHeight + lead) {
        target.classList.remove('motion-armed');
        observer.unobserve(target);
      }
    });
  });
})();

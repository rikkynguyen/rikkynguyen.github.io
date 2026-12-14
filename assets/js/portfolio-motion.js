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


/* Shared case-study image lightbox. Independent of motion preferences. */
(() => {
  const items = [...document.querySelectorAll('.case-page .case-section img[alt]:not([alt=""]), .case-page .showcase-preview img, .case-page .case-gallery > img, .case-page .bf-hero img, .case-page .bankon-original')].filter(i=>!i.closest('a,button') && i.getAttribute('src'));
  if (!items.length || !window.HTMLDialogElement) return;
  const css = document.createElement('style');
  css.textContent = `
    .case-page img[data-lightbox]{cursor:zoom-in}
    .case-page img[data-lightbox]:focus-visible{outline:3px solid var(--blue,#2447f5);outline-offset:4px}
    html.lb-open,html.lb-open body{overflow:hidden}
    dialog.portfolio-lightbox{position:fixed;inset:0;margin:0;padding:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;border:0;box-shadow:none;background:#17191f;color:#fff;overflow:hidden}
    dialog.portfolio-lightbox[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
    .portfolio-lightbox::backdrop{background:#17191f}
    .lb-bar,.lb-footer{display:flex;align-items:center;gap:8px;padding:12px clamp(12px,3vw,32px);font:14px/1.4 Inter,Arial,sans-serif}
    .lb-bar{padding-top:max(12px,env(safe-area-inset-top));border-bottom:1px solid #ffffff20}
    .lb-footer{padding-bottom:max(12px,env(safe-area-inset-bottom));border-top:1px solid #ffffff20}
    .lb-count{margin-right:auto;color:#d1d3da;white-space:nowrap}
    .portfolio-lightbox button{display:grid;place-items:center;flex:none;min-width:44px;height:44px;border:1px solid #ffffff38;border-radius:8px;color:#fff;background:transparent;cursor:pointer;padding:0 10px;font:18px/1 Arial,sans-serif}
    .portfolio-lightbox button:hover{background:#ffffff16}
    .portfolio-lightbox button:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .portfolio-lightbox button:disabled{opacity:.35;cursor:default}
    .lb-stage{overflow:auto;overscroll-behavior:contain;display:flex;min-height:0;padding:16px}
    .lb-stage img{display:block;flex:none;margin:auto;max-width:none;max-height:none;height:auto;object-fit:contain;border-radius:4px;cursor:zoom-in;user-select:none;-webkit-user-drag:none}
    .lb-stage.zoomed img{cursor:zoom-out}
    .lb-title{flex:1;min-width:0;text-align:center;color:#e3e5eb;overflow-wrap:anywhere}
    @media(max-width:520px){.lb-stage{padding:8px}.lb-bar,.lb-footer{gap:6px}.lb-title{font-size:12px}}
  `;
  document.head.append(css);
  const dialog=document.createElement('dialog');
  dialog.className='portfolio-lightbox';
  dialog.setAttribute('aria-label','Showcase image viewer');
  dialog.innerHTML='<div class="lb-bar"><span class="lb-count" aria-live="polite"></span><button type="button" data-lb="out" aria-label="Zoom out">−</button><button type="button" data-lb="fit" aria-label="Fit to screen">Fit</button><button type="button" data-lb="in" aria-label="Zoom in">+</button><button type="button" data-lb="close" aria-label="Close viewer" autofocus>×</button></div><div class="lb-stage"><img alt="" draggable="false"></div><div class="lb-footer"><button type="button" data-lb="prev" aria-label="Previous image">‹</button><span class="lb-title"></span><button type="button" data-lb="next" aria-label="Next image">›</button></div>';
  document.body.append(dialog);
  const stage=dialog.querySelector('.lb-stage'), full=stage.querySelector('img');
  const button=a=>dialog.querySelector('[data-lb="'+a+'"]');
  let index=0,scale=1,opener=null,scrollY=0,token=0;
  function zoom(value){
    scale=Math.max(1,Math.min(4,value));
    if(full.naturalWidth && full.naturalHeight){
      const pad=getComputedStyle(stage);
      const w=stage.clientWidth-parseFloat(pad.paddingLeft)-parseFloat(pad.paddingRight);
      const h=stage.clientHeight-parseFloat(pad.paddingTop)-parseFloat(pad.paddingBottom);
      const ratio=Math.min(w/full.naturalWidth,h/full.naturalHeight,1);
      full.style.width=Math.max(1,Math.round(full.naturalWidth*ratio*scale))+'px';
      full.style.height=Math.max(1,Math.round(full.naturalHeight*ratio*scale))+'px';
    }
    stage.classList.toggle('zoomed',scale>1);
    stage.scrollTop=0;stage.scrollLeft=0;
    button('out').disabled=scale===1;button('in').disabled=scale===4||!full.naturalWidth;
    button('fit').textContent=scale===1?'Fit':Math.round(scale*100)+'%';
  }
  function show(i){
    index=i;const item=items[i],current=++token;
    const title=item.closest('.showcase-item')?.querySelector('.showcase-title')?.textContent.trim()||item.alt||'Showcase image';
    full.alt=title;dialog.querySelector('.lb-title').textContent=title;
    dialog.querySelector('.lb-count').textContent=(i+1)+' / '+items.length;
    button('prev').disabled=i===0;button('next').disabled=i===items.length-1;
    full.style.width='1px';full.style.height='1px';full.onload=()=>{if(current===token)zoom(1)};
    full.onerror=()=>{if(current===token){dialog.querySelector('.lb-title').textContent='Image unavailable';button('in').disabled=true}};
    full.src=item.dataset.fullSrc||item.currentSrc||item.src;
    zoom(1);
  }
  function open(i){
    if(dialog.open)return;
    opener=items[i];scrollY=window.scrollY;
    document.documentElement.classList.add('lb-open');
    dialog.showModal();show(i);button('close').focus();
  }
  items.forEach((img,i)=>{
    img.dataset.lightbox='';img.tabIndex=0;img.setAttribute('role','button');
    img.setAttribute('aria-label','Enlarge '+(img.alt||'showcase image'));img.setAttribute('aria-haspopup','dialog');
    img.addEventListener('click',()=>open(i));
    img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i)}});
  });
  dialog.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.lb;
    if(action==='close'||e.target===stage){dialog.close();return}
    if(action==='prev'&&index>0)show(index-1);
    if(action==='next'&&index<items.length-1)show(index+1);
    if(action==='fit')zoom(1);
    if(action==='in')zoom(scale===1?2:scale+0.5);
    if(action==='out')zoom(scale-0.5);
    if(e.target===full)zoom(scale===1?2:1);
  });
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'&&scale===1&&index>0){e.preventDefault();show(index-1)}
    if(e.key==='ArrowRight'&&scale===1&&index<items.length-1){e.preventDefault();show(index+1)}
    if(e.key==='+'||e.key==='='){e.preventDefault();zoom(scale===1?2:scale+0.5)}
    if(e.key==='-'){e.preventDefault();zoom(scale-0.5)}
  });
  dialog.addEventListener('close',()=>{
    token++;full.onload=null;full.onerror=null;full.removeAttribute('src');
    document.documentElement.classList.remove('lb-open');
    if(opener){opener.focus({preventScroll:true});if(window.scrollY!==scrollY)window.scrollTo({top:scrollY,behavior:'instant'});opener=null}
  });
  window.addEventListener('resize',()=>{if(dialog.open)zoom(scale)});
})();

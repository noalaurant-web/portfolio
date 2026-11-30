/* Menu mobile : bouton burger + panneau plein écran, construit à partir des liens de .nav__links.
   Autonome (styles injectés ici), visible seulement sous 900 px, là où .nav__links est masqué. */
(() => {
  const header = document.querySelector('header.nav');
  const links = header && header.querySelector('.nav__links');
  if (!links) return;
  const EIO = 'cubic-bezier(.65, 0, .35, 1)';

  const css = `
  .mm-btn, .mm { display: none; }
  @media (max-width: 900px) {
    .mm-btn { display: inline-grid; place-items: center; flex: none; width: 42px; height: 42px; border-radius: 50%; border: 1px solid var(--line, rgba(255,255,255,.1)); background: rgba(18, 18, 20, .6); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); cursor: pointer; padding: 0; }
    .mm-btn span { position: relative; display: block; width: 16px; height: 10px; }
    .mm-btn span::before, .mm-btn span::after { content: ''; position: absolute; left: 0; right: 0; height: 1.6px; border-radius: 2px; background: var(--fg, #f3f0ea); transition: transform .5s ${EIO}, top .5s ${EIO}; }
    .mm-btn span::before { top: 1px; } .mm-btn span::after { top: 7.4px; }
    .mm-open .mm-btn span::before { top: 4.2px; transform: rotate(45deg); }
    .mm-open .mm-btn span::after { top: 4.2px; transform: rotate(-45deg); }
    .mm-right { display: flex; align-items: center; gap: 8px; }
    .mm { display: flex; position: fixed; inset: 0; z-index: 49; flex-direction: column; justify-content: center; gap: 28px; padding: 96px var(--pad, 20px) 40px; background: rgba(9, 9, 10, .97); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); opacity: 0; visibility: hidden; transition: opacity .55s ${EIO}, visibility 0s linear .55s; }
    .mm-open .mm { opacity: 1; visibility: visible; transition: opacity .55s ${EIO}, visibility 0s; }
    .mm__list { display: flex; flex-direction: column; gap: 4px; }
    .mm__list a { display: flex; align-items: baseline; gap: 14px; font-family: var(--display, Impact, sans-serif); text-transform: uppercase; font-size: clamp(38px, 11vw, 58px); line-height: 1.08; color: var(--fg, #f3f0ea); opacity: 0; transform: translateY(24px); transition: opacity .6s ${EIO}, transform .6s ${EIO}, color .3s ${EIO}; }
    .mm__list a small { font-family: var(--mono, monospace); font-size: 11px; color: var(--mute, #8d8c88); letter-spacing: .08em; }
    .mm__list a.is-on, .mm__list a:active { color: var(--accent, #ff2b2b); }
    .mm-open .mm__list a { opacity: 1; transform: none; }
    .mm__cta { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 500; padding: 14px 20px; border-radius: 999px; background: var(--accent, #ff2b2b); color: var(--ink, #09090a); opacity: 0; transform: translateY(24px); transition: opacity .6s ${EIO}, transform .6s ${EIO}; }
    .mm-open .mm__cta { opacity: 1; transform: none; }
    .mm-open body, html.mm-open { overflow: hidden; }
  }
  @media (max-width: 560px) { header.nav > .mm-right > .nav__cta { display: none; } }
  @media (prefers-reduced-motion: reduce) { .mm, .mm__list a, .mm__cta, .mm-btn span::before, .mm-btn span::after { transition: none !important; } }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // bouton : dans .nav__right s'il existe, sinon groupé avec le bouton d'appel à droite
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mm-btn';
  btn.setAttribute('aria-label', 'Ouvrir le menu'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mm');
  btn.innerHTML = '<span aria-hidden="true"></span>';
  let right = header.querySelector('.nav__right');
  if (!right) {
    right = document.createElement('div'); right.className = 'mm-right';
    const cta = header.querySelector(':scope > .nav__cta');
    header.appendChild(right); if (cta) right.appendChild(cta);
  }
  right.appendChild(btn);

  // panneau
  const panel = document.createElement('nav');
  panel.className = 'mm'; panel.id = 'mm'; panel.setAttribute('aria-label', 'Menu');
  const list = document.createElement('div'); list.className = 'mm__list';
  [...links.querySelectorAll('a')].forEach((a, i) => {
    const l = document.createElement('a');
    l.href = a.getAttribute('href');
    if (a.classList.contains('is-on')) { l.className = 'is-on'; l.setAttribute('aria-current', 'page'); }
    l.innerHTML = `<small>0${i + 1}</small>${a.textContent.trim()}`;
    l.style.transitionDelay = `${.08 + i * .05}s`;
    list.appendChild(l);
  });
  panel.appendChild(list);
  const wa = header.querySelector('.nav__cta');
  if (wa) {
    const c = document.createElement('a');
    c.className = 'mm__cta'; c.href = wa.getAttribute('href'); c.target = '_blank'; c.rel = 'noopener';
    c.textContent = 'Demander un devis ↗';
    c.style.transitionDelay = `${.08 + list.children.length * .05}s`;
    panel.appendChild(c);
  }
  header.after(panel);

  const root = document.documentElement;
  const set = (open) => {
    root.classList.toggle('mm-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  btn.addEventListener('click', () => set(!root.classList.contains('mm-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) set(false); });

  // liens : on ferme, puis on suit le lien (défilement doux pour les ancres de la page)
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => {
    const href = a.getAttribute('href') || '';
    set(false);
    if (href.startsWith('#') && href.length > 1) {
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); setTimeout(() => { el.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', href); }, 80); }
    }
  }));
})();

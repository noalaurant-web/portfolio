(() => {
  // apparition douce au défilement
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach((el) => io.observe(el));

  // vidéos muettes : lecture seulement quand elles sont visibles
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { v.play().catch(() => {}); } else if (!v.dataset.keep) { v.pause(); }
  }), { threshold: .25 });
  document.querySelectorAll('video[data-auto]').forEach((v) => vio.observe(v));

  // tuto : bouton son
  document.querySelectorAll('[data-sound]').forEach((b) => {
    const v = document.getElementById(b.dataset.sound);
    b.addEventListener('click', () => {
      v.muted = !v.muted;
      if (!v.muted) { v.currentTime = 0; v.play().catch(() => {}); v.dataset.keep = '1'; }
      b.textContent = v.muted ? '🔇 Activer le son' : '🔊 Couper le son';
    });
  });

  // blocs de prompt : copier + déplier
  document.querySelectorAll('.pr').forEach((pr) => {
    const pre = pr.querySelector('pre');
    const code = pr.querySelector('.pr__code');
    if (pre.scrollHeight < 300) pr.classList.add('pr--short');
    const copy = pr.querySelector('.pr__copy');
    copy.addEventListener('click', async () => {
      const txt = pre.innerText;
      try { await navigator.clipboard.writeText(txt); }
      catch { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
      copy.classList.add('is-ok'); copy.textContent = 'Copié ✓';
      setTimeout(() => { copy.classList.remove('is-ok'); copy.textContent = 'Copier'; }, 1800);
    });
    const more = pr.querySelector('.pr__more');
    more.addEventListener('click', () => {
      code.style.setProperty('--h', (pre.scrollHeight + 20) + 'px');
      const open = pr.classList.toggle('is-open');
      more.textContent = open ? 'Replier ↑' : 'Voir le prompt complet ↓';
    });
  });
})();

// bouton magnétique : suit doucement la souris, revient en ease in-out
(() => {
  if (matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-mag]').forEach((b) => {
    const zone = b.parentElement, K = .35, MAX = 22;
    zone.addEventListener('mousemove', (e) => {
      const r = zone.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * K, dy = (e.clientY - (r.top + r.height / 2)) * K;
      b.classList.add('is-mag');
      b.style.setProperty('--mx', Math.max(-MAX, Math.min(MAX, dx)) + 'px');
      b.style.setProperty('--my', Math.max(-MAX, Math.min(MAX, dy)) + 'px');
    });
    zone.addEventListener('mouseleave', () => {
      b.classList.remove('is-mag');
      b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px');
    });
  });
})();

// bouton flottant : apparaît quand le bouton du haut sort de l'écran, s'efface sur le bloc final
(() => {
  const fl = document.querySelector('[data-float]');
  if (!fl) return;
  const btns = [...document.querySelectorAll('.hf-wrap:not(.hf-wrap--float)')];
  const seen = new Set();
  const upd = () => {
    const on = seen.size === 0 && scrollY > 200;
    fl.classList.toggle('is-on', on);
    fl.setAttribute('aria-hidden', on ? 'false' : 'true');
    fl.querySelector('a').tabIndex = on ? 0 : -1;
  };
  const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); upd(); });
  btns.forEach((b) => io.observe(b));
  addEventListener('scroll', upd, { passive: true });
})();

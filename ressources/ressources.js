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

/* lliscador.js — notícies en fila lliscant (de la més recent a la més antiga).
   Sense JS ja es pot lliscar amb el dit o el trackpad; aquí hi afegim les fletxes. */
for (const el of document.querySelectorAll('[data-lliscador]')) {
  const fila = el.querySelector('.noticies');
  const controls = el.querySelector('.lliscador__controls');
  const [enrere, endavant] = controls.querySelectorAll('button');
  const pas = () => {
    const li = fila.querySelector('li');
    const gap = parseFloat(getComputedStyle(fila).columnGap) || 0;
    return li ? li.getBoundingClientRect().width + gap : fila.clientWidth;
  };
  const actualitza = () => {
    const max = fila.scrollWidth - fila.clientWidth - 10;
    controls.hidden = max <= 0;
    enrere.disabled = fila.scrollLeft <= 10;
    endavant.disabled = fila.scrollLeft >= max;
    el.classList.toggle('al-principi', fila.scrollLeft <= 10);
    el.classList.toggle('al-final', fila.scrollLeft >= max);
  };
  for (const b of [enrere, endavant]) {
    b.addEventListener('click', () => fila.scrollBy({ left: pas() * Number(b.dataset.dir), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }
  fila.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); fila.scrollBy({ left: pas() * (e.key === 'ArrowRight' ? 1 : -1), behavior: 'smooth' }); }
  });
  // Arrossegar amb el ratolí (al mòbil i al trackpad ja es llisca de sèrie)
  let inici = null;
  let arrossegat = false;
  fila.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    inici = { x: e.clientX, left: fila.scrollLeft };
    arrossegat = false;
  });
  addEventListener('pointermove', (e) => {
    if (!inici) return;
    const dx = e.clientX - inici.x;
    if (!arrossegat && Math.abs(dx) > 6) { arrossegat = true; fila.classList.add('arrossegant'); }
    if (arrossegat) fila.scrollLeft = inici.left - dx;
  });
  addEventListener('pointerup', () => {
    if (!inici) return;
    inici = null;
    if (!arrossegat) return;
    fila.classList.remove('arrossegant');
    const p = pas();
    fila.scrollTo({ left: Math.round(fila.scrollLeft / p) * p, behavior: 'smooth' });
  });
  // Si s'ha arrossegat, el clic final no obre la notícia
  fila.addEventListener('click', (e) => { if (arrossegat) { e.preventDefault(); e.stopPropagation(); arrossegat = false; } }, true);
  fila.addEventListener('scroll', actualitza, { passive: true });
  addEventListener('resize', actualitza);
  actualitza();
}

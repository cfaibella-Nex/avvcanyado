// contacte.js — envia el formulari a Web3Forms sense recarregar i mostra l'estat.
// Sense JS, el formulari s'envia igualment i Web3Forms redirigeix a /enviat.
const form = document.querySelector('[data-contacte]');
if (form) {
  const estat = form.querySelector('.formulari__estat');
  const boto = form.querySelector('button[type="submit"]');
  const avisa = (text, tipus) => { estat.textContent = text; estat.dataset.tipus = tipus; };
  const ERROR = "No s'ha pogut enviar. Torna-ho a provar o escriu-nos a avvcanyado@gmail.com.";

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      const primer = form.querySelector(':invalid');
      avisa(primer?.type === 'checkbox' ? 'Cal que acceptis la política de privacitat.' : 'Revisa els camps marcats: nom, correu i missatge (mínim 10 caràcters).', 'error');
      form.classList.add('formulari--revisat');
      primer?.focus();
      return;
    }
    if (form.elements.botcheck?.checked) return; // robot
    const dades = Object.fromEntries(new FormData(form));
    delete dades.redirect;
    dades.subject = `[Web] ${dades.tema || 'Missatge'} — ${dades.name}`;
    boto.disabled = true;
    avisa('Enviant…', 'info');
    try {
      const r = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(dades),
      });
      const res = await r.json().catch(() => ({}));
      if (r.ok && res.success) {
        form.reset(); form.classList.remove('formulari--revisat');
        avisa('Missatge enviat. Et respondrem al correu que ens has donat.', 'ok');
      } else avisa(ERROR, 'error');
    } catch {
      avisa("No hi ha connexió. Torna-ho a provar o escriu-nos a avvcanyado@gmail.com.", 'error');
    } finally { boto.disabled = false; }
  });
}

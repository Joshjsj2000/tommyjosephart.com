/* The commission form. It posts to the form service named in its action (see launch.py). */
if (document.querySelector('form')) {
  const form = document.querySelector('form');
  const show = (field, message) => {
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    document.getElementById(field.id + '-err').textContent = message;
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.elements.name, email = form.elements.email, about = form.elements.about;
    show(name, name.value.trim() ? '' : 'Add your name.');
    show(email, /^\S+@\S+\.\S+$/.test(email.value) ? '' : 'Add an email address, like name@example.com.');
    show(about, about.value.trim() ? '' : 'Say a little about the piece or the repair.');
    const bad = form.querySelector('[aria-invalid=true]');
    if (bad) return bad.focus();
    const done = document.getElementById('sent');
    if (form.getAttribute('action')) {
      const send = form.querySelector('[type=submit]'), trouble = document.getElementById('send-err');
      send.disabled = true; send.textContent = 'Sending'; trouble.textContent = '';
      const ok = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) }).then(r => r.ok, () => false);
      send.disabled = false; send.textContent = 'Send';
      if (!ok) { trouble.textContent = "That didn't go through. Please try again in a minute."; return; }
    }
    form.hidden = true; done.hidden = false; done.focus();
  });
  // Buttons can fill in part of the form, e.g. data-need="Restoration"
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-need]');
    if (!b) return;
    form.elements.need.value = b.dataset.need;
    if (b.dataset.size) form.elements.size.value = b.dataset.size;
  });
}

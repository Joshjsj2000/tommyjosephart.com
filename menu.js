/* The phone menu. A native dialog handles focus, Escape and handing focus back to the Menu button. */
{
  const menu = document.getElementById('menu'), shut = () => menu.close();
  document.getElementById('open').addEventListener('click', () => menu.showModal());
  document.getElementById('close').addEventListener('click', shut);
  // Links to a spot on this same page should close the menu too.
  menu.addEventListener('click', e => { if (e.target.closest('a')) shut(); });
  matchMedia('(min-width:1121px)').addEventListener('change', e => { if (e.matches && menu.open) shut(); });
}

/* Glide only after a click. A link from another page has to land on its spot at once, or the late motion scripts cut the glide short at the top. */
addEventListener('click', () => document.documentElement.classList.add('glide'), { once: true, capture: true });

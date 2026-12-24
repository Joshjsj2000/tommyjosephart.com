/* The phone menu. A native dialog handles focus, Escape and handing focus back to the Menu button. */
{
  const menu = document.getElementById('menu'), shut = () => menu.close();
  document.getElementById('open').addEventListener('click', () => menu.showModal());
  document.getElementById('close').addEventListener('click', shut);
  // Links to a spot on this same page should close the menu too.
  menu.addEventListener('click', e => { if (e.target.closest('a')) shut(); });
  matchMedia('(min-width:1121px)').addEventListener('change', e => { if (e.matches && menu.open) shut(); });
}

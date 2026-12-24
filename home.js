/* Homepage: the three-pole opening, the gallery and the repair bars. */
{
 const turn = document.getElementById('turn'), hero = document.getElementById('top'), nav = document.getElementById('nav');
 gsap.matchMedia().add({ moves: MOVES, wide: '(min-width:761px) and (orientation:landscape)' }, ({ conditions }) => {
  if (!conditions.moves) return;
  // Three poles, three coats of paint. The name, menu and buttons switch color as the red coat passes them.
  turn.classList.add('live');
  const [a, b, c] = hero.querySelectorAll('.pole'), names = hero.querySelectorAll('.names p'), w = hero.querySelectorAll('h1 span');
  gsap.set([b, c], { yPercent: 112, visibility: 'visible' });
  const tone = t => { hero.classList.toggle('red', t === 2); nav.classList.toggle('red', t === 2); hero.classList.toggle("sand", t === 1); names.forEach((n, i) => { n.style.visibility = i === t ? 'visible' : 'hidden'; }); };
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: turn, start: 'top top', end: 'bottom bottom', scrub: .5 } });
  // The two words slide only where there's room. On a phone they stay still, so no letter ever leaves the screen.
  if (conditions.wide) tl.to(w[0], { xPercent: 5, duration: 2.6 }, 0).to(w[1], { xPercent: -5, duration: 2.6 }, 0);
  tl
    .to(a, { yPercent: 112, duration: .5, ease: 'power1.in' }, .3).to('.wash.w2', { clipPath: 'inset(0% 0 0 0)', duration: .5 }, .45).to(b, { yPercent: 0, duration: .6, ease: 'power2.out' }, .75)
    .to(b, { yPercent: 112, duration: .5, ease: 'power1.in' }, 1.55).to('.wash.w3', { clipPath: 'inset(0% 0 0 0)', duration: .5 }, 1.7).to(c, { yPercent: 0, duration: .6, ease: 'power2.out' }, 2).to({}, { duration: .3 });
  let now = 0;
  tl.eventCallback('onUpdate', () => { const t = tl.time(), n = t < .72 ? 0 : t < 1.97 ? 1 : 2; if (n !== now) tone(now = n); });
  return () => { turn.classList.remove('live'); tone(0); };
 });
}
film(document.getElementById('film'));
gsap.matchMedia().add(MOVES, () => { gsap.from('.len li', { clipPath: 'inset(0 96% 0 0)', ease: 'none', scrollTrigger: { trigger: '.len', start: 'top 88%', end: 'center 55%', scrub: .4 } }); });

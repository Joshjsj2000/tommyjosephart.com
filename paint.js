/* Shared behavior for the Big Paint pages. */
gsap.registerPlugin(ScrollTrigger);
const MOVES = '(prefers-reduced-motion:no-preference)';

// Photo accordion: hover, focus or tap opens a strip.
const strips = document.getElementById('strips');
if (strips) {
  const items = [...strips.children];
  const open = li => items.forEach(x => { const on = x === li; x.classList.toggle('open', on); x.firstElementChild.setAttribute('aria-expanded', on); });
  items.forEach(li => {
    li.firstElementChild.addEventListener('click', () => open(li));
    li.firstElementChild.addEventListener('focus', () => open(li));
    li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(li); });
  });
}

// Gallery: scrolling raises the next photo over the last one, then its caption, like a fresh coat of paint.
const film = box => gsap.matchMedia().add(MOVES, () => {
  const frames = [...box.querySelectorAll('.frames li')];
  box.classList.add('live');
  box.style.height = frames.length * 85 + 'vh';
  frames.forEach((el, i) => { el.style.zIndex = i; if (i) el.style.visibility = 'hidden'; });
  // Fetch the photos a screen ahead of time, so nothing pops in, without slowing the first screen.
  new IntersectionObserver((seen, eye) => { if (!seen.some(e => e.isIntersecting)) return; eye.disconnect(); box.querySelectorAll('img').forEach(im => { im.loading = 'eager'; }); }, { rootMargin: '1200px 0px' }).observe(box);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: box, start: 'top top', end: 'bottom bottom', scrub: .5 } });
  frames.slice(1).forEach((el, i) => {
    const at = i + .45;
    tl.set(el, { visibility: 'visible' }, at)
      .fromTo(el.querySelector('figure'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .55 }, at)
      .fromTo(el.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 1 }, at)
      .fromTo(el.querySelector('.cap'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .16 }, at + .2);
  });
  tl.to({}, { duration: .4 });
  return () => { box.classList.remove('live'); box.style.height = ''; frames.forEach(e => e.removeAttribute('style')); };
});

if (document.querySelector('.steps')) gsap.matchMedia().add(MOVES, () => {
  gsap.from('.steps li', { yPercent: 40, stagger: .09, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.steps', start: 'top 85%' } });
});

/* Motion and small tools for the inside pages. paint.js loads first and brings gsap set-up, MOVES and the photo strips. */
const below = el => el.getBoundingClientRect().top > innerHeight * .9; // never re-hide something already on screen

// Photos go on like a coat of paint as they arrive.
gsap.matchMedia().add(MOVES, () => {
  gsap.utils.toArray('.coat').filter(below).forEach(el => {
    gsap.from(el, { clipPath: 'inset(100% 0 0 0)', duration: .8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 96%', once: true } });
    gsap.from(el.querySelector('img'), { scale: 1.12, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 96%', once: true } });
  });
  if (document.querySelector('.len')) gsap.from('.len li', { clipPath: 'inset(0 96% 0 0)', ease: 'none', scrollTrigger: { trigger: '.len', start: 'top 88%', end: 'top 48%', scrub: .4 } });
});

// Work: a light you can move over the bare wood.
const lit = document.getElementById('lit');
if (lit) new IntersectionObserver((seen, eye) => {
  if (!seen.some(e => e.isIntersecting)) return;
  eye.disconnect(); lit.querySelector('img').loading = 'eager';
  import('./light.js').then(m => m.light(lit, { base: .42, gain: 1.45, relief: .5, from: [.1, .85], to: [.7, .66] }));
}, { rootMargin: '500px 0px' }).observe(lit);

// Restoration: a marker moves down the pole to the part each sign is about.
const signs = document.getElementById('signs');
if (signs) {
  const mark = document.getElementById('mark'), items = [...signs.children];
  const at = li => { items.forEach(x => x.classList.toggle('on', x === li)); mark.style.top = li.dataset.top + '%'; mark.style.height = li.dataset.tall + '%'; mark.style.setProperty('--x', li.dataset.x + '%'); };
  items.forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 58%', end: 'bottom 58%', onToggle: s => s.isActive && at(li) }));
  signs.closest('.check').classList.add('live'); at(items[0]);
}

// About: the big year turns over as each piece comes up.
const time = document.getElementById('time');
if (time) gsap.matchMedia().add('(min-width:900px)', () => {
  const reels = [...time.querySelectorAll('.year i')], set = y => [...y].forEach((d, i) => { reels[i].firstElementChild.style.transform = `translateY(${-10 * d}%)`; });
  time.classList.add('live'); set('1972');
  const all = [...time.querySelectorAll('.moments>li')].map(li => ScrollTrigger.create({ trigger: li, start: 'top 60%', end: 'bottom 60%', onToggle: s => s.isActive && set(li.dataset.year) }));
  return () => { time.classList.remove('live'); all.forEach(t => t.kill()); };
});

// Journal: show one kind of post at a time.
const pick = document.getElementById('pick');
if (pick) {
  const posts = [...document.querySelectorAll('[data-kind]')], said = document.getElementById('said');
  pick.hidden = false;
  pick.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    pick.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    posts.forEach(p => { p.hidden = b.value !== '' && p.dataset.kind !== b.value; });
    said.textContent = posts.filter(p => !p.hidden).length + ' shown';
    ScrollTrigger.refresh();
  });
}

// Journal: swap the black panel for the YouTube player, only when someone presses it.
const screen = document.getElementById('screen');
if (screen) screen.querySelector('a').addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab still opens YouTube
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/videoseries?list=${screen.dataset.list}&autoplay=1&rel=0`;
  f.title = 'Missing in Alaska, video playlist'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  screen.replaceChildren(f); f.focus();
});

// The timeline and the pole change the page height, so measure every trigger again.
ScrollTrigger.sort(); ScrollTrigger.refresh();

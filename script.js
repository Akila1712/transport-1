const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Menu and active nav ---------- */
const nav = $('nav');
$('.menu').onclick = () => nav.classList.toggle('open');
nav.onclick = () => nav.classList.remove('open');

const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const hash = '#' + e.target.id;
    $$('nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === hash));
  });
}, { rootMargin: '-40% 0px -55% 0px' });
$$('.hero, section[id]').forEach(s => spy.observe(s));

/* ---------- Services: clone first, then mobile auto scroll ---------- */
(() => {
  const track = $('.sv-grid');
  const cards = [...track.children];
  cards.forEach(card => {
    const copy = card.cloneNode(true);
    copy.classList.add('sv-clone');
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
  });

  const mobile = matchMedia('(max-width: 800px)');
  let pos = 0, last = 0, paused = false, timer;

  track.addEventListener('touchstart', () => {
    clearTimeout(timer);
    paused = true;
  }, { passive: true });
  ['touchend', 'touchcancel'].forEach(type => track.addEventListener(type, () => {
    clearTimeout(timer);
    timer = setTimeout(() => { pos = track.scrollLeft; paused = false; }, 1500);
  }, { passive: true }));

  requestAnimationFrame(function move(now) {
    const delta = Math.min(now - last, 50);
    last = now;
    if (mobile.matches && !reduced.matches && !paused) {
      const loop = track.children[cards.length].offsetLeft - cards[0].offsetLeft;
      pos = (pos + delta * 0.035) % loop;
      track.scrollLeft = pos;
    }
    requestAnimationFrame(move);
  });
})();

/* ---------- Animations ---------- */
gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
const once = (trigger, start = 'top 75%') => ({ trigger, start, once: true });
const scrub = (trigger, start = 'top bottom') => ({ trigger, start, end: 'bottom top', scrub: 1 });

mm.add('(prefers-reduced-motion: no-preference)', () => {
  $$('[data-count]').forEach(el => {
    const num = { value: 0 };
    gsap.to(num, {
      value: +el.dataset.count, duration: 2, ease: 'power1.out',
      scrollTrigger: once('.st-row', 'top 90%'),
      onUpdate: () => el.textContent = Math.round(num.value).toLocaleString('en-US') + '+'
    });
  });
});

mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
  // Hero
  gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } })
    .from('.bg img', { scale: 1.08, duration: 2.4 }, 0)
    .from('.ship img', { scale: 0.94, x: -40, opacity: 0, duration: 1.8 }, 0.2)
    .from('.map', { opacity: 0, duration: 1.6 }, 0.3)
    .from('.truck img', { x: 160, scale: 0.88, opacity: 0, duration: 1.5 }, 0.3)
    .from('.eyebrow', { opacity: 0 }, 0.3)
    .from('h1 span', { y: 30, opacity: 0, stagger: 0.25 }, 0.45)
    .from('.plane img', { x: -180, y: 70, opacity: 0.2, duration: 2.2 }, 0.4)
    .from('.desc', { y: 20, opacity: 0 }, 1.2)
    .from('.btn', { y: 20, opacity: 0, stagger: 0.12, clearProps: 'transform,opacity' }, 1.35)
    .from('.swoosh img', { clipPath: 'inset(0 100% 0 0)', duration: 1.3 }, 1.3)
    .from('.bar', { y: 60, opacity: 0 }, 1.4)
    .from('.bar svg', { scale: 0.5, opacity: 0, stagger: 0.12 }, 1.7)
    .from('.pin', { y: -30, opacity: 0, stagger: 0.45, duration: 0.5 }, 1.6)
    .from('.draw', { strokeDashoffset: 1, stagger: 0.3, duration: 1.4 }, 1.8);

  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrub('.hero', 'top top') })
    .to('.bg', { scale: 1.04, x: -12 }, 0)
    .to('.map', { y: 30 }, 0)
    .to('.ship', { x: 24 }, 0)
    .to('.plane', { x: 60, y: -40 }, 0)
    .to('.truck', { x: -25, y: 18 }, 0);

  // About
  gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.9 }, scrollTrigger: once('.about') })
    .from('.ab-photo', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power2.inOut' }, 0)
    .from('.ab-label', { opacity: 0 }, 0.3)
    .from('.about h2 > span', { y: 30, opacity: 0, stagger: 0.2 }, 0.5)
    .from('.ab-desc, .ab-btn', { opacity: 0 }, 1)
    .from('.ab-list li', { x: 30, opacity: 0, stagger: 0.2 }, 0.9);
  gsap.fromTo('.ab-photo svg', { y: 14 }, { y: -8, ease: 'none', scrollTrigger: scrub('.about') });

  // Services
  gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 }, scrollTrigger: once('.svc', 'top 70%') })
    .from('.sv-head > *', { y: 30, opacity: 0, stagger: 0.15 })
    .from('.sv-card:not(.sv-clone)', { y: 60, opacity: 0, stagger: 0.12, clearProps: 'transform,opacity' }, 0.4)
    .from('.sv-btn', { opacity: 0 }, 1.2);

  // Stats
  gsap.from('.st-bg', { scale: 1.08, duration: 4, ease: 'power2.out', scrollTrigger: once('.stats') });
  gsap.from('.st-text > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.2, scrollTrigger: once('.stats') });
  gsap.from('.st-row svg', { scale: 0, duration: 0.6, stagger: 0.15, clearProps: 'transform', scrollTrigger: once('.st-row', 'top 90%') });
  gsap.fromTo('.st-media', { x: 14, scale: 1.02 }, { x: -14, scale: 1.02, ease: 'none', scrollTrigger: scrub('.stats') });
});

/* ---------- Testimonials ---------- */
(() => {
  const slider = $('.tr-slider'), track = $('.tr-track'), says = $('.tr-says');
  const total = track.children.length;
  const stars = '<i class="fa-solid fa-star"></i>'.repeat(5);

  $$('.tr-track figcaption').forEach(cap => {
    const { name, role } = cap.dataset;
    cap.innerHTML = `
      <span class="tr-avatar" aria-hidden="true">${name.trim()[0].toUpperCase()}</span>
      <span class="tr-who"><b>${name}</b>${role}</span>
      <span class="tr-stars" role="img" aria-label="5 out of 5 stars">${stars}</span>`;
  });

  let index = 0, timer, startX = 0;
  const stop = () => clearInterval(timer);
  const play = () => {
    stop();
    if (!reduced.matches) timer = setInterval(() => show(index + 1), 4000);
  };
  function show(i) {
    index = (i + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
  }

  $('.tr-prev').onclick = () => { show(index - 1); play(); };
  $('.tr-next').onclick = () => { show(index + 1); play(); };
  says.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') stop(); });
  says.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') play(); });
  slider.addEventListener('touchstart', e => { stop(); startX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', e => {
    const move = e.changedTouches[0].clientX - startX;
    if (Math.abs(move) > 40) show(index + (move < 0 ? 1 : -1));
    play();
  });
  slider.addEventListener('touchcancel', play);
  play();
})();

/* ---------- Booking form ---------- */
(() => {
  const form = $('.bk-form');
  const status = form.querySelector('.bk-status');
  const button = form.querySelector('button');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    button.disabled = true;
    status.textContent = 'Sending...';
    try {
      const res = await fetch('book.php', { method: 'POST', body: new FormData(form) });
      const data = await res.json();
      if (!data.ok) throw new Error();
      form.reset();
      status.textContent = 'Request sent. We will call you soon.';
    } catch {
      status.textContent = 'Not sent. Please try again.';
    }
    button.disabled = false;
  });
})();

$('.ft-year').textContent = new Date().getFullYear();
// Animation for the Custom Development page.
{
// Animation is off for people whose device asks for reduced motion, until they press Play.
const root = document.documentElement;
let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!still) root.classList.add('motion');
const starters = [];
const onMotion = fn => still ? starters.push(fn) : fn();
const tabs = [...document.querySelectorAll('[role=tab]')];
if (tabs.length) {
  // The parcel travels along the road; each tab is a stop.
  const route = document.getElementById('route'), parcel = document.getElementById('parcel'), done = document.getElementById('done');
  const town = document.querySelector('.cd-town'), view = document.querySelector('.cd-view'), stops = [...document.querySelectorAll('.cd-st')];
  const play = document.querySelector('.cd-play'), hop = parcel.querySelector('.cd-hop'), total = route.getTotalLength();
  let at = 0, current = 0, frame, timer, playing = false, seen = true;
  const place = t => {
    at = t;
    const p = route.getPointAtLength(total * t);
    parcel.setAttribute('transform', `translate(${p.x} ${p.y})`);
    done.setAttribute('stroke-dashoffset', 1 - t);
  };
  const pan = () => {
    const w = town.getBoundingClientRect().width, v = view.clientWidth;
    const x = (175 + 277 * current) / 1460 * w;
    town.style.transform = w > v + 2 ? `translateX(${Math.min(0, Math.max(v - w, v / 2 - x))}px)` : '';
  };
  const show = (i, focus) => {
    current = i;
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('cd-past', k < i);
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('cd-on', on);
      if (on && focus) t.focus();
    });
    pan();
    cancelAnimationFrame(frame);
    const from = at, to = i / 4, start = performance.now(), ms = 900 + 350 * Math.abs(to - from) * 4;
    const arrive = () => { place(to); hop.removeAttribute('transform'); stops.forEach((s, k) => s.classList.toggle('cd-on', k === i)); };
    if (still || from === to) return arrive();
    const step = now => {
      const k = Math.min(1, (now - start) / ms), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      place(from + (to - from) * e);
      hop.setAttribute('transform', `translate(0 ${-Math.abs(Math.sin(k * Math.PI * 4)) * 11})`);
      k < 1 ? frame = requestAnimationFrame(step) : arrive();
    };
    frame = requestAnimationFrame(step);
  };
  const run = on => {
    playing = on;
    clearInterval(timer);
    play.textContent = on ? 'Pause' : 'Play';
    // Stops at the last step, so nothing keeps moving behind someone who is reading.
    if (on) timer = setInterval(() => { if (!seen || document.hidden) return; show(current + 1); if (current === 4) run(false); }, 3800);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { run(false); show(i); });
    t.addEventListener('keydown', e => {
      const to = { ArrowRight: (i + 1) % 5, ArrowLeft: (i + 4) % 5, Home: 0, End: 4 }[e.key];
      if (to !== undefined) { e.preventDefault(); run(false); show(to, true); }
    });
  });
  document.querySelector('.cd-papers').addEventListener('pointerenter', () => run(false));
  play.hidden = false;
  play.addEventListener('click', () => { if (playing) return run(false);
    if (still) { still = false; root.classList.add('motion'); starters.forEach(fn => fn()); }
    show(current === 4 ? 0 : current + 1); run(true); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(view);
  addEventListener('resize', pan);
  place(0); show(0); run(!still);
}

// Small loops only run while their drawing is on screen.
onMotion(() => {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('cd-play-art', e.isIntersecting)), { threshold: .2 });
  document.querySelectorAll('.cd-works .cd-art, .cd-steps .cd-art, .cd-agent .cd-art, .cd-ecom .cd-art, .cd-kit .cd-art, .cd-who .cd-art, .cd-ecom .cd-list, .cd-sky, .cd-contact .cd-art').forEach(a => io.observe(a));
});

// Untidy paperwork straightens and flips into tidy tiles as you scroll.
const sort = document.querySelector('.cd-sort');
if (sort) onMotion(() => {
  const header = document.querySelector('.site-header'), list = sort.querySelector('.cd-tiles'), inner = [...sort.querySelectorAll('.cd-tile__in')];
  const wide = matchMedia('(min-width:901px) and (min-height:700px)');
  const chaos = [[60, 30, -13], [-30, 70, 9], [-90, 10, 16], [90, -50, 11], [20, -70, -15], [-70, -30, -8]];
  list.classList.add('cd-flips');
  const clamp = v => Math.min(1, Math.max(0, v));
  const draw = () => {
    const box = sort.getBoundingClientRect();
    if (box.bottom < -200 || box.top > innerHeight + 200) return;
    const p = clamp((header.offsetHeight - box.top) / (box.height - innerHeight));
    inner.forEach((el, i) => {
      const k = wide.matches ? clamp((p - .08 - i * .085) / .3) : clamp((innerHeight * .85 - el.parentElement.getBoundingClientRect().top) / (innerHeight * .32));
      const e = k * k * (3 - 2 * k), [x, y, r] = chaos[i], m = wide.matches ? 1 : .2;
      el.style.transform = `translate3d(${x * m * (1 - e)}px,${y * m * (1 - e)}px,${Math.sin(e * Math.PI) * 120}px) rotate(${r * (wide.matches ? 1 : .35) * (1 - e)}deg) rotateY(${e * 180}deg)`;
    });
  };
  const fit = () => { sort.classList.toggle('cd-pinned', wide.matches); draw(); };
  let queued;
  addEventListener('scroll', () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; draw(); }); }, { passive: true });
  addEventListener('resize', fit);
  fit();
});
}

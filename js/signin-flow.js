// Hero demo: plays the passwordless flow on a loop; visitors can jump between steps
document.querySelectorAll('.sf').forEach(function (flow) {
  const screens = flow.querySelectorAll('.sf-screen');
  const steps = flow.querySelectorAll('.sf-step');
  const caption = flow.querySelector('.sf-caption');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  // Plays by default; people who ask for reduced motion step through it instead
  const playing = !still;
  let visible = true;
  let timers = [];

  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }

  // Put a screen back to its empty state, or (with reduced motion) its filled one
  function reset(screen, filled) {
    screen.querySelectorAll('[data-type]').forEach(function (field) {
      field.textContent = filled ? field.dataset.type : field.dataset.empty;
      field.parentElement.classList.remove('is-typing');
      field.parentElement.classList.toggle('is-filled', filled);
    });
    screen.querySelectorAll('.sf-go').forEach(function (b) {
      b.classList.remove('is-pressed');
      b.classList.toggle('is-ready', filled && !!screen.querySelector('[data-type]'));
    });
    const face = screen.querySelector('.sf-face');
    if (face) face.classList.remove('is-done');
  }

  function press(screen) {
    const b = screen.querySelector('.sf-go');
    if (!b) return;
    b.classList.add('is-pressed');
    later(160, function () { b.classList.remove('is-pressed'); });
  }

  // Autoplay one screen, then move on
  function run() {
    const screen = screens[index];
    const field = screen.querySelector('[data-type]');
    let wait = index === 3 ? 3200 : 2200;
    if (field) {
      const text = field.dataset.type;
      later(600, function () { field.textContent = ''; field.parentElement.classList.add('is-typing'); });
      for (let i = 1; i <= text.length; i++) {
        later(600 + i * 90, function () { field.textContent = text.slice(0, i); });
      }
      wait = 600 + text.length * 90 + 900;
      later(wait - 550, function () { screen.querySelector('.sf-go').classList.add('is-ready'); });
    }
    const face = screen.querySelector('.sf-face');
    if (face) {
      later(1800, function () { press(screen); });
      later(2100, function () { face.classList.add('is-done'); });
      wait = 3800;
    } else {
      later(wait - 250, function () { press(screen); });
    }
    const step = steps[index];
    step.style.setProperty('--dur', wait + 'ms');
    step.classList.add('is-playing');
    later(wait, function () { go(index + 1); });
  }

  function go(next) {
    clear();
    index = (next + screens.length) % screens.length;
    reset(screens[index], !playing);
    screens.forEach(function (s, i) { s.classList.toggle('is-active', i === index); });
    steps.forEach(function (s, i) {
      s.setAttribute('aria-current', i === index ? 'step' : 'false');
      s.classList.toggle('is-done', i < index);
      s.classList.remove('is-playing');
    });
    void steps[index].offsetWidth; // so replaying the same step restarts its fill
    caption.textContent = steps[index].dataset.caption;
    if (playing && visible) run();
  }

  steps.forEach(function (step, i) {
    step.addEventListener('click', function () { go(i); });
  });
  flow.querySelectorAll('.sf-go').forEach(function (b) {
    b.addEventListener('click', function () { go(index + 1); });
  });

  // Captions change on their own while playing, so only announce them when it is still
  caption.setAttribute('aria-live', playing ? 'off' : 'polite');
  go(0);

  // Rest while scrolled out of view
  new IntersectionObserver(function (entries) {
    const now = entries[0].isIntersecting;
    if (now === visible) return;
    visible = now;
    if (playing) go(index);
  }, { threshold: 0.2 }).observe(flow);
});

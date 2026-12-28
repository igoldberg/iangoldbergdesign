document.addEventListener('DOMContentLoaded', function () {

  // ------------------------------------------------
  // Align sidebar with Challenge section
  // ------------------------------------------------
  function alignSidebar() {
    const sidebar = document.querySelector('.ppage-sidebar');
    const challenge = document.querySelector('.ppage-content .ppage-meta-label');
    if (!sidebar || !challenge) return;

    sidebar.style.paddingTop = '0';
    // Single-column phone layout: nothing to align against
    if (window.matchMedia('(max-width: 767px)').matches) return;
    const offset = Math.max(0,
      challenge.getBoundingClientRect().top + window.scrollY -
      sidebar.getBoundingClientRect().top - window.scrollY
    );
    sidebar.style.paddingTop = offset + 'px';
  }

  alignSidebar();
  window.addEventListener('resize', alignSidebar);

  // ------------------------------------------------
  // Delay the hero video start briefly
  // ------------------------------------------------
  const heroVideo = document.querySelector('.ppage-hero video');
  if (heroVideo) {
    heroVideo.removeAttribute('autoplay');
    heroVideo.pause();
    heroVideo.currentTime = 0;
    setTimeout(function () {
      heroVideo.play();
    }, 500);
  }

  // ------------------------------------------------
  // Ease in sections that start below the screen.
  // Skipped when the visitor asks for reduced motion.
  // ------------------------------------------------
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        revealObserver.unobserve(el);
        el.classList.add('is-visible');
        // Drop the classes afterwards so tooltips can overlap neighbours again
        el.addEventListener('transitionend', function done(e) {
          if (e.target !== el) return;
          el.classList.remove('reveal', 'is-visible');
          el.removeEventListener('transitionend', done);
        });
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('.ppage-content > *').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  const lightbox     = document.getElementById('lightbox');
  const mediaWrap    = document.getElementById('lightbox-media-wrap');
  const closeBtn     = document.getElementById('lightbox-close');

  if (!lightbox) return;

  let opener = null;
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Enlarged media');

  // Open lightbox when a showcase is clicked
  document.querySelectorAll('.ppage-showcase:not(.ppage-hero)').forEach(function (showcase) {
    showcase.setAttribute('tabindex', '0');
    showcase.setAttribute('role', 'button');
    const media = showcase.querySelector('img, video');
    const label = media && (media.getAttribute('alt') || media.getAttribute('aria-label'));
    showcase.setAttribute('aria-label', label ? 'Enlarge: ' + label : 'Enlarge image');

    showcase.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showcase.click();
      }
    });

    showcase.addEventListener('click', function () {
      const source = showcase.querySelector('img, video');
      if (!source) return;

      mediaWrap.innerHTML = '';

      if (source.tagName === 'VIDEO') {
        const video = document.createElement('video');
        video.src       = source.src;
        video.autoplay  = true;
        video.loop      = true;
        video.muted     = true;
        video.playsInline = true;
        video.controls  = false;
        video.setAttribute('aria-label', source.getAttribute('aria-label') || '');
        mediaWrap.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = source.src;
        img.alt = source.alt || '';
        mediaWrap.appendChild(img);
      }

      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      opener = showcase;
      closeBtn.focus();
    });
  });

  // Close on button click
  closeBtn.addEventListener('click', closeLightbox);

  // Close on backdrop click
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    // Close button is the only control, so keep focus on it
    if (e.key === 'Tab') {
      e.preventDefault();
      closeBtn.focus();
    }
  });

  function closeLightbox() {
    lightbox.hidden = true;
    mediaWrap.innerHTML = '';
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

});

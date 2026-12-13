document.addEventListener('DOMContentLoaded', function () {

  // ------------------------------------------------
  // Align sidebar with Challenge section
  // ------------------------------------------------
  function alignSidebar() {
    const sidebar = document.querySelector('.ppage-sidebar');
    const challenge = document.querySelector('.ppage-content .ppage-meta-label');
    if (!sidebar || !challenge) return;

    sidebar.style.paddingTop = '0';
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

  const lightbox     = document.getElementById('lightbox');
  const mediaWrap    = document.getElementById('lightbox-media-wrap');
  const closeBtn     = document.getElementById('lightbox-close');

  if (!lightbox) return;

  // Open lightbox when a showcase is clicked
  document.querySelectorAll('.ppage-showcase:not(.ppage-hero)').forEach(function (showcase) {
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
        mediaWrap.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = source.src;
        img.alt = source.alt || '';
        mediaWrap.appendChild(img);
      }

      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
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
    if (e.key === 'Escape') closeLightbox();
  });

  function closeLightbox() {
    lightbox.hidden = true;
    mediaWrap.innerHTML = '';
    document.body.style.overflow = '';
  }

});

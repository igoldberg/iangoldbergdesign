document.addEventListener('DOMContentLoaded', function () {

  // ------------------------------------------------
  // No widows: join the last two words of every text block
  // with a non-breaking space. Runs first, so the homepage
  // intro stores the joined text before it types it out.
  // ------------------------------------------------
  function joinLastWords(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let text = '';
    while (walker.nextNode()) {
      nodes.push({ node: walker.currentNode, start: text.length });
      text += walker.currentNode.nodeValue;
    }

    const match = text.match(/(\S+)([ \t\r\n]+)(\S+)\s*$/);
    // Very long pairs are left alone so they can't overflow a phone
    if (!match || match[1].length + match[3].length > 26) return;

    const from = match.index + match[1].length;
    const to = from + match[2].length;
    let placed = false;
    nodes.forEach(function (item) {
      const value = item.node.nodeValue;
      const a = Math.max(from - item.start, 0);
      const b = Math.min(to - item.start, value.length);
      if (a >= b) return;
      item.node.nodeValue = value.slice(0, a) + (placed ? '' : '\u00a0') + value.slice(b);
      placed = true;
    });
  }

  const inlineDisplay = /^(inline|contents)/;
  document.querySelectorAll('body *').forEach(function (el) {
    if (el.closest('svg, script, style, button, h1, h2, h3, h4, .site-nav, .sf, .si-phone')) return; // headings use CSS balance
    if (!el.matches('.content')) {
      if (inlineDisplay.test(getComputedStyle(el).display)) return;
      // Only the innermost blocks, so a container doesn't count twice
      const holdsBlocks = Array.from(el.children).some(function (child) {
        return !inlineDisplay.test(getComputedStyle(child).display);
      });
      if (holdsBlocks) return;
    }
    joinLastWords(el);
  });

  // ------------------------------------------------
  // Hamburger menu
  // ------------------------------------------------
  const hamburger = document.getElementById('nav-hamburger');
  const navPills  = document.querySelector('.nav-pills');

  if (hamburger && navPills) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('is-open');
      navPills.classList.toggle('is-open');
    });

    // Close menu on link click
    navPills.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        hamburger.classList.remove('is-open');
        navPills.classList.remove('is-open');
      });
    });
  }

  // ------------------------------------------------
  // Swap smile → wink on hover
  // ------------------------------------------------
  const smileIcon = document.querySelector('img.trigger-number');
  if (smileIcon) {
    smileIcon.addEventListener('mouseenter', function () {
      smileIcon.src = 'images/wink.svg';
    });
    smileIcon.addEventListener('mouseleave', function () {
      smileIcon.src = 'images/smile.svg';
    });

    document.addEventListener('mouseover', function (e) {
      if (e.target.closest('.expand-link')) {
        smileIcon.src = 'images/wink.svg';
      }
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest('.expand-link')) {
        smileIcon.src = 'images/smile.svg';
      }
    });
  }

  // ------------------------------------------------
  // Project videos
  //   - default pages: play when in view, pause when out
  //   - .hover-videos pages: play on hover, pause/reset on exit
  // ------------------------------------------------
  // Touch / no-hover devices (phones, tablets) can't trigger hover, so always
  // fall back to in-view autoplay there — otherwise the videos render blank.
  const canHover = window.matchMedia('(hover: hover)').matches;

  if (document.body.classList.contains('hover-videos') && canHover) {
    document.querySelectorAll('video.project-image').forEach(function (video) {
      const row = video.closest('.project-row') || video;
      row.addEventListener('mouseenter', function () {
        video.play();
      });
      row.addEventListener('mouseleave', function () {
        video.pause();
        video.currentTime = 0;
      });
    });
  } else {
    const videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.play();
        } else {
          entry.target.pause();
        }
      });
    }, { threshold: 0.25 });

    document.querySelectorAll('video.project-image').forEach(function (video) {
      videoObserver.observe(video);
    });
  }

  // ------------------------------------------------
  // Scroll-hide nav — jessicaprost.xyz exact
  // Hides on scroll down, reappears on scroll up
  // ------------------------------------------------
  const nav = document.getElementById('site-nav');
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', function () {
    const currentScrollY = window.scrollY;

    if (currentScrollY < 10 || currentScrollY < lastScrollY) {
      nav.classList.remove('nav-hidden');
    } else if (currentScrollY > lastScrollY) {
      nav.classList.add('nav-hidden');
    }

    lastScrollY = currentScrollY;
  }, { passive: true });


  // ------------------------------------------------
  // Email copy button — jessicaprost.xyz exact
  // Shows "Copied!" for 2s on click
  // ------------------------------------------------


  // ------------------------------------------------
  // Expandable section — jacobheftmann.com exact
  // Typewriter reveal, progressive sub-content,
  // old paragraphs fade to gray
  // ------------------------------------------------

  // Store full HTML of every .content block, then clear + hide them all
  document.querySelectorAll('.expandable-section .content').forEach(function (el) {
    el.dataset.fullHtml = el.innerHTML;
    el.innerHTML = '';
    el.hidden = true;
  });

  // Typewriter-reveal the first content span on page load (no click required)
  const introSection = document.getElementById('section-intro');
  if (introSection) {
    const firstContent = introSection.querySelector('.content:not(.sub-content)');
    if (firstContent) {
      const fullHTML = firstContent.dataset.fullHtml;
      const plainText = getPlainText(fullHTML);
      introSection.classList.add('is-open');
      typeWriter(firstContent, plainText, function () {
        firstContent.innerHTML = fullHTML;
      });
    }
  }

  // Word-by-word typewriter (80ms per word)
  function typeWriter(element, plainText, callback) {
    const words = plainText.match(/\S+\s*/g) || [];
    let i = 0;
    element.textContent = '';
    element.hidden = false;

    (function type() {
      if (i < words.length) {
        element.textContent += words[i++];
        setTimeout(type, 80);
      } else {
        setTimeout(function () { if (callback) callback(); }, 50);
      }
    })();
  }

  function getPlainText(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || '';
  }

  // Handle "↓" expand links — reveal next sub-content block
  document.addEventListener('click', function (e) {
    const link = e.target.closest('.expand-link');
    if (!link) return;

    // Only intercept internal "#" links — let real hrefs through
    if (link.getAttribute('href') !== '#') return;
    e.preventDefault();
    e.stopPropagation();

    const currentBlock = link.closest('.content');
    if (!currentBlock) return;

    const section = currentBlock.closest('.expandable-section');
    if (!section) return;

    const allBlocks = Array.from(section.querySelectorAll('.content'));
    const idx = allBlocks.indexOf(currentBlock);
    if (idx === -1 || idx + 1 >= allBlocks.length) return;

    const nextBlock = allBlocks[idx + 1];
    if (!nextBlock) return;

    // Spin the icon on every first-link click
    const icon = section.querySelector('.trigger-number');
    if (icon && idx === 0) {
      icon.classList.remove('is-spinning');
      void icon.offsetWidth; // force reflow to restart animation
      icon.classList.add('is-spinning');
      icon.addEventListener('animationend', function () {
        icon.classList.remove('is-spinning');
      }, { once: true });
    }

    if (!nextBlock.hidden) {
      // Collapse: hide this block and everything after, restore current
      link.innerHTML = link.innerHTML.replace('↑', '↓');
      for (let i = idx + 1; i < allBlocks.length; i++) {
        allBlocks[i].hidden = true;
        allBlocks[i].innerHTML = '';
        allBlocks[i - 1].classList.remove('is-old-paragraph');
      }
      return;
    }

    const fullHTML = nextBlock.dataset.fullHtml;
    const plainText = getPlainText(fullHTML);

    // Fade out the current paragraph and flip arrow up
    currentBlock.classList.add('is-old-paragraph');
    link.innerHTML = link.innerHTML.replace('↓', '↑');

    // Animate in the next block
    nextBlock.innerHTML = '';
    typeWriter(nextBlock, plainText, function () {
      nextBlock.innerHTML = fullHTML;
    });
  });

});

/* ============================================================
   DIVIDENDEN — Pitch Site
   Vanilla JS — no frameworks
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     HERO LOGO → FIXED HEADER TRANSITION
     Uses rAF to read scroll position and scale the hero logo
     down as the user scrolls, then shows the fixed header.
  ---------------------------------------------------------- */
  const hero          = document.getElementById('hero');
  const heroLogoWrap  = document.getElementById('hero-logo-wrap');
  const siteHeader    = document.getElementById('site-header');
  const heroGeos      = document.querySelectorAll('.hero-geo');

  let heroTick = false;

  function onHeroScroll() {
    if (!heroTick) {
      requestAnimationFrame(updateHero);
      heroTick = true;
    }
  }

  function updateHero() {
    const scrollY    = window.scrollY;
    const heroH      = hero ? hero.offsetHeight : window.innerHeight;
    const progress   = Math.min(scrollY / (heroH * 0.55), 1); // 0 → 1

    // Show / hide fixed header
    if (progress > 0.18) {
      siteHeader.classList.add('visible');
    } else {
      siteHeader.classList.remove('visible');
    }

    // Fade + lift hero logo wrap
    if (heroLogoWrap) {
      heroLogoWrap.style.opacity   = Math.max(0, 1 - progress * 1.8);
      heroLogoWrap.style.transform = `translateY(${-scrollY * 0.28}px)`;
    }

    // Slow parallax on hero decorative shapes
    heroGeos.forEach(function (el) {
      const speed = parseFloat(el.style.getPropertyValue('--parallax-speed') || el.getAttribute('style')?.match(/--parallax-speed:\s*([\d.]+)/)?.[1] || 0.3);
      el.style.transform = el.className.includes('ring')
        ? `rotate(12deg) translateY(${scrollY * speed}px)`
        : `translateY(${scrollY * speed}px)`;
    });

    heroTick = false;
  }

  window.addEventListener('scroll', onHeroScroll, { passive: true });


  /* ----------------------------------------------------------
     GENERAL SCROLL REVEAL (Intersection Observer)
     Toggles .visible on elements with class .reveal
  ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (revealEls.length) {
    const revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          revealObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });

    revealEls.forEach(function (el) { revealObs.observe(el); });
  }


  /* ----------------------------------------------------------
     CHARACTER CARD REVEAL
     Staggered fade-in as each card enters the viewport.
  ---------------------------------------------------------- */
  const charCards = document.querySelectorAll('.char-card');

  if (charCards.length) {
    const cardObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (e.isIntersecting) {
          // Slight stagger so image and text don't pop in identically
          setTimeout(function () {
            e.target.classList.add('in-view');
          }, 60);
          cardObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });

    charCards.forEach(function (card) { cardObs.observe(card); });
  }


  /* ----------------------------------------------------------
     GRAYSCALE → COLOUR (Intersection Observer)
     Images desaturate when off-screen, saturate when centred.
     Multiple thresholds give a stepped approximation of
     scroll-position-tied colour reveal.
  ---------------------------------------------------------- */
  const grayImgs = document.querySelectorAll('.gray-img');

  if (grayImgs.length) {
    const colorObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.25) {
          e.target.classList.add('colorized');
        } else if (!e.isIntersecting) {
          e.target.classList.remove('colorized');
        }
      });
    }, {
      threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0],
      rootMargin: '-8% 0px -8% 0px'
    });

    grayImgs.forEach(function (img) { colorObs.observe(img); });
  }


  /* ----------------------------------------------------------
     EPISODE STICKY SCROLL
     Tracks scroll progress through .episodes-scroll-container
     and updates: active episode card, year digits, timeline.
     Uses rAF for the year digit flip animation.
  ---------------------------------------------------------- */
  const epContainer  = document.getElementById('episodes-scroll-container');
  const epDeck       = document.getElementById('ep-deck');
  const epCards      = document.querySelectorAll('.ep-card');
  const timelineFill = document.getElementById('timeline-fill');
  const timelineDots = document.getElementById('timeline-dots');

  const EP_COUNT = 10;

  // Year for each episode (start year shown in counter)
  const EP_YEARS = [1968, 1970, 1971, 1973, 1973, 1974, 1982, 1985, 1986, 1989];

  // Build timeline dots
  if (timelineDots) {
    for (let i = 0; i < EP_COUNT; i++) {
      const dot = document.createElement('div');
      dot.className = 'timeline-dot';
      dot.dataset.ep = i;
      timelineDots.appendChild(dot);
    }
  }

  // Digit elements
  const digitEls = [
    document.getElementById('d0'),
    document.getElementById('d1'),
    document.getElementById('d2'),
    document.getElementById('d3'),
  ];

  let displayedYear  = 1968;
  let activeEpIndex  = -1;
  let epScrollTick   = false;

  /**
   * Flip individual digit elements to show a new year.
   * Triggers CSS keyframe animation per changed digit.
   */
  function setYear(year) {
    if (year === displayedYear) return;
    const newStr = String(year);
    const oldStr = String(displayedYear);

    newStr.split('').forEach(function (ch, i) {
      const el = digitEls[i];
      if (!el || ch === oldStr[i]) return;

      // Remove, reflow, re-add to restart animation
      el.classList.remove('flip');
      void el.offsetWidth;

      // Update text content *before* the animation so the
      // "roll-in" phase shows the correct new digit.
      el.textContent = ch;
      el.classList.add('flip');
    });

    displayedYear = year;
  }

  function setActiveEpisode(idx) {
    if (idx === activeEpIndex) return;
    activeEpIndex = idx;

    // Cards
    epCards.forEach(function (card, i) {
      card.classList.toggle('active', i === idx);
    });

    // Timeline fill
    if (timelineFill) {
      const pct = ((idx + 1) / EP_COUNT) * 100;
      timelineFill.style.width = pct + '%';
    }

    // Timeline dots
    if (timelineDots) {
      timelineDots.querySelectorAll('.timeline-dot').forEach(function (dot, i) {
        dot.classList.toggle('active', i <= idx);
      });
    }

    // Year counter
    setYear(EP_YEARS[idx] || 1968);
  }

  function onEpScroll() {
    if (!epScrollTick) {
      requestAnimationFrame(updateEpisodes);
      epScrollTick = true;
    }
  }

  function updateEpisodes() {
    if (!epContainer) { epScrollTick = false; return; }

    const rect       = epContainer.getBoundingClientRect();
    const totalH     = epContainer.offsetHeight;
    const vpH        = window.innerHeight;
    const scrollable = totalH - vpH;

    if (scrollable <= 0) { epScrollTick = false; return; }

    const raw      = -rect.top / scrollable;
    const progress = Math.max(0, Math.min(1, raw));

    // Map 0–1 range to episode indices 0–9
    // Use a slight offset so first/last episodes each get a bit of dwell
    const idx = Math.min(EP_COUNT - 1, Math.floor(progress * EP_COUNT));
    setActiveEpisode(idx);

    epScrollTick = false;
  }

  if (epContainer) {
    window.addEventListener('scroll', onEpScroll, { passive: true });
    // Initialise to first episode on load
    setActiveEpisode(0);
  }


  /* ----------------------------------------------------------
     BAND PARALLAX
     Slow-moves the decorative shapes inside color bands.
     Single passive scroll listener; updates CSS custom props.
  ---------------------------------------------------------- */
  const bandDecos = document.querySelectorAll('.band-deco');

  if (bandDecos.length) {
    let bandTick = false;

    window.addEventListener('scroll', function () {
      if (!bandTick) {
        requestAnimationFrame(function () {
          const scrollY = window.scrollY;

          bandDecos.forEach(function (el) {
            const rect = el.parentElement.getBoundingClientRect();
            // Only animate when the band is near the viewport
            if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;

            const isRight = el.classList.contains('band-deco-right');
            const offset  = scrollY * 0.3;
            el.style.transform = isRight
              ? `translateY(calc(-50% + ${offset}px)) rotate(15deg)`
              : `translateY(calc(-50% + ${offset}px)) rotate(-10deg)`;
          });

          bandTick = false;
        });
        bandTick = true;
      }
    }, { passive: true });
  }


  /* ----------------------------------------------------------
     INITIAL PAINT
     Run on load to set correct state if user has scrolled
     (e.g., page refresh mid-scroll).
  ---------------------------------------------------------- */
  updateHero();
  updateEpisodes();

})();

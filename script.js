/* ======================================================
   UMANG KHATRI — PORTFOLIO  |  script.js
   ====================================================== */
(function () {
  'use strict';

  /* ─────────────────────────────────────────
     LENIS — smooth scroll
  ───────────────────────────────────────── */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ─────────────────────────────────────────
     ORB — spring-follows cursor, not waypoints
     stiffness + damping = floaty physical feel
  ───────────────────────────────────────── */
  const orb = document.getElementById('orb');

  let mouseX = window.innerWidth  / 2;
  let mouseY = window.innerHeight / 2;

  // orb position in px
  let orbX = mouseX;
  let orbY = mouseY * 0.9;
  let velX = 0;
  let velY = 0;

  // Update target on mouse move
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // When cursor leaves window, drift back to soft center
  document.addEventListener('mouseleave', () => {
    mouseX = window.innerWidth  / 2;
    mouseY = window.innerHeight / 2;
  });

  const STIFFNESS = 0.048; // pull strength toward cursor
  const DAMPING   = 0.82;  // 0 = instant, 1 = no friction

  (function orbLoop() {
    // Spring force toward cursor
    const fx = (mouseX - orbX) * STIFFNESS;
    const fy = (mouseY - orbY) * STIFFNESS;

    velX = (velX + fx) * DAMPING;
    velY = (velY + fy) * DAMPING;

    orbX += velX;
    orbY += velY;

    // Scale up slightly when moving fast — feel of mass
    const speed  = Math.sqrt(velX * velX + velY * velY);
    const scaleV = 1 + Math.min(speed * 0.004, 0.18);

    orb.style.left      = orbX.toFixed(1) + 'px';
    orb.style.top       = orbY.toFixed(1) + 'px';
    orb.style.transform = `translate(-50%,-50%) scale(${scaleV.toFixed(3)})`;

    requestAnimationFrame(orbLoop);
  })();

  /* ─────────────────────────────────────────
     COUNTERS + PIXEL BARS — fire on load
  ───────────────────────────────────────── */
  function animCount(el, to, dur) {
    dur = dur || 1600;
    var start = performance.now();
    (function tick(now) {
      var e = 1 - Math.pow(1 - Math.min((now - start) / dur, 1), 3);
      el.textContent = Math.round(to * e).toLocaleString();
      if (e < 1) requestAnimationFrame(tick);
    })(performance.now());
  }

  setTimeout(function() {
    // Animate counters
    document.querySelectorAll('[data-count]').forEach(function(el) {
      animCount(el, +el.dataset.count);
    });
    // Animate pixel bars
    document.querySelectorAll('.pxbar-fill').forEach(function(bar) {
      bar.classList.add('go');
    });
  }, 600);

  /* ─────────────────────────────────────────
     SQUARE PIXEL CURSOR
  ───────────────────────────────────────── */
  if (window.matchMedia('(hover: hover)').matches) {
    const dot   = document.getElementById('cur-dot');
    const frame = document.getElementById('cur-frame');
    let mx = -300, my = -300, rx = -300, ry = -300;
    let started = false;

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      if (!started) {
        rx = mx; ry = my;   // snap frame to cursor on first move
        started = true;
        frame.style.opacity = '1';
        dot.style.opacity = '1';
      }
    });

    (function frameLoop() {
      rx = lerp(rx, mx, 0.10); ry = lerp(ry, my, 0.10);
      frame.style.left = rx + 'px'; frame.style.top = ry + 'px';
      requestAnimationFrame(frameLoop);
    })();

    document.querySelectorAll('a, button, .mag, .pl-item, .sg-v span, .af-row').forEach(el => {
      el.addEventListener('mouseenter', () => { dot.classList.add('on'); frame.classList.add('on'); });
      el.addEventListener('mouseleave', () => { dot.classList.remove('on'); frame.classList.remove('on'); });
    });

    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; frame.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { if (started) { dot.style.opacity = '1'; frame.style.opacity = '1'; } });
  }

  /* ─────────────────────────────────────────
     MAGNETIC (subtle)
  ───────────────────────────────────────── */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.mag').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate(${dx}px,${dy}px)`;
        el.style.transition = 'transform .07s linear';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0,0)';
        el.style.transition = 'transform .5s cubic-bezier(0.16,1,0.3,1)';
      });
    });
  }

  /* ─────────────────────────────────────────
     NAV — stuck state
  ───────────────────────────────────────── */
  const nav = document.getElementById('nav');
  lenis.on('scroll', ({ scroll }) => nav.classList.toggle('stuck', scroll > 60));

  /* ─────────────────────────────────────────
     SCROLL CUE
  ───────────────────────────────────────── */
  const cue = document.getElementById('scroll-cue');
  if (cue) {
    lenis.on('scroll', ({ scroll }) => {
      cue.style.opacity  = scroll > 80 ? '0' : '1';
      cue.style.transition = 'opacity .4s';
    });
  }

  /* ─────────────────────────────────────────
     HERO REVEAL (on load)
  ───────────────────────────────────────── */
  window.addEventListener('load', () => {
    document.querySelectorAll('.hero .slide-up').forEach(el => el.style.animationPlayState = 'running');
    setTimeout(() => {
      document.querySelectorAll('.hero .slide-fade, .hero .hero-panel').forEach(el => {
        el.classList.add('vis');
      });
    }, 300);
  });

  /* ─────────────────────────────────────────
     INTERSECTION OBSERVER — reveals
  ───────────────────────────────────────── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('vis'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px 0px 0px' });

  document.querySelectorAll('.pl-item').forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.07}s`;
    io.observe(el);
  });

  document.querySelectorAll('.reveal, .af-row, .sg').forEach(el => io.observe(el));

  document.querySelectorAll('.sec-h, .about-lead, .about-grid, .stack-wrap, .contact-title, .contact-sub, .email-link, .contact-links').forEach(el => {
    el.classList.add('reveal');
    io.observe(el);
  });

  setTimeout(function() {
    document.querySelectorAll('.pl-item').forEach(function(el) {
      el.classList.add('vis');
    });
  }, 1200);


  /* ─────────────────────────────────────────
     SMOOTH ANCHORS
  ───────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const tgt = document.querySelector(a.getAttribute('href'));
      if (tgt) { e.preventDefault(); lenis.scrollTo(tgt, { offset: -72, duration: 1.4 }); }
    });
  });

  /* ─────────────────────────────────────────
     GSAP — orb pulse on section enter
  ───────────────────────────────────────── */
  if (window.gsap && window.ScrollTrigger) {
    ['work', 'about', 'stack', 'contact'].forEach(id => {
      const sec = document.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 55%',
        onEnter: () => gsap.fromTo(orb,
          { scale: 1 },
          { scale: 1.08, duration: .5, ease: 'power2.out', yoyo: true, repeat: 1 }
        ),
      });
    });
  }

})();

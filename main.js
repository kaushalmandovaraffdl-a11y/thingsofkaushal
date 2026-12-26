/**
 * THINGS OF KAUSHAL — NEXT-GEN AI AGENCY ENGINE
 * High-performance Vanilla JavaScript • 60FPS Neural Canvas • Interactive AI Simulator • Modal System
 */

document.addEventListener('DOMContentLoaded', () => {
  initDelegatedEventHandlers();
  initTokLoadingScreen();
  initNeuralCanvas();
  initNavbarScroll();
  initMobileMenu();
  initServicesDropdown();
  initCustomerTabs();
  initPlayingCardsServices();
  initFloatingSolutionsGallery();
  initModalSystem();
  initAboutMenu();
  initFaqSystem();
  initMoneyPlaneCursor();
  initFormValidation();
  initScrollAnimations();
  initMagneticButtons();
  initInstagramFeed();
  initHeroServiceOrbit();
  initScoutMascot();
  initLandingPageInteractions();
  initPageTransitions();
});

/* ==========================================================================
   0. DELEGATED EVENT HANDLERS (REPLACES INLINE HTML HANDLERS FOR XSS HARDENING)
   ========================================================================== */
function initDelegatedEventHandlers() {
  document.addEventListener('click', (e) => {
    const closeMobileEl = e.target.closest('[data-close-mobile]');
    if (closeMobileEl && typeof closeMobileMenu === 'function') {
      closeMobileMenu();
    }

    const openDemoEl = e.target.closest('[data-open-demo]');
    if (openDemoEl && typeof openDemoModal === 'function') {
      openDemoModal(openDemoEl.getAttribute('data-open-demo') || '');
      return;
    }

    if (e.target.closest('[data-open-about]') && typeof openAboutMenu === 'function') {
      openAboutMenu();
      return;
    }

    if (e.target.closest('[data-close-demo]') && typeof closeDemoModal === 'function') {
      closeDemoModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const target = e.target.closest('[data-open-demo][role="button"]');
    if (target && typeof openDemoModal === 'function') {
      e.preventDefault();
      openDemoModal(target.getAttribute('data-open-demo') || '');
    }
  });

  document.querySelectorAll('form[data-demo-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (typeof handleDemoSubmit === 'function') {
        handleDemoSubmit(e);
      }
    });
  });
}

/* ==========================================================================
   1. PRO LIVE VISUAL: INTERACTIVE NEURAL NETWORK CANVAS (HIGH-PERFORMANCE 60FPS)
   ========================================================================== */
function initNeuralCanvas() {
  // Ensure single shared canvas attached directly to document.body
  let canvas = document.getElementById('neural-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'neural-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
  } else if (canvas.parentElement !== document.body) {
    document.body.prepend(canvas);
  }

  // Deduplicate if multiple canvases exist
  const allCanvases = document.querySelectorAll('#neural-canvas');
  if (allCanvases.length > 1) {
    for (let i = 1; i < allCanvases.length; i++) {
      allCanvases[i].remove();
    }
  }

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];
  let mouse = { x: null, y: null, radius: 180 };
  let animationFrameId = null;
  let isRunning = false;
  let resizeTimeout = null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pre-render soft glowing particle textures to offscreen canvases
  // Eliminates expensive ctx.shadowBlur calls in the 60FPS render loop
  function createParticleSprite(r, g, b) {
    const size = 32;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const center = size / 2;
    const grad = octx.createRadialGradient(center, center, 0, center, center, center);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
    grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 0.8)`);
    grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.25)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    octx.fillStyle = grad;
    octx.beginPath();
    octx.arc(center, center, center, 0, Math.PI * 2);
    octx.fill();
    return off;
  }

  const spriteFern = createParticleSprite(86, 168, 57);
  const spriteLightFern = createParticleSprite(104, 198, 71);
  const spriteImperial = createParticleSprite(3, 38, 96);

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createParticles();
  }

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      resize();
      if (prefersReducedMotion) {
        drawStaticFrame();
      }
    }, 120);
  }, { passive: true });

  // Viewport-wide mouse tracking across all sections and scrolling
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  window.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget && !e.toElement) {
      mouse.x = null;
      mouse.y = null;
    }
  });

  // Touch tracking for mobile/touch screens
  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 0) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.65;
      this.vy = (Math.random() - 0.5) * 0.65;
      const randColor = Math.random();
      if (randColor > 0.45) {
        this.sprite = spriteFern;
      } else if (randColor > 0.3) {
        this.sprite = spriteLightFern;
      } else {
        this.sprite = spriteImperial;
      }
      this.radius = Math.random() * 2 + 1.2;
      this.spriteSize = this.radius * 7;
      this.halfSize = this.spriteSize / 2;
      this.pulseSpeed = Math.random() * 0.03 + 0.01;
      this.pulseVal = Math.random() * Math.PI;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Subtle mouse magnetic repulsion
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        if (dx > -180 && dx < 180 && dy > -180 && dy < 180) {
          const distSq = dx * dx + dy * dy;
          if (distSq < 32400 && distSq > 0) {
            const dist = Math.sqrt(distSq);
            const force = (180 - dist) / 180;
            this.x -= (dx / dist) * force * 1.4;
            this.y -= (dy / dist) * force * 1.4;
          }
        }
      }

      this.pulseVal += this.pulseSpeed;
    }

    draw() {
      const alpha = 0.35 + Math.sin(this.pulseVal) * 0.35;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(this.sprite, this.x - this.halfSize, this.y - this.halfSize, this.spriteSize, this.spriteSize);
    }
  }

  function createParticles() {
    particles = [];
    const isMobile = window.innerWidth <= 768;
    const maxParticles = isMobile ? 38 : 75;
    const count = Math.min(Math.floor((width * height) / (isMobile ? 18000 : 15000)), maxParticles);
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  function connectParticles() {
    const maxDist = 120;
    const maxDistSq = 14400;
    const len = particles.length;

    // Batched single-path stroke for all inter-particle connections (drastically cuts draw calls)
    ctx.beginPath();
    for (let i = 0; i < len; i++) {
      const pi = particles[i];
      for (let j = i + 1; j < len; j++) {
        const pj = particles[j];
        const dx = pi.x - pj.x;
        if (dx > maxDist || dx < -maxDist) continue;
        const dy = pi.y - pj.y;
        if (dy > maxDist || dy < -maxDist) continue;

        const distSq = dx * dx + dy * dy;
        if (distSq < maxDistSq) {
          ctx.moveTo(pi.x, pi.y);
          ctx.lineTo(pj.x, pj.y);
        }
      }
    }
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = '#56A839';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Batched mouse connecting lines
    if (mouse.x !== null && mouse.y !== null) {
      const mMaxDist = 140;
      const mMaxDistSq = 19600;
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const p = particles[i];
        const dx = p.x - mouse.x;
        if (dx > mMaxDist || dx < -mMaxDist) continue;
        const dy = p.y - mouse.y;
        if (dy > mMaxDist || dy < -mMaxDist) continue;
        const distSq = dx * dx + dy * dy;
        if (distSq < mMaxDistSq) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
        }
      }
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#76df4e';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  function drawStaticFrame() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].draw();
    }
    connectParticles();
  }

  function animate() {
    if (!isRunning) return;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    connectParticles();
    animationFrameId = requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (isRunning) return;
    isRunning = true;
    animate();
  }

  function stopAnimation() {
    isRunning = false;
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  // Setup and Initial Sizing
  resize();

  if (prefersReducedMotion) {
    drawStaticFrame();
    return;
  }

  // Page Visibility: Pause when tab is inactive / hidden to conserve GPU/battery
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAnimation();
    } else if (!document.body.classList.contains('tok-loader-active')) {
      startAnimation();
    }
  });

  // Defer animation during loading screen sequence to keep loader at solid 60FPS
  if (document.body.classList.contains('tok-loader-active')) {
    setTimeout(() => {
      if (!document.hidden) startAnimation();
    }, 4400);

    window.addEventListener('tok:loaderDone', () => {
      if (!document.hidden) startAnimation();
    }, { once: true });
  } else {
    startAnimation();
  }
}

/* ==========================================================================
   2. NAVBAR SCROLL & MOBILE MENU
   ========================================================================== */
function initNavbarScroll() {
  const navbar = document.getElementById('main-navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  }, { passive: true });
}

function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn') ||
    document.getElementById('mobile-toggle') ||
    document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer') ||
    document.getElementById('mobile-nav');
  if (!menuBtn || !drawer) return;

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = drawer.classList.contains('is-open');
    if (isOpen) {
      drawer.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    } else {
      drawer.classList.add('is-open');
      menuBtn.setAttribute('aria-expanded', 'true');
    }
  });

  const closeBtn = document.getElementById('mobile-close') || drawer.querySelector('.mobile_drawer_close');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMobileMenu();
    });
  }

  // Automatically close drawer when clicking any navigation link inside it
  drawer.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link) {
      closeMobileMenu();
    }
  });

  // Close when clicking outside drawer
  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('is-open') && !drawer.contains(e.target) && !menuBtn.contains(e.target)) {
      closeMobileMenu();
    }
  });

  // Close drawer on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
    }
  });
}

function closeMobileMenu() {
  const drawer = document.getElementById('mobile-nav-drawer') || document.getElementById('mobile-nav');
  const menuBtn = document.getElementById('mobile-menu-btn') ||
    document.getElementById('mobile-toggle') ||
    document.getElementById('menu-toggle');
  if (drawer) drawer.classList.remove('is-open');
  if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
}

/* ==========================================================================
   3. DIAGONAL REVIEWS CAROUSEL — CONTINUOUS MARQUEE (MAIN WEBSITE & LP)
   ========================================================================== */
function initCustomerTabs() {
  const carousel = document.getElementById('reviews-diagonal-carousel');
  const cards = carousel ? Array.from(carousel.querySelectorAll('.dc_card')) : [];
  const dots = carousel ? Array.from(carousel.querySelectorAll('.dc_dot')) : [];
  const prevBtn = document.getElementById('tab-prev');
  const nextBtn = document.getElementById('tab-next');

  if (!carousel || !cards.length) return;

  const total = cards.length;
  const SPEED_CARDS_PER_SEC = 0.198; // Moderate, smooth continuous speed (10% slower)
  let progress = 0; // Continuous float index [0, total)
  let isPaused = false;
  let lastTime = null;
  let rafId = null;

  function getGeometry() {
    const w = window.innerWidth;
    if (w <= 768) {
      return { xPct: 22, yPx: 38, minScale: 0.88, sideOpacity: 0.38 };
    }
    if (w <= 991) {
      return { xPct: 48, yPx: 46, minScale: 0.85, sideOpacity: 0.5 };
    }
    return { xPct: 62, yPx: 58, minScale: 0.82, sideOpacity: 0.52 };
  }

  function updateFrame() {
    const { xPct, yPx, minScale, sideOpacity } = getGeometry();
    const activeIdx = ((Math.round(progress) % total) + total) % total;

    cards.forEach((card, i) => {
      let diff = i - progress;
      while (diff > total / 2) diff -= total;
      while (diff < -total / 2) diff += total;

      const absDiff = Math.abs(diff);
      const tx = diff * xPct;
      const ty = diff * yPx;
      const scale = Math.max(0.68, 1 - absDiff * (1 - minScale));

      let opacity = 0;
      if (absDiff <= 1) {
        opacity = 1 - absDiff * (1 - sideOpacity);
      } else if (absDiff < 1.85) {
        opacity = sideOpacity * (1 - (absDiff - 1) / 0.85);
      }

      const zIndex = Math.max(1, Math.round(10 - absDiff * 3));
      const isActive = absDiff < 0.45;

      card.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(zIndex);
      card.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';

      card.classList.toggle('is-active', isActive);
      card.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    });

    dots.forEach((dot, i) => {
      const isActiveDot = i === activeIdx;
      dot.classList.toggle('active', isActiveDot);
      dot.setAttribute('aria-selected', isActiveDot ? 'true' : 'false');
    });
  }

  function tick(now) {
    if (lastTime === null) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!isPaused) {
      progress = (progress + SPEED_CARDS_PER_SEC * dt) % total;
    }

    updateFrame();
    rafId = requestAnimationFrame(tick);
  }

  function jumpTo(targetIndex) {
    progress = ((targetIndex % total) + total) % total;
    updateFrame();
  }

  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (Math.round(progress) % total !== i) jumpTo(i);
    });
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => jumpTo(i));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => jumpTo(Math.round(progress) - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => jumpTo(Math.round(progress) + 1));
  }

  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') jumpTo(Math.round(progress) - 1);
    if (e.key === 'ArrowRight') jumpTo(Math.round(progress) + 1);
  });

  // Touch swipe support
  let touchStartX = 0;
  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    isPaused = true;
  }, { passive: true });
  carousel.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      jumpTo(Math.round(progress) + (dx < 0 ? 1 : -1));
    }
    isPaused = false;
  }, { passive: true });

  // Pause on hover, resume on leave
  carousel.addEventListener('mouseenter', () => {
    isPaused = true;
  });
  carousel.addEventListener('mouseleave', () => {
    isPaused = false;
  });

  updateFrame();
  rafId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(rafId);
}

/* ==========================================================================
   3B. INTERACTIVE PLAYING CARDS — OUR SERVICES (HOMEPAGE)
   ========================================================================== */
function initPlayingCardsServices() {
  const deck = document.getElementById('services-playing-deck');
  if (!deck) return;

  const cards = Array.from(deck.querySelectorAll('.pc_card'));
  const sideLinks = Array.from(document.querySelectorAll('.pc_side_link'));
  const counterEl = document.getElementById('pc-counter');
  if (!cards.length) return;

  const total = cards.length;
  const order = cards.map((_, idx) => idx);

  const stackTransforms = [
    { x: 0, y: 0, rot: 0, scale: 1, opacity: 1 },
    { x: 18, y: 14, rot: 3.2, scale: 0.96, opacity: 0.92 },
    { x: -16, y: 26, rot: -3.0, scale: 0.92, opacity: 0.82 },
    { x: 12, y: 36, rot: 2.0, scale: 0.88, opacity: 0.65 },
    { x: -10, y: 44, rot: -1.6, scale: 0.85, opacity: 0.45 },
    { x: 0, y: 50, rot: 0, scale: 0.82, opacity: 0.25 }
  ];

  function renderStack() {
    const frontCardIdx = order[0];

    order.forEach((cardIdx, stackPos) => {
      const card = cards[cardIdx];
      const cfg = stackTransforms[Math.min(stackPos, stackTransforms.length - 1)];

      card.classList.remove('is-front', 'is-dragging', 'is-flipping');
      card.style.transform = `translate3d(${cfg.x}px, ${cfg.y}px, 0) rotate(${cfg.rot}deg) scale(${cfg.scale})`;
      card.style.opacity = String(cfg.opacity);
      card.style.zIndex = String(total - stackPos + 4);
      card.style.pointerEvents = stackPos === 0 ? 'auto' : 'none';

      if (stackPos === 0) {
        card.classList.add('is-front');
      }
      card.setAttribute('aria-hidden', stackPos === 0 ? 'false' : 'true');
    });

    sideLinks.forEach((link) => {
      const navIdx = Number(link.getAttribute('data-pc-nav'));
      link.classList.toggle('is-active-service', navIdx === frontCardIdx);
    });

    if (counterEl) {
      counterEl.textContent = `${frontCardIdx + 1} / ${total}`;
    }
  }

  let dragState = null;

  deck.addEventListener('pointerdown', (e) => {
    const frontCard = cards[order[0]];
    if (!frontCard) return;
    if (e.target.closest('a, button')) return;
    if (e.button !== undefined && e.button !== 0) return;

    dragState = {
      card: frontCard,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      active: false
    };
    frontCard.setPointerCapture(e.pointerId);
  });

  deck.addEventListener('pointermove', (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;

    if (!dragState.active && Math.hypot(dx, dy) > 6) {
      dragState.active = true;
      dragState.card.classList.add('is-dragging');
    }

    if (dragState.active) {
      dragState.dx = dx;
      dragState.dy = dy;
      const rot = dx * 0.065;
      dragState.card.style.transform = `translate3d(${dx}px, ${dy * 0.35}px, 0) rotate(${rot.toFixed(2)}deg) scale(1.01)`;
    }
  });

  function endDrag(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const { card, dx, dy, active } = dragState;
    dragState = null;

    card.classList.remove('is-dragging');

    if (active && (Math.abs(dx) > 75 || Math.abs(dy) > 95)) {
      const dir = dx >= 0 ? 1 : -1;
      card.classList.add('is-flipping');
      card.style.transform = `translate3d(${dir * 380}px, ${dy * 0.4 - 24}px, 0) rotate(${dir * 22}deg) scale(0.86)`;
      card.style.opacity = '0.15';

      setTimeout(() => {
        order.push(order.shift());
        renderStack();
      }, 240);
    } else {
      renderStack();
    }
  }

  deck.addEventListener('pointerup', endDrag);
  deck.addEventListener('pointercancel', endDrag);

  renderStack();
}

/* ==========================================================================
   3C. FLOATING GALLERY — MORE WAYS TO GROW YOUR BUSINESS (HOMEPAGE)
   ========================================================================== */
function initFloatingSolutionsGallery() {
  const gallery = document.getElementById('floating-solutions-gallery');
  if (!gallery) return;

  const cards = Array.from(gallery.querySelectorAll('.sol_tile_card'));
  if (!cards.length) return;

  const total = cards.length;
  const ORBIT_SPEED = 0.16; // Smooth, moderate orbital speed (rad/sec)
  let baseAngle = -Math.PI / 2;
  let isPaused = false;
  let lastTime = null;

  function getRadii() {
    const w = window.innerWidth;
    if (w <= 768) return null;
    if (w <= 1099) return { rx: 295, ry: 248 };
    return { rx: 420, ry: 280 };
  }

  function updateOrbit() {
    const radii = getRadii();
    if (!radii) {
      cards.forEach((card) => {
        card.style.transform = '';
        card.style.zIndex = '';
      });
      return;
    }

    cards.forEach((card, i) => {
      const angle = baseAngle + (i * Math.PI * 2) / total;
      const x = Math.cos(angle) * radii.rx;
      const y = Math.sin(angle) * radii.ry;
      const depth = (Math.sin(angle) + 1) / 2; // 0 (top/back) -> 1 (bottom/front)
      const scale = 0.93 + depth * 0.08;
      const zIndex = Math.round(2 + depth * 6);

      card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
      card.style.zIndex = String(zIndex);
    });
  }

  function tick(now) {
    if (lastTime === null) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!isPaused && getRadii()) {
      baseAngle += ORBIT_SPEED * dt;
    }

    updateOrbit();
    requestAnimationFrame(tick);
  }

  gallery.addEventListener('mouseenter', () => {
    isPaused = true;
  });
  gallery.addEventListener('mouseleave', () => {
    isPaused = false;
  });

  window.addEventListener('resize', updateOrbit, { passive: true });
  updateOrbit();
  requestAnimationFrame(tick);
}

/* ==========================================================================
   3B. LEGACY TAB MENU SCROLL HELPER (NO-OP WHEN DIAGONAL CAROUSEL ACTIVE)
   ========================================================================== */
function _unusedLegacyTabsCheck() {
  const tabsMenu = document.querySelector('.at_tabs-menu');
  const tabsNavWrapper = document.querySelector('.at_tabs_nav_wrapper');
  if (tabsMenu && tabsNavWrapper) {
    const checkScrollEnd = () => {
      const maxScroll = tabsMenu.scrollWidth - tabsMenu.clientWidth;
      if (maxScroll <= 5 || tabsMenu.scrollLeft >= maxScroll - 15) {
        tabsNavWrapper.classList.add('is-scrolled-end');
      } else {
        tabsNavWrapper.classList.remove('is-scrolled-end');
      }
    };
    tabsMenu.addEventListener('scroll', checkScrollEnd, { passive: true });
    window.addEventListener('resize', checkScrollEnd, { passive: true });
    checkScrollEnd();
  }

  startAutoplay();
}

/* ==========================================================================
   5. SCHEDULE A DEMO MODAL DIALOG
   ========================================================================== */
function initModalSystem() {
  const modal = document.getElementById('demo-modal');
  if (!modal) return;

  // Close when clicking outside dialog
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeDemoModal();
    }
  });

  // Close on Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeDemoModal();
    }
  });
}

function openDemoModal(serviceName = '') {
  const modal = document.getElementById('demo-modal');
  const serviceSelect = document.getElementById('service-interest');
  const form = document.getElementById('demo-form');
  const successState = document.getElementById('modal-success');

  if (!modal) return;

  // Reset form views and validation states
  if (form) {
    form.style.display = 'flex';
    resetFormValidation(form);
  }
  if (successState) successState.style.display = 'none';

  // Prefill service if provided, or reset to placeholder
  if (serviceSelect) {
    if (serviceName) {
      let matched = false;
      for (let i = 0; i < serviceSelect.options.length; i++) {
        if (serviceSelect.options[i].text.toLowerCase().includes(serviceName.toLowerCase()) ||
          serviceSelect.options[i].value.toLowerCase().includes(serviceName.toLowerCase())) {
          serviceSelect.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (!matched) {
        serviceSelect.selectedIndex = 0;
      }
    } else {
      serviceSelect.selectedIndex = 0;
    }
  }

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  const firstInput = document.getElementById('client-name') || (form && form.querySelector('input:not([type="hidden"])'));
  if (firstInput) {
    setTimeout(() => firstInput.focus(), 150);
  }
}

function closeDemoModal() {
  const modal = document.getElementById('demo-modal');
  if (!modal) return;

  if (modal.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  // Reset form and state after closing animation finishes
  setTimeout(() => {
    const form = document.getElementById('demo-form');
    const successState = document.getElementById('modal-success');
    if (form) {
      form.reset();
      resetFormValidation(form);
      form.style.display = 'flex';

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <span>Confirm Demo Request</span>
          <span class="curvy-line">
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <path d="M1 2.5L1 3.5C1 5.15685 2.34315 6.5 4 6.5L9.5 6.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M7 3.5L10 6.5L7 9.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>`;
      }
    }
    if (successState) {
      successState.style.display = 'none';
    }
  }, 300);
}

// ==========================================================================
// GOOGLE SHEETS WEBHOOK CONFIGURATION
// Replace the URL below with your Google Apps Script Web App URL:
// e.g. 'https://script.google.com/macros/s/AKfycb.../exec'
// ==========================================================================
const GOOGLE_SHEETS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxYZabBFgWLRm7e91E8pZJzATdp1FbCU6IEVUUxWQrisxpPaM9FvGypvhuhKHTY1XPs/exec';

/* ==========================================================================
   PROFESSIONAL FORM VALIDATION SYSTEM (GRAVITY FORMS PATTERN)
   ========================================================================== */

/**
 * Normalizes Indian mobile numbers:
 * Cleans spaces, dashes, brackets, periods.
 * Removes country code (+91, 91) or leading 0 when followed by a 10-digit number.
 * Returns the normalized 10-digit number.
 */
function normalizeIndianPhone(raw) {
  if (!raw) return '';
  let cleaned = String(raw).trim().replace(/[\s\-\(\)\.]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  } else if (cleaned.startsWith('91') && cleaned.length === 12 && /^[6-9]/.test(cleaned.slice(2))) {
    cleaned = cleaned.slice(2);
  }
  return cleaned;
}

/**
 * Validates an individual input/select field against business criteria.
 * Returns { valid: boolean, message: string, normalized?: string }
 */
function validateField(input) {
  if (!input) return { valid: true, message: '' };
  const name = input.getAttribute('name') || input.id || '';
  const value = input.value !== undefined ? input.value : '';

  // 1. FULL NAME VALIDATION
  if (name === 'name' || input.id === 'client-name' || input.id === 'lead-name') {
    const trimmed = value.trim();
    if (!trimmed) {
      return { valid: false, message: 'Please enter your full name.' };
    }
    // Must contain letters, not only numbers or special chars. Support Indian and international names.
    const hasLetters = /[\p{L}]/u.test(trimmed);
    const onlyNumbers = /^[\d\s]+$/.test(trimmed);
    const validChars = /^[\p{L}\p{M}\s.'\-]+$/u.test(trimmed);

    if (!hasLetters || onlyNumbers || !validChars || trimmed.length < 2) {
      return { valid: false, message: 'Please enter your full name.' };
    }
    return { valid: true, message: '' };
  }

  // 2. EMAIL VALIDATION
  if (name === 'email' || input.id === 'client-email' || input.id === 'lead-email') {
    const trimmed = value.trim();
    if (!trimmed) {
      return { valid: false, message: 'Please enter a valid email address.' };
    }
    // Rejects missing @, missing domain, missing TLD, incomplete emails
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmed)) {
      return { valid: false, message: 'Please enter a valid email address.' };
    }
    return { valid: true, message: '' };
  }

  // 3. PHONE NUMBER VALIDATION (INDIAN MOBILE 10-DIGIT)
  if (name === 'phone' || input.id === 'client-phone' || input.id === 'lead-phone') {
    const trimmed = value.trim();
    if (!trimmed) {
      return { valid: false, message: 'Please enter a valid 10-digit Indian mobile number.' };
    }
    // Reject invalid characters like letters
    if (!/^[0-9+\s\-().]+$/.test(trimmed)) {
      return { valid: false, message: 'Please enter a valid 10-digit Indian mobile number.' };
    }
    const normalized = normalizeIndianPhone(trimmed);
    // Exactly 10 digits, starts with 6, 7, 8, or 9, not all repeated digits
    const isValidIndianMobile = /^[6-9]\d{9}$/.test(normalized);
    const isRepeatedDigits = /^(\d)\1{9}$/.test(normalized);

    if (!isValidIndianMobile || isRepeatedDigits) {
      return { valid: false, message: 'Please enter a valid 10-digit Indian mobile number.' };
    }
    return { valid: true, message: '', normalized: normalized };
  }

  // 4. SERVICE SELECTION VALIDATION
  if (name === 'service' || input.id === 'service-interest' || input.id === 'lead-service') {
    const val = value.trim();
    if (!val || val === '' || val === 'disabled') {
      return { valid: false, message: 'Please select a service of interest.' };
    }
    return { valid: true, message: '' };
  }

  return { valid: true, message: '' };
}

/**
 * Sets error state on an input element and renders the inline message.
 */
function setFieldError(field, message) {
  if (!field) return;
  field.classList.add('is-invalid');
  field.setAttribute('aria-invalid', 'true');

  const parent = field.closest('.form_group') || field.parentElement;
  let errorEl = parent.querySelector('.form-error-msg');
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.className = 'form-error-msg';
    errorEl.setAttribute('role', 'alert');
    parent.appendChild(errorEl);
  }
  errorEl.textContent = message;
  errorEl.style.display = 'block';
}

/**
 * Clears error state from an input element and hides the inline message.
 */
function clearFieldError(field) {
  if (!field) return;
  field.classList.remove('is-invalid');
  field.removeAttribute('aria-invalid');

  const parent = field.closest('.form_group') || field.parentElement;
  const errorEl = parent.querySelector('.form-error-msg');
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.style.display = 'none';
  }
}

/**
 * Updates or renders the top Gravity Forms validation summary alert.
 */
function updateValidationSummary(form, errorItems) {
  if (!form) return;
  let summary = form.parentElement.querySelector('.form_validation_summary') || form.querySelector('.form_validation_summary');

  if (!errorItems || errorItems.length === 0) {
    if (summary) {
      summary.style.display = 'none';
      summary.innerHTML = '';
    }
    return;
  }

  if (!summary) {
    summary = document.createElement('div');
    summary.className = 'form_validation_summary';
    summary.setAttribute('role', 'alert');
    form.parentNode.insertBefore(summary, form);
  }

  const listItems = errorItems.map(item => {
    return `<li><a href="javascript:void(0)" data-target-id="${item.id}" data-target-name="${item.name}">${item.label}: ${item.message}</a></li>`;
  }).join('');

  summary.innerHTML = `
    <div class="form_validation_summary_header">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <span>There was a problem with your submission. Please review the fields below.</span>
    </div>
    <ul class="form_validation_summary_list">${listItems}</ul>
  `;
  summary.style.display = 'block';

  // Bind clickable error items to focus respective fields
  summary.querySelectorAll('a[data-target-id]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target-id');
      const targetName = link.getAttribute('data-target-name');
      const targetField = (targetId && document.getElementById(targetId)) ||
        (targetName && form.querySelector(`[name="${targetName}"]`));
      if (targetField) {
        targetField.focus();
        targetField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });
}

function showSubmissionError(form, message) {
  if (!form) return;
  let errBanner = form.parentElement.querySelector('.form_submission_error') || form.querySelector('.form_submission_error');
  if (!errBanner) {
    errBanner = document.createElement('div');
    errBanner.className = 'form_submission_error';
    errBanner.setAttribute('role', 'alert');
    form.parentNode.insertBefore(errBanner, form);
  }
  errBanner.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
    <span>${message}</span>
  `;
  errBanner.style.display = 'flex';
}

function clearSubmissionError(form) {
  if (!form) return;
  const errBanner = form.parentElement.querySelector('.form_submission_error') || form.querySelector('.form_submission_error');
  if (errBanner) {
    errBanner.style.display = 'none';
  }
}

function resetFormValidation(form) {
  if (!form) return;
  form.dataset.submitting = 'false';
  form.querySelectorAll('.is-invalid').forEach(el => clearFieldError(el));
  updateValidationSummary(form, []);
  clearSubmissionError(form);
}

function refreshFormSummary(form) {
  if (!form) return;
  const invalidFields = form.querySelectorAll('.is-invalid');
  if (invalidFields.length === 0) {
    updateValidationSummary(form, []);
    return;
  }
  const errors = [];
  invalidFields.forEach(f => {
    const res = validateField(f);
    if (!res.valid) {
      const label = f.closest('.form_group')?.querySelector('label')?.textContent?.replace(/\*/g, '')?.trim() || f.name;
      errors.push({
        id: f.id || f.name,
        name: f.name,
        label: label,
        message: res.message
      });
    }
  });
  updateValidationSummary(form, errors);
}

/**
 * Initializes automatic real-time validation and input restrictions.
 */
function initFormValidation() {
  // Input event: clear errors immediately as user types valid characters
  document.addEventListener('input', (e) => {
    const target = e.target;
    if (!target) return;
    const name = target.getAttribute('name');

    // Phone character filtering: only allow numbers, +, -, (, ), ., and spaces
    if (name === 'phone' || target.type === 'tel') {
      const filtered = target.value.replace(/[^0-9+\s\-().]/g, '');
      if (filtered !== target.value) {
        target.value = filtered;
      }
    }

    if (['name', 'email', 'phone'].includes(name) || target.classList.contains('is-invalid')) {
      if (target.classList.contains('is-invalid')) {
        const res = validateField(target);
        if (res.valid) {
          clearFieldError(target);
          const form = target.closest('form');
          if (form) refreshFormSummary(form);
        }
      }
    }
  });

  // Change event: for select dropdowns and autofill changes
  document.addEventListener('change', (e) => {
    const target = e.target;
    if (!target) return;
    const name = target.getAttribute('name');
    if (name === 'service' || target.classList.contains('is-invalid')) {
      const res = validateField(target);
      if (res.valid) {
        clearFieldError(target);
        const form = target.closest('form');
        if (form) refreshFormSummary(form);
      }
    }
  });
}

/**
 * Main form submission handler with complete Gravity Forms style validation.
 */
function handleDemoSubmit(event) {
  event.preventDefault();

  const form = event.target || document.getElementById('demo-form');
  if (!form) return;

  const successState = document.getElementById('modal-success') ||
    (form.parentElement && form.parentElement.querySelector('.modal_success_state, .modal_success'));
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnContent = submitBtn ? submitBtn.innerHTML : '';

  // Clear previous submission errors
  clearSubmissionError(form);

  // Identify mandatory fields
  const nameField = form.querySelector('[name="name"]') || form.querySelector('#client-name, #lead-name');
  const emailField = form.querySelector('[name="email"]') || form.querySelector('#client-email, #lead-email');
  const phoneField = form.querySelector('[name="phone"]') || form.querySelector('#client-phone, #lead-phone');
  const serviceField = form.querySelector('[name="service"]') || form.querySelector('#service-interest, #lead-service');

  const fieldsToValidate = [
    { field: nameField, label: 'Full Name' },
    { field: emailField, label: 'Email Address' },
    { field: phoneField, label: 'Phone Number' },
    { field: serviceField, label: 'Service of Interest' }
  ];

  const errors = [];
  let firstInvalidField = null;

  fieldsToValidate.forEach(item => {
    if (!item.field) return;
    const result = validateField(item.field);
    if (!result.valid) {
      setFieldError(item.field, result.message);
      errors.push({
        id: item.field.id || item.field.name,
        name: item.field.name,
        label: item.label,
        message: result.message
      });
      if (!firstInvalidField) {
        firstInvalidField = item.field;
      }
    } else {
      clearFieldError(item.field);
    }
  });

  // Display top validation summary if any errors exist
  updateValidationSummary(form, errors);

  // If any field is invalid, STOP submission immediately!
  if (errors.length > 0) {
    if (firstInvalidField) {
      firstInvalidField.focus();
      firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return false;
  }

  // Prevent duplicate submissions while form is processing
  if (form.dataset.submitting === 'true') {
    return false;
  }
  form.dataset.submitting = 'true';

  // Set loading state on submit button
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <span style="display:inline-flex; align-items:center; gap:0.5rem;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation: spin 1s linear infinite;">
          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
          <path d="M12 2a10 10 0 0 1 10 10"></path>
        </svg>
        Sending Request...
      </span>`;
  }

  // Collect form data and normalize fields
  const formData = new FormData(form);
  const rawClientName = (formData.get('name') || '').trim();
  const clientName = rawClientName || 'Client';
  const clientEmail = (formData.get('email') || '').trim().toLowerCase();
  const normalizedPhone = normalizeIndianPhone(formData.get('phone'));

  // Ensure normalized and trimmed values are passed
  formData.set('name', rawClientName);
  formData.set('email', clientEmail);
  formData.set('phone', normalizedPhone);

  // Add metadata for Google Sheets
  formData.append('submissionDate', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
  formData.append('pageSource', window.location.href);

  const showSuccess = () => {
    form.dataset.submitting = 'false';
    form.reset();
    resetFormValidation(form);

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnContent;
    }

    if (successState) {
      form.style.display = 'none';
      successState.style.display = 'block';

      const successHeader = successState.querySelector('h4');
      if (successHeader) {
        successHeader.textContent = `Demo Request Received, ${clientName}!`;
      }
    }
  };

  // Convert to URLSearchParams for 100% reliable Google Apps Script parsing
  const urlParams = new URLSearchParams();
  for (const [key, value] of formData.entries()) {
    urlParams.append(key, value);
  }

  // If Google Sheets Web App URL is configured, POST to Google Sheets
  if (GOOGLE_SHEETS_SCRIPT_URL && GOOGLE_SHEETS_SCRIPT_URL.trim().startsWith('http')) {
    fetch(GOOGLE_SHEETS_SCRIPT_URL.trim(), {
      method: 'POST',
      body: urlParams,
      mode: 'no-cors' // Crucial for Google Apps Script Web App redirects
    })
      .then(() => {
        showSuccess();
      })
      .catch((error) => {
        console.error('Error submitting to Google Sheets:', error);
        form.dataset.submitting = 'false';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnContent;
        }
        showSubmissionError(form, 'We could not submit your request due to a network connection issue. Please check your connection or contact us directly on WhatsApp.');
      });
  } else {
    // Demonstration / Preview mode when URL is not configured
    console.info('Google Sheets URL not configured yet. Form submitted in preview mode.');
    setTimeout(() => {
      showSuccess();
    }, 600);
  }
}

// Expose modal functions to window for inline HTML onclick handlers
window.openDemoModal = openDemoModal;
window.closeDemoModal = closeDemoModal;
window.handleDemoSubmit = handleDemoSubmit;
window.closeMobileMenu = closeMobileMenu;

/* ==========================================================================
   6. ABOUT MEGA MENU SYSTEM (UNIFIED SITE-WIDE DROPDOWN)
   ========================================================================== */
function initAboutMenu() {
  // Legacy full-screen modal system is disabled site-wide in favor of the unified About dropdown
}

function openAboutMenu() {
  const aboutDropdown = document.getElementById('about-dropdown');
  const aboutToggle = document.getElementById('about-toggle');
  if (aboutDropdown && aboutToggle && window.innerWidth > 900) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    aboutDropdown.classList.add('is-open');
    aboutToggle.setAttribute('aria-expanded', 'true');
    return;
  }
  const ourStoryLink = document.querySelector('a[href*="our-story"]');
  if (ourStoryLink) {
    window.location.href = ourStoryLink.getAttribute('href');
  }
}

function closeAboutMenu() {
  const aboutDropdown = document.getElementById('about-dropdown');
  const aboutToggle = document.getElementById('about-toggle');
  if (aboutDropdown && aboutToggle) {
    aboutDropdown.classList.remove('is-open');
    aboutToggle.setAttribute('aria-expanded', 'false');
  }
}

window.openAboutMenu = openAboutMenu;
window.closeAboutMenu = closeAboutMenu;
window.initAboutMenu = initAboutMenu;

/* ==========================================================================
   8. FAQ ACCORDION SYSTEM
   ========================================================================== */
function initFaqSystem() {
  const faqItems = document.querySelectorAll('.faq_item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const question = item.querySelector('.faq_question');
    if (!question) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // Close all other accordion items for clean UX
      faqItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('is-open');
          const btn = other.querySelector('.faq_question');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });

      if (isOpen) {
        item.classList.remove('is-open');
        question.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('is-open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
window.initFaqSystem = initFaqSystem;

/* ==========================================================================
   9. THE MONEY PLANE CURSOR & MULTI-STATE ANIMATION ENGINE
   ========================================================================== */
function initMoneyPlaneCursor() {
  // Prevent duplicate initialization
  if (document.getElementById('tok-money-cursor')) return;

  // 1. Accessibility & Device Detection
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hasFinePointer) {
    // Touch or mobile device - preserve standard OS cursor
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 2. Inject Cursor Element
  const cursor = document.createElement('div');
  cursor.id = 'tok-money-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = `
    <div class="plane-inner">
      <svg width="38" height="38" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="tokJet" x1="65" y1="50" x2="98" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
            <stop offset="35%" stop-color="#7bf34d" stop-opacity="0.9" />
            <stop offset="100%" stop-color="#56A839" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="wingTop" x1="8" y1="35" x2="82" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#a4dca0" />
            <stop offset="50%" stop-color="#78ba70" />
            <stop offset="100%" stop-color="#5a9852" />
          </linearGradient>
          <linearGradient id="wingBottom" x1="8" y1="65" x2="82" y2="65" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#64a55c" />
            <stop offset="60%" stop-color="#468040" />
            <stop offset="100%" stop-color="#32632b" />
          </linearGradient>
          <linearGradient id="underFold" x1="8" y1="50" x2="82" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#2a5323" />
            <stop offset="100%" stop-color="#193814" />
          </linearGradient>
        </defs>

        <!-- Thruster Jet Flame Trails (Pointing Right from rear) -->
        <path d="M72 49 L96 46 L92 50 L96 54 L72 51 Z" fill="url(#tokJet)" opacity="0.85" />
        <circle cx="73" cy="50" r="2.5" fill="#ffffff" />
        <circle cx="82" cy="50" r="1.5" fill="#7bf34d" />

        <!-- Underbody Keel Shadow Fold -->
        <polygon points="6,50 82,78 68,50" fill="url(#underFold)" />

        <!-- Top Wing (Upper Fold) -->
        <polygon points="6,50 82,20 64,48" fill="url(#wingTop)" stroke="#234a1d" stroke-width="0.75" stroke-linejoin="round" />

        <!-- Bottom Wing (Lower Fold) -->
        <polygon points="6,50 64,52 82,78" fill="url(#wingBottom)" stroke="#234a1d" stroke-width="0.75" stroke-linejoin="round" />

        <!-- Center Spine Fold / High-gloss Keel -->
        <polygon points="6,50 64,48 76,50 64,52" fill="#d8f5d2" />

        <!-- Security Thread / Banknote Strip -->
        <line x1="36" y1="34" x2="44" y2="48" stroke="#173e13" stroke-width="1.8" stroke-dasharray="2 1.5" />

        <!-- Indian Rupee (₹) Symbol on Top Wing -->
        <g transform="translate(42, 28) scale(0.85) rotate(14)">
          <text x="0" y="11" font-family="'Segoe UI', Roboto, -apple-system, sans-serif" font-weight="900" font-size="14" fill="#0c2609" letter-spacing="-0.5">₹</text>
        </g>

        <!-- ₹500 Denomination on Rear Edge -->
        <g transform="translate(58, 25) scale(0.7) rotate(18)">
          <text x="0" y="9" font-family="'Segoe UI', Roboto, -apple-system, sans-serif" font-weight="800" font-size="10.5" fill="#143610">500</text>
        </g>

        <!-- Rupee Banknote Geometric Guilloche Arc Lines -->
        <circle cx="30" cy="40" r="5" stroke="#366b30" stroke-width="0.8" fill="none" opacity="0.75" />
        <line x1="20" y1="46" x2="74" y2="26" stroke="#33662c" stroke-width="0.75" opacity="0.7" />
        <line x1="24" y1="48" x2="80" y2="29" stroke="#b6ecb2" stroke-width="0.5" opacity="0.8" />

        <!-- Crisp White Crease Edge Highlights -->
        <line x1="6" y1="50" x2="82" y2="20" stroke="#ebfae8" stroke-width="1" opacity="0.8" />
        <line x1="6" y1="50" x2="76" y2="50" stroke="#ffffff" stroke-width="1.2" opacity="0.95" />
      </svg>
    </div>
  `;
  document.body.appendChild(cursor);

  // 2B. Lightweight Digital Wave Particle Canvas (Pointer + Motion Enabled Only)
  let waveCanvas = null;
  let waveCtx = null;
  const particles = [];
  const MAX_PARTICLES = 120;

  if (!prefersReducedMotion) {
    waveCanvas = document.createElement('canvas');
    waveCanvas.id = 'tok-cursor-wave';
    waveCanvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(waveCanvas);
    waveCtx = waveCanvas.getContext('2d');

    const resizeWaveCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      waveCanvas.width = Math.floor(window.innerWidth * dpr);
      waveCanvas.height = Math.floor(window.innerHeight * dpr);
      waveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeWaveCanvas();
    window.addEventListener('resize', resizeWaveCanvas, { passive: true });
  }

  // 3. Mouse Tracking & State Management
  let mouseX = -100;
  let mouseY = -100;
  let targetX = -100;
  let targetY = -100;
  let prevEmitX = -100;
  let prevEmitY = -100;
  let wavePhase = 0;

  function spawnWaveParticles(x, y, vx, vy, speed) {
    if (!waveCtx || document.hidden || document.body.classList.contains('tok-loader-active')) return;
    const len = Math.hypot(vx, vy) || 1;
    const dirX = vx / len;
    const dirY = vy / len;
    // Perpendicular vector for flowing wave oscillation
    const perpX = -dirY;
    const perpY = dirX;

    // Emit from rear/tail behind the cursor tip (+16px, +18px offset for 52deg plane tail)
    const tailX = x + 14;
    const tailY = y + 17;

    const count = speed > 16 ? 4 : speed > 7 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      wavePhase += 0.48;
      // Layered ribbon offsets create a textured multi-strand digital wave
      const strand = (i % 3) - 1;
      const spread = strand * 3.4 + (Math.random() - 0.5) * 2.2;
      const isHighlight = Math.random() < 0.24;
      particles.push({
        x: tailX - dirX * (i * 2.4) + perpX * spread,
        y: tailY - dirY * (i * 2.4) + perpY * spread,
        vx: -dirX * (0.45 + Math.random() * 0.65),
        vy: -dirY * (0.45 + Math.random() * 0.65),
        perpX,
        perpY,
        phase: wavePhase + strand * 0.55 + i * 0.25,
        amp: 0.55 + Math.random() * 0.7,
        radius: isHighlight ? 1.65 : 1.3 + Math.random() * 1.0,
        life: 0,
        maxLife: 56 + Math.random() * 24,
        highlight: isHighlight
      });
    }
  }

  // Track Mouse Position
  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;

    if (!cursor.classList.contains('is-visible')) {
      cursor.classList.add('is-visible');
      mouseX = targetX;
      mouseY = targetY;
      prevEmitX = targetX;
      prevEmitY = targetY;
      return;
    }

    const dx = targetX - prevEmitX;
    const dy = targetY - prevEmitY;
    const dist = Math.hypot(dx, dy);
    if (dist >= 2.2) {
      spawnWaveParticles(targetX, targetY, dx, dy, dist);
      prevEmitX = targetX;
      prevEmitY = targetY;
    }
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
  });

  window.addEventListener('mouseenter', () => {
    cursor.classList.add('is-visible');
  });

  // Hover detection for interactive elements
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('a, button, input, select, textarea, [role="button"], .service_card, .sol_tile_card, .about_menu_item');
    if (target) {
      cursor.classList.add('is-hovering');
    } else {
      cursor.classList.remove('is-hovering');
    }
  }, { passive: true });

  // Mousedown & Mouseup interaction
  window.addEventListener('mousedown', () => {
    cursor.classList.add('is-clicking');
  });

  window.addEventListener('mouseup', () => {
    cursor.classList.remove('is-clicking');
  });

  // 4. Smooth Cursor & Digital Wave Animation Loop (requestAnimationFrame)
  function animate() {
    requestAnimationFrame(animate);

    if (document.hidden) return;

    // Smooth cursor interpolation
    mouseX += (targetX - mouseX) * 0.65;
    mouseY += (targetY - mouseY) * 0.65;

    // Hotspot aligned at the sharp tip of the 52deg pointing plane (~10px, ~7px inside 40x40 box)
    cursor.style.transform = `translate3d(${mouseX - 10}px, ${mouseY - 7}px, 0)`;

    // Render & update Digital Wave particles
    if (waveCtx) {
      waveCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        const alpha = (1 - progress) * (1 - progress * 0.5) * 0.92;
        const waveOffset = Math.sin(p.phase + p.life * 0.24) * p.amp;
        p.x += p.vx + p.perpX * waveOffset;
        p.y += p.vy + p.perpY * waveOffset;

        waveCtx.save();
        waveCtx.globalAlpha = alpha;
        waveCtx.shadowBlur = p.highlight ? 9 : 12;
        waveCtx.shadowColor = p.highlight ? 'rgba(250, 250, 250, 0.9)' : 'rgba(104, 198, 71, 0.95)';
        waveCtx.fillStyle = p.highlight ? '#FAFAFA' : '#56A839';
        waveCtx.beginPath();
        waveCtx.arc(p.x, p.y, p.radius * (1 - progress * 0.35), 0, Math.PI * 2);
        waveCtx.fill();
        waveCtx.restore();
      }
    }
  }

  requestAnimationFrame(animate);
}

window.initMoneyPlaneCursor = initMoneyPlaneCursor;

/* ==========================================================================
   TOK CINEMATIC LOADING SCREEN SYSTEM (5.8s DURATION)
   ========================================================================== */
function initTokLoadingScreen() {
  const overlay = document.getElementById('tok-loader-overlay');
  if (!overlay) {
    window.__tokLoaderDone = true;
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const forceIntro = urlParams.has('intro') || urlParams.has('replay');
  const hasViewed = sessionStorage.getItem('tok_loader_viewed');

  function finishLoader() {
    window.__tokLoaderDone = true;
    document.body.classList.remove('tok-loader-active');
    document.body.style.overflow = '';
    sessionStorage.setItem('tok_loader_viewed', 'true');
    window.dispatchEvent(new CustomEvent('tok:loaderDone'));
  }

  // If already viewed in this browsing session and not forcing replay, immediately remove
  if (hasViewed && !forceIntro) {
    overlay.remove();
    finishLoader();
    return;
  }

  // Active state for initial entry
  document.body.classList.add('tok-loader-active');
  document.body.style.overflow = 'hidden';

  // Total cinematic animation duration is ~5.8s
  const revealTimer = setTimeout(() => {
    finishLoader();
  }, 5200);

  const cleanupTimer = setTimeout(() => {
    if (overlay && overlay.parentNode) {
      overlay.remove();
    }
  }, 6000);

  // Safety shortcut: Esc clears loader if needed during review
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && overlay.parentNode) {
      clearTimeout(revealTimer);
      clearTimeout(cleanupTimer);
      finishLoader();
      overlay.remove();
    }
  }, { once: true });
}

window.initTokLoadingScreen = initTokLoadingScreen;







/**
 * Navigation Mega Dropdowns — Smooth Hover, Debounced Transit, Touch & Keyboard Support
 */
function initServicesDropdown() {
  const dropdowns = document.querySelectorAll('.nav_dropdown');
  if (!dropdowns.length) return;

  dropdowns.forEach(dropdown => {
    if (dropdown.dataset.dropdownInitialized === 'true') return;
    dropdown.dataset.dropdownInitialized = 'true';

    const toggle = dropdown.querySelector('.nav_dropdown_toggle');
    const menu = dropdown.querySelector('.nav_dropdown_menu');
    if (!toggle || !menu) return;

    let closeTimer = null;

    function openDropdown() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      dropdowns.forEach(other => {
        if (other !== dropdown && other.classList.contains('is-open')) {
          other.classList.remove('is-open');
          const otherToggle = other.querySelector('.nav_dropdown_toggle');
          if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
        }
      });
      dropdown.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    }

    function scheduleClose() {
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        dropdown.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        closeTimer = null;
      }, 180); // 180ms grace period prevents closing during quick diagonal cursor transit
    }

    function closeImmediately() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      dropdown.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    // Desktop hover with debounce
    dropdown.addEventListener('mouseenter', openDropdown);
    dropdown.addEventListener('mouseleave', scheduleClose);

    // Focus within for keyboard accessibility
    dropdown.addEventListener('focusin', openDropdown);
    dropdown.addEventListener('focusout', (e) => {
      if (!dropdown.contains(e.relatedTarget)) {
        closeImmediately();
      }
    });

    // Touch and click toggle support
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = dropdown.classList.contains('is-open');
      if (isOpen) {
        closeImmediately();
      } else {
        openDropdown();
      }
    });

    // Clicking outside closes the dropdown
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) {
        closeImmediately();
      }
    });

    // Escape key closes the dropdown
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && dropdown.classList.contains('is-open')) {
        closeImmediately();
        toggle.focus();
      }
    });

    // Clicking any dropdown link closes dropdown
    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeImmediately();
      });
    });
  });
}

/* ==========================================================================
   10. TOK MASTER DIRECTION-AWARE CURVED KINETIC SCROLL ENGINE
   ========================================================================== */
function initScrollAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('tok-animations-active');

  // 1. High-Precision Scroll Direction Detection
  let lastScrollY = (window.scrollY !== undefined ? window.scrollY : window.pageYOffset) || 0;
  let scrollDir = 'down';
  document.documentElement.setAttribute('data-scroll-dir', 'down');

  const onScroll = () => {
    const currentY = (window.scrollY !== undefined ? window.scrollY : window.pageYOffset) || 0;
    const delta = currentY - lastScrollY;
    if (Math.abs(delta) > 3) {
      scrollDir = delta > 0 ? 'down' : 'up';
      document.documentElement.setAttribute('data-scroll-dir', scrollDir);
      lastScrollY = currentY;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // 2. Recursive Kinetic Text Splitter (Preserves nested tags, accessibility, words & characters)
  function splitElementText(el, mode) {
    if (el.getAttribute('data-tok-split')) return;
    el.setAttribute('data-tok-split', 'true');

    const cleanText = el.textContent.trim().replace(/\s+/g, ' ');
    if (!el.hasAttribute('aria-label') && cleanText) {
      el.setAttribute('aria-label', cleanText);
    }

    let charCount = 0;
    let wordCount = 0;

    function processNode(node) {
      if (node.nodeType === 3) { // TEXT_NODE
        const text = node.nodeValue;
        if (!text) return document.createTextNode('');
        if (/^\s+$/.test(text)) return document.createTextNode(text);

        const fragment = document.createDocumentFragment();
        const tokens = text.split(/(\s+)/);

        tokens.forEach(token => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            fragment.appendChild(document.createTextNode(token));
          } else {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'tok-word';
            wordSpan.setAttribute('aria-hidden', 'true');
            wordSpan.style.setProperty('--word-index', wordCount++);

            if (mode === 'chars') {
              for (const ch of token) {
                const charSpan = document.createElement('span');
                charSpan.className = 'tok-char';
                charSpan.setAttribute('aria-hidden', 'true');
                charSpan.textContent = ch;
                charSpan.style.setProperty('--char-index', charCount++);
                wordSpan.appendChild(charSpan);
              }
            } else {
              const innerSpan = document.createElement('span');
              innerSpan.className = 'tok-word-inner';
              innerSpan.setAttribute('aria-hidden', 'true');
              innerSpan.textContent = token;
              wordSpan.className = 'tok-word-wrap';
              wordSpan.appendChild(innerSpan);
            }
            fragment.appendChild(wordSpan);
          }
        });
        return fragment;
      } else if (node.nodeType === 1) { // ELEMENT_NODE
        if (
          node.tagName === 'SCRIPT' ||
          node.tagName === 'STYLE' ||
          node.tagName === 'SVG' ||
          node.tagName === 'BUTTON' ||
          node.classList.contains('tok-word') ||
          node.classList.contains('tok-char')
        ) {
          return node.cloneNode(true);
        }
        const clone = node.cloneNode(false);
        for (const child of Array.from(node.childNodes)) {
          clone.appendChild(processNode(child));
        }
        return clone;
      }
      return node.cloneNode(true);
    }

    const fragment = document.createDocumentFragment();
    for (const child of Array.from(el.childNodes)) {
      fragment.appendChild(processNode(child));
    }
    el.innerHTML = '';
    el.appendChild(fragment);
  }

  // 3. Selective Content Discovery & Text Reveal Tagging
  // Major Headings -> Split into words with masked upward reveal (500–800ms, ~85ms word stagger)
  const headings = document.querySelectorAll(
    'h1, h2, .hero_headline, .section_title, .page_hero_title, .about_hero_title, .service_hero_title, .about_feature_title, .principles_title, .capabilities_card_title, .cta_heading, .cta_banner_heading, .contact_form_title, .feedback_quote'
  );
  headings.forEach(h => {
    if (h.closest('.nav_dropdown_menu') || h.closest('.demo_modal_dialog')) return;
    h.classList.add('tok-anim', 'tok-anim-heading');
    splitElementText(h, 'words');
  });

  // Selected Short Supporting Subheadings & Content Paragraphs -> Bidirectional reveal
  const subtitles = document.querySelectorAll(
    '.hero_description, .hero_tagline, .service_hero_desc, .page_hero_subtitle, .about_hero_subtitle, .service_hero_subtitle, .section_desc, .process_preview_section .section-header p, .body-1, .body-2, .body-sm, .service_desc, .process_preview_desc, .faq_answer p, .about_story_text p, .legal_card p, .cta_box p, .section-header p'
  );
  subtitles.forEach(sub => {
    if (
      sub.closest('.nav_dropdown_menu') ||
      sub.closest('.mobile_nav_drawer') ||
      sub.closest('.demo_modal_dialog') ||
      sub.closest('.ig_modal_dialog') ||
      sub.closest('.dc_carousel') ||
      sub.closest('.tok-anim-heading') ||
      sub.closest('footer')
    ) return;
    sub.classList.add('tok-anim', 'tok-anim-subtitle');
  });

  // Cards & Multi-item Grids -> Curved circular arc movement
  const gridSelectors = [
    '.services_grid',
    '.feedback_cards_grid',
    '.tools_grid',
    '.process_steps_grid',
    '.process_preview_grid',
    '.review_cards_grid',
    '.tp_cards_grid',
    '.sol_grid',
    '.about_features_grid',
    '.about_principles_grid',
    '.contact_cards_grid',
    '.service_steps_grid'
  ];

  gridSelectors.forEach(gridSel => {
    document.querySelectorAll(gridSel).forEach(grid => {
      const children = Array.from(grid.children);
      children.forEach((card, idx) => {
        card.classList.add('tok-anim', 'tok-anim-card');
        card.setAttribute('data-curve', idx % 2 === 0 ? 'left' : 'right');
        const stagger = Math.min(idx * 0.08, 0.48);
        card.style.setProperty('--tok-stagger', `${stagger.toFixed(2)}s`);
      });
    });
  });

  // Loose cards & showcase containers
  const looseCards = document.querySelectorAll(
    '.service_card:not(.tok-anim):not(.pc_card), .feedback_card:not(.tok-anim), .process_step_card:not(.tok-anim), .review_card:not(.tok-anim), .about_feature_card:not(.tok-anim), .about_principle_card:not(.tok-anim), .about_capabilities_card:not(.tok-anim), .process_feature_card:not(.tok-anim), .service_step_card:not(.tok-anim), .contact_info_card:not(.tok-anim), .contact_hero_card:not(.tok-anim), .contact_hero_form_card:not(.tok-anim), .tp_component:not(.tok-anim), .legal_card:not(.tok-anim), .faq_item:not(.tok-anim), .cta_box:not(.tok-anim), .dc_carousel:not(.tok-anim)'
  );
  looseCards.forEach((card, idx) => {
    card.classList.add('tok-anim', 'tok-anim-card');
    card.setAttribute('data-curve', idx % 2 === 0 ? 'left' : 'right');
  });

  // Images & visual showcase containers
  const images = document.querySelectorAll(
    '.hero_photo_card, .hero_visual_wrapper, .service_hero_placeholder, .about_feature_visual, .process_feature_img, .contact_hero_visual, .tp_image-wrapper, .service_card_img, .service_visual_box, .about_story_visual'
  );
  images.forEach(img => {
    if (img.closest('.demo_modal_dialog') || img.closest('.ig_modal_dialog') || img.closest('.dc_carousel')) return;
    img.classList.add('tok-anim', 'tok-anim-image');
  });

  // Badges & Pills
  const badges = document.querySelectorAll(
    '.ai-pill-badge, .subheading_pill, .section_badge, .hero_badge, .dropdown_category, .service_badge, .faq_badge, .ai-logo-pill'
  );
  badges.forEach((b, idx) => {
    b.classList.add('tok-anim', 'tok-anim-badge');
    b.style.setProperty('--tok-stagger', `${(idx % 6 * 0.06).toFixed(2)}s`);
  });

  // Icons & SVGs (standalone feature icons only; button arrows are driven by hover & magnetic pull)
  const icons = document.querySelectorAll(
    '.item_icon, .service_icon, .contact_card_icon, .floating_whatsapp_btn'
  );
  icons.forEach(ico => {
    ico.classList.add('tok-anim', 'tok-anim-icon');
  });

  // Buttons & CTAs
  const buttons = document.querySelectorAll(
    '.button_primary, .button_secondary, .button_whatsapp, .button_call, .hero_cta_group, .section_cta_wrap, .services_cta_actions, .feedback_button_group'
  );
  buttons.forEach(btn => {
    btn.classList.add('tok-anim', 'tok-anim-button');
  });

  // Section Dividers & Accent Lines
  const dividers = document.querySelectorAll(
    '.section_divider, .about_hero_divider, hr'
  );
  dividers.forEach(d => {
    d.classList.add('tok-anim', 'tok-anim-divider');
  });

  // Instant display for prefers-reduced-motion
  if (prefersReducedMotion) {
    document.querySelectorAll('.tok-anim').forEach(el => {
      el.setAttribute('data-state', 'in-view');
    });
    return;
  }

  // 4. Bidirectional IntersectionObserver Engine
  const animElements = document.querySelectorAll('.tok-anim');
  if (!animElements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const el = entry.target;
      if (entry.isIntersecting) {
        // Element enters viewport: trigger entrance matching scroll direction (both downward & upward)
        el.setAttribute('data-state', 'in-view');
        el.setAttribute('data-dir', scrollDir);
        if (el.classList.contains('tok-anim-card') && !el.classList.contains('tok-card-ready')) {
          setTimeout(() => el.classList.add('tok-card-ready'), 950);
        }
      } else {
        // Element left viewport: always reset above/below so repeated scrolling replays animations
        const rect = entry.boundingClientRect;
        if (rect.top < window.innerHeight * 0.5) {
          el.setAttribute('data-state', 'above');
        } else {
          el.setAttribute('data-state', 'below');
        }
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -24px 0px',
    threshold: [0, 0.08]
  });

  // Initial Viewport State Setup
  const vh = window.innerHeight;
  const revealElement = (el, delayMs) => {
    setTimeout(() => {
      el.setAttribute('data-state', 'in-view');
      el.setAttribute('data-dir', 'down');
      if (el.classList.contains('tok-anim-card') && !el.classList.contains('tok-card-ready')) {
        setTimeout(() => el.classList.add('tok-card-ready'), 950);
      }
    }, delayMs);
  };

  animElements.forEach(el => {
    // Keep hero LCP elements immediately painted (prevents Lighthouse NO_LCP while loader plays)
    if (el.closest('.hero_section, .lp_hero')) {
      el.setAttribute('data-state', 'in-view');
      el.setAttribute('data-dir', 'down');
      observer.observe(el);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < vh && rect.bottom > 0) {
      el.setAttribute('data-state', 'below');
      if (document.body.classList.contains('tok-loader-active')) {
        window.addEventListener('tok:loaderDone', () => revealElement(el, 80), { once: true });
      } else {
        revealElement(el, 60);
      }
    } else if (rect.top >= vh) {
      el.setAttribute('data-state', 'below');
    } else {
      // Already scrolled above initial viewport on load/reload: keep visible immediately
      el.setAttribute('data-state', 'in-view');
      if (el.classList.contains('tok-anim-card')) {
        el.classList.add('tok-card-ready');
      }
    }
    observer.observe(el);
  });
}

/* ==========================================================================
   10B. SUBTLE MAGNETIC CTA BUTTON SYSTEM (POINTER DEVICES ONLY)
   ========================================================================== */
function initMagneticButtons() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const candidates = document.querySelectorAll(
    '.button_primary, .button_secondary, .service_explore_btn, .button_whatsapp, .button_call, .instagram_btn'
  );
  const magneticButtons = [];

  candidates.forEach(btn => {
    if (
      btn.closest('.nav_dropdown_menu') ||
      btn.closest('.mobile_nav_drawer') ||
      btn.closest('.demo_modal_backdrop')
    ) {
      return;
    }

    btn.classList.add('tok-magnetic');
    const icon = btn.querySelector('.btn_arrow, .btn_play_icon, .curvy-line, svg');
    if (icon) {
      icon.classList.add('tok-magnetic-icon');
    }

    const isNav = btn.classList.contains('is-nav');
    magneticButtons.push({
      el: btn,
      icon,
      maxShift: isNav ? 3.5 : 6.5,
      iconFactor: 1.45,
      proximity: isNav ? 14 : 26,
      active: false
    });
  });

  if (!magneticButtons.length) return;

  let mouseX = -9999;
  let mouseY = -9999;
  let rafPending = false;

  function resetButton(item) {
    if (!item.active) return;
    item.active = false;
    item.el.classList.remove('is-magnetic-active');
    item.el.style.setProperty('--mag-x', '0px');
    item.el.style.setProperty('--mag-y', '0px');
    if (item.icon) {
      item.el.style.setProperty('--mag-icon-x', '0px');
      item.el.style.setProperty('--mag-icon-y', '0px');
    }
  }

  function updateMagnetic() {
    rafPending = false;
    magneticButtons.forEach(item => {
      const rect = item.el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        resetButton(item);
        return;
      }

      const pad = item.proximity;
      const withinX = mouseX >= rect.left - pad && mouseX <= rect.right + pad;
      const withinY = mouseY >= rect.top - pad && mouseY <= rect.bottom + pad;

      if (withinX && withinY) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const halfW = rect.width / 2 + pad;
        const halfH = rect.height / 2 + pad;

        const normX = Math.max(-1, Math.min(1, (mouseX - cx) / halfW));
        const normY = Math.max(-1, Math.min(1, (mouseY - cy) / halfH));

        const shiftX = (normX * item.maxShift).toFixed(2);
        const shiftY = (normY * item.maxShift).toFixed(2);

        item.active = true;
        item.el.classList.add('is-magnetic-active');
        item.el.style.setProperty('--mag-x', `${shiftX}px`);
        item.el.style.setProperty('--mag-y', `${shiftY}px`);

        if (item.icon) {
          const iconX = (normX * item.maxShift * item.iconFactor).toFixed(2);
          const iconY = (normY * item.maxShift * item.iconFactor).toFixed(2);
          item.el.style.setProperty('--mag-icon-x', `${iconX}px`);
          item.el.style.setProperty('--mag-icon-y', `${iconY}px`);
        }
      } else {
        resetButton(item);
      }
    });
  }

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateMagnetic);
    }
  }, { passive: true });

  const resetAll = () => {
    mouseX = -9999;
    mouseY = -9999;
    magneticButtons.forEach(resetButton);
  };

  document.addEventListener('mouseleave', resetAll);
  window.addEventListener('blur', resetAll);
  window.addEventListener('scroll', resetAll, { passive: true });
}

/* ==========================================================================
   11. SUBTLE SMOOTH PAGE TRANSITION SYSTEM
   ========================================================================== */
function initPageTransitions() {
  const clearLeavingState = (e) => {
    document.body.classList.remove('tok-page-leaving');
    if (e && e.persisted) {
      document.body.classList.remove('tok-loader-active');
      if (!document.querySelector('.demo_modal_backdrop.is-open, .ig_modal_backdrop.is-open')) {
        document.body.style.overflow = '';
      }
    }
  };

  // Reset transition state when restored from Chrome bfcache (Back/Forward) or on pageshow/popstate
  window.addEventListener('pageshow', clearLeavingState);
  window.addEventListener('popstate', clearLeavingState);
  window.addEventListener('pagehide', () => {
    document.body.classList.remove('tok-page-leaving');
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href) return;
    if (
      href.startsWith('#') ||
      href.startsWith('javascript:') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('https://wa.me') ||
      link.target === '_blank' ||
      link.hasAttribute('download') ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey
    ) {
      return;
    }

    try {
      const targetUrl = new URL(link.href, window.location.href);
      if (targetUrl.origin !== window.location.origin) return;
      if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) {
        return;
      }

      e.preventDefault();
      document.body.classList.add('tok-page-leaving');
      setTimeout(() => {
        window.location.href = link.href;
      }, 150);
    } catch (err) {
      // Fallback: standard link navigation
    }
  });
}

window.initScrollAnimations = initScrollAnimations;
window.initMagneticButtons = initMagneticButtons;
window.initInstagramFeed = initInstagramFeed;
window.initPageTransitions = initPageTransitions;

/* ==========================================================================
   12. INTERACTIVE INSTAGRAM FEED MARQUEE & POST PREVIEW MODAL
   ========================================================================== */
function initInstagramFeed() {
  const track = document.getElementById('ig-marquee-track');
  const modal = document.getElementById('ig-post-modal');
  if (!track || !modal) return;

  const modalImg = document.getElementById('ig-modal-img');
  const modalCaption = document.getElementById('ig-modal-caption');
  const modalDate = document.getElementById('ig-modal-date');
  const modalLink = document.getElementById('ig-modal-link');
  const closeBtn = document.getElementById('ig-modal-close');

  const IG_POSTS = [
    {
      image: 'assets/images/instagram/post-1.jpg',
      alt: 'ThingsOfKaushal — Your Vision x Our Strategy Duo',
      url: 'https://www.instagram.com/p/DdczVP8E8Md/?hl=en',
      date: '',
      caption: `Feeling the buzz about the ultimate Duo? ✨
It’s true — the right combination can change everything. 🚀
Your Vision × Our Strategy. 💡
A partnership where ideas meet direction, and ambition meets execution. 🤝
Because when the right two come together,
Same Goals. Greater Results.
Let’s build something incredible together.

#ThingsOfKaushal
#Duo
#MarketingStrategy
#DigitalMarketing
#BrandStrategy
#GrowthMarketing`
    },
    {
      image: 'assets/images/instagram/post-2.jpg',
      alt: 'ThingsOfKaushal — Happy Ganesh Chaturthi Creative',
      url: 'https://www.instagram.com/p/DdQnZtlEyGI/?hl=en',
      date: '',
      caption: `🪔 This Ganesh Chaturthi, let every obstacle become an opportunity.

May Lord Ganesha remove the barriers standing between your ideas and success, and guide your business towards smarter strategies, stronger growth and better opportunities.

At ThingsOfKaushal, we believe that every business deserves smarter decisions.

🌱 Think smarter. Create better. Grow stronger.

Wishing you and your family a blessed & prosperous Ganesh Chaturthi! 🙏

#GaneshChaturthi
#ThingsOfKaushal
#BusinessGrowth
#DigitalMarketing
#MarketingStrategy
#SmartDecisions
#BrandGrowth`
    },
    {
      image: 'assets/images/instagram/post-3.jpg',
      alt: 'ThingsOfKaushal — Happy Janmashtami Creative',
      url: 'https://www.instagram.com/p/Dc3YYpKEyoS/?hl=en',
      date: '',
      caption: `Every great victory begins with a meaningful idea. 🦚

Krishna taught the world that wisdom, focus, and strategy can turn challenges into opportunities — a lesson that continues to inspire us today.

At ThingsOfKaushal , we believe in turning ideas into meaningful digital growth.

Every Business Deserves Smarter Decisions

Happy Janmashtami! 💙
May this festival bring wisdom, positivity, and new possibilities.`
    },
    {
      image: 'assets/images/instagram/post-4.jpg',
      alt: 'ThingsOfKaushal — Brand Identity Typography Post',
      url: 'https://www.instagram.com/p/DcBOdhQE3Ma/?hl=en',
      date: '',
      caption: `New look, new vibe, same vision — bringing into the funky zone. ✨
#ThingsOfKaushal #Typography #Branding #Design`
    }
  ];

  function renderCaptionWithHashtags(text) {
    modalCaption.textContent = '';
    const parts = text.split(/(#[A-Za-z0-9_]+)/g);
    parts.forEach(part => {
      if (part.startsWith('#')) {
        const span = document.createElement('span');
        span.className = 'ig_modal_hashtag';
        span.textContent = part;
        modalCaption.appendChild(span);
      } else {
        modalCaption.appendChild(document.createTextNode(part));
      }
    });
  }

  function openPostModal(index, imageOverride) {
    const post = IG_POSTS[index];
    if (!post) return;

    track.classList.add('is-paused');
    modalImg.src = imageOverride || post.image;
    modalImg.alt = post.alt;
    modalLink.href = post.url;

    if (post.date) {
      modalDate.textContent = post.date;
      modalDate.style.display = 'block';
    } else {
      modalDate.style.display = 'none';
    }

    renderCaptionWithHashtags(post.caption);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closePostModal() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    track.classList.remove('is-paused');
  }

  track.addEventListener('click', (e) => {
    const card = e.target.closest('.ig_card');
    if (!card) return;
    const idx = parseInt(card.getAttribute('data-ig-index'), 10);
    if (!Number.isNaN(idx)) {
      const cardImg = card.querySelector('img');
      const imgSrc = cardImg ? cardImg.getAttribute('src') : '';
      openPostModal(idx, imgSrc);
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closePostModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closePostModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closePostModal();
    }
  });
}

/* ==========================================================================
   13. STANDALONE LANDING PAGE INTERACTIONS
   ========================================================================== */
function initLandingPageInteractions() {
  if (!document.body.classList.contains('landing-page-body')) return;

  // Smooth scroll for landing page anchor CTAs
  document.querySelectorAll('.lp_scroll_cta').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetSel = link.getAttribute('data-scroll-target') || link.getAttribute('href');
      if (!targetSel || !targetSel.startsWith('#')) return;
      const targetEl = document.querySelector(targetSel);
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Service card CTA -> scroll to enquiry form & pre-select service
  const serviceSelect = document.getElementById('contact-service');
  const contactSection = document.getElementById('lp-contact');
  document.querySelectorAll('.lp_service_select_btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const serviceName = btn.getAttribute('data-service');
      if (serviceSelect && serviceName) {
        serviceSelect.value = serviceName;
        serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const nameInput = document.getElementById('contact-name');
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  // FAQ accordion toggle
  const faqItems = document.querySelectorAll('.lp_faq_item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.lp_faq_trigger');
    const panel = item.querySelector('.lp_faq_panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      faqItems.forEach(other => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.lp_faq_trigger');
        const otherPanel = other.querySelector('.lp_faq_panel');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });
}

/* ==========================================================================
   13. SCOUT — WEBSITE-WIDE INTERACTIVE WOLF MASCOT COMPANION
   ========================================================================== */
function getScoutBasePath() {
  const path = window.location.pathname.toLowerCase();
  if (path.includes('/about/') || /\/services\/[^/]+/.test(path)) {
    return '../../';
  }
  if (
    path.includes('/services') ||
    path.includes('/contact') ||
    path.includes('/privacy-policy') ||
    path.includes('/terms-and-conditions')
  ) {
    return '../';
  }
  return '';
}

function getScoutPageContext(base) {
  const path = window.location.pathname.toLowerCase();

  // Legal pages: minimal, non-promotional interaction
  if (path.includes('/privacy-policy') || path.includes('/terms-and-conditions')) {
    return {
      key: 'legal',
      quietMode: true,
      welcome: '',
      panelPrompt: 'Quick navigation links:',
      actions: [
        { label: 'Homepage', href: base + 'index.html' },
        { label: 'About Us', href: base + 'about/our-story/index.html' },
        { label: 'Contact Us', href: base + 'contact/index.html' }
      ]
    };
  }

  // Contact page: avoid distracting visitors filling out the form
  if (path.includes('/contact')) {
    return {
      key: 'contact',
      quietMode: false,
      welcome: 'Ready to discuss your next project?',
      panelPrompt: 'Ready to discuss your next project?',
      actions: [
        { label: 'Explore Services', href: base + 'services/index.html' },
        { label: 'About Us', href: base + 'about/our-story/index.html' },
        { label: 'View Portfolio', href: 'https://www.behance.net/kaushalmandova', external: true }
      ]
    };
  }

  // About Us & Process pages: suggest the other About pages
  const aboutPages = [
    { key: 'our-story', label: 'Our Story', href: base + 'about/our-story/index.html' },
    { key: 'why-choose-us', label: 'Why Choose Us', href: base + 'about/why-choose-us/index.html' },
    { key: 'process', label: 'Our Approach & Process', href: base + 'process.html' },
    { key: 'our-creative-philosophy', label: 'Our Creative Philosophy', href: base + 'about/our-creative-philosophy/index.html' }
  ];

  if (path.includes('/about/') || path.includes('process.html')) {
    const filteredAbout = aboutPages.filter((p) => !path.includes(p.key));
    return {
      key: 'about',
      quietMode: false,
      welcome: 'Enjoying our story? There is more to explore!',
      panelPrompt: 'Enjoying our story? There is more to explore!',
      actions: filteredAbout.slice(0, 4)
    };
  }

  // Individual Service pages & Services overview: exclude current service
  const servicePages = [
    { key: 'graphic-designing', label: 'Graphic Designing', href: base + 'services/graphic-designing/index.html' },
    { key: 'social-media-marketing', label: 'Social Media Marketing', href: base + 'services/social-media-marketing/index.html' },
    { key: 'performance-ads', label: 'Performance Advertising', href: base + 'services/performance-ads/index.html' },
    { key: 'content-marketing', label: 'Content Marketing & SEO', href: base + 'services/content-marketing/index.html' },
    { key: 'web-development', label: 'Website Development', href: base + 'services/web-development/index.html' },
    { key: 'video-editing', label: 'Video Editing & Motion', href: base + 'services/video-editing/index.html' }
  ];

  if (path.includes('/services')) {
    const filteredServices = servicePages.filter((s) => !path.includes(s.key));
    return {
      key: 'services',
      quietMode: false,
      welcome: 'Looking for more ways to grow your brand?',
      panelPrompt: 'Looking for more ways to grow your brand?',
      actions: filteredServices.slice(0, 4)
    };
  }

  // Default: Homepage
  return {
    key: 'home',
    quietMode: false,
    welcome: "Hey there! 👋 I'm Scout, your guide at ThingsOfKaushal. Want to explore what we do?",
    panelPrompt: 'Want to explore what we do?',
    actions: [
      { label: 'Explore Services', href: '#services' },
      { label: 'About Us', href: base + 'about/our-story/index.html' },
      { label: 'View Portfolio', href: 'https://www.behance.net/kaushalmandova', external: true },
      { label: 'Contact Us', href: base + 'contact/index.html' }
    ]
  };
}

function ensureScoutDom(base) {
  if (document.getElementById('scout-companion')) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'scout_companion is-hidden';
  wrapper.id = 'scout-companion';
  wrapper.setAttribute('aria-live', 'polite');
  wrapper.innerHTML =
    '<div class="scout_bubble" id="scout-bubble" role="region" aria-label="Scout companion message" hidden>' +
      '<div class="scout_bubble_header">' +
        '<span class="scout_bubble_name">Scout <span class="scout_badge_dot" aria-hidden="true"></span></span>' +
        '<button type="button" class="scout_bubble_close" id="scout-bubble-close" aria-label="Dismiss Scout message">×</button>' +
      '</div>' +
      '<p class="scout_bubble_text" id="scout-bubble-text"></p>' +
      '<div class="scout_quick_actions" id="scout-quick-actions" hidden></div>' +
    '</div>' +
    '<div class="scout_actor_wrap">' +
      '<button type="button" class="scout_hide_btn" id="scout-hide-btn" aria-label="Hide Scout mascot" title="Hide Scout">−</button>' +
      '<span class="scout_pause_badge" id="scout-pause-badge" hidden aria-hidden="true">Paused</span>' +
      '<button type="button" class="scout_actor" id="scout-actor" aria-label="Scout mascot companion — click to pause or resume">' +
        '<span class="scout_aura" aria-hidden="true"></span>' +
        '<span class="scout_head" id="scout-head">' +
          '<img src="' + base + 'assets/images/scout-mascot.webp" alt="Scout — ThingsOfKaushal Wolf Mascot" class="scout_img" width="84" height="84" loading="lazy" decoding="async" draggable="false">' +
          '<span class="scout_eye_glint scout_eye_left" aria-hidden="true"></span>' +
          '<span class="scout_eye_glint scout_eye_right" aria-hidden="true"></span>' +
          '<span class="scout_eyelid scout_eyelid_left" aria-hidden="true"></span>' +
          '<span class="scout_eyelid scout_eyelid_right" aria-hidden="true"></span>' +
        '</span>' +
      '</button>' +
    '</div>';

  const restore = document.createElement('button');
  restore.type = 'button';
  restore.className = 'scout_restore_btn';
  restore.id = 'scout-restore-btn';
  restore.hidden = true;
  restore.setAttribute('aria-label', 'Bring Scout mascot back');
  restore.innerHTML =
    '<img src="' + base + 'assets/images/scout-mascot.webp" alt="" width="24" height="24" decoding="async" aria-hidden="true">' +
    '<span>Bring Scout Back</span>';

  document.body.appendChild(wrapper);
  document.body.appendChild(restore);
}

function initScoutMascot() {
  if (window.__tokScoutInitialized) return;
  if (document.body.classList.contains('landing-page-body')) return;

  const isMobile = () => window.innerWidth <= 768;
  if (isMobile()) return;

  const base = getScoutBasePath();
  ensureScoutDom(base);

  const companion = document.getElementById('scout-companion');
  const actor = document.getElementById('scout-actor');
  const head = document.getElementById('scout-head');
  const eyeLeft = document.querySelector('.scout_eye_left');
  const eyeRight = document.querySelector('.scout_eye_right');
  const bubble = document.getElementById('scout-bubble');
  const bubbleText = document.getElementById('scout-bubble-text');
  const quickActions = document.getElementById('scout-quick-actions');
  const bubbleClose = document.getElementById('scout-bubble-close');
  const hideBtn = document.getElementById('scout-hide-btn');
  const restoreBtn = document.getElementById('scout-restore-btn');
  const pauseBadge = document.getElementById('scout-pause-badge');

  if (!companion || !actor || !head || !bubble || !bubbleText) return;
  window.__tokScoutInitialized = true;

  const pageCtx = getScoutPageContext(base);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (quickActions && pageCtx.actions.length) {
    quickActions.innerHTML = '';
    pageCtx.actions.forEach((act) => {
      const a = document.createElement('a');
      a.className = 'scout_action_pill';
      a.href = act.href;
      a.textContent = act.label;
      if (act.external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      quickActions.appendChild(a);
    });
  }

  let isHidden = sessionStorage.getItem('tok_scout_hidden') === '1';
  let isHoverPaused = false;
  let isClickPaused = false;
  let bubbleTimer = null;
  let lastMessageAt = 0;
  let lastIdleCheck = performance.now();
  let lastActivityAt = Date.now();
  let mouseX = window.innerWidth * 0.5;
  let mouseY = window.innerHeight * 0.5;
  let hasMouseMoved = false;
  let walkPhase = 0;
  let smoothPitch = 0;
  let smoothYaw = 0;
  let smoothNeckX = 0;
  let smoothNeckY = 0;

  function getBounds() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const actorW = actor.offsetWidth || 84;
    const actorH = actor.offsetHeight || 84;
    return {
      minX: 16,
      maxX: Math.max(16, w - actorW - 16),
      minY: 96,
      maxY: Math.max(96, h - actorH - 104)
    };
  }

  function clampCoords(x, y) {
    const b = getBounds();
    return {
      x: Math.min(Math.max(x, b.minX), b.maxX),
      y: Math.min(Math.max(y, b.minY), b.maxY)
    };
  }

  function getInitialSpawn() {
    return clampCoords(window.innerWidth - 135, window.innerHeight - 210);
  }

  const initPos = getInitialSpawn();
  let posX = initPos.x;
  let posY = initPos.y;
  let velX = 0;
  let velY = 0;
  let lastTick = null;

  function updateBubblePlacement() {
    const w = window.innerWidth;
    const actorW = actor.offsetWidth || 84;
    const centerX = posX + actorW / 2;

    bubble.classList.toggle('is-left', centerX > w * 0.5);
    bubble.classList.toggle('is-right', centerX <= w * 0.5);
    bubble.classList.toggle('is-below', posY < 240);
  }

  function showBubble(text, showActions = false, durationMs = 6500) {
    if (isHidden) return;
    clearTimeout(bubbleTimer);
    bubbleText.textContent = text;
    if (quickActions) {
      quickActions.hidden = !showActions;
    }
    updateBubblePlacement();
    bubble.hidden = false;
    lastMessageAt = Date.now();

    if (durationMs > 0) {
      bubbleTimer = setTimeout(() => {
        bubble.hidden = true;
      }, durationMs);
    }
  }

  function hideBubble() {
    clearTimeout(bubbleTimer);
    bubble.hidden = true;
  }

  function setScoutVisibility(hidden) {
    isHidden = hidden;
    sessionStorage.setItem('tok_scout_hidden', hidden ? '1' : '0');
    companion.classList.toggle('is-hidden', hidden);
    if (restoreBtn) {
      restoreBtn.hidden = !hidden;
    }
    if (hidden) hideBubble();
  }

  function updatePauseVisuals() {
    actor.classList.toggle('is-paused', isClickPaused);
    if (pauseBadge) {
      pauseBadge.hidden = !isClickPaused;
    }
  }

  actor.addEventListener('mouseenter', () => {
    isHoverPaused = true;
    velX = 0;
    velY = 0;
  });

  actor.addEventListener('mouseleave', () => {
    isHoverPaused = false;
  });

  actor.addEventListener('click', (e) => {
    e.stopPropagation();
    lastActivityAt = Date.now();
    isClickPaused = !isClickPaused;
    updatePauseVisuals();

    actor.classList.remove('is-happy');
    void actor.offsetWidth;
    actor.classList.add('is-happy');

    if (isClickPaused) {
      velX = 0;
      velY = 0;
      showBubble(pageCtx.panelPrompt, true, 0);
    } else {
      showBubble('Resumed! Following your lead.', false, 3200);
    }
  });

  if (bubbleClose) {
    bubbleClose.addEventListener('click', (e) => {
      e.stopPropagation();
      hideBubble();
    });
  }

  if (hideBtn) {
    hideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setScoutVisibility(true);
    });
  }

  if (restoreBtn) {
    restoreBtn.addEventListener('click', () => {
      setScoutVisibility(false);
      showBubble("I'm back! Click me anytime for quick links.", false, 4500);
    });
  }

  document.addEventListener('click', (e) => {
    if (!bubble.hidden && !companion.contains(e.target)) {
      hideBubble();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !bubble.hidden) {
      hideBubble();
    }
  });

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    hasMouseMoved = true;
    lastActivityAt = Date.now();
  }, { passive: true });

  window.addEventListener('scroll', () => {
    lastActivityAt = Date.now();
  }, { passive: true });

  function scheduleBlink() {
    const delay = 2600 + Math.random() * 3800;
    setTimeout(() => {
      if (!document.hidden && !isHidden && !reducedMotion) {
        actor.classList.add('is-blinking');
        setTimeout(() => actor.classList.remove('is-blinking'), 130);
      }
      scheduleBlink();
    }, delay);
  }

  function scheduleEarTwitch() {
    const delay = 4500 + Math.random() * 5500;
    setTimeout(() => {
      if (!document.hidden && !isHidden && !reducedMotion) {
        actor.classList.add('is-ear-twitch');
        setTimeout(() => actor.classList.remove('is-ear-twitch'), 480);
      }
      scheduleEarTwitch();
    }, delay);
  }

  if (pageCtx.key === 'home') {
    const servicesEl = document.getElementById('services');
    if (servicesEl) {
      servicesEl.addEventListener('mouseenter', () => {
        if (Date.now() - lastMessageAt > 15000 && !isClickPaused) {
          showBubble('Want to know what we do? Explore our services!', false, 5000);
        }
      });
    }

    document.querySelectorAll('a[href*="behance.net"]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        if (Date.now() - lastMessageAt > 15000 && !isClickPaused) {
          showBubble('Curious about what else we can do? Check our portfolio!', false, 5000);
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const shownSections = new Set();
      const secObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || isHidden || isClickPaused) return;
          const id = entry.target.id;
          if (shownSections.has(id) || Date.now() - lastMessageAt < 14000) return;
          shownSections.add(id);

          if (id === 'reviews') {
            showBubble('Want to see how we can help your business too?', false, 5000);
          } else if (id === 'contact') {
            showBubble("Need help growing your business? Let's connect!", false, 5500);
          }
        });
      }, { threshold: 0.35 });

      ['reviews', 'contact'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) secObs.observe(el);
      });
    }
  }

  function tick(now) {
    if (lastTick === null) lastTick = now;
    const dt = Math.min((now - lastTick) / 1000, 0.05);
    lastTick = now;

    if (!document.hidden && !isHidden && !isMobile()) {
      const actorW = actor.offsetWidth || 84;
      const actorH = actor.offsetHeight || 84;
      const centerX = posX + actorW / 2;
      const centerY = posY + actorH / 2;

      const mdx = mouseX - centerX;
      const mdy = mouseY - centerY;
      const mDist = Math.hypot(mdx, mdy);
      const isNearCenter = mDist < 54;

      if (!reducedMotion && hasMouseMoved && !isHoverPaused && !isClickPaused && !isNearCenter) {
        const followGap = 95;
        if (mDist > followGap) {
          const desiredX = mouseX - (mdx / mDist) * followGap - actorW / 2;
          const desiredY = mouseY - (mdy / mDist) * followGap - actorH / 2;
          const clampedTarget = clampCoords(desiredX, desiredY);

          const toTargetX = clampedTarget.x - posX;
          const toTargetY = clampedTarget.y - posY;
          const targetDist = Math.hypot(toTargetX, toTargetY);

          if (targetDist > 2) {
            const maxSpeed = 235;
            const desiredVelX = (toTargetX / targetDist) * Math.min(maxSpeed, targetDist * 3.2);
            const desiredVelY = (toTargetY / targetDist) * Math.min(maxSpeed, targetDist * 3.2);
            const accel = Math.min(1, dt * 6.5);

            velX += (desiredVelX - velX) * accel;
            velY += (desiredVelY - velY) * accel;

            const nextPos = clampCoords(posX + velX * dt, posY + velY * dt);
            posX = nextPos.x;
            posY = nextPos.y;
          } else {
            velX *= 0.75;
            velY *= 0.75;
          }
        } else {
          velX *= 0.8;
          velY *= 0.8;
        }
      } else {
        velX = 0;
        velY = 0;
      }

      const bodyLean = Math.max(-5, Math.min(5, velX * 0.025));
      companion.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0) rotate(${bodyLean.toFixed(1)}deg)`;
      if (!bubble.hidden) updateBubblePlacement();

      if (hasMouseMoved && !reducedMotion) {
        const rect = actor.getBoundingClientRect();
        const rcx = rect.left + rect.width / 2;
        const rcy = rect.top + rect.height / 2;
        const hdx = mouseX - rcx;
        const hdy = mouseY - rcy;
        const hDist = Math.hypot(hdx, hdy);

        const targetYaw = Math.max(-16, Math.min(16, (hdx / 250) * 16));
        const targetPitch = Math.max(-12, Math.min(12, (-hdy / 250) * 12));
        const targetNeckX = Math.max(-4.5, Math.min(4.5, hdx / 80));
        const targetNeckY = Math.max(-3.5, Math.min(3.5, hdy / 80));

        const lerpFactor = Math.min(1, dt * 11);
        smoothYaw += (targetYaw - smoothYaw) * lerpFactor;
        smoothPitch += (targetPitch - smoothPitch) * lerpFactor;
        smoothNeckX += (targetNeckX - smoothNeckX) * lerpFactor;
        smoothNeckY += (targetNeckY - smoothNeckY) * lerpFactor;

        head.style.transform = `perspective(420px) translate3d(${smoothNeckX.toFixed(1)}px, ${smoothNeckY.toFixed(1)}px, 0) rotateY(${smoothYaw.toFixed(1)}deg) rotateX(${smoothPitch.toFixed(1)}deg)`;

        if (eyeLeft && eyeRight) {
          const ex = Math.max(-2.4, Math.min(2.4, hdx / 115));
          const ey = Math.max(-2.0, Math.min(2.0, hdy / 115));
          const eyeTx = `translate3d(${ex.toFixed(1)}px, ${ey.toFixed(1)}px, 0)`;
          eyeLeft.style.transform = eyeTx;
          eyeRight.style.transform = eyeTx;
        }

        actor.classList.toggle('is-curious', hDist < 170);
      }

      const isTypingInForm = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement.tagName);
      if (!pageCtx.quietMode && !isTypingInForm && now - lastIdleCheck > 5000) {
        lastIdleCheck = now;
        if (Date.now() - lastActivityAt > 20000 && Date.now() - lastMessageAt > 26000 && bubble.hidden) {
          showBubble(pageCtx.panelPrompt, false, 5000);
        }
      }
    }

    requestAnimationFrame(tick);
  }

  function startScout() {
    setScoutVisibility(isHidden);
    updatePauseVisuals();
    if (!isMobile()) {
      const start = getInitialSpawn();
      posX = start.x;
      posY = start.y;
      companion.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
    }
    if (!isHidden && !pageCtx.quietMode && pageCtx.welcome) {
      setTimeout(() => {
        showBubble(pageCtx.welcome, false, 5500);
      }, 900);
    }
    scheduleBlink();
    scheduleEarTwitch();
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    if (!isMobile()) {
      const clamped = clampCoords(posX, posY);
      posX = clamped.x;
      posY = clamped.y;
      companion.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
      if (!bubble.hidden) updateBubblePlacement();
    }
  }, { passive: true });

  if (window.__tokLoaderDone && !document.body.classList.contains('tok-loader-active')) {
    startScout();
  } else {
    window.addEventListener('tok:loaderDone', startScout, { once: true });
  }
}

/* ==========================================================================
   14. HERO INVISIBLE INTERACTIVE SERVICE ORBIT (DESKTOP & LAPTOP ONLY)
   ========================================================================== */
function initHeroServiceOrbit() {
  const orbit = document.getElementById('hero-service-orbit');
  if (!orbit) return;

  const pills = Array.from(orbit.querySelectorAll('.hero_orbit_pill'));
  if (!pills.length) return;

  const isMobile = () => window.innerWidth <= 768;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isMobile()) return;

  const total = pills.length;
  const ORBIT_SPEED = 0.22; // Smooth clockwise rotation (rad/sec)
  let baseAngle = -Math.PI / 2;
  let isPaused = false;
  let lastTime = null;
  let rafId = null;

  function getRadii() {
    const w = window.innerWidth;
    if (w <= 1024) return { rx: 215, ry: 175 };
    return { rx: 265, ry: 205 };
  }

  function renderOrbit() {
    if (isMobile()) return;
    const { rx, ry } = getRadii();
    pills.forEach((pill, i) => {
      const angle = baseAngle + (i * Math.PI * 2) / total;
      const x = Math.cos(angle) * rx;
      const y = Math.sin(angle) * ry;
      pill.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0)`;
    });
  }

  function tick(now) {
    if (isMobile()) {
      rafId = null;
      return;
    }
    if (lastTime === null) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!document.hidden && !isPaused && !reducedMotion) {
      baseAngle += ORBIT_SPEED * dt;
      renderOrbit();
    }

    rafId = requestAnimationFrame(tick);
  }

  pills.forEach((pill) => {
    pill.addEventListener('mouseenter', () => { isPaused = true; });
    pill.addEventListener('mouseleave', () => { isPaused = false; });
    pill.addEventListener('focusin', () => { isPaused = true; });
    pill.addEventListener('focusout', () => { isPaused = false; });
  });

  window.addEventListener('resize', () => {
    if (isMobile()) return;
    renderOrbit();
    if (rafId === null) {
      lastTime = null;
      rafId = requestAnimationFrame(tick);
    }
  }, { passive: true });

  renderOrbit();
  if (!reducedMotion) {
    rafId = requestAnimationFrame(tick);
  }
}

/**
 * THINGS OF KAUSHAL — THE MONEY PLANE CURSOR
 * Branded Indian Rupee (₹) Paper Plane Cursor & Multi-State Particle System
 * States:
 *   1. Idle (Cursor Stays): Slow & minimal revolving money planes (~2-3s life, gentle gravity)
 *   2. Moving (In Motion): Medium-speed money plane trail curving behind (~2s life)
 *   3. Click (Burst): Fast celebration explosion of rupee money planes & glowing sparks in 360°
 */

(function initMoneyPlaneCursor() {
  // 1. Accessibility & Device Detection
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hasFinePointer) {
    // Touch or mobile device - preserve standard OS cursor
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 2. Inject Styles
  const style = document.createElement('style');
  style.id = 'tok-money-cursor-styles';
  style.textContent = `
    @media (hover: hover) and (pointer: fine) {
      html, body, a, button, input, select, textarea, [role="button"] {
        cursor: none !important;
      }
    }

    #tok-money-cursor {
      position: fixed;
      top: 0;
      left: 0;
      width: 40px;
      height: 40px;
      pointer-events: none !important;
      z-index: 99999999;
      transform: translate3d(-100px, -100px, 0);
      will-change: transform;
      transition: opacity 0.25s ease;
      opacity: 0;
    }

    #tok-money-cursor.is-visible {
      opacity: 1;
    }

    #tok-money-cursor .plane-inner {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), filter 0.2s ease;
      /* Default slight bank angle pointing towards the left */
      transform: rotate(-15deg);
      filter: drop-shadow(0 0 8px rgba(86, 168, 57, 0.75)) drop-shadow(0 2px 10px rgba(0, 0, 0, 0.6));
    }

    #tok-money-cursor.is-hovering .plane-inner {
      transform: rotate(-22deg) scale(1.18);
      filter: drop-shadow(0 0 14px rgba(86, 168, 57, 0.95)) drop-shadow(0 0 24px rgba(123, 243, 77, 0.5));
    }

    #tok-money-cursor.is-clicking .plane-inner {
      transform: rotate(-10deg) scale(0.92);
      filter: drop-shadow(0 0 18px rgba(123, 243, 77, 1));
    }

    #tok-cursor-canvas {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none !important;
      z-index: 99999998;
    }
  `;
  document.head.appendChild(style);

  // 3. Inject Cursor Element
  const cursor = document.createElement('div');
  cursor.id = 'tok-money-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = `
    <div class="plane-inner">
      <svg width="38" height="38" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Thruster Green Gradient -->
          <linearGradient id="tokJet" x1="65" y1="50" x2="98" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
            <stop offset="35%" stop-color="#7bf34d" stop-opacity="0.9" />
            <stop offset="100%" stop-color="#56A839" stop-opacity="0" />
          </linearGradient>
          <!-- Banknote Shading Gradients -->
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

  // 4. Inject Full-Screen Canvas for Particles
  const canvas = document.createElement('canvas');
  canvas.id = 'tok-cursor-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  // 5. Pre-render Mini Money Plane Sprite for Blazing Fast Canvas Performance
  const spriteCanvas = document.createElement('canvas');
  const spriteSize = 32;
  spriteCanvas.width = spriteSize;
  spriteCanvas.height = spriteSize;
  const sCtx = spriteCanvas.getContext('2d');

  // Draw crisp mini Indian Rupee paper plane into offscreen canvas
  (function drawSprite() {
    sCtx.save();
    sCtx.translate(spriteSize / 2, spriteSize / 2);
    // Draw mini plane pointing left (nose at -14, 0)
    // Underfold
    sCtx.fillStyle = '#224a1c';
    sCtx.beginPath();
    sCtx.moveTo(-14, 0);
    sCtx.lineTo(13, 11);
    sCtx.lineTo(7, 0);
    sCtx.closePath();
    sCtx.fill();

    // Top wing
    sCtx.fillStyle = '#8ec985';
    sCtx.beginPath();
    sCtx.moveTo(-14, 0);
    sCtx.lineTo(13, -11);
    sCtx.lineTo(6, -1);
    sCtx.closePath();
    sCtx.fill();

    // Bottom wing
    sCtx.fillStyle = '#519446';
    sCtx.beginPath();
    sCtx.moveTo(-14, 0);
    sCtx.lineTo(6, 1);
    sCtx.lineTo(13, 11);
    sCtx.closePath();
    sCtx.fill();

    // Center crease
    sCtx.fillStyle = '#e4fae0';
    sCtx.beginPath();
    sCtx.moveTo(-14, 0);
    sCtx.lineTo(6, -1);
    sCtx.lineTo(10, 0);
    sCtx.lineTo(6, 1);
    sCtx.closePath();
    sCtx.fill();

    // Mini ₹ Symbol
    sCtx.fillStyle = '#0f290a';
    sCtx.font = 'bold 6.5px sans-serif';
    sCtx.fillText('₹', -1, -3);

    // Jet flame glow
    sCtx.fillStyle = '#7bf34d';
    sCtx.beginPath();
    sCtx.arc(10, 0, 1.5, 0, Math.PI * 2);
    sCtx.fill();

    sCtx.restore();
  })();

  // 6. Particle Engine & State Management
  const particles = [];
  const sparks = [];
  const MAX_PLANES = 60;
  const MAX_SPARKS = 80;

  let mouseX = -100;
  let mouseY = -100;
  let targetX = -100;
  let targetY = -100;
  let isMoving = false;
  let moveTimeout = null;
  let lastMoveTime = 0;
  let lastSpawnDistX = 0;
  let lastSpawnDistY = 0;
  let idleTimer = 0;

  // Track Mouse Position
  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;

    if (!cursor.classList.contains('is-visible')) {
      cursor.classList.add('is-visible');
      mouseX = targetX;
      mouseY = targetY;
    }

    isMoving = true;
    lastMoveTime = performance.now();
    clearTimeout(moveTimeout);
    moveTimeout = setTimeout(() => {
      isMoving = false;
    }, 180);

    // Distance-based particle spawn when moving (Medium Speed & Medium Frequency)
    if (!prefersReducedMotion) {
      const dx = targetX - lastSpawnDistX;
      const dy = targetY - lastSpawnDistY;
      const dist = Math.hypot(dx, dy);
      if (dist > 32) {
        spawnTrailParticle(targetX, targetY, dx, dy);
        lastSpawnDistX = targetX;
        lastSpawnDistY = targetY;
      }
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

  // Mousedown & Click Burst
  window.addEventListener('mousedown', (e) => {
    cursor.classList.add('is-clicking');
    if (!prefersReducedMotion) {
      spawnClickExplosion(e.clientX, e.clientY);
    }
  });

  window.addEventListener('mouseup', () => {
    cursor.classList.remove('is-clicking');
  });

  // Particle Constructors
  function spawnTrailParticle(x, y, dx, dy) {
    if (particles.length >= MAX_PLANES) return;
    const moveAngle = Math.atan2(dy, dx);
    // Trail emerges behind plane (opposite of travel + subtle scatter)
    const trailAngle = moveAngle + Math.PI + (Math.random() - 0.5) * 0.9;
    const speed = 1.6 + Math.random() * 2.2;

    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(trailAngle) * speed,
      vy: Math.sin(trailAngle) * speed + 0.2, // Subtle initial gravity
      angle: trailAngle,
      angularVelocity: (Math.random() - 0.5) * 0.05,
      scale: 0.6 + Math.random() * 0.35,
      alpha: 1,
      life: 100 + Math.floor(Math.random() * 30), // ~2 seconds @ 60fps
      maxLife: 120,
      gravity: 0.025,
      orbitPhase: Math.random() * Math.PI * 2,
      orbitSpeed: 0.04 * (Math.random() > 0.5 ? 1 : -1),
      type: 'trail'
    });

    // Trail green spark
    if (sparks.length < MAX_SPARKS) {
      sparks.push({
        x: x,
        y: y,
        vx: Math.cos(trailAngle) * (speed * 0.7),
        vy: Math.sin(trailAngle) * (speed * 0.7),
        size: 2 + Math.random() * 2.5,
        color: Math.random() > 0.3 ? '#7bf34d' : '#FAFAFA',
        alpha: 1,
        life: 45,
        maxLife: 45
      });
    }
  }

  function spawnIdleParticle(x, y) {
    if (particles.length >= MAX_PLANES) return;
    // Slow, occasional revolving money plane
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.6 + Math.random() * 0.8;

    particles.push({
      x: x + Math.cos(angle) * 12,
      y: y + Math.sin(angle) * 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: angle,
      angularVelocity: 0.035 * (Math.random() > 0.5 ? 1 : -1), // Revolving circular trajectory
      scale: 0.65 + Math.random() * 0.3,
      alpha: 1,
      life: 130 + Math.floor(Math.random() * 40), // ~2.5 - 3 seconds
      maxLife: 160,
      gravity: 0.015,
      orbitPhase: angle,
      orbitSpeed: 0.025 * (Math.random() > 0.5 ? 1 : -1),
      type: 'idle'
    });

    // Subtle gentle spark
    if (sparks.length < MAX_SPARKS) {
      sparks.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2 - 0.3,
        size: 2,
        color: '#7bf34d',
        alpha: 0.9,
        life: 60,
        maxLife: 60
      });
    }
  }

  function spawnClickExplosion(x, y) {
    // 12 to 16 mini Indian Rupee money planes explode outward in ALL 360 directions
    const count = 14;
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PLANES) break;
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const speed = 4.0 + Math.random() * 5.5; // High initial burst speed

      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2, // Initial upward burst bias
        angle: angle,
        angularVelocity: (Math.random() - 0.5) * 0.12,
        scale: 0.7 + Math.random() * 0.5,
        alpha: 1,
        life: 55 + Math.floor(Math.random() * 25), // Fast, rich burst (~1 - 1.3s)
        maxLife: 75,
        gravity: 0.14, // Realistic gravity pulls them downwards
        type: 'burst'
      });
    }

    // Accompanying celebratory green & bright snow sparks
    const sparkCount = 18;
    for (let j = 0; j < sparkCount; j++) {
      if (sparks.length >= MAX_SPARKS) break;
      const sAngle = Math.random() * Math.PI * 2;
      const sSpeed = 2.5 + Math.random() * 6.0;
      sparks.push({
        x: x,
        y: y,
        vx: Math.cos(sAngle) * sSpeed,
        vy: Math.sin(sAngle) * sSpeed,
        size: 2.2 + Math.random() * 3.2,
        color: j % 3 === 0 ? '#FAFAFA' : (j % 2 === 0 ? '#7bf34d' : '#56A839'),
        alpha: 1,
        life: 35 + Math.floor(Math.random() * 20),
        maxLife: 50
      });
    }
  }

  // 7. High Performance Animation Loop (requestAnimationFrame)
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);

    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    // Smooth cursor interpolation (lerp)
    mouseX += (targetX - mouseX) * 0.65;
    mouseY += (targetY - mouseY) * 0.65;

    // Position cursor so the sharp tip of the nose aligns with the pointer hotspot
    // Plane size is 38x38, nose is at left center (~x: 3, y: 19)
    cursor.style.transform = `translate3d(${mouseX - 6}px, ${mouseY - 18}px, 0)`;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Idle State Check (when mouse stationary for > 200ms)
    if (!isMoving && cursor.classList.contains('is-visible') && !prefersReducedMotion) {
      idleTimer += dt;
      // Occasional slow emission: 1 particle every ~1.6 seconds
      if (idleTimer >= 1.6) {
        spawnIdleParticle(mouseX, mouseY);
        idleTimer = 0;
      }
    } else {
      idleTimer = 0;
    }

    // Render & Update Mini Money Plane Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life--;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      // Physics update
      if (p.type === 'idle' || p.type === 'trail') {
        // Apply smooth revolving/curving trajectory
        p.orbitPhase += p.orbitSpeed;
        p.vx += Math.cos(p.orbitPhase) * 0.06;
        p.vy += Math.sin(p.orbitPhase) * 0.06;
        p.vx *= 0.985;
        p.vy *= 0.985;
      } else {
        // Burst physics: air resistance
        p.vx *= 0.96;
        p.vy *= 0.96;
      }

      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.angularVelocity;

      // Smooth fade-out in final 35% of life
      const fadeThreshold = p.maxLife * 0.35;
      if (p.life < fadeThreshold) {
        p.alpha = p.life / fadeThreshold;
      }

      // Draw mini money plane
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(p.scale, p.scale);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.drawImage(spriteCanvas, -spriteSize / 2, -spriteSize / 2);
      ctx.restore();
    }

    // Render & Update Glowing Sparks
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k];
      s.life--;

      if (s.life <= 0) {
        sparks.splice(k, 1);
        continue;
      }

      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.95;
      s.vy *= 0.95;
      s.vy += 0.04;
      s.alpha = s.life / s.maxLife;

      ctx.save();
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (s.life / s.maxLife), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  requestAnimationFrame(animate);
})();


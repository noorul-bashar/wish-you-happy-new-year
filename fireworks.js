/* ==========================================================================
   CELESTIAL VISUAL ENGINE — FIREWORKS, STARFIELD, SKY LANTERNS & CONFETTI
   ========================================================================== */

(function (global) {
  'use strict';

  const THEME_PALETTES = {
    rosegold: ['#fff2f8', '#ffb3d4', '#ff7eb3', '#ffd98e', '#e9d5ff', '#ffc8dd', '#ffffff'],
    lavender: ['#ffffff', '#e9d5ff', '#c084fc', '#f9a8d4', '#a5f3fc', '#fde68a', '#f5d0fe'],
    champagne: ['#fffdf7', '#ffe29e', '#ffb870', '#ffd1e6', '#fff0c2', '#f9a8d4', '#ffffff'],
    peachsilk: ['#fff5f0', '#ffc2a8', '#ff7e9d', '#fde08d', '#ffd6e0', '#ffb5a7', '#ffffff'],
    aurorablossom: ['#ffffff', '#a5f3fc', '#f9a8d4', '#d8b4fe', '#fde68a', '#c4b5fd', '#fbcfe8']
  };

  const SHELL_TYPES = [
    'heart',
    'star',
    'chrysanthemum',
    'willow',
    'doubleRing',
    'glitter',
    'ring',
    'palm',
    'heart',
    'star'
  ];

  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  class CelestialEngine {
    constructor(bgCanvas, fxCanvas, callbacks = {}) {
      this.bgCanvas = bgCanvas;
      this.fxCanvas = fxCanvas;
      this.bgCtx = bgCanvas.getContext('2d');
      this.fxCtx = fxCanvas.getContext('2d');

      this.onLaunch = callbacks.onLaunch || (() => {});
      this.onExplode = callbacks.onExplode || (() => {});

      this.theme = 'rosegold';
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.autoFireworks = true;
      this.sparklerEnabled = true;
      this.intensityBoost = 0;

      // Entities
      this.stars = [];
      this.bokeh = [];
      this.floatingHearts = [];
      this.shootingStars = [];
      this.lanterns = [];
      this.rockets = [];
      this.particles = [];
      this.shockwaves = [];
      this.confetti = [];
      this.skyFlashes = [];

      // Pointer state for parallax & sparkler
      this.pointer = { x: this.width / 2, y: this.height / 2, down: false, active: false };
      this.lastAutoLaunch = 0;
      this.nextAutoDelay = 1050;
      this.lastFrameTime = performance.now();
      this.rafId = null;

      this.resize();
      this.seedStars();
      this.seedDreamyAmbience();
      this.seedAmbientLanterns();
      this.bindEvents();
      this.start();
    }

    setTheme(themeName) {
      if (THEME_PALETTES[themeName]) {
        this.theme = themeName;
      }
    }

    getPalette() {
      return THEME_PALETTES[this.theme] || THEME_PALETTES.rosegold;
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      [this.bgCanvas, this.fxCanvas].forEach((canvas) => {
        canvas.width = Math.floor(this.width * this.dpr);
        canvas.height = Math.floor(this.height * this.dpr);
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
      });

      this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.fxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedStars() {
      const count = Math.min(180, Math.floor((this.width * this.height) / 8000));
      this.stars = [];
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: rand(0.6, 2.2),
          depth: rand(0.2, 1.0),
          twinklePhase: rand(0, Math.PI * 2),
          twinkleSpeed: rand(0.018, 0.055),
          diamond: Math.random() < 0.22,
          hue: pick(['#ffffff', '#ffe6f2', '#fff3cc', '#e9d5ff'])
        });
      }
    }

    seedDreamyAmbience() {
      // Soft luminous pearl & rose-gold bokeh orbs
      this.bokeh = [];
      const bokehCount = this.width < 600 ? 10 : 18;
      for (let i = 0; i < bokehCount; i++) {
        this.bokeh.push({
          x: rand(0, this.width),
          y: rand(0, this.height),
          r: rand(18, 54),
          vx: rand(-0.14, 0.14),
          vy: rand(-0.24, -0.06),
          phase: rand(0, Math.PI * 2),
          alpha: rand(0.04, 0.11)
        });
      }

      // Delicate glowing floating fairy hearts rising softly
      this.floatingHearts = [];
      const heartCount = this.width < 600 ? 8 : 14;
      for (let i = 0; i < heartCount; i++) {
        this.floatingHearts.push({
          x: rand(0, this.width),
          y: rand(0, this.height),
          size: rand(5, 11),
          vy: rand(-0.45, -0.18),
          sway: rand(0, Math.PI * 2),
          swaySpeed: rand(0.014, 0.03),
          alpha: rand(0.16, 0.36)
        });
      }
    }

    seedAmbientLanterns() {
      for (let i = 0; i < 6; i++) {
        this.lanterns.push(this.createLantern('', rand(0.08, 0.92) * this.width, rand(0.15, 0.95) * this.height, true));
      }
    }

    createLantern(wishText, x, y, ambient = false) {
      return {
        x: x ?? rand(this.width * 0.14, this.width * 0.86),
        y: y ?? this.height + 50,
        vx: rand(-0.18, 0.18),
        vy: ambient ? rand(-0.22, -0.45) : rand(-0.55, -0.9),
        scale: ambient ? rand(0.48, 0.78) : rand(0.95, 1.18),
        swayPhase: rand(0, Math.PI * 2),
        swaySpeed: rand(0.012, 0.025),
        flickerPhase: rand(0, Math.PI * 2),
        wish: wishText || '',
        ambient,
        alpha: ambient ? 0.65 : 1
      };
    }

    releaseWishLantern(wishText) {
      const x = rand(this.width * 0.2, this.width * 0.8);
      const lantern = this.createLantern(wishText, x, this.height + 36, false);
      this.lanterns.push(lantern);
      // Warm upward spark burst at launch
      this.emitSparkler(x, this.height - 40, 26, '#ffd778');
      return lantern;
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.resize();
        this.seedStars();
        this.seedDreamyAmbience();
      });

      const handlePointerMove = (clientX, clientY) => {
        const dx = clientX - this.pointer.x;
        const dy = clientY - this.pointer.y;
        this.pointer.x = clientX;
        this.pointer.y = clientY;
        this.pointer.active = true;

        if (this.sparklerEnabled && (this.pointer.down || Math.hypot(dx, dy) > 8)) {
          const count = this.pointer.down ? 7 : 2;
          this.emitSparkler(clientX, clientY, count);
        }
      };

      window.addEventListener('pointermove', (e) => {
        handlePointerMove(e.clientX, e.clientY);
      }, { passive: true });

      this.fxCanvas.addEventListener('pointerdown', (e) => {
        if (document.body.classList.contains('is-final-lock')) return;
        this.pointer.down = true;
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.launchRocket(e.clientX, e.clientY);
        this.emitSparkler(e.clientX, e.clientY, 16);
      });

      window.addEventListener('pointerup', () => {
        this.pointer.down = false;
      });
    }

    emitSparkler(x, y, count = 6, forceColor = null) {
      const palette = this.getPalette();
      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(0.6, 3.8);
        this.particles.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.2, 1.1),
          gravity: 0.06,
          drag: 0.94,
          life: 1,
          decay: rand(0.028, 0.055),
          size: rand(1.1, 2.5),
          color: forceColor || pick(palette),
          glitter: Math.random() < 0.5,
          trail: true
        });
      }
    }

    launchRocket(targetX, targetY, options = {}) {
      const startX = options.startX ?? rand(this.width * 0.15, this.width * 0.85);
      const startY = this.height + 12;
      const tx = targetX ?? rand(this.width * 0.12, this.width * 0.88);
      const ty = targetY ?? rand(this.height * 0.1, this.height * 0.46);
      const palette = this.getPalette();
      const primaryColor = options.color || pick(palette);
      const secondaryColor = pick(palette);
      const type = options.type || pick(SHELL_TYPES);

      const dx = tx - startX;
      const dy = ty - startY;
      const frames = Math.max(26, Math.min(54, Math.hypot(dx, dy) / 14));

      this.rockets.push({
        x: startX,
        y: startY,
        px: startX,
        py: startY,
        vx: dx / frames,
        vy: dy / frames,
        tx,
        ty,
        age: 0,
        maxAge: frames,
        color: primaryColor,
        secondaryColor,
        type,
        power: options.power || rand(0.88, 1.32)
      });

      this.onLaunch(tx / Math.max(1, this.width));
    }

    explode(x, y, type, color, secondaryColor, power = 1) {
      const normX = Math.max(0, Math.min(1, x / Math.max(1, this.width)));
      const effectivePower = this.width < 600 ? power * 0.78 : power;
      this.onExplode(normX, power);

      // Subtle sky illumination flash
      this.skyFlashes.push({
        x,
        y,
        color,
        radius: 260 * effectivePower,
        alpha: 0.24 * effectivePower
      });

      // Expanding light shockwave ring
      this.shockwaves.push({
        x,
        y,
        radius: 6,
        maxRadius: 95 * effectivePower,
        color,
        alpha: 0.72
      });
      power = effectivePower;

      const palette = this.getPalette();

      if (type === 'heart') {
        const count = Math.floor(72 * power);
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = 0.24 * power * rand(0.92, 1.08);
          this.particles.push({
            x, y, px: x, py: y,
            vx: hx * scale,
            vy: hy * scale,
            gravity: 0.042,
            drag: 0.962,
            life: 1,
            decay: rand(0.012, 0.02),
            size: rand(2, 3.2),
            color: i % 3 === 0 ? '#ffffff' : color,
            glitter: true,
            trail: true
          });
        }
        return;
      }

      if (type === 'star') {
        const points = 5;
        const count = Math.floor(80 * power);
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const wave = Math.abs(Math.cos((angle * points) / 2));
          const speed = (2.1 + wave * 4.4) * power;
          this.particles.push({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.045,
            drag: 0.96,
            life: 1,
            decay: rand(0.013, 0.021),
            size: rand(1.8, 3.1),
            color: wave > 0.7 ? '#ffffff' : color,
            glitter: true,
            trail: true
          });
        }
        return;
      }

      if (type === 'ring' || type === 'doubleRing') {
        const count = Math.floor(64 * power);
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const speed = 5.4 * power * rand(0.96, 1.04);
          this.particles.push({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.036,
            drag: 0.964,
            life: 1,
            decay: rand(0.014, 0.021),
            size: rand(2.1, 3.2),
            color,
            glitter: true,
            trail: true
          });
        }
        if (type === 'doubleRing') {
          const innerCount = Math.floor(42 * power);
          for (let i = 0; i < innerCount; i++) {
            const angle = (i / innerCount) * Math.PI * 2;
            const speed = 2.9 * power * rand(0.94, 1.06);
            this.particles.push({
              x, y, px: x, py: y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              gravity: 0.036,
              drag: 0.964,
              life: 1,
              decay: rand(0.015, 0.023),
              size: rand(1.8, 2.8),
              color: secondaryColor,
              glitter: true,
              trail: true
            });
          }
        }
        return;
      }

      if (type === 'willow') {
        const count = Math.floor(86 * power);
        for (let i = 0; i < count; i++) {
          const angle = rand(0, Math.PI * 2);
          const speed = rand(1.4, 6.2) * power;
          this.particles.push({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.078,
            drag: 0.955,
            life: 1,
            decay: rand(0.0085, 0.014),
            size: rand(1.6, 2.6),
            color: i % 5 === 0 ? '#fff9db' : '#ffd269',
            glitter: i % 3 === 0,
            trail: true
          });
        }
        return;
      }

      if (type === 'palm') {
        const arms = 12;
        for (let a = 0; a < arms; a++) {
          const baseAngle = (a / arms) * Math.PI * 2 + rand(-0.1, 0.1);
          for (let j = 0; j < 7; j++) {
            const speed = (2.2 + j * 0.72) * power;
            this.particles.push({
              x, y, px: x, py: y,
              vx: Math.cos(baseAngle + rand(-0.04, 0.04)) * speed,
              vy: Math.sin(baseAngle + rand(-0.04, 0.04)) * speed,
              gravity: 0.068,
              drag: 0.96,
              life: 1,
              decay: rand(0.012, 0.019),
              size: rand(2.2, 3.6),
              color: j > 4 ? '#ffffff' : color,
              glitter: true,
              trail: true
            });
          }
        }
        return;
      }

      // Default Chrysanthemum / Glitter Strobe
      const isGlitter = type === 'glitter';
      const count = Math.floor((isGlitter ? 110 : 94) * power);
      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = Math.pow(Math.random(), 0.55) * 6.8 * power;
        this.particles.push({
          x, y, px: x, py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: isGlitter ? 0.045 : 0.055,
          drag: isGlitter ? 0.955 : 0.964,
          life: 1,
          decay: rand(0.011, 0.022),
          size: rand(1.6, 3.3),
          color: i % 4 === 0 ? secondaryColor : (i % 7 === 0 ? pick(palette) : color),
          glitter: isGlitter || Math.random() < 0.35,
          trail: true
        });
      }
    }

    launchBarrage(count = 9, spreadMs = 170) {
      const palette = this.getPalette();
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const frac = (i + 0.5) / count;
          const tx = this.width * (0.1 + frac * 0.8 + rand(-0.05, 0.05));
          const ty = this.height * rand(0.12, 0.38);
          this.launchRocket(tx, ty, {
            color: palette[i % palette.length],
            power: rand(1.08, 1.38)
          });
        }, i * spreadMs);
      }
    }

    launchHeartAndStarShow() {
      const palette = this.getPalette();
      const spots = [
        { x: 0.22, y: 0.24, type: 'heart' },
        { x: 0.50, y: 0.18, type: 'star' },
        { x: 0.78, y: 0.24, type: 'heart' },
        { x: 0.36, y: 0.30, type: 'star' },
        { x: 0.64, y: 0.30, type: 'heart' }
      ];
      spots.forEach((s, idx) => {
        setTimeout(() => {
          this.launchRocket(this.width * s.x, this.height * s.y, {
            type: s.type,
            color: palette[idx % palette.length],
            power: this.width < 600 ? 1.05 : 1.32
          });
        }, idx * 240);
      });
    }

    launchGrandFinale() {
      const palette = this.getPalette();
      const mobileScale = this.width < 600 ? 0.85 : 1.0;
      // Wave 1: Symmetrical Golden Fan
      const positions = [0.16, 0.33, 0.5, 0.67, 0.84];
      positions.forEach((p, idx) => {
        setTimeout(() => {
          this.launchRocket(this.width * p, this.height * rand(0.14, 0.28), {
            type: idx === 2 ? 'star' : 'willow',
            color: palette[idx % palette.length],
            power: 1.35 * mobileScale
          });
        }, idx * 120);
      });

      // Wave 2: Rapid cross-sky glittering barrage
      const waveCount = this.width < 600 ? 8 : 12;
      for (let i = 0; i < waveCount; i++) {
        setTimeout(() => {
          this.launchRocket(
            rand(this.width * 0.1, this.width * 0.9),
            rand(this.height * 0.1, this.height * 0.42),
            {
              type: pick(SHELL_TYPES),
              power: rand(1.02, 1.35) * mobileScale
            }
          );
        }, 700 + i * 190);
      }

      // Wave 3: Massive crown burst + confetti
      setTimeout(() => {
        this.launchRocket(this.width * 0.5, this.height * 0.18, {
          type: 'doubleRing',
          color: '#ffe28a',
          power: 1.5 * mobileScale
        });
        this.burstConfetti(this.width < 600 ? 80 : 140);
      }, 2400);
    }

    burstConfetti(amount = 110) {
      const palette = this.getPalette();
      const half = Math.floor(amount / 2);
      for (let i = 0; i < amount; i++) {
        const fromLeft = i < half;
        const startX = fromLeft ? this.width * 0.04 : this.width * 0.96;
        const startY = this.height * rand(0.55, 0.85);
        const angle = fromLeft ? rand(-1.25, -0.35) : rand(-2.8, -1.9);
        const speed = rand(9, 20);
        this.confetti.push({
          x: startX,
          y: startY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: rand(6, 12),
          h: rand(4, 7),
          color: pick(palette),
          rot: rand(0, Math.PI * 2),
          vRot: rand(-0.22, 0.22),
          tilt: rand(0, Math.PI * 2),
          vTilt: rand(0.08, 0.22),
          gravity: 0.24,
          drag: 0.985,
          life: 1,
          decay: rand(0.0045, 0.008)
        });
      }
    }

    spawnShootingStar() {
      const startX = rand(this.width * 0.15, this.width * 0.95);
      const startY = rand(0, this.height * 0.32);
      const speed = rand(11, 17);
      const angle = rand(2.2, 2.7);
      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: rand(70, 140),
        life: 1,
        decay: rand(0.022, 0.036)
      });
    }

    drawBackground(now) {
      const ctx = this.bgCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Parallax offset
      const px = ((this.pointer.x / Math.max(1, this.width)) - 0.5) * 18;
      const py = ((this.pointer.y / Math.max(1, this.height)) - 0.5) * 14;

      // 1. Soft Luminous Bokeh Orbs
      const palette = this.getPalette();
      for (let i = 0; i < this.bokeh.length; i++) {
        const b = this.bokeh[i];
        b.phase += 0.015;
        b.x += b.vx + Math.sin(b.phase) * 0.12;
        b.y += b.vy;
        if (b.y < -b.r * 2) {
          b.y = this.height + b.r * 2;
          b.x = rand(0, this.width);
        }
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, palette[i % palette.length]);
        g.addColorStop(1, 'transparent');
        ctx.globalAlpha = b.alpha * (0.75 + 0.25 * Math.sin(b.phase));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Twinkling Stars & 4-Point Diamond Sparkles
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        s.twinklePhase += s.twinkleSpeed;
        const alpha = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(s.twinklePhase));
        const sx = s.x - px * s.depth;
        const sy = s.y - py * s.depth;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.hue;
        if (s.diamond && alpha > 0.72) {
          const arm = s.r * 3.1;
          ctx.beginPath();
          ctx.moveTo(sx, sy - arm);
          ctx.quadraticCurveTo(sx, sy, sx + arm, sy);
          ctx.quadraticCurveTo(sx, sy, sx, sy + arm);
          ctx.quadraticCurveTo(sx, sy, sx - arm, sy);
          ctx.quadraticCurveTo(sx, sy, sx, sy - arm);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Delicate Glowing Floating Hearts
      for (let i = 0; i < this.floatingHearts.length; i++) {
        const h = this.floatingHearts[i];
        h.sway += h.swaySpeed;
        h.y += h.vy;
        h.x += Math.sin(h.sway) * 0.32;
        if (h.y < -30) {
          h.y = this.height + 24;
          h.x = rand(0, this.width);
        }
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(Math.sin(h.sway) * 0.22);
        ctx.globalAlpha = h.alpha;
        ctx.fillStyle = palette[(i + 1) % palette.length];
        const sz = h.size;
        ctx.beginPath();
        ctx.moveTo(0, sz * 0.3);
        ctx.bezierCurveTo(-sz, -sz * 0.45, -sz * 0.55, -sz * 1.15, 0, -sz * 0.45);
        ctx.bezierCurveTo(sz * 0.55, -sz * 1.15, sz, -sz * 0.45, 0, sz * 0.3);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // 2. Shooting Stars
      if (Math.random() < 0.006) {
        this.spawnShootingStar();
      }
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const m = this.shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= m.decay;
        if (m.life <= 0) {
          this.shootingStars.splice(i, 1);
          continue;
        }
        const norm = Math.hypot(m.vx, m.vy) || 1;
        const tx = m.x - (m.vx / norm) * m.len;
        const ty = m.y - (m.vy / norm) * m.len;
        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 250, 230, ${m.life})`);
        grad.addColorStop(1, 'rgba(255, 250, 230, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      // 3. Floating Sky Lanterns
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.swayPhase += l.swaySpeed;
        l.flickerPhase += 0.14;
        l.x += l.vx + Math.sin(l.swayPhase) * 0.35;
        l.y += l.vy;

        if (l.y < -90) {
          if (l.ambient) {
            l.y = this.height + 50;
            l.x = rand(this.width * 0.08, this.width * 0.92);
          } else {
            this.lanterns.splice(i, 1);
            continue;
          }
        }

        const flicker = 0.88 + 0.12 * Math.sin(l.flickerPhase);
        const w = 24 * l.scale;
        const h = 32 * l.scale;

        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(Math.sin(l.swayPhase) * 0.06);
        ctx.globalAlpha = l.alpha;

        // Warm outer halo
        const halo = ctx.createRadialGradient(0, 2, 2, 0, 2, h * 1.65);
        halo.addColorStop(0, `rgba(255, 195, 92, ${0.42 * flicker})`);
        halo.addColorStop(0.5, `rgba(255, 128, 56, ${0.14 * flicker})`);
        halo.addColorStop(1, 'rgba(255, 120, 40, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 2, h * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Lantern paper body
        const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        bodyGrad.addColorStop(0, '#ff8e47');
        bodyGrad.addColorStop(0.55, '#ffc86b');
        bodyGrad.addColorStop(1, '#fff6cc');
        ctx.fillStyle = bodyGrad;

        ctx.beginPath();
        ctx.moveTo(-w * 0.42, -h * 0.5);
        ctx.quadraticCurveTo(0, -h * 0.62, w * 0.42, -h * 0.5);
        ctx.quadraticCurveTo(w * 0.58, 0, w * 0.34, h * 0.48);
        ctx.lineTo(-w * 0.34, h * 0.48);
        ctx.quadraticCurveTo(-w * 0.58, 0, -w * 0.42, -h * 0.5);
        ctx.closePath();
        ctx.fill();

        // Inner candle flame
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, h * 0.28, 3.2 * l.scale * flicker, 0, Math.PI * 2);
        ctx.fill();

        // User Wish Label beneath custom lanterns
        if (l.wish) {
          ctx.font = `600 ${Math.round(12 * l.scale)}px Outfit, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255, 245, 214, 0.92)';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = 8;
          ctx.fillText(l.wish, 0, h * 0.92);
        }

        ctx.restore();
      }

      // Suppress unused warning
      void now;
    }

    drawEffects(now) {
      const ctx = this.fxCtx;

      // Motion-blur fade trail using destination-out so transparent background stays visible!
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();

      // Auto launch fireworks periodically
      if (this.autoFireworks && now - this.lastAutoLaunch > this.nextAutoDelay) {
        this.lastAutoLaunch = now;
        this.nextAutoDelay = rand(650, 1550);
        this.launchRocket();
        if (Math.random() < 0.28) {
          setTimeout(() => this.launchRocket(), rand(140, 320));
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Sky Flashes
      for (let i = this.skyFlashes.length - 1; i >= 0; i--) {
        const f = this.skyFlashes[i];
        f.alpha *= 0.88;
        if (f.alpha < 0.01) {
          this.skyFlashes.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        g.addColorStop(0, f.color);
        g.addColorStop(1, 'transparent');
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * 0.16;
        sw.alpha *= 0.87;
        if (sw.alpha < 0.02) {
          this.shockwaves.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sw.alpha;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.age += 1;

        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        // Bright rocket head
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Subtle tail sparks
        if (Math.random() < 0.65) {
          this.particles.push({
            x: r.x, y: r.y, px: r.x, py: r.y,
            vx: rand(-0.6, 0.6),
            vy: rand(0.4, 1.4),
            gravity: 0.04,
            drag: 0.94,
            life: 0.7,
            decay: 0.06,
            size: 1.4,
            color: '#ffe8a3',
            glitter: false,
            trail: false
          });
        }

        if (r.age >= r.maxAge) {
          this.explode(r.x, r.y, r.type, r.color, r.secondaryColor, r.power);
          this.rockets.splice(i, 1);
        }
      }

      // 4. Firework & Sparkler Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        const flicker = p.glitter ? (Math.random() < 0.28 ? 0.25 : 1) : 1;
        ctx.globalAlpha = Math.max(0, p.life * flicker);

        if (p.trail) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(0.8, p.size * p.life);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      // 5. 3D Tumbling Metallic Confetti (source-over for crisp foil colors)
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.vx *= c.drag;
        c.vy = c.vy * c.drag + c.gravity;
        c.x += c.vx + Math.sin(c.tilt) * 0.6;
        c.y += c.vy;
        c.rot += c.vRot;
        c.tilt += c.vTilt;
        c.life -= c.decay;

        if (c.life <= 0 || c.y > this.height + 40) {
          this.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(1, Math.cos(c.tilt));
        ctx.globalAlpha = Math.min(1, c.life * 1.4);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
    }

    loop(now) {
      this.drawBackground(now);
      this.drawEffects(now);
      this.lastFrameTime = now;
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    start() {
      if (!this.rafId) {
        this.rafId = requestAnimationFrame((t) => this.loop(t));
      }
    }
  }

  global.CelestialEngine = CelestialEngine;
})(window);

/* ==========================================================================
   HAPPY NEW YEAR 2027 — AUTO-COLOR, BEAUTIFUL FEMALE VOICE (ONCE) & 30-MIN LOCK
   ========================================================================== */

(function () {
  'use strict';

  const AUTO_THEMES = ['rosegold', 'lavender', 'champagne', 'peachsilk', 'aurorablossom'];
  const FINAL_LOCK_SECONDS = 1800; // Last 30 minutes = 1800 seconds

  const ORB_PALETTES = {
    rosegold: ['#fff5fa', '#ffb3d4', '#ff7eb3', '#ffd98e'],
    lavender: ['#ffffff', '#dab6ff', '#c084fc', '#f9a8d4'],
    champagne: ['#fffdf7', '#ffe29e', '#ffb870', '#ffd1e6'],
    peachsilk: ['#fff5f0', '#ffc2a8', '#ff7e9d', '#fde08d'],
    aurorablossom: ['#ffffff', '#a5f3fc', '#f9a8d4', '#d8b4fe']
  };

  const DEFAULT_GREETING =
    'Happy New Year 2027! Wishing you the most magical, sparkling year ahead, filled with endless love, glowing happiness, beautiful moments, and every dream of your heart coming true!';

  const LANTERN_WISHES = [
    'Endless Love & Joy 💖',
    'Sparkling Dreams ✨',
    'Peace & Happiness 🌸',
    'Radiant Glow 2027 🌟',
    'Sweet Adventures 🦋'
  ];

  const state = {
    themeIndex: 0,
    theme: AUTO_THEMES[0],
    lanternCount: 0,
    entered: false,
    audioUnlocked: false,
    greetingQueued: false,
    greetingSpokenOnce: false,
    speechStartedOnce: false,
    finalLocked: false,
    finalLockAnnouncedEntry: false,
    midnightTriggered: false,
    demoFinaleRunning: false
  };

  const $ = (id) => document.getElementById(id);

  const dom = {
    bgCanvas: $('bg-canvas'),
    fxCanvas: $('fx-canvas'),
    portalOverlay: $('portal-overlay'),
    portalRecipientTag: $('portal-recipient-tag'),
    portalTitle: $('portal-title'),
    portalSubtitle: $('portal-subtitle'),
    igniteBtn: $('ignite-btn'),

    finalLockOverlay: $('final-lock-overlay'),
    finalLockShockwave: $('final-lock-shockwave'),
    finalLockEyebrow: $('final-lock-eyebrow'),
    finalLockDisplay: $('final-lock-display'),
    ftMins: $('ft-mins'),
    ftColon: $('ft-colon'),
    ftSecs: $('ft-secs'),
    finalLockCaption: $('final-lock-caption'),
    finalLockAudioHint: $('final-lock-audio-hint'),

    openShareBtn: $('open-share-btn'),

    eyebrowText: $('personalized-eyebrow-text'),
    yearStage: $('year-stage'),
    year3dWrapper: $('year-3d-wrapper'),

    countdownLabel: $('countdown-label'),
    cdDays: $('cd-days'),
    cdHours: $('cd-hours'),
    cdMins: $('cd-mins'),
    cdSecs: $('cd-secs'),

    voiceOrbCanvas: $('voice-orb-canvas'),
    floatingWishQuote: $('floating-wish-quote'),

    finaleCountdownBtn: $('finale-countdown-btn'),
    megaBarrageBtn: $('mega-barrage-btn'),
    confettiBtn: $('confetti-btn'),
    quickLanternBtn: $('quick-lantern-btn'),
    lanternDockLabel: $('lantern-dock-label'),

    toast: $('toast')
  };

  let toastTimer = null;
  function showToast(message) {
    if (state.finalLocked) return;
    dom.toast.textContent = message;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------------------
     INITIALIZE FULL-VOLUME FEMALE-ONLY VOICE & FIREWORKS ENGINES
     ------------------------------------------------------------------------ */

  const audio = new window.NewYearAudioEngine({
    onSpeakStart: (_text, opts) => {
      state.speechStartedOnce = true;
      if (opts && opts.kind === 'greeting') {
        state.greetingSpokenOnce = true;
        state.greetingQueued = false;
      }
      dom.finalLockAudioHint.classList.add('hidden');
      document.body.classList.add('is-voice-active');
    },
    onSpeakEnd: () => {
      document.body.classList.remove('is-voice-active');
    },
    onSpeakBlocked: (_text, opts) => {
      // Browser blocked autoplay before user gesture: allow the very first tap to speak ONCE
      if (opts && opts.kind === 'greeting' && !state.greetingSpokenOnce) {
        state.greetingQueued = false;
      }
      document.body.classList.remove('is-voice-active');
    }
  });

  const engine = new window.CelestialEngine(dom.bgCanvas, dom.fxCanvas, {
    onLaunch: (normX) => audio.playLaunchWhoosh(normX),
    onExplode: (normX, power) => audio.playExplosion(normX, power)
  });

  /* ------------------------------------------------------------------------
     AUTOMATIC DREAMY COLOR SYMPHONY
     ------------------------------------------------------------------------ */

  function setAutoTheme(index) {
    state.themeIndex = index % AUTO_THEMES.length;
    state.theme = AUTO_THEMES[state.themeIndex];
    document.documentElement.setAttribute('data-theme', state.theme);
    engine.setTheme(state.theme);
  }

  function startAutoColorCycle() {
    setAutoTheme(0);
    setInterval(() => {
      setAutoTheme(state.themeIndex + 1);
    }, 7000);
  }

  /* ------------------------------------------------------------------------
     SPEAK GREETING TEXT STRICTLY ONCE (NO RE-SPEAKING ON FURTHER CLICKS)
     ------------------------------------------------------------------------ */

  function buildGreetingText() {
    return DEFAULT_GREETING;
  }

  function speakGreetingOnce(allowMidnightFinale = false, fromGesture = false) {
    if (!allowMidnightFinale && (state.greetingSpokenOnce || state.greetingQueued)) return;
    if (!allowMidnightFinale) {
      state.greetingQueued = true;
    }

    const text = buildGreetingText();
    dom.floatingWishQuote.textContent = `“${text}”`;
    const res = audio.speak(text, {
      kind: allowMidnightFinale ? 'midnight' : 'greeting',
      fromGesture
    });
    if (res === false && !allowMidnightFinale) {
      state.greetingQueued = false;
    }
  }

  /* ------------------------------------------------------------------------
     LIVING CRYSTAL AURA ORB RENDERER (DECORATIVE VISUAL ONLY)
     ------------------------------------------------------------------------ */

  const orbCtx = dom.voiceOrbCanvas.getContext('2d');
  let orbTime = 0;

  function renderCrystalOrb() {
    const c = dom.voiceOrbCanvas;
    const w = c.width;
    const h = c.height;
    const cx = w / 2;
    const cy = h / 2;
    const level = audio.getVisualizerLevel();
    const isSpeaking = audio.isSpeaking;
    const colors = ORB_PALETTES[state.theme] || ORB_PALETTES.rosegold;

    orbCtx.clearRect(0, 0, w, h);
    orbTime += isSpeaking ? 0.055 : 0.025;

    const pulse = 1 + (isSpeaking ? level * 0.22 : 0.045 * Math.sin(orbTime * 2));
    const baseR = 54 * pulse;

    orbCtx.save();
    orbCtx.globalCompositeOperation = 'lighter';

    const halo = orbCtx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, baseR * 2.2);
    halo.addColorStop(0, colors[1]);
    halo.addColorStop(0.45, colors[2] + '66');
    halo.addColorStop(1, 'transparent');
    orbCtx.globalAlpha = isSpeaking ? 0.78 : 0.52;
    orbCtx.fillStyle = halo;
    orbCtx.beginPath();
    orbCtx.arc(cx, cy, baseR * 2.2, 0, Math.PI * 2);
    orbCtx.fill();

    for (let layer = 0; layer < 3; layer++) {
      const points = 64;
      const amp = (isSpeaking ? 10 + level * 14 : 5) * (1 + layer * 0.16);
      const rLayer = baseR * (0.85 + layer * 0.14);
      const dir = layer % 2 === 0 ? 1 : -1;

      orbCtx.beginPath();
      for (let i = 0; i <= points; i++) {
        const a = (i / points) * Math.PI * 2;
        const wave =
          Math.sin(a * (3 + layer) + orbTime * 2.1 * dir) * amp * 0.6 +
          Math.cos(a * (5 - layer) - orbTime * 1.6 * dir) * amp * 0.4;
        const r = rLayer + wave;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) orbCtx.moveTo(x, y);
        else orbCtx.lineTo(x, y);
      }
      orbCtx.closePath();

      const grad = orbCtx.createLinearGradient(cx - rLayer, cy - rLayer, cx + rLayer, cy + rLayer);
      grad.addColorStop(0, colors[0]);
      grad.addColorStop(0.5, colors[1]);
      grad.addColorStop(1, colors[layer === 2 ? 3 : 2]);

      orbCtx.globalAlpha = 0.26 + (isSpeaking ? 0.18 : 0.08);
      orbCtx.fillStyle = grad;
      orbCtx.fill();

      orbCtx.globalAlpha = 0.78;
      orbCtx.strokeStyle = grad;
      orbCtx.lineWidth = layer === 0 ? 2.2 : 1.4;
      orbCtx.stroke();
    }

    const core = orbCtx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, baseR * 0.76);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.42, colors[0]);
    core.addColorStop(0.84, colors[1]);
    core.addColorStop(1, 'transparent');
    orbCtx.globalAlpha = 0.94;
    orbCtx.fillStyle = core;
    orbCtx.beginPath();
    orbCtx.arc(cx, cy, baseR * 0.76, 0, Math.PI * 2);
    orbCtx.fill();

    for (let s = 0; s < 6; s++) {
      const angle = orbTime * (0.9 + s * 0.14) + (s * Math.PI * 2) / 6;
      const orbitR = baseR * 1.34 + Math.sin(orbTime * 2 + s) * 8;
      const sx = cx + Math.cos(angle) * orbitR;
      const sy = cy + Math.sin(angle) * orbitR * 0.78;
      orbCtx.globalAlpha = 0.9;
      orbCtx.fillStyle = s % 2 === 0 ? '#ffffff' : colors[3];
      orbCtx.beginPath();
      orbCtx.arc(sx, sy, isSpeaking ? 2.8 : 2.0, 0, Math.PI * 2);
      orbCtx.fill();
    }

    orbCtx.restore();
    requestAnimationFrame(renderCrystalOrb);
  }

  /* ------------------------------------------------------------------------
     SIMPLE ONE-TAP SITE LINK SHARING
     ------------------------------------------------------------------------ */

  function getSiteLink() {
    return window.location.origin === 'null'
      ? window.location.href.split('?')[0]
      : window.location.origin + window.location.pathname;
  }

  async function shareSiteLink() {
    if (state.finalLocked) return;
    const link = getSiteLink();

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Happy New Year 2027 ✨',
          text: 'Happy New Year 2027! 💖 Open this sparkling voice & fireworks celebration:',
          url: link
        });
        return;
      } catch (e) {
        // Fallback to copy
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(link);
        showToast('💖 Link copied! Share the 2027 magic!');
        return;
      }
    } catch (e) {
      // Fallback below
    }

    const temp = document.createElement('input');
    temp.value = link;
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      showToast('💖 Link copied! Share the 2027 magic!');
    } catch (e) {
      showToast('Copy the URL from your address bar to share!');
    }
    document.body.removeChild(temp);
  }

  /* ------------------------------------------------------------------------
     FULL WIDE-SCREEN FINAL 30-MINUTE LOCKDOWN & SPOKEN COUNT ENGINE
     ------------------------------------------------------------------------ */

  function pulseLockShockwave() {
    dom.finalLockShockwave.classList.remove('pulse');
    void dom.finalLockShockwave.offsetWidth;
    dom.finalLockShockwave.classList.add('pulse');
  }

  function popLockNumbers() {
    dom.finalLockDisplay.classList.remove('pop');
    void dom.finalLockDisplay.offsetWidth;
    dom.finalLockDisplay.classList.add('pop');
  }

  function enterFinalLockMode() {
    if (state.finalLocked) return;
    state.finalLocked = true;

    dom.portalOverlay.classList.add('is-dismissed');
    document.body.classList.add('is-final-lock');
    dom.finalLockOverlay.classList.remove('hidden');

    if (!state.audioUnlocked) {
      dom.finalLockAudioHint.classList.remove('hidden');
    } else {
      dom.finalLockAudioHint.classList.add('hidden');
    }
  }

  function exitFinalLockMode() {
    state.finalLocked = false;
    state.demoFinaleRunning = false;
    document.body.classList.remove('is-final-lock');
    dom.finalLockOverlay.classList.add('hidden');
  }

  function formatSpokenCountdownPhrase(totalSec) {
    if (totalSec <= 59) {
      return `${totalSec}`;
    }
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const minWord = mins === 1 ? 'minute' : 'minutes';
    const secWord = secs === 1 ? 'second' : 'seconds';
    if (secs === 0) {
      if (mins === 1) return 'One minute left in twenty twenty-seven! Let us count the final fifty-nine seconds together!';
      return `${mins} ${minWord} left in twenty twenty-seven!`;
    }
    return `${mins} ${minWord} and ${secs} ${secWord} left in twenty twenty-seven!`;
  }

  function renderWideScreenCount(totalSec, _maxSpan = FINAL_LOCK_SECONDS, speakNow = true) {
    const clamped = Math.max(0, Math.ceil(totalSec));

    if (clamped >= 60) {
      const mins = Math.floor(clamped / 60);
      const secs = clamped % 60;
      const minWord = mins === 1 ? 'MINUTE' : 'MINUTES';
      const secWord = secs === 1 ? 'SECOND' : 'SECONDS';
      dom.finalLockDisplay.classList.remove('single-mode');
      dom.ftMins.classList.remove('hidden');
      dom.ftColon.classList.remove('hidden');
      dom.ftMins.textContent = pad2(mins);
      dom.ftSecs.textContent = pad2(secs);
      dom.finalLockEyebrow.textContent = 'FINAL 30-MINUTE COUNTDOWN TO 2027';
      dom.finalLockCaption.textContent = secs > 0
        ? `${mins} ${minWord} ${pad2(secs)} ${secWord} LEFT IN 2027 ✨`
        : `${mins} ${minWord} LEFT IN 2027 ✨`;

      if (speakNow) {
        try {
          audio.playCountdownTick(clamped === 60);
          const inFinalTen = clamped <= 600;
          const shouldSpeak =
            !state.finalLockAnnouncedEntry ||
            secs === 0 ||
            secs === 30 ||
            (inFinalTen && (secs === 45 || secs === 15));

          if (shouldSpeak) {
            state.finalLockAnnouncedEntry = true;
            popLockNumbers();
            pulseLockShockwave();
            audio.speakCount(formatSpokenCountdownPhrase(clamped), false);
            engine.launchRocket(window.innerWidth * (0.2 + Math.random() * 0.6), window.innerHeight * 0.24, {
              type: secs === 0 ? 'heart' : 'star',
              power: 1.15
            });
          }
        } catch (e) {
          // Never allow audio/canvas error to interrupt live countdown clock
        }
      }
    } else if (clamped >= 1) {
      // LAST 59 SECONDS (59 -> 1): Warm, graceful female voice counts EVERY SINGLE SECOND!
      dom.finalLockDisplay.classList.add('single-mode');
      dom.ftMins.classList.add('hidden');
      dom.ftColon.classList.add('hidden');
      dom.ftSecs.textContent = String(clamped);

      if (clamped <= 10) {
        dom.finalLockEyebrow.textContent = 'FINAL SECONDS TO 2027 💖';
        dom.finalLockCaption.textContent = 'COUNT WARMLY WITH ME INTO 2027 ✨';
      } else if (clamped <= 19) {
        dom.finalLockEyebrow.textContent = 'FINAL MINUTE TO 2027 ✨';
        dom.finalLockCaption.textContent = 'GET READY TO SHINE IN 2027 💖';
      } else if (clamped <= 39) {
        dom.finalLockEyebrow.textContent = 'FINAL MINUTE TO 2027 ✨';
        dom.finalLockCaption.textContent = 'FEEL THE WARMTH · ALMOST 2027 ✨';
      } else {
        dom.finalLockEyebrow.textContent = 'FINAL 59 SECONDS TO 2027 💖';
        dom.finalLockCaption.textContent = 'HOLD YOUR SWEETEST WISH CLOSE ✨';
      }

      if (speakNow) {
        try {
          popLockNumbers();
          pulseLockShockwave();
          if (clamped <= 10) {
            audio.playCountdownPulse(Math.min(5, Math.ceil(clamped / 2)));
            engine.launchRocket(
              window.innerWidth * (0.14 + ((10 - clamped) / 10) * 0.72),
              window.innerHeight * 0.22,
              { type: clamped % 2 === 0 ? 'heart' : 'star', power: 1.2 }
            );
          } else {
            audio.playCountdownTick(true);
            if (clamped % 10 === 0) {
              engine.launchRocket(window.innerWidth * 0.5, window.innerHeight * 0.24, {
                type: 'heart',
                power: 1.1
              });
            }
          }
          // Speak every single second from 59 down to 1 warmly!
          audio.speakWarmSecond(clamped);
        } catch (e) {
          // Never allow audio/canvas error to interrupt live countdown clock
        }
      }
    }
  }

  function triggerMidnight2027Climax(isRealMidnight = true) {
    dom.finalLockDisplay.classList.add('single-mode');
    dom.ftMins.classList.add('hidden');
    dom.ftColon.classList.add('hidden');
    dom.ftSecs.textContent = '2027!';
    dom.finalLockEyebrow.textContent = '✨ WELCOME TO THE NEW YEAR ✨';
    dom.finalLockCaption.textContent = 'HAPPY NEW YEAR 2027 💖';
    popLockNumbers();
    pulseLockShockwave();

    audio.initAudioContext();
    audio.playCountdownPulse(0);
    audio.playChampagnePop();
    audio.playCelebrationFanfare();
    engine.launchGrandFinale();
    triggerYearIgnition();

    if (isRealMidnight) {
      setTimeout(() => speakGreetingOnce(true), 280);
    } else {
      setTimeout(() => audio.speakCount('Happy New Year twenty twenty-seven!', false), 280);
    }

    setTimeout(() => {
      exitFinalLockMode();
      state.entered = true;
    }, 5200);
  }

  function runDemoWideScreenFinale() {
    if (state.finalLocked || state.demoFinaleRunning) return;
    state.demoFinaleRunning = true;
    state.audioUnlocked = true;
    audio.initAudioContext();
    enterFinalLockMode();

    let sec = 10;
    renderWideScreenCount(sec, 10, true);

    const timer = setInterval(() => {
      sec -= 1;
      if (sec >= 1) {
        renderWideScreenCount(sec, 10, true);
      } else {
        clearInterval(timer);
        triggerMidnight2027Climax(false);
      }
    }, 1080);
  }

  /* ------------------------------------------------------------------------
     PORTAL IGNITION & LIVE REAL-TIME 2027 COUNTDOWN CLOCK
     ------------------------------------------------------------------------ */

  function triggerYearIgnition() {
    dom.yearStage.classList.remove('is-igniting');
    void dom.yearStage.offsetWidth;
    dom.yearStage.classList.add('is-igniting');
  }

  function igniteFullVolumeExperience(fromGesture = true) {
    if (state.finalLocked || state.entered) return;
    state.entered = true;
    state.audioUnlocked = true;

    dom.portalOverlay.classList.add('is-dismissed');
    triggerYearIgnition();

    if (fromGesture) {
      audio.markUserGestureUnlocked();
    } else {
      audio.initAudioContext();
    }
    audio.startAmbientSparkleLoop();
    audio.playCelebrationFanfare();

    engine.launchHeartAndStarShow();
    setTimeout(() => engine.launchBarrage(window.innerWidth < 600 ? 6 : 9, 170), 650);
    setTimeout(() => engine.burstConfetti(window.innerWidth < 600 ? 85 : 130), 420);

    // Speaks the Happy New Year 2027 text JUST ONCE
    speakGreetingOnce(false, fromGesture);
  }

  const TARGET_2027 = new Date(2027, 0, 1, 0, 0, 0, 0);
  let lastCountdownTotalSec = -1;

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function updateCountdown(nowOverride = null) {
    if (state.demoFinaleRunning) return;

    const now = nowOverride || new Date();
    const diff = TARGET_2027.getTime() - now.getTime();

    if (diff > 0) {
      const totalSec = Math.ceil(diff / 1000);

      dom.countdownLabel.textContent = 'COUNTDOWN TO 2027';
      dom.cdDays.textContent = pad2(Math.floor(totalSec / 86400));
      dom.cdHours.textContent = pad2(Math.floor((totalSec % 86400) / 3600));
      dom.cdMins.textContent = pad2(Math.floor((totalSec % 3600) / 60));
      const secs = totalSec % 60;
      dom.cdSecs.textContent = pad2(secs);

      // FINAL 30 MINUTES LEFT (<= 1800s) -> LOCK ENTIRE WIDE SCREEN & SPEAK COUNT!
      if (totalSec <= FINAL_LOCK_SECONDS) {
        enterFinalLockMode();
        if (totalSec !== lastCountdownTotalSec) {
          lastCountdownTotalSec = totalSec;
          renderWideScreenCount(totalSec, FINAL_LOCK_SECONDS, true);
        }
        return;
      }

      if (totalSec !== lastCountdownTotalSec) {
        lastCountdownTotalSec = totalSec;
        dom.cdSecs.classList.remove('tick-flash');
        void dom.cdSecs.offsetWidth;
        dom.cdSecs.classList.add('tick-flash');
      }
    } else {
      const elapsedSec = Math.floor(Math.abs(diff) / 1000);
      dom.countdownLabel.textContent = '✨ 2027 IS HERE';
      dom.cdDays.textContent = pad2(Math.floor(elapsedSec / 86400));
      dom.cdHours.textContent = pad2(Math.floor((elapsedSec % 86400) / 3600));
      dom.cdMins.textContent = pad2(Math.floor((elapsedSec % 3600) / 60));
      dom.cdSecs.textContent = pad2(elapsedSec % 60);

      if (!state.midnightTriggered && (state.finalLocked || elapsedSec < 4)) {
        state.midnightTriggered = true;
        enterFinalLockMode();
        triggerMidnight2027Climax(true);
      }
    }
  }

  function releaseDreamLantern() {
    if (state.finalLocked) return;
    const wish = LANTERN_WISHES[state.lanternCount % LANTERN_WISHES.length];
    audio.initAudioContext();
    engine.releaseWishLantern(wish);
    audio.playLanternChime();
    state.lanternCount += 1;
    dom.lanternDockLabel.textContent = `Wish (${state.lanternCount})`;
    showToast(`🏮 Floating your wish “${wish}” into the 2027 stars!`);
  }

  /* ------------------------------------------------------------------------
     BIND ALL INTERACTIONS (NO RE-SPEAK ON CLICK · LOCKED DURING FINAL 30 MIN)
     ------------------------------------------------------------------------ */

  function bindUI() {
    // Mobile & Desktop: keep 100% full audio & Wake Lock active on user gesture
    const keepMobileAudioFull = () => {
      if (state.entered || state.finalLocked) {
        audio.markUserGestureUnlocked();
      }
      if (state.entered && !state.finalLocked && !state.greetingSpokenOnce && !state.greetingQueued) {
        speakGreetingOnce(false, true);
      }
    };
    window.addEventListener('click', keepMobileAudioFull, { passive: true });
    window.addEventListener('pointerdown', keepMobileAudioFull, { passive: true });

    dom.portalOverlay.addEventListener('click', () => igniteFullVolumeExperience(true));
    dom.igniteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      igniteFullVolumeExperience(true);
    });

    // Trusted iOS & Android click handler on final 30-min lock overlay + dedicated unlock button
    const unlockFinalLockAudio = (e) => {
      if (e) e.stopPropagation();
      audio.userGestureUnlocked = true;
      audio.enablePlaybackAudioSession();
      audio.requestScreenWakeLock();

      if (!state.audioUnlocked || !state.speechStartedOnce) {
        state.audioUnlocked = true;
        dom.finalLockAudioHint.classList.add('hidden');
        // SPEAK FIRST synchronously inside iOS click gesture BEFORE heavy Web Audio setup!
        if (lastCountdownTotalSec > 0 && lastCountdownTotalSec <= FINAL_LOCK_SECONDS) {
          if (lastCountdownTotalSec <= 59) {
            audio.speakWarmSecond(lastCountdownTotalSec, { fromGesture: true });
          } else {
            audio.speakCount(formatSpokenCountdownPhrase(lastCountdownTotalSec), false, { fromGesture: true });
          }
        } else {
          audio.speakCount('Happy New Year twenty twenty-seven!', false, { fromGesture: true });
        }
        audio.initAudioContext();
        audio.startAmbientSparkleLoop();
        audio.playLanternChime();
      } else {
        audio.initAudioContext();
        audio.enforceFullVolume();
      }
    };
    dom.finalLockOverlay.addEventListener('click', unlockFinalLockAudio);
    dom.finalLockAudioHint.addEventListener('click', unlockFinalLockAudio);

    // Subtle 3D tilt on Hero 2027
    window.addEventListener('pointermove', (e) => {
      if (state.finalLocked || window.innerWidth < 768) return;
      const rx = ((e.clientY / window.innerHeight) - 0.5) * -12;
      const ry = ((e.clientX / window.innerWidth) - 0.5) * 14;
      dom.year3dWrapper.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }, { passive: true });

    // Tapping 2027 triggers fireworks & fanfare only (NEVER repeats speech text)
    dom.yearStage.addEventListener('click', () => {
      if (state.finalLocked) return;
      triggerYearIgnition();
      const rect = dom.yearStage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.45;
      engine.explode(cx, cy, 'heart', '#ffb3d4', '#fff5fa', 1.32);
      engine.emitSparkler(cx, cy, 40, '#ffe29e');
      audio.initAudioContext();
      audio.playCelebrationFanfare();
    });

    // Bottom Dock Controls (Visual fireworks, confetti, wish lantern, 10-sec finale — NO repeat speech)
    dom.finaleCountdownBtn.addEventListener('click', runDemoWideScreenFinale);

    dom.megaBarrageBtn.addEventListener('click', () => {
      if (state.finalLocked) return;
      audio.initAudioContext();
      engine.launchHeartAndStarShow();
      setTimeout(() => engine.launchBarrage(window.innerWidth < 600 ? 6 : 9, 145), 350);
      showToast('💖 Launching Sparkling Heart & Star Fireworks!');
    });

    dom.confettiBtn.addEventListener('click', () => {
      if (state.finalLocked) return;
      audio.initAudioContext();
      audio.playChampagnePop();
      engine.burstConfetti(window.innerWidth < 600 ? 90 : 150);
      showToast('🥂 Cheers to a Radiant 2027!');
    });

    dom.quickLanternBtn.addEventListener('click', releaseDreamLantern);

    // Simple One-Tap Share Link (copies/shares the free Render URL directly)
    dom.openShareBtn.addEventListener('click', shareSiteLink);

    window.addEventListener('keydown', (e) => {
      if (state.finalLocked) {
        e.preventDefault();
        return;
      }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (!state.entered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        igniteFullVolumeExperience();
      }
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */

  // Dual-clock heartbeat: setInterval + rAF guard so iOS Safari can NEVER freeze the live countdown!
  updateCountdown();
  setInterval(() => {
    try { updateCountdown(); } catch (e) { /* keep ticking */ }
  }, 250);
  (function tickClockRAF() {
    try { updateCountdown(); } catch (e) { /* keep ticking */ }
    requestAnimationFrame(tickClockRAF);
  })();
  startAutoColorCycle();
  bindUI();
  renderCrystalOrb();

  setTimeout(() => engine.launchRocket(window.innerWidth * 0.24, window.innerHeight * 0.22, { type: 'heart' }), 380);
  setTimeout(() => engine.launchRocket(window.innerWidth * 0.76, window.innerHeight * 0.24, { type: 'star' }), 860);

  // On Desktop only (non-mobile): auto-start full volume if browser allows autoplay on load
  // On both iOS and Android: clean one-tap unlock button guarantees 100% reliable voice & audio without jamming TTS!
  if (!audio.isMobile) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const probe = new AudioCtx();
        if (probe.state === 'running') {
          if (typeof probe.close === 'function') {
            const p = probe.close();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
          state.audioUnlocked = true;
          audio.userGestureUnlocked = true;
          if (!state.finalLocked) {
            igniteFullVolumeExperience(false);
          } else {
            dom.finalLockAudioHint.classList.add('hidden');
            audio.initAudioContext();
            audio.startAmbientSparkleLoop();
          }
        } else if (typeof probe.close === 'function') {
          const p = probe.close();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      }
    } catch (e) {
      // Handled cleanly on first tap
    }
  }

  window.__NYE2027_TEST_TICK__ = updateCountdown;
})();

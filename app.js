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
    to: '',
    from: '',
    msg: '',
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
    finalLockProgressFill: $('final-lock-progress-fill'),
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

    shareModal: $('share-modal'),
    closeShareModal: $('close-share-modal'),
    shareToInput: $('share-to-input'),
    shareFromInput: $('share-from-input'),
    shareMsgInput: $('share-msg-input'),
    generatedLinkOutput: $('generated-link-output'),
    copyLinkBtn: $('copy-link-btn'),
    applyPreviewBtn: $('apply-preview-btn'),
    nativeShareBtn: $('native-share-btn'),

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
    const to = state.to.trim();
    const from = state.from.trim();
    const msg = state.msg.trim();

    if (to || from || msg) {
      const namePart = to ? `, ${to}` : '';
      const fromPart = from ? `${from} sends you this loving wish: ` : '';
      const body = msg || 'Wishing you the most magical, sparkling 2027 filled with endless love, glowing happiness, and every dream coming true!';
      return `Happy New Year 2027${namePart}! ${fromPart}${body}`;
    }
    return DEFAULT_GREETING;
  }

  function speakGreetingOnce(allowMidnightFinale = false) {
    if (!allowMidnightFinale && (state.greetingSpokenOnce || state.greetingQueued)) return;
    if (!allowMidnightFinale) {
      state.greetingQueued = true;
    }

    const text = buildGreetingText();
    dom.floatingWishQuote.textContent = `“${text}”`;
    const res = audio.speak(text, { kind: allowMidnightFinale ? 'midnight' : 'greeting' });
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
     PERSONALIZATION & SHAREABLE LINK
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyPersonalization() {
    const to = state.to.trim();
    const from = state.from.trim();
    const msg = state.msg.trim();

    if (to) {
      dom.portalRecipientTag.textContent = `A 2027 SURPRISE FOR ${to.toUpperCase()}`;
      dom.portalTitle.innerHTML = `${escapeHtml(to)}, Shine in <span class="foil-shimmer">2027</span>`;
      dom.eyebrowText.textContent = `WITH LOVE FOR ${to.toUpperCase()}`;
    } else {
      dom.portalRecipientTag.textContent = 'A MAGICAL 2027 SURPRISE';
      dom.portalTitle.innerHTML = `Shine Bright in <span class="foil-shimmer">2027</span>`;
      dom.eyebrowText.textContent = 'WISHING YOU MAGIC & JOY';
    }

    if (from) {
      dom.portalSubtitle.textContent = `${from} sent you this sparkling Happy New Year 2027 surprise — tap anywhere for full-volume voice & fireworks!`;
    } else {
      dom.portalSubtitle.textContent = 'Tap anywhere to open your sparkling celebration with full-volume fireworks & a warm New Year voice wish.';
    }

    if (msg) {
      dom.floatingWishQuote.textContent = `“${msg}”`;
    }

    dom.shareToInput.value = to;
    dom.shareFromInput.value = from;
    dom.shareMsgInput.value = msg;
    refreshShareLink();
  }

  function readQueryParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      state.to = (params.get('to') || '').slice(0, 40);
      state.from = (params.get('from') || '').slice(0, 40);
      state.msg = (params.get('msg') || '').slice(0, 160);
    } catch (e) {
      // ignore
    }
    applyPersonalization();
  }

  function refreshShareLink() {
    const base = window.location.origin === 'null'
      ? window.location.href.split('?')[0]
      : window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    const to = dom.shareToInput.value.trim();
    const from = dom.shareFromInput.value.trim();
    const msg = dom.shareMsgInput.value.trim();

    if (to) params.set('to', to);
    if (from) params.set('from', from);
    if (msg) params.set('msg', msg);

    const qs = params.toString();
    dom.generatedLinkOutput.value = qs ? `${base}?${qs}` : base;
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

    dom.shareModal.classList.add('hidden');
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
    if (totalSec <= 60) {
      return `${totalSec}`;
    }
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const minWord = mins === 1 ? 'minute' : 'minutes';
    if (secs === 0) {
      if (mins === 1) return 'One minute left! Get ready for twenty twenty-seven!';
      return `${mins} ${minWord} left until twenty twenty-seven!`;
    }
    return `${mins} ${minWord} and ${secs} seconds left!`;
  }

  function renderWideScreenCount(totalSec, maxSpan = FINAL_LOCK_SECONDS, speakNow = true) {
    const clamped = Math.max(0, Math.ceil(totalSec));
    const progressPct = Math.min(100, Math.max(0, ((maxSpan - clamped) / maxSpan) * 100));
    dom.finalLockProgressFill.style.width = `${progressPct.toFixed(1)}%`;

    if (clamped > 60) {
      const mins = Math.floor(clamped / 60);
      const secs = clamped % 60;
      dom.finalLockDisplay.classList.remove('single-mode');
      dom.ftMins.classList.remove('hidden');
      dom.ftColon.classList.remove('hidden');
      dom.ftMins.textContent = pad2(mins);
      dom.ftSecs.textContent = pad2(secs);
      dom.finalLockEyebrow.textContent = 'FINAL 30-MINUTE COUNTDOWN TO 2027';
      dom.finalLockCaption.textContent = `${mins} ${mins === 1 ? 'MINUTE' : 'MINUTES'} ${secs > 0 ? `${pad2(secs)} SECONDS ` : ''}UNTIL 2027 ✨`;

      if (speakNow) {
        audio.playCountdownTick(false);
        // Speak on entry, every 30s during 30:00–10:01, and every 15s during 10:00–01:01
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
      }
    } else if (clamped >= 1) {
      // Final 60 seconds: Giant wide-screen single number — speaks EVERY SECOND aloud!
      dom.finalLockDisplay.classList.add('single-mode');
      dom.ftMins.classList.add('hidden');
      dom.ftColon.classList.add('hidden');
      dom.ftSecs.textContent = String(clamped);
      dom.finalLockEyebrow.textContent = clamped <= 10 ? 'SECONDS TO 2027 ✨' : 'FINAL MINUTE TO 2027';
      dom.finalLockCaption.textContent = clamped <= 10
        ? 'COUNT WITH ME INTO 2027 💖'
        : 'FINAL MINUTE · GET READY TO CELEBRATE ✨';

      if (speakNow) {
        popLockNumbers();
        pulseLockShockwave();
        if (clamped <= 10) {
          audio.playCountdownPulse(Math.min(5, Math.ceil(clamped / 2)));
          engine.launchRocket(
            window.innerWidth * (0.14 + ((10 - clamped) / 10) * 0.72),
            window.innerHeight * 0.22,
            { type: clamped % 2 === 0 ? 'heart' : 'star', power: 1.2 }
          );
          audio.speakCount(`${clamped}!`, false);
        } else {
          audio.playCountdownTick(true);
          audio.speakCount(`${clamped}`, true);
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
    dom.finalLockProgressFill.style.width = '100%';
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

  function igniteFullVolumeExperience() {
    if (state.finalLocked || state.entered) return;
    state.entered = true;
    state.audioUnlocked = true;

    dom.portalOverlay.classList.add('is-dismissed');
    triggerYearIgnition();

    audio.initAudioContext();
    audio.startAmbientSparkleLoop();
    audio.playCelebrationFanfare();

    engine.launchHeartAndStarShow();
    setTimeout(() => engine.launchBarrage(window.innerWidth < 600 ? 6 : 9, 170), 650);
    setTimeout(() => engine.burstConfetti(window.innerWidth < 600 ? 85 : 130), 420);

    // Speaks the Happy New Year 2027 text JUST ONCE
    speakGreetingOnce(false);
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

  async function copyShareLink() {
    const link = dom.generatedLinkOutput.value;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        dom.generatedLinkOutput.select();
        document.execCommand('copy');
      }
      showToast('💖 Personal 2027 link copied! Share the magic!');
    } catch (e) {
      dom.generatedLinkOutput.select();
      showToast('Link selected — press Ctrl+C to copy!');
    }
  }

  /* ------------------------------------------------------------------------
     BIND ALL INTERACTIONS (NO RE-SPEAK ON CLICK · LOCKED DURING FINAL 30 MIN)
     ------------------------------------------------------------------------ */

  function bindUI() {
    // Mobile & Desktop: keep 100% full audio active on any touch/click while inside the website (NEVER replays greeting once spoken!)
    const keepMobileAudioFull = () => {
      if (state.entered || state.finalLocked) {
        audio.enforceFullVolume();
      }
      // If auto-start on load was blocked by browser autoplay before user tapped, speak greeting EXACTLY ONCE now
      if (state.entered && !state.finalLocked && !state.greetingSpokenOnce && !state.greetingQueued) {
        speakGreetingOnce(false);
      }
    };
    window.addEventListener('touchend', keepMobileAudioFull, { passive: true });
    window.addEventListener('pointerdown', keepMobileAudioFull, { passive: true });

    dom.portalOverlay.addEventListener('click', () => igniteFullVolumeExperience());
    dom.portalOverlay.addEventListener('touchend', () => igniteFullVolumeExperience(), { passive: true });
    dom.igniteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      igniteFullVolumeExperience();
    });

    // During final 30-min lock: absorb all taps & ONLY unlock full-volume countdown audio if needed
    dom.finalLockOverlay.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!state.audioUnlocked || !state.speechStartedOnce) {
        state.audioUnlocked = true;
        dom.finalLockAudioHint.classList.add('hidden');
        audio.initAudioContext();
        audio.startAmbientSparkleLoop();
        if (lastCountdownTotalSec > 0 && lastCountdownTotalSec <= FINAL_LOCK_SECONDS) {
          audio.speakCount(formatSpokenCountdownPhrase(lastCountdownTotalSec), lastCountdownTotalSec <= 60 && lastCountdownTotalSec > 10);
        }
      }
    });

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

    // Share Link Sheet
    const closeShare = () => dom.shareModal.classList.add('hidden');
    dom.openShareBtn.addEventListener('click', () => {
      if (state.finalLocked) return;
      refreshShareLink();
      dom.shareModal.classList.remove('hidden');
    });
    dom.closeShareModal.addEventListener('click', closeShare);
    dom.shareModal.addEventListener('click', (e) => {
      if (e.target === dom.shareModal) closeShare();
    });

    [dom.shareToInput, dom.shareFromInput, dom.shareMsgInput].forEach((input) => {
      input.addEventListener('input', refreshShareLink);
    });

    dom.copyLinkBtn.addEventListener('click', copyShareLink);

    dom.applyPreviewBtn.addEventListener('click', () => {
      if (state.finalLocked) return;
      state.to = dom.shareToInput.value.trim();
      state.from = dom.shareFromInput.value.trim();
      state.msg = dom.shareMsgInput.value.trim();
      applyPersonalization();
      closeShare();
      engine.launchHeartAndStarShow();
      showToast('✨ Personal 2027 preview applied!');
    });

    dom.nativeShareBtn.addEventListener('click', async () => {
      const link = dom.generatedLinkOutput.value;
      const to = dom.shareToInput.value.trim();
      const shareText = to
        ? `Happy New Year 2027, ${to}! 💖 Open this sparkling voice & fireworks surprise made for you:`
        : 'Happy New Year 2027! 💖 Open this sparkling voice & fireworks surprise:';

      if (navigator.share) {
        try {
          await navigator.share({ title: 'Happy New Year 2027 ✨', text: shareText, url: link });
          return;
        } catch (e) {
          // fallback
        }
      }
      copyShareLink();
    });

    window.addEventListener('keydown', (e) => {
      if (state.finalLocked) {
        e.preventDefault();
        return;
      }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        closeShare();
        return;
      }
      if (!state.entered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        igniteFullVolumeExperience();
      }
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */

  readQueryParams();
  updateCountdown();
  setInterval(() => updateCountdown(), 250);
  startAutoColorCycle();
  bindUI();
  renderCrystalOrb();

  setTimeout(() => engine.launchRocket(window.innerWidth * 0.24, window.innerHeight * 0.22, { type: 'heart' }), 380);
  setTimeout(() => engine.launchRocket(window.innerWidth * 0.76, window.innerHeight * 0.24, { type: 'star' }), 860);

  // Attempt automatic full-volume start on link open if browser permits autoplay
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const probe = new AudioCtx();
      if (probe.state === 'running') {
        probe.close().catch(() => {});
        state.audioUnlocked = true;
        if (!state.finalLocked) {
          igniteFullVolumeExperience();
        } else {
          dom.finalLockAudioHint.classList.add('hidden');
          audio.initAudioContext();
          audio.startAmbientSparkleLoop();
        }
      } else {
        probe.close().catch(() => {});
      }
    }
  } catch (e) {
    // Handled cleanly on first tap on the welcome veil
  }

  window.__NYE2027_TEST_TICK__ = updateCountdown;
})();

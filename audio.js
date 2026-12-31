/* ==========================================================================
   HAPPY NEW YEAR 2027 — FULL-VOLUME REAL FEMALE VOICE & MOBILE AUDIO ENGINE
   ========================================================================== */

(function (global) {
  'use strict';

  // Ranked ultra-realistic, warm, beautiful human female voices (iOS + Android + Windows + macOS)
  const NEURAL_REAL_FEMALE = [
    'ava', 'emma', 'aria', 'jenny', 'sonia', 'ana', 'natasha', 'libby',
    'clara', 'michelle', 'maisie', 'neerja', 'samantha', 'zoe', 'allison',
    'serena', 'karen', 'moira', 'tessa', 'victoria', 'fiona', 'katya', 'nicky',
    'martha', 'emily', 'chloe', 'olivia', 'mia', 'sofia', 'elena', 'amara',
    'sfg', 'tpf', 'tpc', 'iob', 'gba', 'gbc', 'gbg'
  ];

  const LOCAL_FEMALE = [
    'google uk english female', 'google us english', 'female', 'zira',
    'hazel', 'susan', 'catherine', 'heera', 'veena', 'lekha', 'sangeeta', 'siri'
  ];

  // Strict exclusion list — NO male or robotic voice is ever allowed (iOS + Android + Desktop)
  const MALE_OR_ROBOTIC = [
    'david', 'mark', 'george', 'guy', 'ryan', 'andrew', 'brian', 'daniel',
    'alex', 'fred', 'christopher', 'eric', 'steffan', 'roger', 'william',
    'james', 'richard', 'sean', 'ravi', 'prabhat', 'liam', 'connor',
    'mitchell', 'luke', 'thomas', 'oliver', 'arthur', 'henry', 'noah',
    'sam', 'adam', 'ben', 'albert', 'bruce', 'ralph', 'junior', 'reed',
    'rocko', 'eddy', 'grandpa', 'paul', 'peter', 'john', 'michael',
    'kevin', 'jason', 'chris', 'matt', 'matthew', 'joseph', 'charles',
    'aaron', 'gordon', 'rishi', 'martin', 'gbb', 'gbd', 'tpd', 'iom', 'rjs',
    'male', 'man', 'boy', 'espeak', 'robot'
  ];

  // Tiny 0.25s valid silent PCM WAV (keeps both iOS & Android media playback session active at 100% volume)
  const SILENT_WAV_URI =
    'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  const SPARKLE_NOTES = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32, 2637.02];

  class NewYearAudioEngine {
    constructor(callbacks = {}) {
      this.ctx = null;
      this.masterGain = null;
      this.makeupGain = null;
      this.limiter = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.reverbNode = null;
      this.reverbSend = null;
      this.carrierOsc = null;
      this.pinkNoiseBuffer = null;

      this.enabled = false;
      this.inWebsite = true;
      this.isSpeaking = false;
      this.energy = 0;

      // Screen Wake Lock & Cross-Platform iOS/Android Media Anchor state
      this.isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent || '');
      this.wakeLock = null;
      this.wakeRequesting = false;
      this.wakeVideo = null;
      this.wakeWatchdog = null;
      this.mediaAnchorAudio = null;

      // Speech synthesis — female-only real human voice at 100% full volume
      this.synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
      this.voices = [];
      this.voicesLoaded = false;
      this.rawVoiceCount = 0;
      this.selectedVoiceURI = null;
      this.currentUtterance = null;
      this.pendingSpeech = null;
      this.pendingTimer = null;
      this.speechHeartbeat = null;
      this.ambientInterval = null;
      this.volumeWatchdog = null;

      this.onVoicesLoaded = callbacks.onVoicesLoaded || (() => {});
      this.onSpeakStart = callbacks.onSpeakStart || (() => {});
      this.onSpeakEnd = callbacks.onSpeakEnd || (() => {});
      this.onSpeakBlocked = callbacks.onSpeakBlocked || (() => {});
      this.onSpeakWord = callbacks.onSpeakWord || (() => {});

      this.initVoices();
      this.bindMobileLifecycle();
      this.enablePlaybackAudioSession();
      this.requestScreenWakeLock();
    }

    // iOS Safari 17+ Audio Session + Android/iOS Media Session foreground playback mode
    enablePlaybackAudioSession() {
      try {
        if ('audioSession' in navigator && navigator.audioSession) {
          navigator.audioSession.type = 'playback';
        }
      } catch (e) {
        // Not supported on this browser
      }
      try {
        if ('mediaSession' in navigator && navigator.mediaSession) {
          if (typeof MediaMetadata !== 'undefined') {
            navigator.mediaSession.metadata = new MediaMetadata({
              title: 'Happy New Year 2027 ✨',
              artist: 'Midnight Celebration'
            });
          }
          navigator.mediaSession.playbackState = 'playing';
        }
      } catch (e) {
        // Ignore unsupported mediaSession
      }
    }

    // Silent looping WAV anchor locks iOS & Android into full-volume foreground media channel
    startMobileMediaAnchor() {
      if (!this.inWebsite || document.hidden) return;
      try {
        if (!this.mediaAnchorAudio) {
          const el = document.createElement('audio');
          el.setAttribute('playsinline', '');
          el.setAttribute('webkit-playsinline', '');
          el.loop = true;
          el.volume = 1.0;
          el.src = SILENT_WAV_URI;
          this.mediaAnchorAudio = el;
        }
        this.mediaAnchorAudio.volume = 1.0;
        if (this.mediaAnchorAudio.paused && typeof this.mediaAnchorAudio.play === 'function') {
          this.mediaAnchorAudio.play().catch(() => {});
        }
      } catch (e) {
        // Ignore if browser blocks before first gesture
      }
    }

    stopMobileMediaAnchor() {
      if (this.mediaAnchorAudio) {
        try {
          if (typeof this.mediaAnchorAudio.pause === 'function') {
            this.mediaAnchorAudio.pause();
          }
        } catch (e) {
          // ignore
        }
      }
      try {
        if ('mediaSession' in navigator && navigator.mediaSession) {
          navigator.mediaSession.playbackState = 'paused';
        }
      } catch (e) {
        // ignore
      }
    }

    // Strictly keep mobile & desktop screen awake while user is inside the website
    async requestScreenWakeLock() {
      if (!this.inWebsite || document.hidden) return false;
      if (this.wakeLock && !this.wakeLock.released) return true;
      if (this.wakeRequesting) return true;
      let acquired = false;

      if ('wakeLock' in navigator && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
        this.wakeRequesting = true;
        try {
          this.wakeLock = await navigator.wakeLock.request('screen');
          this.wakeLock.addEventListener('release', () => {
            if (this.inWebsite && !document.hidden) {
              setTimeout(() => this.requestScreenWakeLock(), 300);
            }
          });
          acquired = true;
        } catch (e) {
          // Will retry on first touch gesture or fallback below
        } finally {
          this.wakeRequesting = false;
        }
      }

      // Fallback screen-keep-awake stream for older mobile browsers without navigator.wakeLock
      if (!acquired) {
        this.startWakeVideoFallback();
      }

      if (!this.wakeWatchdog) {
        this.wakeWatchdog = setInterval(() => {
          if (!this.inWebsite || document.hidden) return;
          if (!this.wakeLock || this.wakeLock.released) {
            this.requestScreenWakeLock();
          }
        }, 12000);
      }

      return acquired;
    }

    startWakeVideoFallback() {
      try {
        if (this.wakeVideo) {
          if (this.wakeVideo.paused && typeof this.wakeVideo.play === 'function') {
            this.wakeVideo.play().catch(() => {});
          }
          return;
        }
        const bgCanvas = document.getElementById('bg-canvas');
        if (!bgCanvas || typeof bgCanvas.captureStream !== 'function') return;

        const video = document.createElement('video');
        video.setAttribute('playsinline', '');
        video.setAttribute('muted', '');
        video.setAttribute('autoplay', '');
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
        video.style.position = 'fixed';
        video.style.width = '1px';
        video.style.height = '1px';
        video.style.opacity = '0.001';
        video.style.pointerEvents = 'none';
        video.style.zIndex = '-1';
        video.srcObject = bgCanvas.captureStream(1);
        if (document.body && typeof document.body.appendChild === 'function') {
          document.body.appendChild(video);
        }
        this.wakeVideo = video;
        if (typeof video.play === 'function') {
          video.play().catch(() => {});
        }
      } catch (e) {
        // Ignore if captureStream unsupported
      }
    }

    releaseScreenWakeLock() {
      if (this.wakeLock && !this.wakeLock.released) {
        try {
          this.wakeLock.release().catch(() => {});
        } catch (e) {
          // ignore
        }
      }
      this.wakeLock = null;
      if (this.wakeVideo) {
        try {
          if (typeof this.wakeVideo.pause === 'function') this.wakeVideo.pause();
        } catch (e) {
          // ignore
        }
      }
    }

    initAudioContext() {
      this.enablePlaybackAudioSession();
      this.startMobileMediaAnchor();
      this.requestScreenWakeLock();

      if (this.ctx) {
        this.enforceFullVolume();
        return true;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      try {
        this.ctx = new AudioCtx();

        // Mobile iOS Safari / Android auto-recovery whenever audio session gets interrupted
        this.ctx.onstatechange = () => {
          if (this.inWebsite && this.ctx && this.ctx.state !== 'running') {
            this.ctx.resume().catch(() => {});
          }
        };

        // Loud, rich mobile makeup gain feeding a clean brickwall peak limiter (-1dB)
        this.makeupGain = this.ctx.createGain();
        this.makeupGain.gain.value = 1.35;

        this.limiter = this.ctx.createDynamicsCompressor();
        this.limiter.threshold.value = -1.0;
        this.limiter.knee.value = 3;
        this.limiter.ratio.value = 16;
        this.limiter.attack.value = 0.001;
        this.limiter.release.value = 0.1;

        // 100% FULL VOLUME EVERYWHERE — never lowered, never ducked, never slowed
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 1.0;
        this.makeupGain.connect(this.limiter);
        this.limiter.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 1.0;
        this.musicGain.connect(this.makeupGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.makeupGain);

        // Night-sky concert reverb
        this.reverbNode = this.createNightSkyReverb(2.1, 2.6);
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.48;
        this.reverbSend.connect(this.reverbNode);
        this.reverbNode.connect(this.makeupGain);

        // Sub-audible continuous carrier keeps mobile DAC permanently awake at full volume
        this.carrierOsc = this.ctx.createOscillator();
        this.carrierOsc.type = 'sine';
        this.carrierOsc.frequency.value = 1;
        const carrierGain = this.ctx.createGain();
        carrierGain.gain.value = 0.0001;
        this.carrierOsc.connect(carrierGain);
        carrierGain.connect(this.masterGain);
        this.carrierOsc.start();

        this.pinkNoiseBuffer = this.createPinkNoiseBuffer(2.2);
        this.enabled = true;

        this.enforceFullVolume();
        this.startVolumeWatchdog();
        return true;
      } catch (err) {
        console.warn('Web Audio initialization skipped:', err);
        return false;
      }
    }

    enforceFullVolume() {
      if (!this.inWebsite || !this.ctx) return;
      this.enablePlaybackAudioSession();
      this.startMobileMediaAnchor();
      if (this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
      if (this.masterGain) this.masterGain.gain.value = 1.0;
      if (this.makeupGain) this.makeupGain.gain.value = 1.35;
      if (this.musicGain) this.musicGain.gain.value = 1.0;
      if (this.sfxGain) this.sfxGain.gain.value = 1.0;
    }

    // Continuous mobile watchdog keeps audio 100% full & awake until user exits the website
    startVolumeWatchdog() {
      if (this.volumeWatchdog) return;
      this.volumeWatchdog = setInterval(() => {
        if (!this.inWebsite || !this.ctx) return;
        this.enforceFullVolume();
      }, 1000);
    }

    bindMobileLifecycle() {
      const handleLeave = () => {
        this.inWebsite = false;
        this.stopSpeaking();
        this.stopMobileMediaAnchor();
        this.releaseScreenWakeLock();
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      };

      const handleReturn = () => {
        this.inWebsite = true;
        this.enablePlaybackAudioSession();
        this.startMobileMediaAnchor();
        this.enforceFullVolume();
        this.requestScreenWakeLock();
      };

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) handleLeave();
        else handleReturn();
      });

      window.addEventListener('pagehide', handleLeave);
      window.addEventListener('beforeunload', handleLeave);
      window.addEventListener('pageshow', handleReturn);
      window.addEventListener('focus', handleReturn);
    }

    createPinkNoiseBuffer(seconds) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * seconds);
      const buffer = this.ctx.createBuffer(1, len, sr);
      const out = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085;
        b6 = white * 0.115926;
      }
      return buffer;
    }

    createNightSkyReverb(duration = 2.0, decay = 2.6) {
      const convolver = this.ctx.createConvolver();
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * duration);
      const impulse = this.ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, decay);
          const raw = (Math.random() * 2 - 1) * env;
          lp = lp * 0.72 + raw * 0.28;
          data[i] = lp;
        }
      }
      convolver.buffer = impulse;
      return convolver;
    }

    /* ----------------------------------------------------------------------
       STRICT FEMALE-ONLY REAL HUMAN VOICE ENGINE (ASYNC-SAFE)
       ---------------------------------------------------------------------- */

    isMaleOrRobotic(v) {
      const name = (v.name || '').toLowerCase();
      return MALE_OR_ROBOTIC.some((m) => new RegExp(`\\b${m}\\b`).test(name));
    }

    isNeuralOrNatural(v) {
      const name = (v.name || '').toLowerCase();
      return (
        name.includes('natural') ||
        name.includes('neural') ||
        name.includes('online') ||
        name.includes('premium') ||
        name.includes('enhanced') ||
        name.includes('google') ||
        name.includes('samantha') ||
        name.includes('siri')
      );
    }

    isRealFemale(v) {
      if (this.isMaleOrRobotic(v)) return false;
      const name = (v.name || '').toLowerCase();
      return (
        NEURAL_REAL_FEMALE.some((f) => name.includes(f)) ||
        LOCAL_FEMALE.some((f) => name.includes(f))
      );
    }

    scoreRealHumanFemaleVoice(v) {
      const name = (v.name || '').toLowerCase();
      const lang = (v.lang || '').toLowerCase();
      let score = 0;

      if (lang.startsWith('en')) score += 90;
      if (lang === 'en-us' || lang === 'en-gb') score += 20;
      if (this.isMaleOrRobotic(v)) return score - 500;

      const isFemale = this.isRealFemale(v);
      const isNeural = this.isNeuralOrNatural(v);

      if (isFemale) score += 220;
      if (isNeural) score += 170;
      if (isFemale && isNeural) score += 130;

      if (name.includes('ava') && isNeural) score += 95;
      if (name.includes('emma') && isNeural) score += 90;
      if (name.includes('aria') && isNeural) score += 88;
      if (name.includes('jenny') && isNeural) score += 84;
      if (name.includes('sonia') && isNeural) score += 82;
      if (name.includes('google uk english female')) score += 78;
      if (name.includes('google us english')) score += 74;
      if (name.includes('samantha')) score += 72;
      if (name.includes('serena') || name.includes('karen') || name.includes('zoe')) score += 62;
      if (name.includes('zira') || name.includes('hazel')) score += 35;

      return score;
    }

    refreshVoiceList() {
      if (!this.synth) return false;
      const raw = this.synth.getVoices() || [];
      this.rawVoiceCount = raw.length;
      if (!raw.length) return false;

      // Hard-remove ALL male & robotic voices completely
      const nonMale = raw.filter((v) => !this.isMaleOrRobotic(v));
      const confirmedFemale = nonMale.filter((v) => this.isRealFemale(v));
      const pool = confirmedFemale.length ? confirmedFemale : nonMale;

      this.voices = [...pool].sort((a, b) => this.scoreRealHumanFemaleVoice(b) - this.scoreRealHumanFemaleVoice(a));
      this.selectedVoiceURI = this.voices.length ? this.voices[0].voiceURI : null;
      this.voicesLoaded = true;
      this.onVoicesLoaded(this.voices, this.selectedVoiceURI);

      // Flush any speech that was queued while voices were loading asynchronously
      if (this.pendingSpeech && this.inWebsite) {
        const queued = this.pendingSpeech;
        this.pendingSpeech = null;
        if (this.pendingTimer) {
          clearTimeout(this.pendingTimer);
          this.pendingTimer = null;
        }
        this.speak(queued.text, queued.options);
      }

      return true;
    }

    initVoices() {
      if (!this.synth) return;
      this.refreshVoiceList();

      if (typeof this.synth.onvoiceschanged !== 'undefined') {
        this.synth.onvoiceschanged = () => this.refreshVoiceList();
      }
      setTimeout(() => this.refreshVoiceList(), 150);
      setTimeout(() => this.refreshVoiceList(), 600);
    }

    getSelectedVoice() {
      if (!this.voicesLoaded) {
        this.refreshVoiceList();
      }
      const chosen = this.voices.find((v) => v.voiceURI === this.selectedVoiceURI) || this.voices[0] || null;
      if (chosen && this.isMaleOrRobotic(chosen)) return null;
      return chosen;
    }

    stopSpeaking() {
      this.pendingSpeech = null;
      if (this.pendingTimer) {
        clearTimeout(this.pendingTimer);
        this.pendingTimer = null;
      }
      if (this.speechHeartbeat) {
        clearInterval(this.speechHeartbeat);
        this.speechHeartbeat = null;
      }
      if (this.synth) {
        try {
          this.synth.cancel();
        } catch (e) {
          // ignore
        }
      }
      this.isSpeaking = false;
      this.onSpeakEnd();
    }

    speak(text, options = {}) {
      if (!text || !text.trim() || !this.inWebsite) return false;
      this.initAudioContext();

      if (!this.synth) {
        this.playCelebrationFanfare();
        return false;
      }

      // If browser hasn't populated getVoices() yet on initial load, queue cleanly until voiceschanged fires!
      if (!this.voicesLoaded) {
        this.refreshVoiceList();
      }
      if (!this.voicesLoaded && this.rawVoiceCount === 0 && !options._retriedAfterWait) {
        this.pendingSpeech = { text, options: Object.assign({}, options, { _retriedAfterWait: true }) };
        if (this.pendingTimer) clearTimeout(this.pendingTimer);
        this.pendingTimer = setTimeout(() => {
          this.refreshVoiceList();
          if (this.pendingSpeech) {
            const q = this.pendingSpeech;
            this.pendingSpeech = null;
            this.speak(q.text, q.options);
          }
        }, 420);
        return 'queued';
      }

      const voice = this.getSelectedVoice();
      if (!voice) {
        // Strict female-only guarantee: if all device voices are male, never speak with a male voice!
        this.playCelebrationFanfare();
        return false;
      }

      if (this.speechHeartbeat) {
        clearInterval(this.speechHeartbeat);
        this.speechHeartbeat = null;
      }
      const wasActive = Boolean(this.synth.speaking || this.synth.pending);
      if (wasActive) {
        try {
          this.synth.cancel();
        } catch (e) {
          // ignore
        }
      }

      const cleanDisplay = text.trim();
      const spokenText = (options.spokenText || cleanDisplay).replace(/\b2027\b/g, 'twenty twenty-seven');

      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.voice = voice;
      utterance.lang = voice.lang || 'en-US';

      // Warm, graceful, natural female timbre at 100% FULL volume
      const isNaturalHuman = this.isNeuralOrNatural(voice);
      utterance.rate = options.rate ?? (isNaturalHuman ? 0.93 : 0.92);
      utterance.pitch = options.pitch ?? (isNaturalHuman ? 1.02 : 1.06);
      utterance.volume = 1.0;

      let started = false;
      utterance.onstart = () => {
        started = true;
        this.isSpeaking = true;
        this.energy = 0.95;
        this.enforceFullVolume();
        this.onSpeakStart(cleanDisplay, options);

        // Chrome desktop long-speech guard (skipped on iOS Safari where pause/resume can stall speech)
        if (!this.isIOS) {
          this.speechHeartbeat = setInterval(() => {
            if (this.synth && this.synth.speaking && !this.synth.paused) {
              try {
                this.synth.pause();
                this.synth.resume();
              } catch (e) {
                // ignore
              }
            }
          }, 11000);
        }
      };

      utterance.onboundary = () => {
        this.energy = Math.min(1, 0.65 + Math.random() * 0.35);
        this.onSpeakWord();
      };

      const finish = (errEvent) => {
        if (this.speechHeartbeat) {
          clearInterval(this.speechHeartbeat);
          this.speechHeartbeat = null;
        }
        this.isSpeaking = false;
        this.currentUtterance = null;
        // Immediately re-assert full 100% mobile Web Audio volume right after speech finishes!
        this.enforceFullVolume();

        if (!started && errEvent) {
          this.onSpeakBlocked(cleanDisplay, options);
        } else {
          this.onSpeakEnd(cleanDisplay, options);
        }
      };

      utterance.onend = () => finish(null);
      utterance.onerror = (ev) => finish(ev);

      this.currentUtterance = utterance;

      const triggerSpeak = () => {
        try {
          this.synth.speak(utterance);
        } catch (err) {
          finish(err);
        }
      };

      // On iOS Safari, speak synchronously inside gesture; on Android/Desktop, short delay only after cancel
      if (wasActive && !this.isIOS) {
        setTimeout(triggerSpeak, 35);
      } else {
        triggerSpeak();
      }

      return true;
    }

    speakCount(text, brisk = false) {
      return this.speak(text, {
        rate: brisk ? 1.0 : 0.94,
        pitch: 1.04,
        kind: 'count'
      });
    }

    // Dedicated warm, gentle, natural female delivery for every single second from 59 down to 1
    speakWarmSecond(sec) {
      const n = Math.max(1, Math.floor(sec));
      const isFinalTen = n <= 10;
      const spoken = isFinalTen ? `${n}!` : `${n}`;
      return this.speak(spoken, {
        rate: isFinalTen ? 0.92 : 0.98,
        pitch: isFinalTen ? 1.06 : 1.04,
        kind: 'warm-second'
      });
    }

    /* ----------------------------------------------------------------------
       100% FULL-VOLUME CINEMATIC FIREWORKS & CELEBRATION SOUND
       ---------------------------------------------------------------------- */

    createStereoDest(normX = 0.5) {
      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.82, Math.min(0.82, (normX - 0.5) * 1.55));
        panner.connect(this.sfxGain);
        if (this.reverbSend) panner.connect(this.reverbSend);
        return panner;
      }
      return this.sfxGain;
    }

    playLaunchWhoosh(normX = 0.5) {
      if (!this.enabled || !this.inWebsite || !this.ctx || !this.pinkNoiseBuffer) return;
      const now = this.ctx.currentTime;
      const dest = this.createStereoDest(normX);

      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(540, now);
      bp.frequency.exponentialRampToValueAtTime(2100, now + 0.42);
      bp.Q.value = 3.0;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      src.start(now);
      src.stop(now + 0.46);

      const whistle = this.ctx.createOscillator();
      whistle.type = 'sine';
      const baseF = 700 + Math.random() * 240;
      whistle.frequency.setValueAtTime(baseF, now);
      whistle.frequency.exponentialRampToValueAtTime(baseF * 2.1, now + 0.36);

      const wGain = this.ctx.createGain();
      wGain.gain.setValueAtTime(0.0001, now);
      wGain.gain.linearRampToValueAtTime(0.048, now + 0.08);
      wGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      whistle.connect(wGain);
      wGain.connect(dest);
      whistle.start(now);
      whistle.stop(now + 0.4);
    }

    playExplosion(normX = 0.5, power = 1) {
      if (!this.enabled || !this.inWebsite || !this.ctx || !this.pinkNoiseBuffer) return;
      const now = this.ctx.currentTime;
      const dest = this.createStereoDest(normX);
      const p = Math.min(1.45, Math.max(0.75, power));
      this.energy = Math.min(1, this.energy + 0.32 * p);

      const sub = this.ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(102 * p, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.48);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.5 * p, now + 0.014);
      subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.54);

      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(now);
      sub.stop(now + 0.56);

      const burst = this.ctx.createBufferSource();
      burst.buffer = this.pinkNoiseBuffer;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1080 * p, now);
      lp.frequency.exponentialRampToValueAtTime(185, now + 0.85);
      lp.Q.value = 0.7;

      const burstGain = this.ctx.createGain();
      burstGain.gain.setValueAtTime(0.001, now);
      burstGain.gain.linearRampToValueAtTime(0.58 * p, now + 0.018);
      burstGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.92);

      burst.connect(lp);
      lp.connect(burstGain);
      burstGain.connect(dest);
      burst.start(now);
      burst.stop(now + 0.96);

      const sparkleCount = Math.floor(4 + p * 3);
      for (let i = 0; i < sparkleCount; i++) {
        const delay = 0.05 + i * 0.06 + Math.random() * 0.14;
        const note = SPARKLE_NOTES[Math.floor(Math.random() * SPARKLE_NOTES.length)];

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now + delay);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(0.065 * p, now + delay + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.44);

        osc.connect(g);
        g.connect(dest);
        osc.start(now + delay);
        osc.stop(now + delay + 0.46);
      }

      const droplets = Math.floor(3 + p * 2);
      for (let i = 0; i < droplets; i++) {
        const delay = 0.1 + Math.random() * 0.44;
        const dSrc = this.ctx.createBufferSource();
        dSrc.buffer = this.pinkNoiseBuffer;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 3400 + Math.random() * 1800;
        bp.Q.value = 5.2;

        const dGain = this.ctx.createGain();
        dGain.gain.setValueAtTime(0.0001, now + delay);
        dGain.gain.linearRampToValueAtTime(0.11 * p, now + delay + 0.008);
        dGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.055);

        dSrc.connect(bp);
        bp.connect(dGain);
        dGain.connect(dest);
        dSrc.start(now + delay);
        dSrc.stop(now + delay + 0.07);
      }
    }

    playChampagnePop() {
      if (!this.enabled || !this.inWebsite || !this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.042);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.11);

      const popGain = this.ctx.createGain();
      popGain.gain.setValueAtTime(0.7, now);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(popGain);
      popGain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.14);

      SPARKLE_NOTES.slice(0, 7).forEach((freq, i) => {
        this.playBellNote(freq, now + 0.04 + i * 0.05, 0.85, 0.19);
      });
    }

    playBellNote(freq, startTime, duration = 1.4, volume = 0.3) {
      if (!this.ctx || !this.musicGain || !this.inWebsite) return;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2.0, startTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      const overtone = this.ctx.createGain();
      overtone.gain.value = 0.2;

      osc1.connect(gain);
      osc2.connect(overtone);
      overtone.connect(gain);
      gain.connect(this.musicGain);
      if (this.reverbSend) gain.connect(this.reverbSend);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.06);
      osc2.stop(startTime + duration + 0.06);
    }

    playCelebrationFanfare() {
      if (!this.enabled || !this.inWebsite || !this.ctx) return;
      const now = this.ctx.currentTime + 0.02;
      this.energy = 0.94;

      const notes = [
        { f: 392.0, t: 0.00, d: 0.72, v: 0.28 },
        { f: 523.25, t: 0.22, d: 0.95, v: 0.32 },
        { f: 659.25, t: 0.52, d: 0.95, v: 0.32 },
        { f: 783.99, t: 0.86, d: 1.25, v: 0.34 },
        { f: 1046.5, t: 1.20, d: 1.95, v: 0.36 }
      ];
      notes.forEach((n) => this.playBellNote(n.f, now + n.t, n.d, n.v));

      [261.63, 329.63, 392.0, 493.88].forEach((f) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.085, now + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 4.5);
      });
    }

    playCountdownTick(urgent = false) {
      if (!this.enabled || !this.inWebsite || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = urgent ? 880 : 659.25;
      this.playBellNote(freq, now, urgent ? 0.35 : 0.22, urgent ? 0.28 : 0.18);
      this.energy = Math.min(1, this.energy + (urgent ? 0.45 : 0.18));
    }

    playCountdownPulse(step) {
      if (!this.enabled || !this.inWebsite || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = step === 0 ? 1046.5 : 440 + (5 - step) * 72;
      this.playBellNote(freq, now, step === 0 ? 1.9 : 0.75, step === 0 ? 0.42 : 0.34);
      this.energy = 0.96;
    }

    playLanternChime() {
      if (!this.enabled || !this.inWebsite || !this.ctx) return;
      const now = this.ctx.currentTime;
      const base = [523.25, 587.33, 659.25][Math.floor(Math.random() * 3)];
      this.playBellNote(base, now, 1.5, 0.28);
      this.playBellNote(base * 1.5, now + 0.14, 1.7, 0.24);
      this.playBellNote(base * 2, now + 0.28, 1.9, 0.2);
    }

    startAmbientSparkleLoop() {
      if (this.ambientInterval) return;
      const scale = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
      this.ambientInterval = setInterval(() => {
        if (!this.enabled || !this.inWebsite || !this.ctx) return;
        this.enforceFullVolume();
        const now = this.ctx.currentTime;
        const note = scale[Math.floor(Math.random() * scale.length)];
        this.playBellNote(note, now, 2.4, 0.14);
      }, 3200);
    }

    getVisualizerLevel() {
      if (this.isSpeaking) {
        this.energy = Math.max(0.45, this.energy * 0.93 + Math.random() * 0.22);
      } else {
        this.energy *= 0.92;
      }
      return Math.min(1, this.energy);
    }
  }

  global.NewYearAudioEngine = NewYearAudioEngine;
})(window);

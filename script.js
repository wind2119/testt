/* ==========================================================================
   KRYPT AUDIO LAB — CONFIGURATION & WEB AUDIO SEQUENCER ENGINE
   Редактируйте объект CONFIG ниже, чтобы изменить контакты, треки, audioUrl и цены.
   ========================================================================== */

const CONFIG = {
  brandLogo: 'KRYPT // AUDIO LAB',
  footerBrand: 'KRYPT AUDIO LAB',
  statusText: 'AVAILABLE FOR WORK',
  telegramUsername: 'kryptaudiolab',
  email: 'booking@kryptaudiolab.ru',
  socialLinks: [
    { label: 'TELEGRAM', url: 'https://t.me/kryptaudiolab' },
    { label: 'SOUNDCLOUD', url: 'https://soundcloud.com/' },
    { label: 'BEATSTARS', url: 'https://www.beatstars.com/' },
    { label: 'EMAIL', url: 'mailto:booking@kryptaudiolab.ru' },
  ],
  tracks: [
    {
      id: 'dark-matter',
      code: 'TRK_01',
      title: 'DARK MATTER',
      genre: 'Dark Trap / 808',
      bpm: 142,
      key: 'F#m',
      durationSec: 90,
      audioUrl: '', // Вставьте URL на .mp3 / .wav файл, либо оставьте пустым для Web Audio синтеза
      description:
        'Тяжёлый сатурированный 808-бас с глайдами, жёсткий кик, хлёсткий снейр, быстрые хай-хэты и холодный минорный синт-пэд.',
      synthPreset: 'darkMatter',
    },
    {
      id: 'protocol-07',
      code: 'TRK_02',
      title: 'PROTOCOL 07',
      genre: 'Industrial / Phonk',
      bpm: 128,
      key: 'Dm',
      durationSec: 90,
      audioUrl: '',
      description:
        'Индустриальный фонк-грув с перегруженным риз-басом, металлическим ковбеллом, перкуссией и тёмным атмосферным дроном.',
      synthPreset: 'protocol07',
    },
    {
      id: 'void-runner',
      code: 'TRK_03',
      title: 'VOID RUNNER',
      genre: 'Aggressive Dark Trap',
      bpm: 150,
      key: 'Cm',
      durationSec: 90,
      audioUrl: '',
      description:
        'Агрессивный тёмный трэп с быстрыми роллами хай-хэтов, глубоким саб-басом и резким пробивным лидом.',
      synthPreset: 'voidRunner',
    },
    {
      id: 'static-echo',
      code: 'TRK_04',
      title: 'STATIC ECHO',
      genre: 'Cinematic / Sound Design',
      bpm: 110,
      key: 'Am',
      durationSec: 90,
      audioUrl: '',
      description:
        'Медленный кинематографичный саунд-дизайн с текстурным шумом, глубокими саб-ударами и плавающим синтезатором.',
      synthPreset: 'staticEcho',
    },
  ],
  licenses: [
    {
      id: 'mp3-lease',
      name: 'MP3 LEASE',
      subtitle: 'Быстрый старт и демо-релизы',
      priceRub: 2500,
      priceLabel: '2 500 ₽',
      formatSummary: 'MP3 320 kbps',
      badge: '',
      featured: false,
      deliverables: [
        'Мастер-файл MP3 (320 kbps)',
        'Лимит до 50 000 аудиостримов',
        '1 коммерческий видеоклип',
        'Неэксклюзивные права на 2 года',
      ],
    },
    {
      id: 'wav-stems',
      name: 'WAV + STEMS',
      subtitle: 'Полный контроль сведения с вокалом',
      priceRub: 4900,
      priceLabel: '4 900 ₽',
      formatSummary: 'WAV 24-bit + Дорожки',
      badge: 'BEST VALUE',
      featured: true,
      deliverables: [
        'Несжатый WAV 24-bit / 48 kHz',
        'Все мультитрек-дорожки (Trackout Stems)',
        'Лимит до 500 000 стримов + радио',
        'Безлимит на выступления и клипы',
      ],
    },
    {
      id: 'exclusive-rights',
      name: 'EXCLUSIVE RIGHTS',
      subtitle: 'Полный выкуп без ограничений',
      priceRub: 18000,
      priceLabel: '18 000 ₽',
      formatSummary: 'WAV + Stems + Проект + Снятие с продажи',
      badge: '',
      featured: false,
      deliverables: [
        'Полные исключительные права (договор)',
        'Немедленное снятие бита с каталога',
        'WAV 24-bit + Stems + MIDI/исходник',
        'Безлимитная монетизация на всех площадках',
      ],
    },
    {
      id: 'custom-sound',
      name: 'CUSTOM SOUND / BEAT',
      subtitle: 'Продакшн с нуля под вашу задачу',
      priceRub: 12000,
      priceLabel: 'от 12 000 ₽',
      formatSummary: 'Индивидуальный проект под ключ',
      badge: '',
      featured: false,
      deliverables: [
        'Уникальный бит или саунд-дизайн с нуля',
        'Подбор референсов и тональности под голос',
        'До 3 итераций правок до идеала',
        'WAV 24-bit + полные Stems и права',
      ],
    },
  ],
};

/* ==========================================================================
   APPLICATION STATE
   ========================================================================== */
const state = {
  currentTrackIndex: 0,
  isPlaying: false,
  currentTime: 0,
  volume: 0.8,
  isMuted: false,
  orderBeatId: CONFIG.tracks[0].id,
  orderLicenseId: 'wav-stems',
  artistName: '',
  notes: '',
};

/* ==========================================================================
   WEB AUDIO SYNTHESIZER-SEQUENCER & EXTERNAL STREAM ENGINE
   ========================================================================== */
class KryptAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.noiseBuffer = null;
    this.saturationCurve = null;

    this.mediaAudio = new Audio();
    this.mediaAudio.crossOrigin = 'anonymous';
    this.mediaSourceNode = null;
    this.usingExternalUrl = false;

    this.schedulerId = null;
    this.nextStepTime = 0;
    this.currentStep = 0;
    this.activeAmbientNodes = [];

    this.freqData = null;
    this.timeData = null;
    this.peakCaps = new Float32Array(48);
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = state.isMuted ? 0 : state.volume;

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(14, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
    this.compressor.release.setValueAtTime(0.16, this.ctx.currentTime);

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.78;

    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    this.timeData = new Uint8Array(this.analyser.fftSize);

    // Dark industrial stereo-like delay send
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.31;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1800;
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.32;

    this.delayNode.connect(delayFilter);
    delayFilter.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    delayFilter.connect(this.masterGain);

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.noiseBuffer = this.createNoiseBuffer(2.0);
    this.saturationCurve = this.createDistortionCurve(24);
  }

  createNoiseBuffer(seconds) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Slight pink/dark tilt mixed with crisp white
      lastOut = (lastOut + 0.08 * white) / 1.08;
      data[i] = white * 0.7 + lastOut * 1.4;
    }
    return buffer;
  }

  createDistortionCurve(amount) {
    const samples = 44100;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  setVolume(vol, muted) {
    this.mediaAudio.volume = muted ? 0 : vol;
    if (this.masterGain && this.ctx) {
      const target = muted ? 0 : vol;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }
  }

  stopAll() {
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.mediaAudio.pause();
    this.stopAmbientLayer();
  }

  stopAmbientLayer() {
    this.activeAmbientNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        node.disconnect();
      } catch (_err) {
        // Node already stopped
      }
    });
    this.activeAmbientNodes = [];
  }

  startTrack(track, startAtSec = 0) {
    this.ensureContext();
    this.stopAll();

    const hasExternalUrl = Boolean(track.audioUrl && track.audioUrl.trim().length > 0);
    this.usingExternalUrl = hasExternalUrl;

    if (hasExternalUrl) {
      if (!this.mediaSourceNode) {
        this.mediaSourceNode = this.ctx.createMediaElementSource(this.mediaAudio);
        this.mediaSourceNode.connect(this.masterGain);
      }
      if (this.mediaAudio.src !== new URL(track.audioUrl, window.location.href).href) {
        this.mediaAudio.src = track.audioUrl;
      }
      this.mediaAudio.currentTime = Math.min(startAtSec, track.durationSec);
      this.mediaAudio.volume = state.isMuted ? 0 : state.volume;
      this.mediaAudio.play().catch(() => {
        // Fallback to synth if external URL fails to play
        this.usingExternalUrl = false;
        this.startSequencer(track, startAtSec);
      });
      return;
    }

    this.startSequencer(track, startAtSec);
  }

  startSequencer(track, startAtSec) {
    const stepDuration = 60 / track.bpm / 4; // 16th note
    this.currentStep = Math.floor(startAtSec / stepDuration) % 64;
    this.nextStepTime = this.ctx.currentTime + 0.04;

    if (track.synthPreset === 'staticEcho') {
      this.startStaticTextureBed();
    }

    const lookaheadMs = 25;
    const scheduleAheadSec = 0.12;

    this.schedulerId = window.setInterval(() => {
      if (!state.isPlaying || !this.ctx) return;
      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadSec) {
        this.scheduleStep(track, this.currentStep, this.nextStepTime, stepDuration);
        this.nextStepTime += stepDuration;
        this.currentStep = (this.currentStep + 1) % 64;
      }
    }, lookaheadMs);
  }

  seekTo(track, sec) {
    if (this.usingExternalUrl) {
      this.mediaAudio.currentTime = sec;
    } else if (state.isPlaying && this.ctx) {
      const stepDuration = 60 / track.bpm / 4;
      this.currentStep = Math.floor(sec / stepDuration) % 64;
      this.nextStepTime = this.ctx.currentTime + 0.03;
    }
  }

  startStaticTextureBed() {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.9;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.035;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();
    this.activeAmbientNodes.push(src, filter, gain);
  }

  /* ---- Individual Synth Voices ---- */
  triggerKick(time, punchHz = 140, endHz = 40, duration = 0.26, drive = false) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(punchHz, time);
    osc.frequency.exponentialRampToValueAtTime(endHz, time + 0.075);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.95, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    if (drive) {
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.saturationCurve;
      osc.connect(shaper);
      shaper.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  trigger808(time, freq, duration = 0.55, glideToFreq = null, saturation = true) {
    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    subOsc.type = 'sine';

    osc.frequency.setValueAtTime(freq * 1.45, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.025);
    subOsc.frequency.setValueAtTime(freq, time);

    if (glideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(glideToFreq, time + duration * 0.72);
      subOsc.frequency.exponentialRampToValueAtTime(glideToFreq, time + duration * 0.72);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, time);
    filter.frequency.exponentialRampToValueAtTime(110, time + duration);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.78, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    if (saturation) {
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.saturationCurve;
      osc.connect(shaper);
      shaper.connect(filter);
    } else {
      osc.connect(filter);
    }

    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    subOsc.start(time);
    osc.stop(time + duration + 0.03);
    subOsc.stop(time + duration + 0.03);
  }

  triggerSnare(time, sharp = true, withDelay = false) {
    // Noise burst
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'highpass';
    bp.frequency.value = sharp ? 1200 : 700;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.5, time);
    nGain.gain.exponentialRampToValueAtTime(0.001, time + (sharp ? 0.17 : 0.24));

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    if (withDelay) nGain.connect(this.delayNode);

    noise.start(time);
    noise.stop(time + 0.26);

    // Snare body snap
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(sharp ? 215 : 165, time);
    osc.frequency.exponentialRampToValueAtTime(92, time + 0.08);
    oGain.gain.setValueAtTime(0.42, time);
    oGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.12);
  }

  triggerHat(time, open = false, level = 0.22) {
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6800;

    const gain = this.ctx.createGain();
    const dur = open ? 0.22 : 0.048;
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + dur + 0.02);
  }

  triggerCowbell(time, freq, duration = 0.22) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'square';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 1.48, time);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq * 1.35;
    bp.Q.value = 2.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc1.connect(bp);
    osc2.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delayNode);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.02);
    osc2.stop(time + duration + 0.02);
  }

  triggerSynthChord(time, freqs, duration, cutoff = 1100, type = 'sawtooth', vol = 0.14) {
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.45, time);
    filter.frequency.linearRampToValueAtTime(cutoff, time + duration * 0.35);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.35, time + duration);
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delayNode);

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime((idx % 2 === 0 ? -7 : 7), time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    });
  }

  triggerLeadStab(time, freq, duration = 0.18) {
    const osc = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    mod.type = 'square';
    mod.frequency.setValueAtTime(freq * 2, time);
    modGain.gain.setValueAtTime(freq * 0.5, time);
    modGain.gain.exponentialRampToValueAtTime(1, time + duration);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, time);
    filter.Q.value = 1.2;

    gain.gain.setValueAtTime(0.24, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    mod.connect(modGain);
    modGain.connect(osc.frequency);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.delayNode);

    osc.start(time);
    mod.start(time);
    osc.stop(time + duration + 0.02);
    mod.stop(time + duration + 0.02);
  }

  /* ---- 4 Track Groove Recipes ---- */
  scheduleStep(track, step64, time, stepDur) {
    const bar = Math.floor(step64 / 16);
    const step = step64 % 16;

    if (track.synthPreset === 'darkMatter') {
      // 142 BPM F#m Dark Trap / 808
      const rootNotes = [46.25, 36.71, 41.2, 34.65]; // F#1, D1, E1, C#1
      const root = rootNotes[bar];

      if (step === 0 || step === 3 || step === 10 || (bar === 3 && step === 14)) {
        this.triggerKick(time, 145, 42, 0.25, true);
        const glide = step === 10 && bar % 2 === 1 ? root * 1.5 : null;
        this.trigger808(time, root, step === 0 ? 0.65 : 0.42, glide, true);
      }

      if (step === 8) {
        this.triggerSnare(time, true, false);
      }
      if (step === 15 && bar % 2 === 1) {
        this.triggerSnare(time, false, true);
      }

      // 16th hats + rapid 32nd roll on step 6 & 14
      if (step % 2 === 0 || step === 7 || step === 11 || step === 15) {
        this.triggerHat(time, step === 14 && bar === 2, step % 4 === 0 ? 0.24 : 0.14);
      }
      if (step === 6 || (bar % 2 === 1 && step === 13)) {
        this.triggerHat(time + stepDur * 0.33, false, 0.12);
        this.triggerHat(time + stepDur * 0.66, false, 0.15);
      }

      if (step === 0) {
        const chords = [
          [185.0, 220.0, 277.18, 415.3], // F#m9
          [146.83, 185.0, 220.0, 329.63], // Dmaj7
          [164.81, 196.0, 246.94, 369.99], // Em9
          [138.59, 164.81, 207.65, 329.63], // C#m7
        ];
        this.triggerSynthChord(time, chords[bar], stepDur * 15, 1150, 'sawtooth', 0.11);
      }
      return;
    }

    if (track.synthPreset === 'protocol07') {
      // 128 BPM Dm Industrial / Phonk
      const bassNotes = [36.71, 43.65, 29.14, 27.5]; // D1, F1, Bb0, A0
      const root = bassNotes[bar];

      if (step === 0 || step === 4 || step === 8 || step === 12) {
        this.triggerKick(time, 128, 38, 0.24, true);
      }

      if (step === 0 || step === 6 || step === 10 || step === 14) {
        this.trigger808(time, root, 0.36, null, true);
      }

      if (step === 4 || step === 12) {
        this.triggerSnare(time, true, false);
      }
      if (step === 2 || step === 6 || step === 10 || step === 14) {
        this.triggerHat(time, step === 10, 0.2);
      }

      // Phonk metallic cowbell riff
      const cowbellPattern = {
        0: 587.33, // D5
        3: 698.46, // F5
        6: 880.0,  // A5
        8: 783.99, // G5
        11: 659.25, // E5
        14: 587.33,
      };
      if (cowbellPattern[step]) {
        const transpose = bar === 2 ? 0.89 : 1;
        this.triggerCowbell(time, cowbellPattern[step] * transpose, 0.24);
      }

      if (step === 0 && bar % 2 === 0) {
        this.triggerSynthChord(time, [73.42, 110.0, 146.83], stepDur * 28, 620, 'sawtooth', 0.1);
      }
      return;
    }

    if (track.synthPreset === 'voidRunner') {
      // 150 BPM Cm Aggressive Dark Trap
      const subs = [32.7, 32.7, 25.96, 24.5]; // C1, C1, G#0, G0
      const root = subs[bar];

      if (step === 0 || step === 5 || step === 11) {
        this.triggerKick(time, 160, 44, 0.22, true);
        this.trigger808(time, root, 0.48, step === 11 ? root * 1.25 : null, true);
      }

      if (step === 8) {
        this.triggerSnare(time, true, true);
      }
      if (step === 13 && bar % 2 === 1) {
        this.triggerSnare(time, false, false);
      }

      // Fast trap hats + triple roll
      this.triggerHat(time, step === 14, step % 2 === 0 ? 0.21 : 0.11);
      if (step === 3 || step === 7 || step === 15) {
        this.triggerHat(time + stepDur * 0.5, false, 0.14);
      }

      const leadMap = {
        0: 523.25, // C5
        4: 622.25, // Eb5
        8: 783.99, // G5
        12: 493.88, // B4
        14: 523.25,
      };
      if (leadMap[step] && (bar !== 1 || step < 9)) {
        this.triggerLeadStab(time, leadMap[step], 0.16);
      }
      return;
    }

    // staticEcho: 110 BPM Am Cinematic / Sound Design
    const ambRoots = [55.0, 43.65, 48.99, 41.2]; // A1, F1, G1, E1
    const root = ambRoots[bar];

    if (step === 0 || (bar % 2 === 1 && step === 10)) {
      this.triggerKick(time, 95, 30, 0.42, false);
      this.trigger808(time, root, 0.95, null, false);
    }

    if (step === 8) {
      this.triggerSnare(time, false, true);
    }

    if (step % 4 === 2) {
      this.triggerHat(time, step === 14, 0.09);
    }

    if (step === 0) {
      const ambChords = [
        [220.0, 261.63, 329.63, 493.88], // Am9
        [174.61, 220.0, 261.63, 392.0],  // Fmaj9
        [196.0, 246.94, 293.66, 440.0],  // G6
        [164.81, 196.0, 246.94, 329.63], // Em
      ];
      this.triggerSynthChord(time, ambChords[bar], stepDur * 15.5, 920, 'triangle', 0.16);
    }
  }
}

const audioEngine = new KryptAudioEngine();

/* ==========================================================================
   DOM REFERENCES & INITIALIZATION
   ========================================================================== */
const dom = {
  brandLogoText: document.getElementById('brand-logo-text'),
  brandStatusText: document.getElementById('brand-status-text'),
  headerTelegramBtn: document.getElementById('header-telegram-btn'),

  heroPlayer: document.getElementById('hero-player'),
  playerTrackCode: document.getElementById('player-track-code'),
  playerTrackGenre: document.getElementById('player-track-genre'),
  playerTrackBpm: document.getElementById('player-track-bpm'),
  playerTrackKey: document.getElementById('player-track-key'),
  playerTrackTitle: document.getElementById('player-track-title'),
  playerTakeBeatBtn: document.getElementById('player-take-beat-btn'),
  playerEngineLabel: document.getElementById('player-engine-label'),

  visualizerCanvas: document.getElementById('visualizer-canvas'),
  playerSeekBar: document.getElementById('player-seek-bar'),
  playerSeekFill: document.getElementById('player-seek-fill'),
  playerSeekThumb: document.getElementById('player-seek-thumb'),
  playerTimeCurrent: document.getElementById('player-time-current'),
  playerTimeTotal: document.getElementById('player-time-total'),

  btnPrev: document.getElementById('btn-prev'),
  btnPlayPause: document.getElementById('btn-play-pause'),
  iconPlay: document.getElementById('icon-play'),
  iconPause: document.getElementById('icon-pause'),
  playBtnLabel: document.getElementById('play-btn-label'),
  btnNext: document.getElementById('btn-next'),

  btnMute: document.getElementById('btn-mute'),
  iconVolOn: document.getElementById('icon-vol-on'),
  iconVolOff: document.getElementById('icon-vol-off'),
  volumeSlider: document.getElementById('volume-slider'),
  volumeReadout: document.getElementById('volume-readout'),

  playerPlaylist: document.getElementById('player-playlist'),
  beatsGrid: document.getElementById('beats-grid'),
  licensesGrid: document.getElementById('licenses-grid'),

  orderBeatOptions: document.getElementById('order-beat-options'),
  orderLicenseOptions: document.getElementById('order-license-options'),
  artistInput: document.getElementById('artist-input'),
  artistError: document.getElementById('artist-error'),
  notesInput: document.getElementById('notes-input'),
  summaryPrice: document.getElementById('summary-price'),
  summaryBeat: document.getElementById('summary-beat'),
  summaryLicense: document.getElementById('summary-license'),
  summaryFormat: document.getElementById('summary-format'),
  messagePreview: document.getElementById('message-preview'),
  btnSendTelegram: document.getElementById('btn-send-telegram'),
  btnCopyOrder: document.getElementById('btn-copy-order'),

  footerBrand: document.getElementById('footer-brand'),
  footerLinks: document.getElementById('footer-links'),
  btnScrollTop: document.getElementById('btn-scroll-top'),

  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toast-message'),
};

let toastTimer = null;
let lastFrameTime = performance.now();
const coverCanvases = new Map();

function formatTime(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function showToast(message) {
  if (!dom.toast || !dom.toastMessage) return;
  dom.toastMessage.textContent = message;
  dom.toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    dom.toast.hidden = true;
  }, 3000);
}

/* ==========================================================================
   RENDERING DYNAMIC SECTIONS FROM CONFIG
   ========================================================================== */
function hydrateBrandAndFooter() {
  if (dom.brandLogoText) dom.brandLogoText.textContent = CONFIG.brandLogo;
  if (dom.brandStatusText) dom.brandStatusText.textContent = CONFIG.statusText;
  if (dom.footerBrand) dom.footerBrand.textContent = CONFIG.footerBrand;

  if (dom.headerTelegramBtn) {
    dom.headerTelegramBtn.href = `https://t.me/${CONFIG.telegramUsername}`;
  }

  if (dom.footerLinks) {
    dom.footerLinks.innerHTML = '';
    CONFIG.socialLinks.forEach((link) => {
      const a = document.createElement('a');
      a.className = 'footer-link';
      a.href = link.url;
      a.textContent = link.label;
      if (!link.url.startsWith('mailto:')) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      dom.footerLinks.appendChild(a);
    });
  }
}

function renderPlaylist() {
  if (!dom.playerPlaylist) return;
  dom.playerPlaylist.innerHTML = '';

  CONFIG.tracks.forEach((track, idx) => {
    const isActive = idx === state.currentTrackIndex;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `playlist-row${isActive ? ' is-active' : ''}${isActive && state.isPlaying ? ' is-playing' : ''}`;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', String(isActive));

    row.innerHTML = `
      <span class="playlist-code">${track.code}</span>
      <span class="playlist-title-wrap">
        <span class="playlist-title">${track.title}</span>
        ${
          isActive
            ? '<span class="eq-bars" aria-hidden="true"><span></span><span></span><span></span></span>'
            : ''
        }
      </span>
      <span class="playlist-specs tabular-nums">${track.bpm} BPM · ${track.key}</span>
    `;

    row.addEventListener('click', () => {
      if (state.currentTrackIndex === idx) {
        togglePlayPause();
      } else {
        selectTrack(idx, true);
      }
    });

    dom.playerPlaylist.appendChild(row);
  });
}

function renderBeatsCatalog() {
  if (!dom.beatsGrid) return;
  dom.beatsGrid.innerHTML = '';
  coverCanvases.clear();

  CONFIG.tracks.forEach((track, idx) => {
    const card = document.createElement('article');
    card.className = 'beat-card reveal-block';
    card.dataset.trackIndex = String(idx);

    card.innerHTML = `
      <div class="beat-card-head">
        <span class="mono-tag">${track.code}</span>
        <div class="beat-card-specs">
          <span>${track.genre}</span>
          <span class="sep" aria-hidden="true">·</span>
          <span class="tabular-nums">${track.bpm} BPM</span>
          <span class="sep" aria-hidden="true">·</span>
          <span>${track.key}</span>
        </div>
      </div>

      <div class="beat-cover-wrap">
        <canvas class="beat-cover-canvas" aria-label="Процедурная обложка ${track.title}"></canvas>
        <span class="beat-cover-status" data-cover-status="${track.id}">READY</span>
      </div>

      <div class="beat-card-body">
        <h3 class="beat-card-title">${track.title}</h3>
        <p class="beat-card-desc">${track.description}</p>
      </div>

      <div class="beat-card-actions">
        <button type="button" class="btn btn-acid" data-action="listen" data-idx="${idx}">
          <span data-listen-label="${idx}">СЛУШАТЬ</span>
        </button>
        <button type="button" class="btn btn-outline" data-action="choose-license" data-idx="${idx}">
          <span>ВЫБРАТЬ ЛИЦЕНЗИЮ</span>
        </button>
      </div>
    `;

    const canvas = card.querySelector('.beat-cover-canvas');
    coverCanvases.set(idx, canvas);

    const listenBtn = card.querySelector('[data-action="listen"]');
    listenBtn.addEventListener('click', () => {
      if (state.currentTrackIndex === idx) {
        togglePlayPause();
      } else {
        selectTrack(idx, true);
      }
    });

    const licenseBtn = card.querySelector('[data-action="choose-license"]');
    licenseBtn.addEventListener('click', () => {
      state.orderBeatId = track.id;
      syncOrderBuilderUI();
      document.getElementById('licenses')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Бит ${track.title} выбран для расчёта лицензии`);
    });

    dom.beatsGrid.appendChild(card);
    drawProceduralCover(canvas, track, idx, 0);
  });
}

function renderLicenses() {
  if (!dom.licensesGrid) return;
  dom.licensesGrid.innerHTML = '';

  CONFIG.licenses.forEach((lic) => {
    const card = document.createElement('article');
    card.className = `license-card reveal-block${lic.featured ? ' is-featured' : ''}`;

    const itemsHtml = lic.deliverables.map((item) => `<li>${item}</li>`).join('');
    const badgeHtml = lic.badge ? `<span class="license-badge">${lic.badge}</span>` : '';

    card.innerHTML = `
      ${badgeHtml}
      <div class="license-top">
        <h3 class="license-name">${lic.name}</h3>
        <p class="license-subtitle">${lic.subtitle}</p>
        <p class="license-price tabular-nums">${lic.priceLabel}</p>
        <ul class="license-list">${itemsHtml}</ul>
      </div>

      <button type="button" class="btn ${lic.featured ? 'btn-acid' : 'btn-outline'} btn-full" data-license-id="${lic.id}">
        <span>ВЫБРАТЬ ТАРИФ</span>
        <span class="arrow-icon" aria-hidden="true">→</span>
      </button>
    `;

    const btn = card.querySelector('[data-license-id]');
    btn.addEventListener('click', () => {
      state.orderLicenseId = lic.id;
      if (lic.id === 'custom-sound') {
        state.orderBeatId = 'custom';
      } else if (state.orderBeatId === 'custom') {
        state.orderBeatId = CONFIG.tracks[state.currentTrackIndex].id;
      }
      syncOrderBuilderUI();
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Тариф ${lic.name} подставлен в заявку`);
    });

    dom.licensesGrid.appendChild(card);
  });
}

function renderOrderOptions() {
  if (dom.orderBeatOptions) {
    dom.orderBeatOptions.innerHTML = '';
    const allBeatOptions = [
      ...CONFIG.tracks.map((t) => ({
        id: t.id,
        title: t.title,
        sub: `${t.code} · ${t.bpm} BPM · ${t.key}`,
      })),
      {
        id: 'custom',
        title: 'КАСТОМНЫЙ ЗВУК',
        sub: 'Бит / саунд-дизайн с нуля',
      },
    ];

    allBeatOptions.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'selector-option';
      btn.dataset.beatOption = opt.id;
      btn.setAttribute('role', 'radio');
      btn.innerHTML = `
        <span class="option-title">${opt.title}</span>
        <span class="option-sub">${opt.sub}</span>
      `;
      btn.addEventListener('click', () => {
        state.orderBeatId = opt.id;
        if (opt.id === 'custom') {
          state.orderLicenseId = 'custom-sound';
        }
        syncOrderBuilderUI();
      });
      dom.orderBeatOptions.appendChild(btn);
    });
  }

  if (dom.orderLicenseOptions) {
    dom.orderLicenseOptions.innerHTML = '';
    CONFIG.licenses.forEach((lic) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'selector-option';
      btn.dataset.licenseOption = lic.id;
      btn.setAttribute('role', 'radio');
      btn.innerHTML = `
        <span class="option-title">${lic.name}</span>
        <span class="option-sub tabular-nums">${lic.priceLabel}</span>
      `;
      btn.addEventListener('click', () => {
        state.orderLicenseId = lic.id;
        if (lic.id === 'custom-sound') {
          state.orderBeatId = 'custom';
        } else if (state.orderBeatId === 'custom') {
          state.orderBeatId = CONFIG.tracks[state.currentTrackIndex].id;
        }
        syncOrderBuilderUI();
      });
      dom.orderLicenseOptions.appendChild(btn);
    });
  }
}

/* ==========================================================================
   SYNCHRONIZING PLAYER, CATALOG CARDS & ORDER BUILDER
   ========================================================================== */
function syncPlayerUI() {
  const track = CONFIG.tracks[state.currentTrackIndex];
  if (!track) return;

  dom.playerTrackCode.textContent = track.code;
  dom.playerTrackGenre.textContent = track.genre;
  dom.playerTrackBpm.textContent = `${track.bpm} BPM`;
  dom.playerTrackKey.textContent = track.key;
  dom.playerTrackTitle.textContent = track.title;

  dom.heroPlayer.classList.toggle('is-playing', state.isPlaying);
  dom.iconPlay.hidden = state.isPlaying;
  dom.iconPause.hidden = !state.isPlaying;
  dom.playBtnLabel.textContent = state.isPlaying ? 'PAUSE' : 'PLAY';

  const sourceLabel = track.audioUrl ? 'AUDIO STREAM' : 'WEB AUDIO SYNTH';
  dom.playerEngineLabel.textContent = `${sourceLabel} // ${state.isPlaying ? 'ACTIVE' : 'STANDBY'}`;

  const duration = getActiveDuration();
  dom.playerTimeTotal.textContent = formatTime(duration);
  dom.playerSeekBar.setAttribute('aria-valuemax', String(Math.round(duration)));
  updateSeekDisplay();

  // Sync playlist & catalog cards
  renderPlaylist();
  document.querySelectorAll('.beat-card').forEach((card) => {
    const idx = Number(card.dataset.trackIndex);
    const isCurrent = idx === state.currentTrackIndex;
    const isCardPlaying = isCurrent && state.isPlaying;

    card.classList.toggle('is-current', isCurrent);
    card.classList.toggle('is-playing', isCardPlaying);

    const statusEl = card.querySelector('[data-cover-status]');
    if (statusEl) {
      statusEl.textContent = isCardPlaying ? 'PLAYING' : isCurrent ? 'LOADED' : 'READY';
    }

    const listenLabel = card.querySelector('[data-listen-label]');
    if (listenLabel) {
      listenLabel.textContent = isCardPlaying ? 'ПАУЗА' : 'СЛУШАТЬ';
    }
  });
}

function getActiveDuration() {
  const track = CONFIG.tracks[state.currentTrackIndex];
  if (
    track.audioUrl &&
    Number.isFinite(audioEngine.mediaAudio.duration) &&
    audioEngine.mediaAudio.duration > 0
  ) {
    return audioEngine.mediaAudio.duration;
  }
  return track.durationSec;
}

function updateSeekDisplay() {
  const duration = getActiveDuration();
  const pct = duration > 0 ? Math.min(100, (state.currentTime / duration) * 100) : 0;

  dom.playerSeekFill.style.width = `${pct}%`;
  dom.playerSeekThumb.style.left = `${pct}%`;
  dom.playerTimeCurrent.textContent = formatTime(state.currentTime);
  dom.playerSeekBar.setAttribute('aria-valuenow', String(Math.round(state.currentTime)));
}

function selectTrack(index, autoplay = true) {
  const normalized = (index + CONFIG.tracks.length) % CONFIG.tracks.length;
  state.currentTrackIndex = normalized;
  state.currentTime = 0;

  const track = CONFIG.tracks[normalized];
  // Auto-sync beat selector in Telegram form (unless user explicitly picked custom sound)
  if (state.orderBeatId !== 'custom') {
    state.orderBeatId = track.id;
    syncOrderBuilderUI();
  }

  if (autoplay) {
    state.isPlaying = true;
    audioEngine.startTrack(track, 0);
  } else {
    state.isPlaying = false;
    audioEngine.stopAll();
  }

  syncPlayerUI();
}

function togglePlayPause() {
  const track = CONFIG.tracks[state.currentTrackIndex];
  if (state.isPlaying) {
    state.isPlaying = false;
    audioEngine.stopAll();
  } else {
    state.isPlaying = true;
    audioEngine.startTrack(track, state.currentTime);
  }
  syncPlayerUI();
}

function buildOrderMessage() {
  const selectedBeat = CONFIG.tracks.find((t) => t.id === state.orderBeatId);
  const selectedLicense =
    CONFIG.licenses.find((l) => l.id === state.orderLicenseId) || CONFIG.licenses[1];

  const beatLine = selectedBeat
    ? `${selectedBeat.title} (${selectedBeat.code}, ${selectedBeat.bpm} BPM, ${selectedBeat.key})`
    : 'Кастомный бит / саунд-дизайн с нуля';

  const artistText = state.artistName.trim() || 'Не указан';
  const notesText = state.notes.trim() || 'Без дополнительных комментариев';

  return [
    `[KRYPT AUDIO LAB // ЗАЯВКА]`,
    `Бит / задача: ${beatLine}`,
    `Лицензия: ${selectedLicense.name} (${selectedLicense.priceLabel})`,
    `Артист / проект: ${artistText}`,
    `Комментарий: ${notesText}`,
  ].join('\n');
}

function syncOrderBuilderUI() {
  document.querySelectorAll('[data-beat-option]').forEach((btn) => {
    const active = btn.dataset.beatOption === state.orderBeatId;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-checked', String(active));
  });

  document.querySelectorAll('[data-license-option]').forEach((btn) => {
    const active = btn.dataset.licenseOption === state.orderLicenseId;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-checked', String(active));
  });

  const selectedBeat = CONFIG.tracks.find((t) => t.id === state.orderBeatId);
  const selectedLicense =
    CONFIG.licenses.find((l) => l.id === state.orderLicenseId) || CONFIG.licenses[1];

  dom.summaryPrice.textContent = selectedLicense.priceLabel;
  dom.summaryBeat.textContent = selectedBeat
    ? `${selectedBeat.title} (${selectedBeat.bpm} BPM)`
    : 'Кастомный звук с нуля';
  dom.summaryLicense.textContent = selectedLicense.name;
  dom.summaryFormat.textContent = selectedLicense.formatSummary;
  dom.messagePreview.textContent = buildOrderMessage();
}

/* ==========================================================================
   PROCEDURAL UNDERGROUND COVER ART & COMBINED SPECTRUM + OSCILLOSCOPE
   ========================================================================== */
function drawProceduralCover(canvas, track, idx, energy = 0) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.floor(rect.width || 480));
  const h = Math.max(180, Math.floor(rect.height || 270));

  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  // Base dark matte plate
  ctx.fillStyle = '#07070a';
  ctx.fillRect(0, 0, w, h);

  // Fine engineering grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  const step = 28;
  for (let x = 0; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const cx = w * 0.5;
  const cy = h * 0.5;
  const pulse = 1 + energy * 0.16;

  // Unique brutalist motif per track index
  if (idx === 0) {
    // Concentric shockwave rings + diagonal slash
    for (let r = 20; r < Math.min(w, h) * 0.65; r += 16) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = r % 32 === 4 ? 'rgba(198, 255, 0, 0.45)' : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = r % 32 === 4 ? 1.5 : 1;
      ctx.stroke();
    }
    ctx.strokeStyle = '#C6FF00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.84);
    ctx.lineTo(w * 0.86, h * 0.16);
    ctx.stroke();
  } else if (idx === 1) {
    // Industrial brutalist vertical monolith bars
    const bars = 18;
    const barW = (w * 0.72) / bars;
    for (let i = 0; i < bars; i++) {
      const seed = Math.abs(Math.sin((i + 1) * 3.7 + energy * 4));
      const bh = h * (0.18 + seed * 0.58);
      const bx = w * 0.14 + i * barW;
      const by = cy - bh * 0.5;
      ctx.fillStyle = i % 5 === 0 ? '#C6FF00' : 'rgba(244, 244, 246, 0.2)';
      ctx.fillRect(bx, by, Math.max(3, barW - 4), bh);
    }
  } else if (idx === 2) {
    // Sharp angular vector interference waves
    for (let layer = 0; layer < 5; layer++) {
      ctx.beginPath();
      const yOffset = h * (0.24 + layer * 0.13);
      for (let x = 0; x <= w; x += 12) {
        const amp = (14 + layer * 4) * pulse;
        const y = yOffset + Math.sin(x * 0.045 + layer * 1.3 + energy * 6) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer === 2 ? '#C6FF00' : 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = layer === 2 ? 2 : 1;
      ctx.stroke();
    }
  } else {
    // Brutalist crosshair & acoustic radar arcs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    for (let k = 1; k <= 4; k++) {
      ctx.beginPath();
      ctx.rect(
        cx - k * 28 * pulse,
        cy - k * 18 * pulse,
        k * 56 * pulse,
        k * 36 * pulse
      );
      ctx.strokeStyle = k === 3 ? '#C6FF00' : 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = k === 3 ? 1.8 : 1;
      ctx.stroke();
    }
  }

  // Corner registration ticks & technical stamp
  ctx.fillStyle = 'rgba(244, 244, 246, 0.55)';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText(`${track.code} // ${track.bpm} BPM`, 14, 22);
  ctx.fillStyle = 'rgba(198, 255, 0, 0.85)';
  ctx.fillText(track.key, 14, h - 14);

  ctx.restore();
}

function renderVisualizerFrame(now) {
  const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  // Advance virtual timeline
  if (state.isPlaying) {
    const duration = getActiveDuration();
    if (audioEngine.usingExternalUrl) {
      state.currentTime = audioEngine.mediaAudio.currentTime || 0;
      if (audioEngine.mediaAudio.ended) {
        selectTrack(state.currentTrackIndex + 1, true);
      }
    } else {
      state.currentTime += dt;
      if (state.currentTime >= duration) {
        state.currentTime = 0;
      }
    }
    updateSeekDisplay();
  }

  const canvas = dom.visualizerCanvas;
  if (canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width));
    const h = Math.max(120, Math.floor(rect.height));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear canvas
    ctx.fillStyle = '#060608';
    ctx.fillRect(0, 0, w, h);

    // Technical reticle grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let y = h * 0.25; y < h; y += h * 0.25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = w / 8; x < w; x += w / 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const numBars = 48;
    const barSlot = w / numBars;
    const barWidth = Math.max(2, barSlot - 3);
    let bassEnergy = 0;

    if (state.isPlaying && audioEngine.analyser && audioEngine.freqData && audioEngine.timeData) {
      audioEngine.analyser.getByteFrequencyData(audioEngine.freqData);
      audioEngine.analyser.getByteTimeDomainData(audioEngine.timeData);

      const binCount = audioEngine.freqData.length;

      // 1) Spectrum Bars (logarithmic bin distribution)
      for (let i = 0; i < numBars; i++) {
        const startRatio = Math.pow(i / numBars, 1.85);
        const endRatio = Math.pow((i + 1) / numBars, 1.85);
        const startBin = Math.floor(startRatio * (binCount * 0.65));
        const endBin = Math.max(startBin + 1, Math.floor(endRatio * (binCount * 0.65)));

        let sum = 0;
        for (let b = startBin; b < endBin; b++) {
          sum += audioEngine.freqData[b];
        }
        const avg = sum / (endBin - startBin) / 255;
        if (i < 6) bassEnergy += avg / 6;

        // Peak hold decay
        if (avg > audioEngine.peakCaps[i]) {
          audioEngine.peakCaps[i] = avg;
        } else {
          audioEngine.peakCaps[i] = Math.max(0, audioEngine.peakCaps[i] - dt * 0.48);
        }

        const barH = Math.max(2, avg * (h - 24));
        const x = i * barSlot + 1.5;
        const y = h - barH;

        const grad = ctx.createLinearGradient(0, h, 0, y);
        grad.addColorStop(0, 'rgba(198, 255, 0, 0.16)');
        grad.addColorStop(0.75, 'rgba(198, 255, 0, 0.55)');
        grad.addColorStop(1, '#C6FF00');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barH);

        // Peak cap tick
        const peakY = h - Math.max(2, audioEngine.peakCaps[i] * (h - 24)) - 3;
        ctx.fillStyle = 'rgba(244, 244, 246, 0.85)';
        ctx.fillRect(x, Math.max(2, peakY), barWidth, 2);
      }

      // 2) Live Oscilloscope Waveform overlaid on center axis
      ctx.save();
      ctx.beginPath();
      const sliceW = w / audioEngine.timeData.length;
      for (let i = 0; i < audioEngine.timeData.length; i++) {
        const v = (audioEngine.timeData[i] - 128) / 128;
        const y = h * 0.46 + v * (h * 0.36);
        const x = i * sliceW;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#C6FF00';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(198, 255, 0, 0.7)';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    } else {
      // Idle standby spectrum floor & subtle oscilloscope line
      for (let i = 0; i < numBars; i++) {
        const idleH = 4 + Math.sin(now * 0.002 + i * 0.45) * 2.5;
        const x = i * barSlot + 1.5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(x, h - idleH, barWidth, idleH);
      }

      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y = h * 0.46 + Math.sin(x * 0.03 + now * 0.003) * 2.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(198, 255, 0, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();

    // Animate active beat cover canvas gently while playing
    if (state.isPlaying) {
      const activeCover = coverCanvases.get(state.currentTrackIndex);
      const activeTrack = CONFIG.tracks[state.currentTrackIndex];
      if (activeCover && activeTrack) {
        drawProceduralCover(activeCover, activeTrack, state.currentTrackIndex, bassEnergy);
      }
    }
  }

  requestAnimationFrame(renderVisualizerFrame);
}

/* ==========================================================================
   EVENT BINDINGS, MAGNETIC HOVER, INTERSECTION OBSERVER & BOOTSTRAP
   ========================================================================== */
function bindPlayerEvents() {
  dom.btnPlayPause.addEventListener('click', togglePlayPause);
  dom.btnPrev.addEventListener('click', () => selectTrack(state.currentTrackIndex - 1, true));
  dom.btnNext.addEventListener('click', () => selectTrack(state.currentTrackIndex + 1, true));

  dom.playerTakeBeatBtn.addEventListener('click', () => {
    const activeTrack = CONFIG.tracks[state.currentTrackIndex];
    state.orderBeatId = activeTrack.id;
    if (state.orderLicenseId === 'custom-sound') {
      state.orderLicenseId = 'wav-stems';
    }
    syncOrderBuilderUI();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`Бит ${activeTrack.title} выбран в форме заявки`);
  });

  // Volume & Mute
  dom.volumeSlider.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    state.volume = val / 100;
    state.isMuted = val === 0;
    audioEngine.setVolume(state.volume, state.isMuted);
    dom.volumeReadout.textContent = `${val}%`;
    dom.iconVolOn.hidden = state.isMuted;
    dom.iconVolOff.hidden = !state.isMuted;
  });

  dom.btnMute.addEventListener('click', () => {
    state.isMuted = !state.isMuted;
    audioEngine.setVolume(state.volume, state.isMuted);
    dom.iconVolOn.hidden = state.isMuted;
    dom.iconVolOff.hidden = !state.isMuted;
    dom.volumeReadout.textContent = state.isMuted ? 'MUTE' : `${Math.round(state.volume * 100)}%`;
  });

  // Seek bar click / pointer scrub + keyboard arrows
  const seekFromClientX = (clientX) => {
    const rect = dom.playerSeekBar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const targetSec = ratio * getActiveDuration();
    state.currentTime = targetSec;
    audioEngine.seekTo(CONFIG.tracks[state.currentTrackIndex], targetSec);
    updateSeekDisplay();
  };

  let isScrubbing = false;
  dom.playerSeekBar.addEventListener('pointerdown', (e) => {
    isScrubbing = true;
    dom.playerSeekBar.setPointerCapture(e.pointerId);
    seekFromClientX(e.clientX);
  });
  dom.playerSeekBar.addEventListener('pointermove', (e) => {
    if (isScrubbing) seekFromClientX(e.clientX);
  });
  dom.playerSeekBar.addEventListener('pointerup', (e) => {
    if (isScrubbing) {
      isScrubbing = false;
      dom.playerSeekBar.releasePointerCapture(e.pointerId);
    }
  });
  dom.playerSeekBar.addEventListener('keydown', (e) => {
    const duration = getActiveDuration();
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      state.currentTime = Math.min(duration, state.currentTime + 5);
      audioEngine.seekTo(CONFIG.tracks[state.currentTrackIndex], state.currentTime);
      updateSeekDisplay();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      state.currentTime = Math.max(0, state.currentTime - 5);
      audioEngine.seekTo(CONFIG.tracks[state.currentTrackIndex], state.currentTime);
      updateSeekDisplay();
    }
  });

  // Spacebar toggles play/pause globally unless focused inside form/button
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
    e.preventDefault();
    togglePlayPause();
  });
}

function bindOrderAndFooterEvents() {
  dom.artistInput.addEventListener('input', (e) => {
    state.artistName = e.target.value;
    if (state.artistName.trim().length > 0) {
      dom.artistInput.classList.remove('is-invalid');
      dom.artistError.hidden = true;
    }
    syncOrderBuilderUI();
  });

  dom.notesInput.addEventListener('input', (e) => {
    state.notes = e.target.value;
    syncOrderBuilderUI();
  });

  dom.btnSendTelegram.addEventListener('click', () => {
    if (state.artistName.trim().length === 0) {
      dom.artistInput.classList.add('is-invalid');
      dom.artistError.hidden = false;
      dom.artistInput.focus();
      showToast('Укажите никнейм или название проекта');
      return;
    }

    const message = buildOrderMessage();
    const url = `https://t.me/${CONFIG.telegramUsername}?text=${encodeURIComponent(message)}`;

    // Safe navigation without window.open popup block risk
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    showToast('Заявка сформирована — открываем Telegram');
  });

  dom.btnCopyOrder.addEventListener('click', async () => {
    const text = buildOrderMessage();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      showToast('Текст заявки скопирован в буфер обмена');
    } catch (_err) {
      showToast('Не удалось скопировать автоматически — выделите текст вручную');
    }
  });

  dom.btnScrollTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initMagneticButtons() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  document.querySelectorAll('.btn-magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

function initRevealObserver() {
  const blocks = document.querySelectorAll('.reveal-block');
  if (!('IntersectionObserver' in window)) {
    blocks.forEach((b) => b.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  blocks.forEach((b) => {
    const rect = b.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      b.classList.add('is-visible');
    } else {
      b.classList.add('is-pending');
      observer.observe(b);
    }
  });

  // Fallback guarantee so no block can ever remain hidden
  window.setTimeout(() => {
    document.querySelectorAll('.reveal-block.is-pending').forEach((b) => {
      b.classList.remove('is-pending');
      b.classList.add('is-visible');
    });
  }, 1600);
}

function init() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  hydrateBrandAndFooter();
  renderBeatsCatalog();
  renderLicenses();
  renderOrderOptions();
  syncPlayerUI();
  syncOrderBuilderUI();

  bindPlayerEvents();
  bindOrderAndFooterEvents();
  initMagneticButtons();
  initRevealObserver();

  window.addEventListener('resize', () => {
    CONFIG.tracks.forEach((track, idx) => {
      drawProceduralCover(coverCanvases.get(idx), track, idx, 0);
    });
  });

  requestAnimationFrame(renderVisualizerFrame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

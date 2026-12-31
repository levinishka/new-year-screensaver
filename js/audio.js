export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.buffers = {
      countdown: null,
      tick: null,
      midnight: null,
      fireworks: null,
    };
    this.countdownPlaying = false;
    this.activeCountdownSource = null;
    this.activeFireworksSource = null;
    this.fireworksTimer = null;
  }

  async unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.preloadCustomAudio();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  async preloadCustomAudio() {
    await Promise.all([
      this.tryLoadSlot('countdown', ['audio/countdown.mp3', 'audio/countdown.wav']),
      this.tryLoadSlot('tick', ['audio/tick.mp3', 'audio/tick.wav']),
      this.tryLoadSlot('midnight', ['audio/midnight.mp3', 'audio/midnight.wav']),
      this.tryLoadSlot('fireworks', ['audio/fireworks.mp3', 'audio/fireworks.m4a', 'audio/fireworks.wav']),
    ]);
  }

  async tryLoadSlot(slot, paths) {
    for (const url of paths) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        const decoded = await this.ctx.decodeAudioData(arr);
        this.buffers[slot] = decoded;
        return;
      } catch {
        // Файл не найден или формат не поддерживается — идём дальше
      }
    }
  }

  stopFireworks() {
    if (this.fireworksTimer) {
      clearTimeout(this.fireworksTimer);
      this.fireworksTimer = null;
    }
    if (this.activeFireworksSource) {
      try {
        this.activeFireworksSource.stop();
      } catch {
        // ignore
      }
      this.activeFireworksSource = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      if (this.activeCountdownSource) {
        try {
          this.activeCountdownSource.stop();
        } catch {
          // ignore
        }
        this.activeCountdownSource = null;
        this.countdownPlaying = false;
      }
      this.stopFireworks();
    }
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }

  playCountdownStart() {
    if (this.muted || !this.ctx) return;
    if (this.buffers.countdown) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffers.countdown;
      src.connect(this.ctx.destination);
      src.onended = () => {
        this.countdownPlaying = false;
        this.activeCountdownSource = null;
      };
      this.countdownPlaying = true;
      this.activeCountdownSource = src;
      src.start();
    }
  }

  playTick(secondsLeft) {
    if (this.muted || !this.ctx || this.countdownPlaying) return;

    if (this.buffers.tick) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffers.tick;
      src.connect(this.ctx.destination);
      src.start();
      return;
    }

    // Светлый хрустальный «дзынь» с плавным подъёмом на последних 3 секундах
    if (secondsLeft === 3) {
      this.synthChimeDing(1174.66, 0.56, 1.4); // D6
    } else if (secondsLeft === 2) {
      this.synthChimeDing(1318.51, 0.6, 1.45); // E6
    } else if (secondsLeft === 1) {
      this.synthChimeDing(1567.98, 0.64, 1.5); // G6
    } else {
      this.synthChimeDing(1046.5, 0.52, 1.35); // C6
    }
  }

  playMidnight() {
    if (this.muted || !this.ctx) return;

    if (this.activeCountdownSource) {
      try {
        this.activeCountdownSource.stop();
      } catch {
        // ignore
      }
      this.activeCountdownSource = null;
      this.countdownPlaying = false;
    }

    if (this.buffers.midnight) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffers.midnight;
      src.connect(this.ctx.destination);
      src.start();
    } else {
      // Яркий праздничный перезвон «дзынь!» + тёплый мажорный аккорд
      this.synthChimeDing(1046.5, 0.68, 2.8);
      setTimeout(() => {
        if (this.ctx && !this.muted) {
          this.synthChimeDing(2093.0, 0.42, 2.4);
        }
      }, 60);
      setTimeout(() => this.synthFestiveChord(), 180);
    }

    // Звук салюта сразу после полночного удара
    this.stopFireworks();
    if (this.buffers.fireworks) {
      this.fireworksTimer = setTimeout(() => {
        this.fireworksTimer = null;
        if (this.muted || !this.ctx || !this.buffers.fireworks) return;
        const now = this.ctx.currentTime;
        const fw = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.85, now);
        gain.gain.setValueAtTime(0.85, now + 22.0);
        gain.gain.linearRampToValueAtTime(0.0001, now + 24.6);
        fw.buffer = this.buffers.fireworks;
        fw.connect(gain);
        gain.connect(this.ctx.destination);
        fw.onended = () => {
          if (this.activeFireworksSource === fw) {
            this.activeFireworksSource = null;
          }
        };
        this.activeFireworksSource = fw;
        fw.start(now);
        fw.stop(now + 24.65);
      }, 350);
    }
  }

  synthChimeDing(baseFreq, volume = 0.55, decaySec = 1.4) {
    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(volume, now);
    master.connect(this.ctx.destination);

    // Искрящиеся обертоны хрустального колокольчика / глокеншпиля
    const partials = [
      { ratio: 1.0, gain: 0.9, dur: decaySec },
      { ratio: 1.003, gain: 0.22, dur: decaySec * 0.85 },
      { ratio: 2.0, gain: 0.34, dur: decaySec * 0.62 },
      { ratio: 2.756, gain: 0.26, dur: decaySec * 0.35 },
      { ratio: 4.02, gain: 0.12, dur: decaySec * 0.18 },
      // Короткий звонкий щелчок «дз-» в самом начале
      { ratio: 5.2, gain: 0.08, dur: 0.025 },
    ];

    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.ratio, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.gain * 0.34, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + p.dur + 0.04);
    }
  }

  synthBellStrike(baseFreq, volume, decaySec) {
    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(volume, now);
    master.connect(this.ctx.destination);

    // Обертоны бронзового колокола
    const partials = [
      { ratio: 0.5, gain: 0.45, dur: decaySec * 1.15 },
      { ratio: 1.0, gain: 0.85, dur: decaySec },
      { ratio: 1.183, gain: 0.35, dur: decaySec * 0.75 },
      { ratio: 1.506, gain: 0.32, dur: decaySec * 0.7 },
      { ratio: 2.0, gain: 0.42, dur: decaySec * 0.65 },
      { ratio: 2.514, gain: 0.2, dur: decaySec * 0.45 },
      { ratio: 3.01, gain: 0.14, dur: decaySec * 0.35 },
    ];

    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.ratio, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.gain * 0.32, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + p.dur + 0.05);
    }
  }

  synthFestiveChord() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [261.63, 329.63, 392.0, 523.25, 659.25]; // C4 E4 G4 C5 E5
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.12 + idx * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);

      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 4.6);
    });
  }
}

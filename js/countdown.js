import { CONFIG } from './config.js';
import { pad2, pluralRu } from './utils.js';

export class CountdownController {
  constructor({ audio, sceneManager, characters, wishManager }) {
    this.audio = audio;
    this.sceneManager = sceneManager;
    this.characters = characters;
    this.wishManager = wishManager;

    this.els = {
      grid: document.getElementById('countdown-grid'),
      unitDays: document.getElementById('unit-days'),
      sepDays: document.getElementById('sep-days'),
      valDays: document.getElementById('val-days'),
      lblDays: document.getElementById('lbl-days'),
      valHours: document.getElementById('val-hours'),
      lblHours: document.getElementById('lbl-hours'),
      valMinutes: document.getElementById('val-minutes'),
      lblMinutes: document.getElementById('lbl-minutes'),
      valSeconds: document.getElementById('val-seconds'),
      lblSeconds: document.getElementById('lbl-seconds'),
      postClock: document.getElementById('post-midnight-clock'),
      currentTime: document.getElementById('current-time-display'),
      finaleOverlay: document.getElementById('finale-overlay'),
      finaleNumber: document.getElementById('finale-number'),
      midnightOverlay: document.getElementById('midnight-overlay'),
      testBadge: document.getElementById('test-badge'),
      kicker: document.querySelector('.countdown-kicker'),
    };

    this.mode = 'normal'; // 'normal' | 'finale' | 'midnight' | 'post-midnight'
    this.lastFinaleSec = null;
    this.midnightAtMs = null;
    this.postMidnightAtMs = 0;

    this.testActive = false;
    this.testTargetMs = 0;
  }

  isFinale() {
    return this.mode === 'finale';
  }

  toggleTestFinale() {
    if (this.testActive) {
      this.stopTestFinale();
    } else {
      this.testActive = true;
      this.testTargetMs = Date.now() + CONFIG.testFinaleStartSeconds * 1000;
      this.lastFinaleSec = null;
      this.els.testBadge.classList.remove('hidden');
      this.setMode('normal');
    }
  }

  stopTestFinale() {
    if (!this.testActive) return;
    this.testActive = false;
    this.lastFinaleSec = null;
    this.els.testBadge.classList.add('hidden');
    this.audio.stopFireworks();
    this.sceneManager.setCelebrationMode(false);
    this.characters.setFinaleMode(false);
    this.characters.setCelebrationMode(false);
    this.setMode('normal');
  }

  setMode(newMode) {
    if (this.mode === newMode) return;
    this.mode = newMode;

    document.body.classList.toggle('is-finale', newMode === 'finale');
    document.body.classList.toggle('is-midnight', newMode === 'midnight');

    this.els.finaleOverlay.classList.toggle('hidden', newMode !== 'finale');
    this.els.midnightOverlay.classList.toggle('hidden', newMode !== 'midnight');

    const post = newMode === 'post-midnight';
    this.els.grid.classList.toggle('hidden', post);
    this.els.kicker.classList.toggle('hidden', post);
    this.els.postClock.classList.toggle('hidden', !post);

    this.characters.setFinaleMode(newMode === 'finale');
    this.wishManager.setSuppressed(newMode === 'finale' || newMode === 'midnight');
  }

  update() {
    const nowMs = Date.now();
    const targetMs = this.testActive ? this.testTargetMs : CONFIG.targetDate.getTime();
    const diffMs = targetMs - nowMs;

    if (diffMs > CONFIG.finaleSeconds * 1000) {
      if (this.mode !== 'normal') {
        this.audio.stopFireworks();
        this.sceneManager.setCelebrationMode(false);
        this.characters.setCelebrationMode(false);
        this.setMode('normal');
      }
      this.lastFinaleSec = null;
      this.renderNormal(diffMs);
      return;
    }

    if (diffMs > 0) {
      const secLeft = Math.ceil(diffMs / 1000);
      if (this.mode !== 'finale') {
        this.setMode('finale');
      }
      if (secLeft !== this.lastFinaleSec) {
        this.lastFinaleSec = secLeft;
        this.triggerFinaleTick(secLeft);
      }
      return;
    }

    // Полночь наступила
    if (this.mode === 'finale' || this.mode === 'normal') {
      this.midnightAtMs = nowMs;
      this.setMode('midnight');
      this.audio.playMidnight();
      this.sceneManager.setCelebrationMode(true);
      this.characters.setCelebrationMode(true);
    } else if (this.mode === 'midnight') {
      const elapsedMidnight = nowMs - this.midnightAtMs;
      const limit = CONFIG.midnightBannerDurationMs;
      if (elapsedMidnight >= limit) {
        this.audio.stopFireworks();
        this.sceneManager.setCelebrationMode(false);
        this.characters.setCelebrationMode(false);
        this.postMidnightAtMs = nowMs;
        this.setMode('post-midnight');
      }
    } else if (this.mode === 'post-midnight') {
      const d = new Date(nowMs);
      this.els.currentTime.textContent = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
      if (this.testActive && nowMs - this.postMidnightAtMs >= 5000) {
        this.stopTestFinale();
      }
    }
  }

  renderNormal(diffMs) {
    const totalSec = Math.ceil(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    const showDays = days > 0;
    this.els.unitDays.style.display = showDays ? '' : 'none';
    this.els.sepDays.style.display = showDays ? '' : 'none';

    if (showDays) {
      this.els.valDays.textContent = String(days);
      this.els.lblDays.textContent = pluralRu(days, 'день', 'дня', 'дней');
    }

    this.els.valHours.textContent = pad2(hours);
    this.els.lblHours.textContent = pluralRu(hours, 'час', 'часа', 'часов');

    this.els.valMinutes.textContent = pad2(minutes);
    this.els.lblMinutes.textContent = pluralRu(minutes, 'минута', 'минуты', 'минут');

    this.els.valSeconds.textContent = pad2(seconds);
    this.els.lblSeconds.textContent = pluralRu(seconds, 'секунда', 'секунды', 'секунд');
  }

  triggerFinaleTick(secLeft) {
    const numEl = this.els.finaleNumber;
    numEl.textContent = String(secLeft);
    numEl.classList.remove('pulse');
    void numEl.offsetWidth; // перезапуск CSS-анимации
    numEl.classList.add('pulse');

    if (secLeft === CONFIG.finaleSeconds) {
      this.audio.playCountdownStart();
    }
    this.audio.playTick(secLeft);
  }
}

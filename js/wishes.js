import { CONFIG } from './config.js';
import { shuffle } from './utils.js';

const FALLBACK_WISHES = [
  'Пусть в новом году дома всегда будет тепло, уютно и пахнет чем-то вкусным. Желаю много поводов для искреннего смеха!',
  'Пусть 2027-й принесёт лёгкость в делах и спокойствие на душе. Пусть рядом всегда будут те, с кем хорошо даже просто молчать.',
  'Пусть в новом году сбудутся не только большие мечты, но и маленькие ежедневные радости. Берегите себя и находите время на отдых!',
  'Желаю, чтобы каждый месяц нового года дарил хотя бы одно яркое путешествие или тёплое приключение!',
  'Пусть тревоги останутся в уходящем году, а в новом будет больше ясности, энергии и вдохновения!',
];

export class WishManager {
  constructor(cardEl, textEl) {
    this.cardEl = cardEl;
    this.textEl = textEl;
    this.allWishes = [...FALLBACK_WISHES];
    this.queue = [];
    this.hideTimer = null;
    this.nextTimer = null;
    this.suppressed = false;
  }

  async init() {
    await this.loadFromFile();
    this.refillQueue();
    this.scheduleNext(CONFIG.wishInitialDelayMs);
  }

  async loadFromFile() {
    try {
      const res = await fetch('wishes.txt', { cache: 'no-store' });
      if (!res.ok) return;
      const raw = await res.text();
      const parsed = raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith('#'));

      if (parsed.length > 0) {
        this.allWishes = parsed;
      }
    } catch {
      // Используем встроенный резервный список
    }
  }

  refillQueue() {
    this.queue = shuffle(this.allWishes);
  }

  scheduleNext(delayMs = CONFIG.wishIntervalMs) {
    clearTimeout(this.nextTimer);
    this.nextTimer = setTimeout(() => {
      this.showNextWishNow();
      this.scheduleNext(CONFIG.wishIntervalMs);
    }, delayMs);
  }

  showNextWishNow() {
    if (this.suppressed) return;
    if (this.queue.length === 0) {
      this.refillQueue();
    }
    const text = this.queue.shift();
    if (!text) return;

    this.textEl.textContent = text;
    this.cardEl.classList.remove('hidden');

    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => {
      this.hideWish();
    }, CONFIG.wishDisplayMs);
  }

  hideWish() {
    clearTimeout(this.hideTimer);
    this.cardEl.classList.add('hidden');
  }

  setSuppressed(suppressed) {
    this.suppressed = suppressed;
    if (suppressed) {
      this.hideWish();
    }
  }
}

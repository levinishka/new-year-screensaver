import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class LightsGarlandsScene {
  constructor() {
    this.name = 'Море огней';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/lights-garlands.jpg');

    const bokehPalette = [
      '255, 218, 130',
      '255, 178, 95',
      '255, 240, 195',
      '245, 160, 185',
      '148, 212, 255',
    ];

    // Плавные оптические круги боке
    this.bokeh = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(22, 78),
      vx: rand(-0.009, 0.009),
      vy: rand(-0.012, -0.003),
      rgb: bokehPalette[i % bokehPalette.length],
      alpha: rand(0.08, 0.2),
      phase: rand(0, Math.PI * 2),
    }));

    // Мерцающие блики на верхних гирляндах
    this.glints = Array.from({ length: 24 }, () => ({
      x: rand(0.04, 0.96),
      y: rand(0.03, 0.28),
      r: rand(14, 34),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.3, 2.9),
    }));

    // Золотая пыльца
    this.sparks = Array.from({ length: 55 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(0.9, 2.2),
      vy: rand(-0.025, -0.008),
      phase: rand(0, Math.PI * 2),
    }));
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  update(dt) {
    for (const b of this.bokeh) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -0.15) {
        b.y = 1.15;
        b.x = Math.random();
      }
      if (b.x < -0.15) b.x = 1.15;
      if (b.x > 1.15) b.x = -0.15;
    }

    for (const s of this.sparks) {
      s.y += s.vy * dt;
      if (s.y < -0.02) {
        s.y = 1.02;
        s.x = Math.random();
      }
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;

    if (this.bg.ready) {
      drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      bg.addColorStop(0, '#1f1635');
      bg.addColorStop(1, '#080914');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Оптические диски боке с мягким световым ободком
    for (const b of this.bokeh) {
      const x = b.x * w;
      const y = b.y * h;
      const pulse = 0.78 + 0.22 * Math.sin(timeSec * 1.2 + b.phase);
      const r = b.r * pulse;
      const a = b.alpha * pulse;

      const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
      g.addColorStop(0, `rgba(${b.rgb}, ${a * 0.45})`);
      g.addColorStop(0.78, `rgba(${b.rgb}, ${a})`);
      g.addColorStop(0.92, `rgba(${b.rgb}, ${a * 1.25})`);
      g.addColorStop(1, `rgba(${b.rgb}, 0)`);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Мерцание гирлянд
    for (const g of this.glints) {
      const a = 0.14 + 0.34 * (0.5 + 0.5 * Math.sin(timeSec * g.speed + g.phase));
      const gx = g.x * w;
      const gy = g.y * h;
      const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, g.r);
      grad.addColorStop(0, `rgba(255, 238, 185, ${a})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, g.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Золотые искры
    for (const s of this.sparks) {
      const a = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(timeSec * 3.1 + s.phase));
      ctx.fillStyle = `rgba(255, 236, 175, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class WinterNightScene {
  constructor() {
    this.name = 'Зимняя сказочная ночь';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/winter-night.jpg');

    this.twinkles = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: rand(0.03, 0.45),
      r: rand(1.0, 2.2),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.4, 3.6),
    }));

    // 3 слоя глубины резкости снежинок
    this.snow = [
      ...this.makeSnowLayer(85, 1.0, 2.0, 20, 0.42, false),
      ...this.makeSnowLayer(55, 2.2, 3.4, 42, 0.7, false),
      ...this.makeSnowLayer(20, 5.5, 11.0, 68, 0.32, true),
    ];
  }

  makeSnowLayer(count, minR, maxR, speed, alpha, soft) {
    return Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(minR, maxR),
      speed: rand(speed * 0.8, speed * 1.25),
      alpha,
      soft,
      phase: rand(0, Math.PI * 2),
      windFactor: rand(0.6, 1.4),
    }));
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  update(dt, timeSec) {
    for (const f of this.snow) {
      f.y += (f.speed * dt) / this.h;
      f.x += (Math.sin(timeSec * 0.7 + f.phase) * 16 * f.windFactor * dt) / this.w;
      if (f.y > 1.04) {
        f.y = -0.04;
        f.x = Math.random();
      }
      if (f.x < -0.03) f.x = 1.03;
      if (f.x > 1.03) f.x = -0.03;
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;

    if (this.bg.ready) {
      drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#050a18');
      sky.addColorStop(1, '#162c52');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    // Полупрозрачное северное сияние в верхней части неба
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    this.drawAurora(ctx, w, h, timeSec);

    // Мерцающие звёздочки
    for (const s of this.twinkles) {
      const a = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
      ctx.fillStyle = `rgba(230, 244, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Реалистичный многослойный снег
    for (const f of this.snow) {
      const sx = f.x * w;
      const sy = f.y * h;
      if (f.soft) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, f.r);
        g.addColorStop(0, `rgba(240, 248, 255, ${f.alpha})`);
        g.addColorStop(1, 'rgba(240, 248, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, f.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(245, 250, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawAurora(ctx, w, h, timeSec) {
    for (let band = 0; band < 2; band++) {
      const grad = ctx.createLinearGradient(0, h * 0.04, 0, h * 0.44);
      grad.addColorStop(0, 'rgba(70, 235, 195, 0)');
      grad.addColorStop(
        0.48,
        band === 0 ? 'rgba(65, 228, 185, 0.14)' : 'rgba(120, 165, 255, 0.10)'
      );
      grad.addColorStop(1, 'rgba(65, 228, 185, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.36);
      for (let x = 0; x <= w; x += 48) {
        const y =
          h * (0.16 + band * 0.05) +
          Math.sin(x * 0.0038 + timeSec * (0.32 + band * 0.1)) * 28 +
          Math.cos(x * 0.0085 - timeSec * 0.22) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h * 0.46);
      ctx.lineTo(0, h * 0.46);
      ctx.closePath();
      ctx.fill();
    }
  }
}

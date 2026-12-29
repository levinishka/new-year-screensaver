import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class IceRinkScene {
  constructor() {
    this.name = 'Ледовый каток';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/ice-rink.jpg');

    this.snow = [
      ...this.makeSnowLayer(76, 0.8, 1.7, 21, 0.42, false),
      ...this.makeSnowLayer(46, 1.9, 3.1, 40, 0.68, false),
      ...this.makeSnowLayer(14, 4.5, 8.2, 56, 0.22, true),
    ];

    this.stars = Array.from({ length: 48 }, () => ({
      x: rand(0.06, 0.94),
      y: rand(0.02, 0.35),
      r: rand(0.8, 1.8),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.1, 2.7),
    }));

    // Мерцающие огоньки на гирляндах слева, справа и вдали
    this.bulbs = [
      ...Array.from({ length: 12 }, (_, i) => {
        const t = i / 11;
        return {
          x: 0.02 + t * 0.32,
          y: 0.42 + t * 0.19 + Math.sin(t * Math.PI) * 0.035,
          r: rand(10, 19),
          phase: rand(0, Math.PI * 2),
          speed: rand(1.5, 3.2),
        };
      }),
      ...Array.from({ length: 12 }, (_, i) => {
        const t = i / 11;
        return {
          x: 0.66 + t * 0.32,
          y: 0.61 - t * 0.19 + Math.sin(t * Math.PI) * 0.035,
          r: rand(10, 19),
          phase: rand(0, Math.PI * 2),
          speed: rand(1.5, 3.2),
        };
      }),
      ...Array.from({ length: 8 }, (_, i) => ({
        x: 0.36 + (i / 7) * 0.28,
        y: 0.625 + Math.sin((i / 7) * Math.PI) * 0.015,
        r: rand(8, 14),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.6, 3.0),
      })),
    ];

    // Переливающиеся отражения на льду
    this.iceGlints = Array.from({ length: 14 }, () => ({
      x: rand(0.14, 0.86),
      y: rand(0.75, 0.95),
      rx: rand(0.025, 0.06),
      ry: rand(0.008, 0.016),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.2, 2.5),
    }));
  }

  makeSnowLayer(count, minR, maxR, speed, alpha, soft) {
    return Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(minR, maxR),
      speed: rand(speed * 0.82, speed * 1.22),
      alpha,
      soft,
      phase: rand(0, Math.PI * 2),
    }));
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  update(dt, timeSec) {
    for (const f of this.snow) {
      f.y += (f.speed * dt) / this.h;
      f.x += (Math.sin(timeSec * 0.68 + f.phase) * 14 * dt) / this.w;
      if (f.y > 1.03) {
        f.y = -0.03;
        f.x = Math.random();
      }
      if (f.x < -0.02) f.x = 1.02;
      if (f.x > 1.02) f.x = -0.02;
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;
    let frame = { ox: 0, oy: 0, drawW: w, drawH: h };

    if (this.bg.ready) {
      frame = drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#070e1f');
      sky.addColorStop(1, '#1a2438');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    const toX = (nx) => frame.ox + nx * frame.drawW;
    const toY = (ny) => frame.oy + ny * frame.drawH;

    // 1. Мерцающие звёзды
    for (const s of this.stars) {
      const a = 0.24 + 0.54 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
      ctx.fillStyle = `rgba(232, 242, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(toX(s.x), toY(s.y), s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 2. Мерцание гирлянд над катком
    for (const b of this.bulbs) {
      const a = 0.14 + 0.34 * (0.5 + 0.5 * Math.sin(timeSec * b.speed + b.phase));
      const bx = toX(b.x);
      const by = toY(b.y);
      const grad = ctx.createRadialGradient(bx, by, 1, bx, by, b.r);
      grad.addColorStop(0, `rgba(255, 228, 158, ${a})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Мягкие переливы отражений на льду
    for (const ig of this.iceGlints) {
      const a = 0.08 + 0.12 * (0.5 + 0.5 * Math.sin(timeSec * ig.speed + ig.phase));
      const gx = toX(ig.x);
      const gy = toY(ig.y);
      const r = ig.rx * frame.drawW;
      const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
      g.addColorStop(0, `rgba(255, 212, 136, ${a})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(gx, gy, r, ig.ry * frame.drawH, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 4. Падающий снег
    for (const f of this.snow) {
      const sx = f.x * w;
      const sy = f.y * h;
      if (f.soft) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, f.r);
        g.addColorStop(0, `rgba(235, 245, 255, ${f.alpha})`);
        g.addColorStop(1, 'rgba(235, 245, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, f.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(242, 248, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Мягкая виньетка
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.46,
      w * 0.28,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(5, 8, 16, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

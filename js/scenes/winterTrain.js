import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class WinterTrainScene {
  constructor() {
    this.name = 'Новогодний поезд';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/winter-train.jpg');

    // Многослойный ночной снег в лесу
    this.snow = [
      ...this.makeSnowLayer(80, 0.8, 1.7, 22, 0.45, false),
      ...this.makeSnowLayer(48, 1.9, 3.2, 42, 0.72, false),
      ...this.makeSnowLayer(16, 4.6, 8.5, 62, 0.24, true),
    ];

    // Звёзды в верхнем ночном небе
    this.stars = Array.from({ length: 48 }, () => ({
      x: rand(0.06, 0.94),
      y: rand(0.02, 0.33),
      r: rand(0.8, 1.8),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.1, 2.6),
    }));

    // Плавно поднимающийся и рассеивающийся пар от паровоза
    this.steam = Array.from({ length: 24 }, (_, i) => ({
      offset: i / 24,
      driftY: rand(-0.04, 0.03),
      phase: rand(0, Math.PI * 2),
      scale: rand(0.85, 1.35),
    }));

    // Огоньки вдоль светящихся окон вагонов
    this.windowGlints = Array.from({ length: 12 }, (_, i) => {
      const t = i / 11;
      return {
        x: 0.17 + t * 0.25,
        y: 0.675 - t * 0.055,
        r: rand(16, 28),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.3, 2.8),
      };
    });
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
      f.x += (Math.sin(timeSec * 0.65 + f.phase) * 16 * dt) / this.w;
      if (f.y > 1.03) {
        f.y = -0.03;
        f.x = Math.random();
      }
      if (f.x < -0.02) f.x = 1.02;
      if (f.x > 1.02) f.x = -0.02;
    }

    for (const st of this.steam) {
      st.offset += dt * 0.16;
      if (st.offset >= 1) st.offset -= 1;
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;
    let frame = { ox: 0, oy: 0, drawW: w, drawH: h };

    if (this.bg.ready) {
      frame = drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#071124');
      sky.addColorStop(1, '#12243f');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    const toX = (nx) => frame.ox + nx * frame.drawW;
    const toY = (ny) => frame.oy + ny * frame.drawH;

    // 1. Деликатное мерцание звёзд сверху
    for (const s of this.stars) {
      const a = 0.22 + 0.52 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
      ctx.fillStyle = `rgba(232, 242, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(toX(s.x), toY(s.y), s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Живой шлейф белого пара от трубы паровоза
    const chimneyX = toX(0.555);
    const chimneyY = toY(0.475);
    const unit = Math.max(0.7, Math.min(1.4, frame.drawW / 1280));

    for (const st of this.steam) {
      const p = st.offset;
      const px = chimneyX - p * frame.drawW * 0.28 + Math.sin(timeSec * 0.9 + st.phase) * 14 * unit;
      const py =
        chimneyY -
        p * frame.drawH * 0.2 +
        Math.sin(p * Math.PI * 2 + st.phase) * 10 * unit +
        st.driftY * frame.drawH * p;
      const alpha = Math.sin(p * Math.PI) * 0.14;
      const r = (18 + p * 68) * st.scale * unit;

      const grad = ctx.createRadialGradient(px, py, 2, px, py, r);
      grad.addColorStop(0, `rgba(220, 232, 248, ${alpha})`);
      grad.addColorStop(1, 'rgba(220, 232, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 3. Мягкое тёплое дыхание фары локомотива
    const headX = toX(0.583);
    const headY = toY(0.562);
    const headA = 0.26 + Math.sin(timeSec * 3.1) * 0.04;
    const headGlow = ctx.createRadialGradient(headX, headY, 2, headX, headY, frame.drawW * 0.1);
    headGlow.addColorStop(0, `rgba(255, 236, 170, ${headA})`);
    headGlow.addColorStop(0.5, `rgba(255, 198, 108, ${headA * 0.35})`);
    headGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = headGlow;
    ctx.beginPath();
    ctx.arc(headX, headY, frame.drawW * 0.1, 0, Math.PI * 2);
    ctx.fill();

    // 4. Лёгкое тёплое переливание света в окнах вагонов
    for (const g of this.windowGlints) {
      const a = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(timeSec * g.speed + g.phase));
      const gx = toX(g.x);
      const gy = toY(g.y);
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, g.r * unit);
      grad.addColorStop(0, `rgba(255, 206, 112, ${a})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, g.r * unit, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 5. Многослойный зимний снег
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

    // 6. Мягкая кинематографичная виньетка
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      w * 0.28,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.76
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 8, 16, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class CozyWindowScene {
  constructor() {
    this.name = 'Зимнее окно';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/cozy-window.jpg');

    // Многослойный снег за окном
    this.snow = [
      ...this.makeSnowLayer(70, 0.9, 1.8, 22, 0.45, false),
      ...this.makeSnowLayer(44, 1.9, 3.2, 42, 0.72, false),
      ...this.makeSnowLayer(14, 4.5, 8.2, 58, 0.24, true),
    ];

    // Поднимающийся пар от горячего кофе на подоконнике
    this.steam = Array.from({ length: 20 }, (_, i) => ({
      offset: i / 20,
      drift: rand(-8, 8),
      phase: rand(0, Math.PI * 2),
      scale: rand(0.85, 1.25),
    }));

    // Мерцающие огоньки на еловой гирлянде по периметру окна
    this.glints = [
      ...Array.from({ length: 14 }, () => ({
        x: rand(0.11, 0.89),
        y: rand(0.02, 0.13),
        r: rand(12, 24),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.4, 3.1),
      })),
      ...Array.from({ length: 8 }, () => ({
        x: rand(0.08, 0.16),
        y: rand(0.15, 0.78),
        r: rand(11, 22),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.4, 3.0),
      })),
      ...Array.from({ length: 8 }, () => ({
        x: rand(0.84, 0.92),
        y: rand(0.15, 0.78),
        r: rand(11, 22),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.4, 3.0),
      })),
    ];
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
      f.y += (f.speed * dt) / (this.h * 0.72);
      f.x += (Math.sin(timeSec * 0.7 + f.phase) * 14 * dt) / (this.w * 0.58);
      if (f.y > 1.04) {
        f.y = -0.04;
        f.x = Math.random();
      }
      if (f.x < -0.03) f.x = 1.03;
      if (f.x > 1.03) f.x = -0.03;
    }

    for (const st of this.steam) {
      st.offset += dt * 0.2;
      if (st.offset >= 1) st.offset -= 1;
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;
    let frame = { ox: 0, oy: 0, drawW: w, drawH: h };

    if (this.bg.ready) {
      frame = drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const fallback = ctx.createLinearGradient(0, 0, 0, h);
      fallback.addColorStop(0, '#131d33');
      fallback.addColorStop(1, '#261a14');
      ctx.fillStyle = fallback;
      ctx.fillRect(0, 0, w, h);
    }

    const toX = (nx) => frame.ox + nx * frame.drawW;
    const toY = (ny) => frame.oy + ny * frame.drawH;

    // 1. Падающий снег внутри оконного проёма
    const winX = toX(0.215);
    const winY = toY(0.115);
    const winW = frame.drawW * 0.57;
    const winH = frame.drawH * 0.72;

    ctx.save();
    ctx.beginPath();
    ctx.rect(winX, winY, winW, winH);
    ctx.clip();

    for (const f of this.snow) {
      const sx = winX + f.x * winW;
      const sy = winY + f.y * winH;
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
    ctx.restore();

    // 2. Мягкое мерцание огоньков гирлянды вокруг окна
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const g of this.glints) {
      const a = 0.14 + 0.34 * (0.5 + 0.5 * Math.sin(timeSec * g.speed + g.phase));
      const gx = toX(g.x);
      const gy = toY(g.y);
      const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, g.r);
      grad.addColorStop(0, `rgba(255, 224, 148, ${a})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, g.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Деликатный поднимающийся пар над кружкой кофе
    const mugTopX = toX(0.625);
    const mugTopY = toY(0.73);
    const steamScale = Math.max(0.7, Math.min(1.3, frame.drawH / 720));

    for (const st of this.steam) {
      const p = st.offset;
      const sx =
        mugTopX +
        (st.drift + Math.sin(p * Math.PI * 2.8 + timeSec * 1.4 + st.phase) * 12) * steamScale;
      const sy = mugTopY - p * 115 * steamScale;
      const alpha = Math.sin(p * Math.PI) * 0.16;
      const r = (9 + p * 22) * st.scale * steamScale;

      const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, r);
      grad.addColorStop(0, `rgba(240, 245, 255, ${alpha})`);
      grad.addColorStop(1, 'rgba(240, 245, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Лёгкая кинематографичная виньетка
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      w * 0.28,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.74
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(6, 4, 10, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

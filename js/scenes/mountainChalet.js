import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class MountainChaletScene {
  constructor() {
    this.name = 'Горное шале';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/mountain-chalet.jpg');

    this.snow = [
      ...this.makeSnowLayer(76, 0.8, 1.7, 20, 0.42, false),
      ...this.makeSnowLayer(46, 1.9, 3.1, 38, 0.68, false),
      ...this.makeSnowLayer(14, 4.5, 8.0, 56, 0.22, true),
    ];

    this.stars = Array.from({ length: 54 }, () => ({
      x: rand(0.05, 0.95),
      y: rand(0.02, 0.38),
      r: rand(0.8, 1.8),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.1, 2.7),
    }));

    // Вьющийся дымок из каменной трубы шале
    this.smoke = Array.from({ length: 22 }, (_, i) => ({
      offset: i / 22,
      driftX: rand(-0.02, 0.02),
      phase: rand(0, Math.PI * 2),
      scale: rand(0.8, 1.3),
    }));

    // Тёплые окна и фонарики у входа
    this.windows = [
      { x: 0.362, y: 0.635, r: 0.045, ph: 0.2 },
      { x: 0.292, y: 0.76, r: 0.05, ph: 1.4 },
      { x: 0.42, y: 0.76, r: 0.06, ph: 2.3 },
      { x: 0.512, y: 0.752, r: 0.065, ph: 3.1 },
      { x: 0.575, y: 0.758, r: 0.075, ph: 4.5 },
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
      f.y += (f.speed * dt) / this.h;
      f.x += (Math.sin(timeSec * 0.65 + f.phase) * 14 * dt) / this.w;
      if (f.y > 1.03) {
        f.y = -0.03;
        f.x = Math.random();
      }
      if (f.x < -0.02) f.x = 1.02;
      if (f.x > 1.02) f.x = -0.02;
    }

    for (const sm of this.smoke) {
      sm.offset += dt * 0.14;
      if (sm.offset >= 1) sm.offset -= 1;
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;
    let frame = { ox: 0, oy: 0, drawW: w, drawH: h };

    if (this.bg.ready) {
      frame = drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#071022');
      sky.addColorStop(1, '#1a273c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    const toX = (nx) => frame.ox + nx * frame.drawW;
    const toY = (ny) => frame.oy + ny * frame.drawH;

    // 1. Мерцающие звёзды в горном небе
    for (const s of this.stars) {
      const a = 0.22 + 0.54 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
      ctx.fillStyle = `rgba(232, 242, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(toX(s.x), toY(s.y), s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Мягкий дымок из трубы шале
    const chX = toX(0.496);
    const chY = toY(0.545);
    const unit = Math.max(0.7, Math.min(1.4, frame.drawW / 1280));

    for (const sm of this.smoke) {
      const p = sm.offset;
      const sx =
        chX -
        p * frame.drawW * 0.12 +
        Math.sin(p * Math.PI * 2.5 + timeSec * 0.8 + sm.phase) * 10 * unit +
        sm.driftX * frame.drawW * p;
      const sy = chY - p * frame.drawH * 0.17;
      const alpha = Math.sin(p * Math.PI) * 0.12;
      const r = (10 + p * 38) * sm.scale * unit;

      const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, r);
      grad.addColorStop(0, `rgba(220, 232, 248, ${alpha})`);
      grad.addColorStop(1, 'rgba(220, 232, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Тёплое «дыхание» света в окнах и фонарях
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const win of this.windows) {
      const a = 0.14 + Math.sin(timeSec * 2.1 + win.ph) * 0.04;
      const wx = toX(win.x);
      const wy = toY(win.y);
      const r = win.r * frame.drawW;
      const g = ctx.createRadialGradient(wx, wy, 2, wx, wy, r);
      g.addColorStop(0, `rgba(255, 198, 108, ${a})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(wx, wy, r, 0, Math.PI * 2);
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

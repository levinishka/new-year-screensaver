import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class CitySquareScene {
  constructor() {
    this.name = 'Главная площадь';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/city-square.jpg');

    // Многослойный снег на площади
    this.snow = [
      ...this.makeSnowLayer(75, 0.8, 1.7, 20, 0.42, false),
      ...this.makeSnowLayer(46, 1.9, 3.1, 40, 0.68, false),
      ...this.makeSnowLayer(14, 4.5, 8.2, 56, 0.22, true),
    ];

    // Мерцающие звёзды в верхней части ночного неба
    this.stars = Array.from({ length: 42 }, () => ({
      x: rand(0.05, 0.95),
      y: rand(0.02, 0.3),
      r: rand(0.8, 1.9),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.1, 2.8),
    }));

    // Мерцающие огоньки строго внутри треугольника ёлки
    this.treeGlints = Array.from({ length: 28 }, () => {
      const ny = rand(0.32, 0.74);
      const t = (ny - 0.275) / (0.775 - 0.275);
      const spread = 0.095 * t;
      return {
        x: 0.5 + rand(-spread, spread),
        y: ny,
        r: rand(9, 20),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.6, 3.5),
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
      f.x += (Math.sin(timeSec * 0.7 + f.phase) * 14 * dt) / this.w;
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
      sky.addColorStop(0, '#070b1a');
      sky.addColorStop(1, '#1a233d');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    const toX = (nx) => frame.ox + nx * frame.drawW;
    const toY = (ny) => frame.oy + ny * frame.drawH;

    // 1. Деликатное мерцание звёзд сверху
    for (const s of this.stars) {
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
      ctx.fillStyle = `rgba(232, 242, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(toX(s.x), toY(s.y), s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 2. Мягкое «дышащее» свечение вокруг главной ёлки и её звезды
    const treeCx = toX(0.5);
    const treeCy = toY(0.58);
    const treeGlowA = 0.14 + Math.sin(timeSec * 1.8) * 0.03;
    const treeGlow = ctx.createRadialGradient(
      treeCx,
      treeCy,
      10,
      treeCx,
      treeCy,
      frame.drawW * 0.22
    );
    treeGlow.addColorStop(0, `rgba(255, 212, 126, ${treeGlowA})`);
    treeGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = treeGlow;
    ctx.beginPath();
    ctx.arc(treeCx, treeCy, frame.drawW * 0.22, 0, Math.PI * 2);
    ctx.fill();

    const starX = toX(0.5);
    const starY = toY(0.275);
    const starA = 0.28 + Math.sin(timeSec * 2.5) * 0.08;
    const starGlow = ctx.createRadialGradient(starX, starY, 2, starX, starY, frame.drawW * 0.06);
    starGlow.addColorStop(0, `rgba(255, 238, 172, ${starA})`);
    starGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = starGlow;
    ctx.beginPath();
    ctx.arc(starX, starY, frame.drawW * 0.06, 0, Math.PI * 2);
    ctx.fill();

    // 3. Мерцающие блики на ёлке
    for (const g of this.treeGlints) {
      const a = 0.14 + 0.34 * (0.5 + 0.5 * Math.sin(timeSec * g.speed + g.phase));
      const gx = toX(g.x);
      const gy = toY(g.y);
      const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, g.r);
      grad.addColorStop(0, `rgba(255, 226, 152, ${a})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, g.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Лёгкое дыхание уличных фонарей по краям площади
    for (const lamp of [
      { x: 0.105, y: 0.615, ph: 0 },
      { x: 0.905, y: 0.625, ph: 1.7 },
    ]) {
      const la = 0.16 + Math.sin(timeSec * 2.4 + lamp.ph) * 0.035;
      const lx = toX(lamp.x);
      const ly = toY(lamp.y);
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, frame.drawW * 0.065);
      lg.addColorStop(0, `rgba(255, 214, 130, ${la})`);
      lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, frame.drawW * 0.065, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 5. Многослойный снег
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
      h * 0.46,
      w * 0.28,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.74
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(5, 7, 14, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

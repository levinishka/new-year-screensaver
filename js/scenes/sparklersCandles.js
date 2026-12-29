import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class SparklersCandlesScene {
  constructor() {
    this.name = 'Бенгальские огни';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/sparklers-candles.jpg');

    this.sparks = [];
    this.sparklerTips = [
      { x: 0.12, y: 0.605, ph: 0 },
      { x: 0.882, y: 0.618, ph: 2.1 },
    ];

    this.candles = [
      { x: 0.312, y: 0.68, ph: 0.3 },
      { x: 0.37, y: 0.84, ph: 1.5 },
      { x: 0.435, y: 0.78, ph: 2.7 },
      { x: 0.62, y: 0.78, ph: 3.9 },
      { x: 0.67, y: 0.79, ph: 5.0 },
      { x: 0.736, y: 0.66, ph: 0.9 },
    ];

    this.bokeh = Array.from({ length: 18 }, () => ({
      x: rand(0.08, 0.92),
      y: rand(0.18, 0.56),
      r: rand(14, 34),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.9, 2.0),
    }));
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  spawnSpark(tipIdx) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(0.055, 0.2);
    this.sparks.push({
      tipIdx,
      ox: 0,
      oy: 0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: rand(0.28, 0.62),
      len: rand(0.012, 0.03),
      hue: rand(36, 52),
    });
  }

  update(dt) {
    // Постоянное живое искрение обоих бенгальских огней
    for (let i = 0; i < 2; i++) {
      const burst = Math.random() < 0.7 ? 2 : 1;
      for (let k = 0; k < burst; k++) {
        this.spawnSpark(i);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      sp.ox += sp.vx * dt;
      sp.oy += sp.vy * dt;
      sp.vy += 0.22 * dt; // лёгкое притяжение вниз
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
      }
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;
    let frame = { ox: 0, oy: 0, drawW: w, drawH: h };

    if (this.bg.ready) {
      frame = drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const fallback = ctx.createLinearGradient(0, 0, 0, h);
      fallback.addColorStop(0, '#07060a');
      fallback.addColorStop(1, '#1c120b');
      ctx.fillStyle = fallback;
      ctx.fillRect(0, 0, w, h);
    }

    const toX = (nx) => frame.ox + nx * frame.drawW;
    const toY = (ny) => frame.oy + ny * frame.drawH;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1. Мягкое переливающееся боке в тёмном фоне
    for (const b of this.bokeh) {
      const a = 0.06 + 0.1 * (0.5 + 0.5 * Math.sin(timeSec * b.speed + b.phase));
      const bx = toX(b.x);
      const by = toY(b.y);
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, b.r);
      g.addColorStop(0, `rgba(255, 212, 132, ${a})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Живое мерцание свечей
    for (const c of this.candles) {
      const flicker =
        0.22 +
        Math.sin(timeSec * 6.8 + c.ph) * 0.04 +
        Math.cos(timeSec * 11.4 + c.ph) * 0.025;
      const cx = toX(c.x);
      const cy = toY(c.y);
      const r = frame.drawW * 0.065;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      g.addColorStop(0, `rgba(255, 210, 120, ${flicker})`);
      g.addColorStop(0.5, `rgba(255, 148, 56, ${flicker * 0.35})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Яркое сердцевинное свечение бенгальских огней
    for (const tip of this.sparklerTips) {
      const tx = toX(tip.x);
      const ty = toY(tip.y);
      const pulse =
        0.48 +
        Math.sin(timeSec * 19 + tip.ph) * 0.12 +
        Math.cos(timeSec * 31 + tip.ph) * 0.08;
      const r = frame.drawW * 0.075;
      const g = ctx.createRadialGradient(tx, ty, 2, tx, ty, r);
      g.addColorStop(0, `rgba(255, 248, 210, ${pulse})`);
      g.addColorStop(0.35, `rgba(255, 198, 92, ${pulse * 0.45})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 4. Живые разлетающиеся золотые искорки-штрихи
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const sp of this.sparks) {
      const tip = this.sparklerTips[sp.tipIdx];
      const t = sp.life / sp.maxLife;
      const alpha = (1 - t) * 0.92;
      const x1 = toX(tip.x + sp.ox);
      const y1 = toY(tip.y + sp.oy);
      const speed = Math.hypot(sp.vx, sp.vy) || 1;
      const x2 = toX(tip.x + sp.ox - (sp.vx / speed) * sp.len);
      const y2 = toY(tip.y + sp.oy - (sp.vy / speed) * sp.len);

      ctx.strokeStyle = `hsla(${sp.hue}, 100%, 76%, ${alpha})`;
      ctx.lineWidth = 1.6 + (1 - t) * 1.1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();

    // 5. Мягкая виньетка
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.46,
      w * 0.28,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.76
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 3, 6, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

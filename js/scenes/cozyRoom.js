import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class CozyRoomScene {
  constructor() {
    this.name = 'Уютная комната';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/cozy-room.jpg');

    // Тёплые искры от камина (справа)
    this.embers = Array.from({ length: 28 }, () => ({
      x: rand(0.68, 0.9),
      y: rand(0.55, 0.88),
      vy: rand(0.03, 0.08),
      r: rand(1.2, 2.8),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.4, 0.95),
    }));

    // Медленные золотые пылинки в воздухе
    this.dust = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: rand(-0.008, 0.008),
      vy: rand(-0.012, -0.003),
      r: rand(1, 2.2),
      phase: rand(0, Math.PI * 2),
    }));

    // Мерцающие огоньки на ёлке (слева) и верхней гирлянде
    this.glints = Array.from({ length: 22 }, (_, i) => ({
      x: i < 14 ? rand(0.05, 0.34) : rand(0.1, 0.9),
      y: i < 14 ? rand(0.18, 0.82) : rand(0.03, 0.16),
      r: rand(12, 28),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.4, 3.2),
      color: i % 3 === 0 ? '255, 224, 150' : '255, 190, 100',
    }));
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  update(dt) {
    for (const e of this.embers) {
      e.y -= e.vy * dt;
      e.phase += dt * 3.5;
      if (e.y < 0.45) {
        e.y = rand(0.75, 0.88);
        e.x = rand(0.68, 0.9);
      }
    }

    for (const d of this.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < -0.02) {
        d.y = 1.02;
        d.x = Math.random();
      }
      if (d.x < -0.02) d.x = 1.02;
      if (d.x > 1.02) d.x = -0.02;
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;

    if (this.bg.ready) {
      drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const fallback = ctx.createLinearGradient(0, 0, 0, h);
      fallback.addColorStop(0, '#1a121c');
      fallback.addColorStop(1, '#2b1918');
      ctx.fillStyle = fallback;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Живое мерцание тепла от камина (правая сторона)
    const firePulse =
      0.24 +
      Math.sin(timeSec * 6.5) * 0.035 +
      Math.cos(timeSec * 11.3) * 0.02 +
      Math.sin(timeSec * 2.1) * 0.03;
    const fx = w * 0.8;
    const fy = h * 0.72;
    const fireGlow = ctx.createRadialGradient(fx, fy, 10, fx, fy, Math.max(w, h) * 0.42);
    fireGlow.addColorStop(0, `rgba(255, 148, 60, ${firePulse})`);
    fireGlow.addColorStop(0.5, `rgba(255, 105, 35, ${firePulse * 0.45})`);
    fireGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, 0, w, h);

    // Мягкое свечение гирлянды на ёлке (левая сторона)
    const treePulse = 0.14 + Math.sin(timeSec * 1.8) * 0.025;
    const tx = w * 0.2;
    const ty = h * 0.52;
    const treeGlow = ctx.createRadialGradient(tx, ty, 10, tx, ty, Math.max(w, h) * 0.35);
    treeGlow.addColorStop(0, `rgba(255, 214, 130, ${treePulse})`);
    treeGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = treeGlow;
    ctx.fillRect(0, 0, w, h);

    // Переливающиеся блики огоньков
    for (const g of this.glints) {
      const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(timeSec * g.speed + g.phase));
      const gx = g.x * w;
      const gy = g.y * h;
      const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, g.r);
      grad.addColorStop(0, `rgba(${g.color}, ${a})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, g.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Искры камина
    for (const e of this.embers) {
      const ex = e.x * w + Math.sin(e.phase) * 8;
      const ey = e.y * h;
      const fade = clamp01((e.y - 0.45) / 0.2);
      ctx.fillStyle = `rgba(255, 195, 95, ${e.alpha * fade})`;
      ctx.beginPath();
      ctx.arc(ex, ey, e.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Тёплые пылинки в воздухе
    for (const d of this.dust) {
      const a = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(timeSec * 2 + d.phase));
      ctx.fillStyle = `rgba(255, 232, 185, ${a})`;
      ctx.beginPath();
      ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Лёгкая кинематографичная виньетка по краям
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(6, 4, 10, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

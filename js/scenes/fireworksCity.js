import { drawImageCover, loadSceneImage, rand } from '../utils.js';

export class FireworksCityScene {
  constructor() {
    this.name = 'Праздничные салюты';
    this.w = 1280;
    this.h = 720;
    this.bg = loadSceneImage('assets/scenes/fireworks-city.jpg');

    this.rockets = [];
    this.particles = [];
    this.flashes = [];
    this.launchTimer = 0.45;
    this.celebrationMode = false;

    this.snow = Array.from({ length: 45 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(1.0, 2.5),
      speed: rand(18, 42),
      phase: rand(0, Math.PI * 2),
    }));
  }

  setCelebrationMode(enabled) {
    this.celebrationMode = enabled;
    if (enabled) {
      for (let i = 0; i < 4; i++) {
        this.spawnBurst(rand(0.16, 0.84) * this.w, rand(0.15, 0.42) * this.h);
      }
    }
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  spawnRocket() {
    this.rockets.push({
      x: rand(0.12, 0.88) * this.w,
      y: this.h * 0.78,
      prevX: 0,
      prevY: 0,
      vx: rand(-38, 38),
      vy: -rand(this.h * 0.5, this.h * 0.72),
      targetY: rand(0.12, 0.42) * this.h,
      hue: rand(0, 360),
    });
    const last = this.rockets[this.rockets.length - 1];
    last.prevX = last.x;
    last.prevY = last.y;
  }

  spawnBurst(x, y, baseHue = rand(0, 360)) {
    const type = Math.floor(Math.random() * 4);
    // 0 = chrysanthemum, 1 = golden willow, 2 = dual-color peony, 3 = crackling strobe
    const count = this.celebrationMode ? 105 : 74;
    const hue = type === 1 ? rand(36, 48) : baseHue;
    const hue2 = (hue + rand(45, 160)) % 360;

    this.flashes.push({
      x,
      y,
      r: rand(140, 230),
      hue,
      alpha: 0.34,
    });

    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed =
        type === 1
          ? rand(70, 210)
          : type === 0
            ? rand(110, 260)
            : rand(65, 230);

      const pHue = type === 2 && i % 2 === 0 ? hue2 : hue + rand(-10, 10);
      this.particles.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: type === 1 ? rand(0.42, 0.65) : rand(0.68, 1.05),
        hue: pHue,
        sat: type === 1 ? 95 : 100,
        light: type === 1 ? 74 : 66,
        size: type === 1 ? rand(1.6, 2.8) : rand(1.8, 3.3),
        gravity: type === 1 ? 155 : 115,
        drag: type === 1 ? 0.975 : 0.984,
        strobe: type === 3,
        phase: rand(0, Math.PI * 2),
      });
    }
  }

  update(dt, timeSec) {
    this.launchTimer -= dt;
    if (this.launchTimer <= 0) {
      this.spawnRocket();
      if (this.celebrationMode && Math.random() < 0.65) {
        this.spawnRocket();
      }
      this.launchTimer = this.celebrationMode ? rand(0.22, 0.48) : rand(0.65, 1.3);
    }

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.prevX = r.x;
      r.prevY = r.y;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 120 * dt;
      if (r.y <= r.targetY || r.vy >= -20) {
        this.spawnBurst(r.x, r.y, r.hue);
        this.rockets.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= p.decay * dt;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].alpha -= 1.25 * dt;
      if (this.flashes[i].alpha <= 0) {
        this.flashes.splice(i, 1);
      }
    }

    for (const f of this.snow) {
      f.y += (f.speed * dt) / this.h;
      f.x += (Math.sin(timeSec * 0.8 + f.phase) * 12 * dt) / this.w;
      if (f.y > 1.03) {
        f.y = -0.03;
        f.x = Math.random();
      }
    }
  }

  draw(ctx, timeSec) {
    const { w, h } = this;

    if (this.bg.ready) {
      drawImageCover(ctx, this.bg.img, w, h);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#050816');
      sky.addColorStop(1, '#182140');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Атмосферная вспышка неба при раскрытии салюта
    for (const fl of this.flashes) {
      const grad = ctx.createRadialGradient(fl.x, fl.y, 4, fl.x, fl.y, fl.r);
      grad.addColorStop(0, `hsla(${fl.hue}, 100%, 72%, ${fl.alpha})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // След ракеты
    ctx.lineCap = 'round';
    for (const r of this.rockets) {
      ctx.strokeStyle = `hsla(${r.hue}, 100%, 80%, 0.9)`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r.prevX, r.prevY);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    }

    // Светящиеся шлейфы искр салюта
    for (const p of this.particles) {
      let a = p.alpha;
      if (p.strobe && p.alpha < 0.55) {
        a *= 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(timeSec * 38 + p.phase));
      }
      ctx.strokeStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${a})`;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    ctx.restore();

    // Лёгкий ночной снег
    for (const f of this.snow) {
      ctx.fillStyle = 'rgba(235, 245, 255, 0.42)';
      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

import { CONFIG } from './config.js';
import { clamp, easeOutBack, loadSceneImage, rand } from './utils.js';

export class CharactersLayer {
  constructor() {
    this.w = 1280;
    this.h = 720;

    this.sprites = {
      sheep: loadSceneImage('assets/characters/sheep.png'),
      dedMoroz: loadSceneImage('assets/characters/ded-moroz.png'),
      tree: loadSceneImage('assets/characters/tree.png'),
      snowman: loadSceneImage('assets/characters/snowman.png'),
      snegurochka: loadSceneImage('assets/characters/snegurochka.png'),
      owl: loadSceneImage('assets/characters/owl.png'),
      penguin: loadSceneImage('assets/characters/penguin.png'),
    };
    this.useRiggedSheep = true;
    this.sheepRig = null;
    this.sprites.sheep.img.addEventListener('load', () => {
      this.sheepRig = this.buildSheepRig(this.sprites.sheep.img);
    });
    if (this.sprites.sheep.ready) {
      this.sheepRig = this.buildSheepRig(this.sprites.sheep.img);
    }

    this.dedMorozRig = null;
    this.sprites.dedMoroz.img.addEventListener('load', () => {
      this.dedMorozRig = this.buildDedMorozRig(this.sprites.dedMoroz.img);
    });
    if (this.sprites.dedMoroz.ready) {
      this.dedMorozRig = this.buildDedMorozRig(this.sprites.dedMoroz.img);
    }

    this.snowmanRig = null;
    this.sprites.snowman.img.addEventListener('load', () => {
      this.snowmanRig = this.buildSnowmanRig(this.sprites.snowman.img);
    });
    if (this.sprites.snowman.ready) {
      this.snowmanRig = this.buildSnowmanRig(this.sprites.snowman.img);
    }

    this.snegurochkaRig = null;
    this.sprites.snegurochka.img.addEventListener('load', () => {
      this.snegurochkaRig = this.buildSnegurochkaRig(this.sprites.snegurochka.img);
    });
    if (this.sprites.snegurochka.ready) {
      this.snegurochkaRig = this.buildSnegurochkaRig(this.sprites.snegurochka.img);
    }

    this.penguinRig = null;
    this.sprites.penguin.img.addEventListener('load', () => {
      this.penguinRig = this.buildPenguinRig(this.sprites.penguin.img);
    });
    if (this.sprites.penguin.ready) {
      this.penguinRig = this.buildPenguinRig(this.sprites.penguin.img);
    }

    this.owlRig = null;
    this.sprites.owl.img.addEventListener('load', () => {
      this.owlRig = this.buildOwlRig(this.sprites.owl.img);
    });
    if (this.sprites.owl.ready) {
      this.owlRig = this.buildOwlRig(this.sprites.owl.img);
    }

    this.sheep = null;
    this.sheepTimerMs = CONFIG.sheepInitialDelayMs;

    this.dedMoroz = null;
    this.dedMorozTimerMs = CONFIG.dedMorozInitialDelayMs;

    this.snegurochka = null;
    this.snegurochkaTimerMs = CONFIG.snegurochkaInitialDelayMs;

    this.penguin = null;
    this.penguinTimerMs = CONFIG.penguinInitialDelayMs;

    this.owl = null;
    this.owlTimerMs = CONFIG.owlInitialDelayMs;

    this.cameo = null;
    this.cameoTimerMs = CONFIG.cameoInitialDelayMs;
    this.cameoTypes = ['tree', 'snowman'];
    this.cameoTypeIndex = 0;

    this.snowPuffs = [];
    this.confetti = [];
    this.finaleMode = false;
    this.celebrationMode = false;
    this.finaleTree = null;

    this.sparkles = Array.from({ length: 12 }, () => ({
      rx: rand(-0.55, 0.55),
      ry: rand(-0.95, -0.15),
      r: rand(1.6, 3.2),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.8, 3.6),
    }));
  }

  buildSheepRig(img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    // Координаты 4 ножек в sheep.png (справа ограничено x=0.725, чтобы не задеть кисточку шарфа)
    const defs = [
      { x0: 0.0, x1: 0.21, y0: 0.73, y1: 0.99, cutY: 0.8, px: 0.115, py: 0.77, phase: 0, isFront: false },
      { x0: 0.195, x1: 0.375, y0: 0.72, y1: 0.97, cutY: 0.78, px: 0.285, py: 0.76, phase: Math.PI, isFront: false },
      { x0: 0.565, x1: 0.725, y0: 0.74, y1: 0.99, cutY: 0.81, px: 0.64, py: 0.78, phase: 0, isFront: true },
      { x0: 0.37, x1: 0.565, y0: 0.74, y1: 1.0, cutY: 0.8, px: 0.47, py: 0.78, phase: Math.PI, isFront: true },
    ];

    // Корпус без нижних частей ножек (мягкая растушёвка у суставов)
    const body = document.createElement('canvas');
    body.width = iw;
    body.height = ih;
    const bctx = body.getContext('2d');
    bctx.drawImage(img, 0, 0);

    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    for (const d of defs) {
      const lx = d.x0 * iw;
      const lw = (d.x1 - d.x0) * iw;
      const yTop = (d.cutY - 0.02) * ih;
      const ySolid = (d.cutY + 0.03) * ih;
      const grad = bctx.createLinearGradient(0, yTop, 0, ySolid);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      bctx.fillStyle = grad;
      bctx.fillRect(lx, yTop, lw, ySolid - yTop);
      bctx.fillStyle = 'rgba(0, 0, 0, 1)';
      bctx.fillRect(lx, ySolid, lw, ih - ySolid + 2);
    }
    bctx.restore();

    // 4 отдельных слоя ножек с мягким растворением сверху, чтобы прятались под шерстью животика
    const legs = defs.map((d) => {
      const sx = Math.floor(d.x0 * iw);
      const sy = Math.floor(d.y0 * ih);
      const sw = Math.ceil((d.x1 - d.x0) * iw);
      const sh = Math.ceil((d.y1 - d.y0) * ih);

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, sw);
      canvas.height = Math.max(1, sh);
      const lctx = canvas.getContext('2d');
      lctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      lctx.save();
      lctx.globalCompositeOperation = 'destination-in';
      const grad = lctx.createLinearGradient(0, 0, 0, sh);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.18, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      lctx.fillStyle = grad;
      lctx.fillRect(0, 0, sw, sh);
      lctx.restore();

      return {
        canvas,
        sx,
        sy,
        sw,
        sh,
        px: d.px * iw,
        py: d.py * ih,
        phase: d.phase,
        isFront: d.isFront,
      };
    });

    return { iw, ih, body, legs };
  }

  buildDedMorozRig(img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    // Границы сапожков подобраны так, чтобы не задеть мешок (x < 0.295) и посох (x > 0.735)
    const defs = [
      { x0: 0.295, x1: 0.46, y0: 0.835, y1: 1.0, cutY: 0.865, px: 0.37, py: 0.845, phase: 0 },
      { x0: 0.47, x1: 0.735, y0: 0.825, y1: 0.99, cutY: 0.855, px: 0.56, py: 0.835, phase: Math.PI },
    ];

    const body = document.createElement('canvas');
    body.width = iw;
    body.height = ih;
    const bctx = body.getContext('2d');
    bctx.drawImage(img, 0, 0);

    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    for (const d of defs) {
      const lx = d.x0 * iw;
      const lw = (d.x1 - d.x0) * iw;
      const yTop = (d.cutY - 0.015) * ih;
      const ySolid = (d.cutY + 0.015) * ih;
      const grad = bctx.createLinearGradient(0, yTop, 0, ySolid);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      bctx.fillStyle = grad;
      bctx.fillRect(lx, yTop, lw, ySolid - yTop);
      bctx.fillStyle = 'rgba(0, 0, 0, 1)';
      bctx.fillRect(lx, ySolid, lw, ih - ySolid + 2);
    }
    bctx.restore();

    const legs = defs.map((d) => {
      const sx = Math.floor(d.x0 * iw);
      const sy = Math.floor(d.y0 * ih);
      const sw = Math.ceil((d.x1 - d.x0) * iw);
      const sh = Math.ceil((d.y1 - d.y0) * ih);

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, sw);
      canvas.height = Math.max(1, sh);
      const lctx = canvas.getContext('2d');
      lctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      lctx.save();
      lctx.globalCompositeOperation = 'destination-in';
      const grad = lctx.createLinearGradient(0, 0, 0, sh);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.22, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      lctx.fillStyle = grad;
      lctx.fillRect(0, 0, sw, sh);
      lctx.restore();

      return {
        canvas,
        sx,
        sy,
        sw,
        sh,
        px: d.px * iw,
        py: d.py * ih,
        phase: d.phase,
      };
    });

    return { iw, ih, body, legs };
  }

  buildSnowmanRig(img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    // Полигоны для обеих веточек (не задевают шапку и шарф)
    const defs = [
      {
        isRight: true,
        px: 0.745,
        py: 0.585,
        cutPoly: [
          [0.745, 0.63],
          [0.745, 0.555],
          [0.83, 0.45],
          [0.83, 0.37],
          [1.0, 0.37],
          [1.0, 0.63],
        ],
        armPoly: [
          [0.725, 0.63],
          [0.725, 0.555],
          [0.83, 0.45],
          [0.83, 0.37],
          [1.0, 0.37],
          [1.0, 0.63],
        ],
      },
      {
        isRight: false,
        px: 0.255,
        py: 0.585,
        cutPoly: [
          [0.255, 0.63],
          [0.255, 0.555],
          [0.17, 0.45],
          [0.17, 0.37],
          [0.0, 0.37],
          [0.0, 0.63],
        ],
        armPoly: [
          [0.275, 0.63],
          [0.275, 0.555],
          [0.17, 0.45],
          [0.17, 0.37],
          [0.0, 0.37],
          [0.0, 0.63],
        ],
      },
    ];

    const tracePoly = (c, poly, offX = 0, offY = 0) => {
      c.beginPath();
      poly.forEach(([x, y], i) => {
        const px = x * iw - offX;
        const py = y * ih - offY;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      });
      c.closePath();
    };

    const body = document.createElement('canvas');
    body.width = iw;
    body.height = ih;
    const bctx = body.getContext('2d');
    bctx.drawImage(img, 0, 0);

    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    for (const d of defs) {
      tracePoly(bctx, d.cutPoly);
      bctx.fill();
    }
    bctx.restore();

    const arms = defs.map((d) => {
      const xs = d.armPoly.map((p) => p[0]);
      const ys = d.armPoly.map((p) => p[1]);
      const sx = Math.floor(Math.min(...xs) * iw);
      const sy = Math.floor(Math.min(...ys) * ih);
      const sw = Math.ceil((Math.max(...xs) - Math.min(...xs)) * iw);
      const sh = Math.ceil((Math.max(...ys) - Math.min(...ys)) * ih);

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, sw);
      canvas.height = Math.max(1, sh);
      const actx = canvas.getContext('2d');
      tracePoly(actx, d.armPoly, sx, sy);
      actx.clip();
      actx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      return {
        canvas,
        sx,
        sy,
        sw,
        sh,
        px: d.px * iw,
        py: d.py * ih,
        isRight: d.isRight,
      };
    });

    return { iw, ih, body, arms };
  }

  buildBootRig(img, defs, featherTop = 0.015, featherBottom = 0.015, legFadeStop = 0.22) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    const body = document.createElement('canvas');
    body.width = iw;
    body.height = ih;
    const bctx = body.getContext('2d');
    bctx.drawImage(img, 0, 0);

    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    for (const d of defs) {
      const lx = d.x0 * iw;
      const lw = (d.x1 - d.x0) * iw;
      const yTop = (d.cutY - featherTop) * ih;
      const ySolid = (d.cutY + featherBottom) * ih;
      const grad = bctx.createLinearGradient(0, yTop, 0, ySolid);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      bctx.fillStyle = grad;
      bctx.fillRect(lx, yTop, lw, ySolid - yTop);
      bctx.fillStyle = 'rgba(0, 0, 0, 1)';
      bctx.fillRect(lx, ySolid, lw, ih - ySolid + 2);
    }
    bctx.restore();

    const legs = defs.map((d) => {
      const sx = Math.floor(d.x0 * iw);
      const sy = Math.floor(d.y0 * ih);
      const sw = Math.ceil((d.x1 - d.x0) * iw);
      const sh = Math.ceil((d.y1 - d.y0) * ih);

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, sw);
      canvas.height = Math.max(1, sh);
      const lctx = canvas.getContext('2d');
      lctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      lctx.save();
      lctx.globalCompositeOperation = 'destination-in';
      const grad = lctx.createLinearGradient(0, 0, 0, sh);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(legFadeStop, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      lctx.fillStyle = grad;
      lctx.fillRect(0, 0, sw, sh);
      lctx.restore();

      return {
        canvas,
        sx,
        sy,
        sw,
        sh,
        px: d.px * iw,
        py: d.py * ih,
        phase: d.phase,
      };
    });

    return { iw, ih, body, legs };
  }

  buildSnegurochkaRig(img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    // Полигональное разделение по реальному диагональному зазору между сапожками
    const defs = [
      // Задний (правый) сапожок рисуется первым
      {
        cutY: 0.835,
        px: 0.58,
        py: 0.825,
        phase: Math.PI,
        poly: [
          [0.485, 0.815],
          [0.76, 0.815],
          [0.76, 0.985],
          [0.535, 0.985],
          [0.485, 0.91],
        ],
      },
      // Передний (левый) сапожок рисуется поверх заднего
      {
        cutY: 0.84,
        px: 0.38,
        py: 0.83,
        phase: 0,
        poly: [
          [0.28, 0.82],
          [0.485, 0.82],
          [0.485, 0.91],
          [0.535, 0.96],
          [0.535, 1.0],
          [0.28, 1.0],
        ],
      },
    ];

    const tracePoly = (c, poly, offX = 0, offY = 0) => {
      c.beginPath();
      poly.forEach(([x, y], i) => {
        const px = x * iw - offX;
        const py = y * ih - offY;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      });
      c.closePath();
    };

    const body = document.createElement('canvas');
    body.width = iw;
    body.height = ih;
    const bctx = body.getContext('2d');
    bctx.drawImage(img, 0, 0);

    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    for (const d of defs) {
      bctx.save();
      tracePoly(bctx, d.poly);
      bctx.clip();
      const yTop = (d.cutY - 0.015) * ih;
      const ySolid = (d.cutY + 0.015) * ih;
      const grad = bctx.createLinearGradient(0, yTop, 0, ySolid);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      bctx.fillStyle = grad;
      bctx.fillRect(0, yTop, iw, ySolid - yTop);
      bctx.fillStyle = 'rgba(0, 0, 0, 1)';
      bctx.fillRect(0, ySolid, iw, ih - ySolid + 2);
      bctx.restore();
    }
    bctx.restore();

    const legs = defs.map((d) => {
      const xs = d.poly.map((p) => p[0]);
      const ys = d.poly.map((p) => p[1]);
      const sx = Math.floor(Math.min(...xs) * iw);
      const sy = Math.floor(Math.min(...ys) * ih);
      const sw = Math.ceil((Math.max(...xs) - Math.min(...xs)) * iw);
      const sh = Math.ceil((Math.max(...ys) - Math.min(...ys)) * ih);

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, sw);
      canvas.height = Math.max(1, sh);
      const lctx = canvas.getContext('2d');
      lctx.save();
      tracePoly(lctx, d.poly, sx, sy);
      lctx.clip();
      lctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      lctx.restore();

      lctx.save();
      lctx.globalCompositeOperation = 'destination-in';
      const grad = lctx.createLinearGradient(0, 0, 0, sh);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.2, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      lctx.fillStyle = grad;
      lctx.fillRect(0, 0, sw, sh);
      lctx.restore();

      return {
        canvas,
        sx,
        sy,
        sw,
        sh,
        px: d.px * iw,
        py: d.py * ih,
        phase: d.phase,
      };
    });

    return { iw, ih, body, legs };
  }

  buildOwlRig(img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    // Полигоны обоих крыльев (не задевают голову и хвостик красного шарфа)
    const defs = [
      {
        isRight: false,
        px: 0.43,
        py: 0.48,
        cutPoly: [
          [0.0, 0.0],
          [0.45, 0.0],
          [0.45, 0.44],
          [0.36, 0.63],
          [0.0, 0.59],
        ],
        wingPoly: [
          [0.0, 0.0],
          [0.48, 0.0],
          [0.48, 0.47],
          [0.39, 0.65],
          [0.0, 0.59],
        ],
      },
      {
        isRight: true,
        px: 0.75,
        py: 0.46,
        cutPoly: [
          [0.74, 0.12],
          [1.0, 0.12],
          [1.0, 0.6],
          [0.77, 0.57],
          [0.74, 0.34],
        ],
        wingPoly: [
          [0.71, 0.12],
          [1.0, 0.12],
          [1.0, 0.6],
          [0.74, 0.57],
          [0.71, 0.34],
        ],
      },
    ];

    const tracePoly = (c, poly, offX = 0, offY = 0) => {
      c.beginPath();
      poly.forEach(([x, y], i) => {
        const px = x * iw - offX;
        const py = y * ih - offY;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      });
      c.closePath();
    };

    const body = document.createElement('canvas');
    body.width = iw;
    body.height = ih;
    const bctx = body.getContext('2d');
    bctx.drawImage(img, 0, 0);

    bctx.save();
    bctx.globalCompositeOperation = 'destination-out';
    for (const d of defs) {
      tracePoly(bctx, d.cutPoly);
      bctx.fill();
    }
    bctx.restore();

    const wings = defs.map((d) => {
      const xs = d.wingPoly.map((p) => p[0]);
      const ys = d.wingPoly.map((p) => p[1]);
      const sx = Math.floor(Math.min(...xs) * iw);
      const sy = Math.floor(Math.min(...ys) * ih);
      const sw = Math.ceil((Math.max(...xs) - Math.min(...xs)) * iw);
      const sh = Math.ceil((Math.max(...ys) - Math.min(...ys)) * ih);

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, sw);
      canvas.height = Math.max(1, sh);
      const wctx = canvas.getContext('2d');
      tracePoly(wctx, d.wingPoly, sx, sy);
      wctx.clip();
      wctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      return {
        canvas,
        sx,
        sy,
        sw,
        sh,
        px: d.px * iw,
        py: d.py * ih,
        isRight: d.isRight,
      };
    });

    return { iw, ih, body, wings };
  }

  buildPenguinRig(img) {
    return this.buildBootRig(
      img,
      [
        { x0: 0.28, x1: 0.54, y0: 0.91, y1: 1.0, cutY: 0.935, px: 0.41, py: 0.92, phase: 0 },
        { x0: 0.59, x1: 0.87, y0: 0.895, y1: 0.985, cutY: 0.92, px: 0.71, py: 0.91, phase: Math.PI },
      ],
      0.015,
      0.012,
      0.24
    );
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
  }

  clearOtherGuestsForFinale() {
    this.cameo = null;
    const exitSpeed = Math.max(280, this.w * 0.22);

    if (this.snegurochka) {
      this.snegurochka.exiting = true;
      this.snegurochka.pausing = 0;
      this.snegurochka.magicTimer = 0;
      this.snegurochka.dir = this.snegurochka.x < this.w * 0.5 ? -1 : 1;
      this.snegurochka.speed = exitSpeed;
    }

    if (this.penguin) {
      this.penguin.exiting = true;
      this.penguin.pausing = 0;
      this.penguin.slideTimer = 0;
      this.penguin.dir = this.penguin.x < this.w * 0.5 ? -1 : 1;
      this.penguin.speed = exitSpeed;
    }

    if (this.owl) {
      this.owl.exiting = true;
      this.owl.swoopTimer = 0;
      this.owl.dir = this.owl.x < this.w * 0.5 ? -1 : 1;
      this.owl.speed = exitSpeed;
    }
  }

  setFinaleMode(enabled) {
    this.finaleMode = enabled;
    const briskSpeed = Math.max(220, this.w * 0.16);
    if (enabled) {
      this.clearOtherGuestsForFinale();

      if (!this.sheep) {
        this.summonSheep({ brisk: true, dir: 1 });
      } else {
        this.sheep.pausing = 0;
        this.sheep.jumpTimer = 0;
        this.sheep.speed = briskSpeed;
      }

      if (!this.dedMoroz) {
        this.summonDedMoroz({ brisk: true, dir: -1 });
      } else {
        this.dedMoroz.state = 'walking';
        this.dedMoroz.sleighLift = 0;
        this.dedMoroz.pausing = 0;
        this.dedMoroz.magicTimer = 0;
        this.dedMoroz.speed = briskSpeed;
      }

      if (!this.finaleTree) {
        this.finaleTree = { elapsed: 0, exiting: false, exitElapsed: 0 };
      } else {
        this.finaleTree.exiting = false;
        this.finaleTree.exitElapsed = 0;
      }
    } else if (!this.celebrationMode && this.finaleTree) {
      this.finaleTree.exiting = true;
    }
  }

  setCelebrationMode(enabled) {
    this.celebrationMode = enabled;
    const briskSpeed = Math.max(220, this.w * 0.16);
    if (enabled) {
      this.clearOtherGuestsForFinale();

      if (!this.sheep) {
        this.summonSheep({ brisk: true, dir: 1 });
      } else {
        this.sheep.speed = briskSpeed;
        this.triggerSheepJump(0.75);
      }

      if (!this.dedMoroz) {
        this.summonDedMoroz({ brisk: true, dir: -1 });
      } else {
        this.dedMoroz.state = 'walking';
        this.dedMoroz.sleighLift = 0;
        this.dedMoroz.speed = briskSpeed;
      }
      this.triggerDedMorozMagic(1.4);
      if (!this.finaleTree) {
        this.finaleTree = { elapsed: 0, exiting: false, exitElapsed: 0 };
      } else {
        this.finaleTree.exiting = false;
        this.finaleTree.exitElapsed = 0;
      }
      this.spawnConfetti(80);
    } else {
      this.confetti = [];
      if (!this.finaleMode && this.finaleTree) {
        this.finaleTree.exiting = true;
      }
      if (this.dedMoroz && this.dedMoroz.state === 'walking') {
        this.dedMoroz.state = 'boarding';
        this.dedMoroz.boardingTimer = 0;
        this.dedMoroz.pausing = 1.5;
      }
    }
  }

  spawnConfetti(count) {
    const colors = ['#ffd166', '#ff5a5f', '#4ecdc4', '#fff3b0', '#ff85a1', '#9bf6ff'];
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x: rand(0, this.w),
        y: rand(-this.h * 0.2, 0),
        vx: rand(-45, 45),
        vy: rand(70, 170),
        size: rand(5, 10),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-4, 4),
        color: colors[i % colors.length],
      });
    }
  }

  spawnSparkleBurst(x, y, count = 14, color = '255, 232, 163') {
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(35, 110);
      this.snowPuffs.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        r: rand(2.2, 4.6),
        alpha: 0.95,
        color,
      });
    }
  }

  triggerSheepJump(duration = 0.65) {
    if (!this.sheep) return;
    this.sheep.pausing = 0;
    this.sheep.jumpTimer = duration;
    this.sheep.jumpDuration = duration;
    this.spawnSparkleBurst(
      this.sheep.x,
      this.h - 45 * this.sheep.scale,
      14,
      '255, 236, 170'
    );
  }

  triggerDedMorozMagic(duration = 1.1) {
    if (!this.dedMoroz) return;
    const d = this.dedMoroz;
    d.magicTimer = duration;
    d.pausing = Math.max(d.pausing, duration * 0.85);
    this.spawnSparkleBurst(
      d.x + d.dir * 45 * d.scale,
      this.h - (145 + d.sleighLift) * d.scale,
      18,
      '165, 235, 255'
    );
  }

  summonSheep(options = {}) {
    if (this.sheep) {
      this.triggerSheepJump(0.65);
      return;
    }

    const dir = options.dir !== undefined ? options.dir : Math.random() < 0.5 ? 1 : -1;
    const scale = clamp(Math.min(this.w, this.h) / 840, 0.78, 1.38);
    this.sheep = {
      dir,
      x: dir === 1 ? -110 : this.w + 110,
      speed: options.brisk ? Math.max(220, this.w * 0.16) : rand(76, 102),
      scale,
      walkPhase: 0,
      blinkTimer: rand(1.5, 4),
      blinking: false,
      pauseTimer: rand(4, 9),
      pausing: 0,
      puffCooldown: 0,
      jumpTimer: 0,
      jumpDuration: 0.65,
    };
  }

  summonDedMoroz(options = {}) {
    if (this.dedMoroz) {
      this.triggerDedMorozMagic(1.1);
      return;
    }

    const dir = options.dir !== undefined ? options.dir : Math.random() < 0.5 ? 1 : -1;
    const scale = clamp(Math.min(this.w, this.h) / 840, 0.8, 1.35);
    this.dedMoroz = {
      state: 'walking', // 'walking' | 'boarding' | 'sleigh'
      dir,
      x: dir === 1 ? -130 : this.w + 130,
      speed: options.brisk ? Math.max(220, this.w * 0.16) : rand(62, 82),
      scale,
      walkPhase: 0,
      pauseTimer: rand(5, 10),
      pausing: 0,
      magicTimer: 0,
      puffCooldown: 0,
      boardingTimer: 0,
      boardingDuration: 1.15,
      sleighSpeed: 120,
      sleighLift: 0,
    };
  }

  triggerSnegurochkaMagic(duration = 1.15) {
    if (!this.snegurochka) return;
    const sn = this.snegurochka;
    sn.magicTimer = duration;
    sn.pausing = Math.max(sn.pausing, duration * 0.9);
    this.spawnSparkleBurst(sn.x, this.h - 115 * sn.scale, 22, '190, 238, 255');
  }

  summonSnegurochka() {
    if (this.snegurochka) {
      this.triggerSnegurochkaMagic(1.15);
      return;
    }

    const dir = Math.random() < 0.5 ? 1 : -1;
    const scale = clamp(Math.min(this.w, this.h) / 840, 0.8, 1.35);
    this.snegurochka = {
      dir,
      x: dir === 1 ? -120 : this.w + 120,
      speed: rand(64, 84),
      scale,
      walkPhase: 0,
      pauseTimer: rand(4.5, 8.5),
      pausing: 0,
      magicTimer: 0,
      puffCooldown: 0,
    };
  }

  triggerPenguinSlide(duration = 1.35) {
    if (!this.penguin) return;
    const p = this.penguin;
    p.slideTimer = duration;
    p.slideDuration = duration;
    p.pausing = 0;
    this.spawnSparkleBurst(p.x - p.dir * 20 * p.scale, this.h - 24 * p.scale, 12, '230, 245, 255');
  }

  summonPenguin() {
    if (this.penguin) {
      this.triggerPenguinSlide(1.35);
      return;
    }

    const dir = Math.random() < 0.5 ? 1 : -1;
    const scale = clamp(Math.min(this.w, this.h) / 840, 0.8, 1.32);
    this.penguin = {
      dir,
      x: dir === 1 ? -100 : this.w + 100,
      speed: rand(68, 90),
      scale,
      walkPhase: 0,
      pauseTimer: rand(4, 7.5),
      pausing: 0,
      slideTimer: 0,
      slideDuration: 1.35,
      puffCooldown: 0,
    };
  }

  triggerOwlSwoop() {
    if (!this.owl) return;
    const o = this.owl;
    o.swoopTimer = 1.1;
    this.spawnSparkleBurst(o.x, o.y, 16, '220, 240, 255');
  }

  summonOwl() {
    if (this.owl) {
      this.triggerOwlSwoop();
      return;
    }

    const dir = Math.random() < 0.5 ? 1 : -1;
    const scale = clamp(Math.min(this.w, this.h) / 860, 0.72, 1.2);
    const baseY = clamp(this.h * 0.105, 52, 118);
    this.owl = {
      dir,
      x: dir === 1 ? -140 : this.w + 140,
      baseY,
      y: baseY,
      speed: rand(120, 155),
      scale,
      flapPhase: 0,
      swoopTimer: 0,
      puffCooldown: 0,
    };
  }

  summonCameo(forcedType = null) {
    const type = forcedType || this.cameoTypes[this.cameoTypeIndex];
    this.cameoTypeIndex = (this.cameoTypeIndex + 1) % this.cameoTypes.length;
    const side = Math.random() < 0.5 ? 'left' : 'right';
    const scale = clamp(Math.min(this.w, this.h) / 840, 0.8, 1.35);

    this.cameo = {
      type,
      side,
      x: side === 'left' ? this.w * 0.11 : this.w * 0.89,
      scale,
      elapsed: 0,
      duration: CONFIG.cameoDisplayMs / 1000,
    };
  }

  update(dt, isFinale) {
    const dtMs = dt * 1000;

    if (!isFinale && !this.celebrationMode) {
      if (!this.sheep) {
        this.sheepTimerMs -= dtMs;
        if (this.sheepTimerMs <= 0) {
          this.summonSheep();
          this.sheepTimerMs = rand(CONFIG.sheepIntervalMinMs, CONFIG.sheepIntervalMaxMs);
        }
      }

      if (!this.dedMoroz) {
        this.dedMorozTimerMs -= dtMs;
        if (this.dedMorozTimerMs <= 0) {
          this.summonDedMoroz();
          this.dedMorozTimerMs = rand(CONFIG.dedMorozIntervalMinMs, CONFIG.dedMorozIntervalMaxMs);
        }
      }

      if (!this.snegurochka) {
        this.snegurochkaTimerMs -= dtMs;
        if (this.snegurochkaTimerMs <= 0) {
          this.summonSnegurochka();
          this.snegurochkaTimerMs = rand(
            CONFIG.snegurochkaIntervalMinMs,
            CONFIG.snegurochkaIntervalMaxMs
          );
        }
      }

      if (!this.penguin) {
        this.penguinTimerMs -= dtMs;
        if (this.penguinTimerMs <= 0) {
          this.summonPenguin();
          this.penguinTimerMs = rand(CONFIG.penguinIntervalMinMs, CONFIG.penguinIntervalMaxMs);
        }
      }

      if (!this.owl) {
        this.owlTimerMs -= dtMs;
        if (this.owlTimerMs <= 0) {
          this.summonOwl();
          this.owlTimerMs = rand(CONFIG.owlIntervalMinMs, CONFIG.owlIntervalMaxMs);
        }
      }

      if (!this.cameo) {
        this.cameoTimerMs -= dtMs;
        if (this.cameoTimerMs <= 0) {
          this.summonCameo();
          this.cameoTimerMs = rand(CONFIG.cameoIntervalMinMs, CONFIG.cameoIntervalMaxMs);
        }
      }
    }

    // Обновление барашка
    if (this.sheep) {
      const s = this.sheep;
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.blinking = !s.blinking;
        s.blinkTimer = s.blinking ? 0.14 : rand(2.2, 4.8);
      }

      if (s.jumpTimer > 0) {
        s.jumpTimer = Math.max(0, s.jumpTimer - dt);
      }

      if (this.finaleMode || this.celebrationMode) {
        // В финале и полночь барашек всегда приходит точно на левую позицию (36%)
        const targetX = this.w * 0.36;
        const dx = targetX - s.x;
        if (Math.abs(dx) > 4) {
          const step = Math.max(s.speed, 220) * dt;
          s.dir = dx > 0 ? 1 : -1;
          s.x += Math.sign(dx) * Math.min(Math.abs(dx), step);
          s.walkPhase += dt * 9.5;
          s.pausing = 0;
        } else {
          s.x = targetX;
          s.dir = 1;
          s.pausing = 1;
        }
      } else if (s.pausing > 0) {
        s.pausing -= dt;
      } else {
        s.x += s.dir * s.speed * dt;
        s.walkPhase += dt * 7.5;

        s.pauseTimer -= dt;
        if (s.pauseTimer <= 0 && s.x > this.w * 0.2 && s.x < this.w * 0.8) {
          // Автоматический весёлый прыжок вместо скучной остановки
          this.triggerSheepJump(0.7);
          s.pauseTimer = rand(5.5, 10.5);
        }

        s.puffCooldown -= dt;
        if (s.puffCooldown <= 0) {
          this.snowPuffs.push({
            x: s.x - s.dir * 22 * s.scale,
            y: this.h - 20 * s.scale,
            vx: -s.dir * rand(12, 28),
            vy: -rand(14, 30),
            r: rand(2.5, 5),
            alpha: 0.65,
            color: '255, 255, 255',
          });
          s.puffCooldown = 0.28;
        }
      }

      if (!this.finaleMode && ((s.dir === 1 && s.x > this.w + 150) || (s.dir === -1 && s.x < -150))) {
        if (this.celebrationMode) {
          s.dir *= -1;
          s.x = s.dir === 1 ? -110 : this.w + 110;
        } else {
          this.sheep = null;
        }
      }
    }

    // Обновление Деда Мороза (прогулка -> посадка в сани -> отъезд на санях)
    if (this.dedMoroz) {
      const d = this.dedMoroz;
      if (d.magicTimer > 0) {
        d.magicTimer = Math.max(0, d.magicTimer - dt);
      }

      if (this.finaleMode || this.celebrationMode) {
        // В финале и полночь Дед Мороз всегда приходит точно на правую позицию (64%)
        d.state = 'walking';
        d.sleighLift = 0;
        const targetX = this.w * 0.64;
        const dx = targetX - d.x;
        if (Math.abs(dx) > 4) {
          const step = Math.max(d.speed, 220) * dt;
          d.dir = dx > 0 ? 1 : -1;
          d.x += Math.sign(dx) * Math.min(Math.abs(dx), step);
          d.walkPhase += dt * 8.5;
          d.pausing = 0;
        } else {
          d.x = targetX;
          d.dir = -1;
          d.pausing = 1;
        }
      } else if (d.state === 'walking') {
        if (d.pausing > 0) {
          d.pausing -= dt;
        } else {
          d.x += d.dir * d.speed * dt;
          d.walkPhase += dt * 5.8;

          d.pauseTimer -= dt;
          if (d.pauseTimer <= 0 && d.x > this.w * 0.22 && d.x < this.w * 0.72) {
            // Автоматический взмах волшебным посохом вместо простой остановки
            this.triggerDedMorozMagic(1.15);
            d.pauseTimer = rand(6.5, 11.5);
          }

          d.puffCooldown -= dt;
          if (d.puffCooldown <= 0) {
            this.snowPuffs.push({
              x: d.x - d.dir * 16 * d.scale,
              y: this.h - 22 * d.scale,
              vx: -d.dir * rand(8, 20),
              vy: -rand(12, 26),
              r: rand(2, 4.2),
              alpha: 0.7,
              color: '255, 234, 175',
            });
            d.puffCooldown = 0.34;
          }
        }

        // Перед краем экрана садится в сани, если не идёт празднование полуночи
        const hitExitZone =
          (d.dir === 1 && d.x >= this.w * 0.76) ||
          (d.dir === -1 && d.x <= this.w * 0.24);
        if (!this.celebrationMode && hitExitZone) {
          d.state = 'boarding';
          d.boardingTimer = 0;
          d.pausing = 1.5;
        } else if (this.celebrationMode && ((d.dir === 1 && d.x > this.w + 150) || (d.dir === -1 && d.x < -150))) {
          d.dir *= -1;
          d.x = d.dir === 1 ? -130 : this.w + 130;
        }
      } else if (d.state === 'boarding') {
        d.boardingTimer += dt;
        if (d.boardingTimer >= d.boardingDuration) {
          d.state = 'sleigh';
          d.sleighSpeed = 130;
          d.sleighLift = 0;
          this.spawnSparkleBurst(d.x, this.h - 45 * d.scale, 18, '255, 234, 170');
        }
      } else if (d.state === 'sleigh') {
        d.sleighSpeed += 190 * dt;
        d.x += d.dir * d.sleighSpeed * dt;
        d.sleighLift += 44 * dt;

        d.puffCooldown -= dt;
        if (d.puffCooldown <= 0) {
          this.snowPuffs.push({
            x: d.x - d.dir * 52 * d.scale,
            y: this.h - (22 + d.sleighLift) * d.scale,
            vx: -d.dir * rand(25, 65),
            vy: rand(-18, 12),
            r: rand(2.5, 5.2),
            alpha: 0.9,
            color: Math.random() < 0.5 ? '255, 232, 163' : '165, 235, 255',
          });
          d.puffCooldown = 0.05;
        }

        if ((d.dir === 1 && d.x > this.w + 220) || (d.dir === -1 && d.x < -220)) {
          this.dedMoroz = null;
        }
      }
    }

    // Обновление Снегурочки
    if (this.snegurochka) {
      const sn = this.snegurochka;
      if (sn.magicTimer > 0) sn.magicTimer = Math.max(0, sn.magicTimer - dt);

      if (sn.pausing > 0) {
        sn.pausing -= dt;
      } else {
        sn.x += sn.dir * sn.speed * dt;
        sn.walkPhase += dt * 6.2;

        if (!sn.exiting) {
          sn.pauseTimer -= dt;
          if (sn.pauseTimer <= 0 && sn.x > this.w * 0.2 && sn.x < this.w * 0.8) {
            this.triggerSnegurochkaMagic(1.15);
            sn.pauseTimer = rand(6, 11);
          }
        }

        sn.puffCooldown -= dt;
        if (sn.puffCooldown <= 0) {
          this.snowPuffs.push({
            x: sn.x - sn.dir * 14 * sn.scale,
            y: this.h - 24 * sn.scale,
            vx: -sn.dir * rand(8, 18),
            vy: -rand(14, 28),
            r: rand(1.8, 3.8),
            alpha: 0.75,
            color: '195, 238, 255',
          });
          sn.puffCooldown = 0.3;
        }
      }

      if ((sn.dir === 1 && sn.x > this.w + 150) || (sn.dir === -1 && sn.x < -150)) {
        this.snegurochka = null;
      }
    }

    // Обновление пингвинёнка (переваливается и сам прокатывается на животике)
    if (this.penguin) {
      const p = this.penguin;
      if (p.slideTimer > 0) {
        p.slideTimer = Math.max(0, p.slideTimer - dt);
        const slideSpeed = p.speed * 2.25;
        p.x += p.dir * slideSpeed * dt;

        p.puffCooldown -= dt;
        if (p.puffCooldown <= 0) {
          this.snowPuffs.push({
            x: p.x - p.dir * 26 * p.scale,
            y: this.h - 18 * p.scale,
            vx: -p.dir * rand(22, 55),
            vy: -rand(16, 36),
            r: rand(2.5, 5.2),
            alpha: 0.85,
            color: '235, 245, 255',
          });
          p.puffCooldown = 0.06;
        }
      } else if (p.pausing > 0) {
        p.pausing -= dt;
      } else {
        p.x += p.dir * p.speed * dt;
        p.walkPhase += dt * 7.8;

        if (!p.exiting) {
          p.pauseTimer -= dt;
          if (p.pauseTimer <= 0 && p.x > this.w * 0.18 && p.x < this.w * 0.82) {
            this.triggerPenguinSlide(1.35);
            p.pauseTimer = rand(5.5, 10);
          }
        }
      }

      if ((p.dir === 1 && p.x > this.w + 150) || (p.dir === -1 && p.x < -150)) {
        this.penguin = null;
      }
    }

    // Обновление полярной совы в верхней части экрана
    if (this.owl) {
      const o = this.owl;
      o.flapPhase += dt * 7.2;
      if (o.swoopTimer > 0) o.swoopTimer = Math.max(0, o.swoopTimer - dt);
      const swoopOffset = o.swoopTimer > 0 ? Math.sin((1 - o.swoopTimer / 1.1) * Math.PI) * 28 : 0;
      o.x += o.dir * o.speed * dt;
      o.y = o.baseY + Math.sin(o.flapPhase * 0.45) * 14 + swoopOffset;

      o.puffCooldown -= dt;
      if (o.puffCooldown <= 0) {
        this.snowPuffs.push({
          x: o.x - o.dir * 32 * o.scale,
          y: o.y + rand(-10, 10),
          vx: -o.dir * rand(12, 28),
          vy: rand(-8, 12),
          r: rand(1.6, 3.2),
          alpha: 0.72,
          color: '220, 240, 255',
        });
        o.puffCooldown = 0.14;
      }

      if ((o.dir === 1 && o.x > this.w + 180) || (o.dir === -1 && o.x < -180)) {
        this.owl = null;
      }
    }

    if (this.cameo) {
      this.cameo.elapsed += dt;
      if (this.cameo.elapsed >= this.cameo.duration) {
        this.cameo = null;
      }
    }

    if (this.finaleTree) {
      this.finaleTree.elapsed += dt;
      if (this.finaleTree.exiting) {
        this.finaleTree.exitElapsed += dt;
        if (this.finaleTree.exitElapsed >= 1.0) {
          this.finaleTree = null;
        }
      }
    }

    for (let i = this.snowPuffs.length - 1; i >= 0; i--) {
      const p = this.snowPuffs[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      p.alpha -= 1.35 * dt;
      if (p.alpha <= 0) this.snowPuffs.splice(i, 1);
    }

    if (this.celebrationMode) {
      if (this.confetti.length < 75 && Math.random() < 0.35) {
        this.spawnConfetti(4);
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += (c.vx + Math.sin(c.y * 0.02) * 20) * dt;
        c.y += c.vy * dt;
        c.rot += c.vRot * dt;
        if (c.y > this.h + 20) {
          this.confetti.splice(i, 1);
        }
      }
    }
  }

  draw(ctx, timeSec, isFinale) {
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.65);
      ctx.restore();
    }

    if (!isFinale && this.cameo) {
      this.drawCameo(ctx, timeSec);
    }

    if (this.finaleTree) {
      this.drawFinaleTree(ctx, timeSec);
    }

    for (const p of this.snowPuffs) {
      ctx.fillStyle = `rgba(${p.color || '255, 255, 255'}, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.owl) {
      this.drawOwl(ctx, timeSec);
    }

    if (this.snegurochka) {
      this.drawSnegurochka(ctx, timeSec);
    }

    if (this.dedMoroz) {
      if (this.dedMoroz.state === 'sleigh') {
        this.drawDedMorozSleigh(ctx, timeSec);
      } else {
        this.drawWalkingDedMoroz(ctx, timeSec);
      }
    }

    if (this.penguin) {
      this.drawPenguin(ctx, timeSec);
    }

    if (this.sheep) {
      this.drawSheep(ctx, timeSec);
    }
  }

  drawContactShadow(ctx, x, y, rx, ry, alpha = 0.45) {
    const grad = ctx.createRadialGradient(x, y, rx * 0.1, x, y, rx);
    grad.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawShadedCircle(ctx, x, y, r, lightColor, midColor, darkColor) {
    const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    grad.addColorStop(0, lightColor);
    grad.addColorStop(0.65, midColor);
    grad.addColorStop(1, darkColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEye(ctx, x, y, r, blinking) {
    if (blinking) {
      ctx.strokeStyle = '#2d211d';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y + 1, r * 0.85, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = '#1e1614';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - r * 0.28, y - r * 0.28, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + r * 0.25, y + r * 0.25, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  drawStar(ctx, cx, cy, spikes, outerR, innerR, color, glowColor = null) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = color;
    if (glowColor) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 16;
    }
    ctx.fill();
    ctx.restore();
  }

  drawSheep(ctx, timeSec) {
    const s = this.sheep;
    const isPaused = s.pausing > 0;
    const jumpProgress = s.jumpTimer > 0 ? 1 - s.jumpTimer / s.jumpDuration : 0;
    const jumpArc = s.jumpTimer > 0 ? Math.sin(jumpProgress * Math.PI) * 58 : 0;

    let bounce = 0;
    if (s.jumpTimer > 0) {
      bounce = jumpArc;
    } else if (this.celebrationMode) {
      bounce = Math.abs(Math.sin(timeSec * 8.5)) * 18;
    } else if (!isPaused) {
      bounce = Math.abs(Math.sin(s.walkPhase)) * 7;
    }

    const groundY = this.h - 14 * s.scale;
    const shadowScale = clamp(1 - bounce / 120, 0.55, 1);

    this.drawContactShadow(
      ctx,
      s.x,
      groundY,
      54 * s.scale * shadowScale,
      11 * s.scale * shadowScale,
      0.45 * shadowScale
    );

    const sprite = this.sprites.sheep;
    if (sprite.ready) {
      if (this.useRiggedSheep && !this.sheepRig) {
        this.sheepRig = this.buildSheepRig(sprite.img);
      }

      const img = sprite.img;
      const drawH = 148 * s.scale;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      const ox = -drawW * 0.5;
      const oy = -drawH + 6 * s.scale;

      if (this.useRiggedSheep && this.sheepRig) {
        const rig = this.sheepRig;
        const sx = drawW / rig.iw;
        const sy = drawH / rig.ih;
        const tilt = s.jumpTimer > 0
          ? Math.sin(jumpProgress * Math.PI * 2) * -0.1
          : isPaused
            ? Math.sin(timeSec * 2.8) * 0.02
            : Math.sin(s.walkPhase) * 0.025;
        const squash = s.jumpTimer > 0
          ? 1 + Math.sin(jumpProgress * Math.PI) * 0.05
          : isPaused
            ? 1 + Math.sin(timeSec * 3.5) * 0.015
            : 1 + Math.abs(Math.sin(s.walkPhase)) * 0.02;

        ctx.save();
        ctx.translate(s.x, groundY - bounce * s.scale);
        ctx.scale(s.dir, 1);
        ctx.rotate(tilt);
        ctx.scale(1 / Math.sqrt(squash), squash);

        // Сначала рисуем 4 подвижные ножки (за мягким краем шерсти корпуса)
        for (const leg of rig.legs) {
          let angle = 0;
          let lift = 0;
          if (s.jumpTimer > 0) {
            angle = (leg.isFront ? -0.36 : 0.36) * Math.sin(jumpProgress * Math.PI);
          } else if (this.celebrationMode) {
            angle = (leg.isFront ? -0.3 : 0.3) * Math.abs(Math.sin(timeSec * 8.5));
          } else if (!isPaused) {
            angle = Math.sin(s.walkPhase + leg.phase) * 0.34;
            lift = Math.max(0, -Math.cos(s.walkPhase + leg.phase)) * 6 * s.scale;
          }

          ctx.save();
          ctx.translate(ox + leg.px * sx, oy + leg.py * sy - lift);
          ctx.rotate(angle);
          ctx.drawImage(
            leg.canvas,
            (leg.sx - leg.px) * sx,
            (leg.sy - leg.py) * sy,
            leg.sw * sx,
            leg.sh * sy
          );
          ctx.restore();
        }

        // Сверху рисуем корпус барашка
        ctx.drawImage(rig.body, ox, oy, drawW, drawH);
        ctx.restore();
        return;
      }

      const tilt = s.jumpTimer > 0
        ? Math.sin(jumpProgress * Math.PI * 2) * -0.12
        : isPaused
          ? Math.sin(timeSec * 2.8) * 0.025
          : Math.sin(s.walkPhase) * 0.045;
      const squash = s.jumpTimer > 0
        ? 1 + Math.sin(jumpProgress * Math.PI) * 0.06
        : isPaused
          ? 1 + Math.sin(timeSec * 3.5) * 0.015
          : 1 + Math.abs(Math.sin(s.walkPhase)) * 0.03;

      ctx.save();
      ctx.translate(s.x, groundY - bounce * s.scale);
      ctx.scale(s.dir, 1);
      ctx.rotate(tilt);
      ctx.scale(1 / Math.sqrt(squash), squash);
      ctx.drawImage(img, ox, oy, drawW, drawH);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(s.x, groundY - bounce * s.scale);
    ctx.scale(s.dir * s.scale, s.scale);
    if (s.jumpTimer > 0) {
      ctx.rotate(Math.sin(jumpProgress * Math.PI * 2) * -0.1);
    }

    const legSwing = s.jumpTimer > 0
      ? -18
      : isPaused
        ? 0
        : Math.sin(s.walkPhase) * 12;
    const legs = [
      { x: -22, swing: legSwing, back: true },
      { x: 18, swing: -legSwing, back: true },
      { x: -13, swing: -legSwing, back: false },
      { x: 26, swing: legSwing, back: false },
    ];
    for (const leg of legs) {
      ctx.save();
      ctx.translate(leg.x, -22);
      ctx.rotate((leg.swing * Math.PI) / 180);
      const legGrad = ctx.createLinearGradient(-5, 0, 5, 24);
      legGrad.addColorStop(0, leg.back ? '#735a4b' : '#967866');
      legGrad.addColorStop(1, leg.back ? '#42322b' : '#574238');
      ctx.fillStyle = legGrad;
      ctx.beginPath();
      ctx.roundRect(-5.5, 0, 11, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#2a201d';
      ctx.beginPath();
      ctx.roundRect(-6, 17, 12, 7, 3.5);
      ctx.fill();
      ctx.restore();
    }

    const tailWag = Math.sin(timeSec * 8) * 3;
    this.drawShadedCircle(ctx, -44, -44 + tailWag, 11, '#fffdf8', '#f0e2ca', '#cab292');

    const woolPuffs = [
      { x: -28, y: -42, r: 19 },
      { x: -12, y: -53, r: 22 },
      { x: 11, y: -52, r: 21 },
      { x: 28, y: -41, r: 19 },
      { x: -16, y: -30, r: 19 },
      { x: 9, y: -29, r: 20 },
      { x: 24, y: -32, r: 17 },
      { x: 0, y: -42, r: 24 },
    ];
    for (const p of woolPuffs) {
      this.drawShadedCircle(ctx, p.x, p.y, p.r, '#fffdf8', '#f2e4cc', '#cbb392');
    }

    const scarfWave = Math.sin(timeSec * 4 + s.walkPhase * 0.4) * 2.5;
    const scarfGrad = ctx.createLinearGradient(12, -52, 38, -32);
    scarfGrad.addColorStop(0, '#e64249');
    scarfGrad.addColorStop(1, '#9e1c24');
    ctx.fillStyle = scarfGrad;
    ctx.beginPath();
    ctx.roundRect(14, -50, 24, 14, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(13, -40, 11, 20 + scarfWave * 0.4, 5);
    ctx.fill();
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(14, -27, 9, 3);

    ctx.save();
    ctx.translate(36, -50);
    const headBob = isPaused ? Math.sin(timeSec * 3.5) * 0.045 : Math.sin(s.walkPhase * 0.5) * 0.045;
    ctx.rotate(headBob);

    ctx.save();
    ctx.translate(-14, 2);
    ctx.rotate(-0.45);
    ctx.fillStyle = '#8b6e5e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eab1b1';
    ctx.beginPath();
    ctx.ellipse(0, 1, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const faceGrad = ctx.createRadialGradient(-2, -3, 3, 2, 2, 22);
    faceGrad.addColorStop(0, '#fff4e3');
    faceGrad.addColorStop(0.7, '#f2d8bc');
    faceGrad.addColorStop(1, '#cfa984');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(2, 2, 20, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawShadedCircle(ctx, 2, -13, 8, '#fffdf8', '#f2e4cc', '#cbb392');
    this.drawShadedCircle(ctx, -6, -11, 7, '#fffdf8', '#f2e4cc', '#cbb392');

    ctx.strokeStyle = '#d9a95b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-5, -12, 7.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    const hatGrad = ctx.createLinearGradient(-12, -35, 16, -8);
    hatGrad.addColorStop(0, '#ef4750');
    hatGrad.addColorStop(1, '#a61c24');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.moveTo(-13, -12);
    ctx.quadraticCurveTo(0, -38, 17, -23);
    ctx.lineTo(12, -10);
    ctx.closePath();
    ctx.fill();

    this.drawShadedCircle(ctx, 18, -23, 6.5, '#ffffff', '#edf2f8', '#c6d2e2');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-15, -15, 29, 8, 4);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 125, 140, 0.5)';
    ctx.beginPath();
    ctx.ellipse(5, 8, 5.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawEye(ctx, 8, -1, 4.2, s.blinking);

    ctx.fillStyle = '#e57c85';
    ctx.beginPath();
    ctx.ellipse(18, 4, 3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b4a3e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(15, 6.5, 3.5, 0.1, Math.PI * 0.85);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  drawSleighGeometry(ctx) {
    // Полозья саней (золотые)
    ctx.strokeStyle = '#f5c756';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-64, -4);
    ctx.lineTo(54, -4);
    ctx.quadraticCurveTo(78, -6, 76, -24);
    ctx.stroke();

    // Стойки полозьев
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-38, -4);
    ctx.lineTo(-34, -22);
    ctx.moveTo(28, -4);
    ctx.lineTo(24, -22);
    ctx.stroke();

    // Корпус саней (красный с золотой каймой)
    const bodyGrad = ctx.createLinearGradient(-56, -54, 48, -16);
    bodyGrad.addColorStop(0, '#e3323e');
    bodyGrad.addColorStop(1, '#8c121b');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-58, -56);
    ctx.quadraticCurveTo(-48, -20, -28, -18);
    ctx.lineTo(38, -18);
    ctx.quadraticCurveTo(60, -20, 62, -40);
    ctx.quadraticCurveTo(42, -38, 28, -32);
    ctx.lineTo(-16, -32);
    ctx.quadraticCurveTo(-36, -34, -58, -56);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffd978';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  drawDedMorozHeadAndCoat(ctx, timeSec, d, isPaused, seated = false) {
    // Мешок с подарками
    const sackGrad = ctx.createRadialGradient(-28, -58, 4, -24, -52, 26);
    sackGrad.addColorStop(0, '#d6454d');
    sackGrad.addColorStop(1, '#78171e');
    ctx.fillStyle = sackGrad;
    ctx.beginPath();
    ctx.ellipse(-25, -52, 19, 25, -0.2, 0, Math.PI * 2);
    ctx.fill();

    const leftWave = isPaused ? Math.sin(timeSec * 5.2) * 0.32 : Math.sin(d.walkPhase) * 0.14;
    ctx.save();
    ctx.translate(-26, -86);
    ctx.rotate(-0.4 + leftWave);
    ctx.fillStyle = '#c92632';
    ctx.beginPath();
    ctx.roundRect(-22, -7, 24, 14, 7);
    ctx.fill();
    this.drawShadedCircle(ctx, -22, 0, 7.5, '#ffffff', '#eef3f8', '#c8d4e3');
    this.drawShadedCircle(ctx, -29, -2, 7.5, '#ff5c66', '#d42632', '#8f131b');
    ctx.restore();

    const coatGrad = ctx.createLinearGradient(-34, -104, 34, -8);
    coatGrad.addColorStop(0, '#e6333f');
    coatGrad.addColorStop(0.55, '#c21f2b');
    coatGrad.addColorStop(1, '#7a1018');
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.moveTo(-24, -102);
    ctx.lineTo(24, -102);
    ctx.quadraticCurveTo(38, -50, 36, seated ? -22 : -10);
    ctx.lineTo(-36, seated ? -22 : -10);
    ctx.quadraticCurveTo(-38, -50, -24, -102);
    ctx.closePath();
    ctx.fill();

    if (!seated) {
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-34, -20);
      ctx.lineTo(34, -20);
      ctx.stroke();

      ctx.fillStyle = '#f8fbff';
      ctx.beginPath();
      ctx.roundRect(-40, -16, 80, 12, 6);
      ctx.fill();
    }

    ctx.fillStyle = '#f8fbff';
    ctx.beginPath();
    ctx.roundRect(-6, -100, 12, seated ? 76 : 86, 5);
    ctx.fill();

    ctx.fillStyle = '#f2be49';
    ctx.beginPath();
    ctx.roundRect(-29, -64, 58, 9, 4);
    ctx.fill();

    // Правая рука с посохом
    const staffLift = d.magicTimer > 0 ? Math.sin((1 - d.magicTimer / 1.1) * Math.PI) * -0.22 : 0;
    ctx.save();
    ctx.translate(22, -82);
    ctx.rotate(staffLift);

    ctx.fillStyle = '#c92632';
    ctx.beginPath();
    ctx.roundRect(0, -6, 18, 14, 7);
    ctx.fill();
    this.drawShadedCircle(ctx, 16, 1, 7, '#ffffff', '#eef3f8', '#c8d4e3');
    this.drawShadedCircle(ctx, 21, 1, 7.5, '#ff5c66', '#d42632', '#8f131b');

    const staffGrad = ctx.createLinearGradient(21, -70, 25, 80);
    staffGrad.addColorStop(0, '#ffe89c');
    staffGrad.addColorStop(0.5, '#c79338');
    staffGrad.addColorStop(1, '#7a5418');
    ctx.strokeStyle = staffGrad;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(23, -60);
    ctx.lineTo(23, seated ? 56 : 78);
    ctx.stroke();

    const staffGlow = (d.magicTimer > 0 ? 1.25 : 0.85) + 0.2 * Math.sin(timeSec * 4.5);
    this.drawStar(ctx, 23, -66, 6, 13 * staffGlow, 5.5 * staffGlow, '#fff2b8', '#8ce8ff');
    ctx.restore();

    // Голова и лицо
    this.drawShadedCircle(ctx, 0, -118, 18, '#fff0e0', '#f5cfb3', '#d4a382');

    const beardPuffs = [
      { x: 0, y: -96, r: 15 },
      { x: -12, y: -102, r: 11 },
      { x: 12, y: -102, r: 11 },
      { x: -8, y: -88, r: 11 },
      { x: 8, y: -88, r: 11 },
      { x: 0, y: -82, r: 10 },
    ];
    for (const bp of beardPuffs) {
      this.drawShadedCircle(ctx, bp.x, bp.y, bp.r, '#ffffff', '#edf3fa', '#c8d6e6');
    }

    this.drawShadedCircle(ctx, -6, -108, 6.5, '#ffffff', '#f2f6fb', '#d5e0ec');
    this.drawShadedCircle(ctx, 6, -108, 6.5, '#ffffff', '#f2f6fb', '#d5e0ec');

    ctx.fillStyle = 'rgba(255, 110, 120, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-9, -113, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -113, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    this.drawShadedCircle(ctx, 0, -113, 4.2, '#ff9aa2', '#e85b66', '#b5313c');

    this.drawEye(ctx, -6.5, -120, 2.8, false);
    this.drawEye(ctx, 6.5, -120, 2.8, false);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -125);
    ctx.lineTo(-3, -126);
    ctx.moveTo(3, -126);
    ctx.lineTo(10, -125);
    ctx.stroke();

    const hatGrad = ctx.createLinearGradient(-18, -152, 18, -128);
    hatGrad.addColorStop(0, '#ef434e');
    hatGrad.addColorStop(1, '#9c1822');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.arc(0, -128, 19, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-21, -133, 42, 10, 5);
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const sp of this.sparkles) {
      const a = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * sp.speed + sp.phase));
      ctx.fillStyle = `rgba(255, 238, 170, ${a})`;
      ctx.beginPath();
      ctx.arc(sp.rx * 90, sp.ry * 155, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawWalkingDedMoroz(ctx, timeSec) {
    const d = this.dedMoroz;
    const isPaused = d.pausing > 0;
    const stepBounce = isPaused ? 0 : Math.abs(Math.sin(d.walkPhase)) * 5;
    const groundY = this.h - 14 * d.scale;

    this.drawContactShadow(ctx, d.x, groundY, 52 * d.scale, 12 * d.scale, 0.48);

    // Если идёт посадка в сани — плавно выезжают сани сбоку и Дед Мороз запрыгивает
    let hopIntoSleigh = 0;
    let sleighSlide = 0;
    if (d.state === 'boarding') {
      const p = clamp(d.boardingTimer / d.boardingDuration, 0, 1);
      sleighSlide = (1 - easeOutBack(Math.min(1, p * 1.4))) * -160;
      hopIntoSleigh = p > 0.4 ? Math.sin(((p - 0.4) / 0.6) * Math.PI) * 28 : 0;
    }

    ctx.save();
    ctx.translate(d.x, groundY - (stepBounce + hopIntoSleigh) * d.scale);
    ctx.scale(d.dir * d.scale, d.scale);

    // Сани подъезжают в фазе boarding
    if (d.state === 'boarding') {
      ctx.save();
      ctx.translate(sleighSlide, hopIntoSleigh);
      this.drawSleighGeometry(ctx);
      ctx.restore();
    }

    const dmSprite = this.sprites.dedMoroz;
    if (dmSprite.ready) {
      if (!this.dedMorozRig) {
        this.dedMorozRig = this.buildDedMorozRig(dmSprite.img);
      }

      const img = dmSprite.img;
      const drawH = 188;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      const ox = -drawW * 0.5;
      const oy = -drawH + 6;
      const sway = isPaused ? Math.sin(timeSec * 2.2) * 0.02 : Math.sin(d.walkPhase) * 0.032;
      const staffRaise = d.magicTimer > 0 ? Math.sin((1 - d.magicTimer / 1.1) * Math.PI) * -0.09 : 0;

      ctx.save();
      ctx.rotate(sway + staffRaise);

      if (this.dedMorozRig) {
        const rig = this.dedMorozRig;
        const sx = drawW / rig.iw;
        const sy = drawH / rig.ih;

        // Подвижные сапожки под шубой Деда Мороза
        for (const leg of rig.legs) {
          let angle = 0;
          let lift = 0;
          if (!isPaused) {
            angle = Math.sin(d.walkPhase + leg.phase) * 0.26;
            lift = Math.max(0, -Math.cos(d.walkPhase + leg.phase)) * 5;
          }

          ctx.save();
          ctx.translate(ox + leg.px * sx, oy + leg.py * sy - lift);
          ctx.rotate(angle);
          ctx.drawImage(
            leg.canvas,
            (leg.sx - leg.px) * sx,
            (leg.sy - leg.py) * sy,
            leg.sw * sx,
            leg.sh * sy
          );
          ctx.restore();
        }

        ctx.drawImage(rig.body, ox, oy, drawW, drawH);
      } else {
        ctx.drawImage(img, ox, oy, drawW, drawH);
      }

      // Магическое сияние на звезде посоха
      const glowStrength = (d.magicTimer > 0 ? 0.85 : 0.32) + 0.12 * Math.sin(timeSec * 4.5);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const starX = drawW * 0.365;
      const starY = -drawH * 0.87;
      const starR = d.magicTimer > 0 ? 48 : 26;
      const sg = ctx.createRadialGradient(starX, starY, 2, starX, starY, starR);
      sg.addColorStop(0, `rgba(255, 248, 210, ${glowStrength})`);
      sg.addColorStop(0.45, `rgba(145, 228, 255, ${glowStrength * 0.5})`);
      sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(starX, starY, starR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
      ctx.restore();
      return;
    }

    // Шагающие валенки
    const bootSwing = isPaused ? 0 : Math.sin(d.walkPhase) * 10;
    [
      { x: -12, swing: bootSwing },
      { x: 12, swing: -bootSwing },
    ].forEach((b) => {
      ctx.save();
      ctx.translate(b.x, -16);
      ctx.rotate((b.swing * Math.PI) / 180);
      ctx.fillStyle = '#2b2424';
      ctx.beginPath();
      ctx.roundRect(-8, 0, 16, 16, 6);
      ctx.fill();
      ctx.restore();
    });

    this.drawDedMorozHeadAndCoat(ctx, timeSec, d, isPaused, false);

    ctx.restore();
  }

  drawDedMorozSleigh(ctx, timeSec) {
    const d = this.dedMoroz;
    const groundY = this.h - 14 * d.scale;
    const bob = Math.sin(timeSec * 5) * 4;
    const liftY = groundY - (d.sleighLift + bob) * d.scale;

    const shadowAlpha = clamp(0.45 - d.sleighLift / 220, 0.08, 0.45);
    this.drawContactShadow(ctx, d.x, groundY, 72 * d.scale, 13 * d.scale, shadowAlpha);

    ctx.save();
    ctx.translate(d.x, liftY);
    ctx.scale(d.dir * d.scale, d.scale);
    ctx.rotate(-0.07); // лёгкий взлёт носа саней вверх

    // Сидящий Дед Мороз внутри саней
    ctx.save();
    const dmSprite = this.sprites.dedMoroz;
    if (dmSprite.ready) {
      const img = dmSprite.img;
      const drawH = 152;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      ctx.beginPath();
      ctx.rect(-90, -210, 180, 186);
      ctx.clip();
      ctx.drawImage(img, -drawW * 0.48, -drawH - 6, drawW, drawH);
    } else {
      ctx.translate(-2, 8);
      this.drawDedMorozHeadAndCoat(ctx, timeSec, d, true, true);
    }
    ctx.restore();

    // Корпус и полозья саней поверх нижней части шубы
    this.drawSleighGeometry(ctx);

    ctx.restore();
  }

  drawSnegurochka(ctx, timeSec) {
    const sn = this.snegurochka;
    const sprite = this.sprites.snegurochka;
    if (!sprite.ready) return;

    if (!this.snegurochkaRig) {
      this.snegurochkaRig = this.buildSnegurochkaRig(sprite.img);
    }

    const isPaused = sn.pausing > 0;
    const stepBounce = isPaused ? 0 : Math.abs(Math.sin(sn.walkPhase)) * 4.5;
    const groundY = this.h - 14 * sn.scale;
    this.drawContactShadow(ctx, sn.x, groundY, 44 * sn.scale, 11 * sn.scale, 0.44);

    const img = sprite.img;
    const drawH = 186 * sn.scale;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const ox = -drawW * 0.5;
    const oy = -drawH + 6 * sn.scale;
    const sway = sn.magicTimer > 0
      ? Math.sin((1 - sn.magicTimer / 1.15) * Math.PI * 2) * 0.08
      : isPaused
        ? Math.sin(timeSec * 2.2) * 0.02
        : Math.sin(sn.walkPhase) * 0.025;

    ctx.save();
    ctx.translate(sn.x, groundY - stepBounce * sn.scale);
    ctx.scale(sn.dir, 1);
    ctx.rotate(sway);

    if (this.snegurochkaRig) {
      const rig = this.snegurochkaRig;
      const sx = drawW / rig.iw;
      const sy = drawH / rig.ih;

      for (const leg of rig.legs) {
        let angle = 0;
        let lift = 0;
        if (!isPaused) {
          angle = Math.sin(sn.walkPhase + leg.phase) * 0.11;
          lift = Math.max(0, -Math.cos(sn.walkPhase + leg.phase)) * 3.5 * sn.scale;
        }
        ctx.save();
        ctx.translate(ox + leg.px * sx, oy + leg.py * sy - lift);
        ctx.rotate(angle);
        ctx.drawImage(
          leg.canvas,
          (leg.sx - leg.px) * sx,
          (leg.sy - leg.py) * sy,
          leg.sw * sx,
          leg.sh * sy
        );
        ctx.restore();
      }
      ctx.drawImage(rig.body, ox, oy, drawW, drawH);
    } else {
      ctx.drawImage(img, ox, oy, drawW, drawH);
    }

    if (sn.magicTimer > 0) {
      const ga = Math.sin((1 - sn.magicTimer / 1.15) * Math.PI) * 0.42;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(0, -drawH * 0.55, 6, 0, -drawH * 0.55, drawW * 1.1);
      g.addColorStop(0, `rgba(195, 240, 255, ${ga})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.55, drawW * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  drawPenguin(ctx, timeSec) {
    const p = this.penguin;
    const sprite = this.sprites.penguin;
    if (!sprite.ready) return;

    if (!this.penguinRig) {
      this.penguinRig = this.buildPenguinRig(sprite.img);
    }

    const isSliding = p.slideTimer > 0;
    const slideProgress = isSliding ? 1 - p.slideTimer / p.slideDuration : 0;
    // Плавный наклон на животик, скольжение и подъём обратно
    const slideBlend = isSliding
      ? slideProgress < 0.16
        ? slideProgress / 0.16
        : slideProgress > 0.84
          ? (1 - slideProgress) / 0.16
          : 1
      : 0;
    const waddleBounce = isSliding ? 0 : Math.abs(Math.sin(p.walkPhase)) * 5;
    const groundY = this.h - 14 * p.scale;

    this.drawContactShadow(
      ctx,
      p.x,
      groundY,
      (40 + slideBlend * 22) * p.scale,
      10 * p.scale,
      0.44
    );

    const img = sprite.img;
    const drawH = 128 * p.scale;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const ox = -drawW * 0.5;
    const oy = -drawH + 6 * p.scale;
    const waddleRoll = isSliding
      ? slideBlend * 1.16
      : Math.sin(p.walkPhase) * 0.11;
    const slideDrop = slideBlend * 26 * p.scale;

    ctx.save();
    ctx.translate(p.x, groundY - (waddleBounce * p.scale) - (slideBlend * 22 * p.scale));
    ctx.scale(p.dir, 1);
    ctx.translate(0, slideDrop);
    ctx.rotate(waddleRoll);

    if (this.penguinRig && !isSliding) {
      const rig = this.penguinRig;
      const sx = drawW / rig.iw;
      const sy = drawH / rig.ih;

      for (const leg of rig.legs) {
        const angle = Math.sin(p.walkPhase + leg.phase) * 0.25;
        const lift = Math.max(0, -Math.cos(p.walkPhase + leg.phase)) * 4 * p.scale;
        ctx.save();
        ctx.translate(ox + leg.px * sx, oy + leg.py * sy - lift);
        ctx.rotate(angle);
        ctx.drawImage(
          leg.canvas,
          (leg.sx - leg.px) * sx,
          (leg.sy - leg.py) * sy,
          leg.sw * sx,
          leg.sh * sy
        );
        ctx.restore();
      }
      ctx.drawImage(rig.body, ox, oy, drawW, drawH);
    } else {
      ctx.drawImage(img, ox, oy, drawW, drawH);
    }

    ctx.restore();
  }

  drawOwl(ctx, timeSec) {
    const o = this.owl;
    const sprite = this.sprites.owl;
    if (!sprite.ready) return;

    if (!this.owlRig) {
      this.owlRig = this.buildOwlRig(sprite.img);
    }

    const img = sprite.img;
    const drawW = 165 * o.scale;
    const drawH = drawW * (img.naturalHeight / img.naturalWidth);
    const ox = -drawW * 0.5;
    const oy = -drawH * 0.5;
    const wingAngle = Math.sin(o.flapPhase) * 0.38;
    const bodyBob = -Math.sin(o.flapPhase) * 5 * o.scale;
    const pitch = Math.cos(o.flapPhase) * 0.04 + (o.swoopTimer > 0 ? 0.08 : 0);

    ctx.save();
    ctx.translate(o.x, o.y + bodyBob);
    ctx.scale(o.dir, 1);
    ctx.rotate(pitch);

    if (this.owlRig) {
      const rig = this.owlRig;
      const sx = drawW / rig.iw;
      const sy = drawH / rig.ih;

      // Настоящие взмахи обоих крыльев вокруг плеч (без сплющивания головы и тела)
      for (const wing of rig.wings) {
        const angle = wing.isRight ? -wingAngle : wingAngle;
        ctx.save();
        ctx.translate(ox + wing.px * sx, oy + wing.py * sy);
        ctx.rotate(angle);
        ctx.drawImage(
          wing.canvas,
          (wing.sx - wing.px) * sx,
          (wing.sy - wing.py) * sy,
          wing.sw * sx,
          wing.sh * sy
        );
        ctx.restore();
      }

      ctx.drawImage(rig.body, ox, oy, drawW, drawH);
    } else {
      ctx.drawImage(img, ox, oy, drawW, drawH);
    }

    ctx.restore();
  }

  drawFinaleTree(ctx, timeSec) {
    const t = this.finaleTree;
    const scale = clamp(Math.min(this.w, this.h) / 840, 0.8, 1.35);
    let progress = 1;
    if (t.exiting) {
      progress = clamp(1 - t.exitElapsed / 1.0, 0, 1);
    } else if (t.elapsed < 1.0) {
      progress = easeOutBack(t.elapsed / 1.0);
    }

    const slideOffset = (1 - progress) * 230;
    const baseY = this.h - 12 * scale + slideOffset;

    ctx.save();
    ctx.translate(this.w * 0.5, baseY);
    ctx.scale(scale, scale);
    this.drawMiniTree(ctx, timeSec);
    ctx.restore();
  }

  drawCameo(ctx, timeSec) {
    const c = this.cameo;
    const enterDur = 1.0;
    const exitDur = 1.0;
    let progress = 1;
    if (c.elapsed < enterDur) {
      progress = easeOutBack(c.elapsed / enterDur);
    } else if (c.elapsed > c.duration - exitDur) {
      progress = clamp((c.duration - c.elapsed) / exitDur, 0, 1);
    }

    const slideOffset = (1 - progress) * 230;
    const baseY = this.h - 12 * c.scale + slideOffset;

    ctx.save();
    ctx.translate(c.x, baseY);
    ctx.scale(c.scale, c.scale);

    if (c.type === 'tree') {
      this.drawMiniTree(ctx, timeSec);
    } else {
      this.drawSnowman(ctx, timeSec);
    }
    ctx.restore();
  }

  drawMiniTree(ctx, timeSec) {
    this.drawContactShadow(ctx, 0, 0, 48, 11, 0.44);

    const sprite = this.sprites.tree;
    if (sprite.ready) {
      const img = sprite.img;
      const drawH = 172;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);

      ctx.save();
      ctx.rotate(Math.sin(timeSec * 1.4) * 0.018);
      ctx.drawImage(img, -drawW * 0.5, -drawH + 6, drawW, drawH);

      // Живое мерцание звезды и огоньков на ёлке
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const starPulse = 0.28 + 0.16 * Math.sin(timeSec * 3.4);
      const starG = ctx.createRadialGradient(0, -drawH * 0.91, 2, 0, -drawH * 0.91, 28);
      starG.addColorStop(0, `rgba(255, 240, 170, ${starPulse})`);
      starG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = starG;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.91, 28, 0, Math.PI * 2);
      ctx.fill();

      const treeLights = [
        { x: -14, y: -drawH * 0.62 },
        { x: 12, y: -drawH * 0.56 },
        { x: -20, y: -drawH * 0.42 },
        { x: 18, y: -drawH * 0.38 },
        { x: 0, y: -drawH * 0.48 },
      ];
      treeLights.forEach((l, i) => {
        const a = 0.18 + 0.35 * (0.5 + 0.5 * Math.sin(timeSec * 3.8 + i * 1.1));
        const lg = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, 13);
        lg.addColorStop(0, `rgba(255, 232, 150, ${a})`);
        lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(l.x, l.y, 13, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      ctx.restore();
      return;
    }

    ctx.save();
    ctx.rotate(Math.sin(timeSec * 1.4) * 0.018);

    const potGrad = ctx.createLinearGradient(-22, -30, 22, 0);
    potGrad.addColorStop(0, '#c27b52');
    potGrad.addColorStop(0.5, '#a05a36');
    potGrad.addColorStop(1, '#6b371e');
    ctx.fillStyle = potGrad;
    ctx.beginPath();
    ctx.moveTo(-22, -28);
    ctx.lineTo(22, -28);
    ctx.lineTo(17, 0);
    ctx.lineTo(-17, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d6333d';
    ctx.fillRect(-20, -21, 40, 6);
    ctx.beginPath();
    ctx.ellipse(-6, -18, 7, 4.5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(6, -18, 7, 4.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6b72';
    ctx.beginPath();
    ctx.arc(0, -18, 3.2, 0, Math.PI * 2);
    ctx.fill();

    const tiers = [
      { yTop: -145, yBot: -95, hw: 24 },
      { yTop: -115, yBot: -65, hw: 36 },
      { yTop: -86, yBot: -38, hw: 47 },
      { yTop: -58, yBot: -26, hw: 55 },
    ];
    for (const t of tiers) {
      const grad = ctx.createLinearGradient(-t.hw, t.yTop, t.hw, t.yBot);
      grad.addColorStop(0, '#368a57');
      grad.addColorStop(0.5, '#1f5e39');
      grad.addColorStop(1, '#103620');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, t.yTop);
      ctx.quadraticCurveTo(t.hw * 0.65, (t.yTop + t.yBot) * 0.55, t.hw, t.yBot);
      ctx.quadraticCurveTo(0, t.yBot + 11, -t.hw, t.yBot);
      ctx.quadraticCurveTo(-t.hw * 0.65, (t.yTop + t.yBot) * 0.55, 0, t.yTop);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(225, 244, 255, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-t.hw * 0.85, t.yBot - 2);
      ctx.quadraticCurveTo(0, t.yBot + 9, t.hw * 0.85, t.yBot - 2);
      ctx.stroke();
    }

    const ornaments = [
      { x: -12, y: -102, c: '#ff4d5a', d: '#9c1722' },
      { x: 14, y: -92, c: '#ffd966', d: '#b88214' },
      { x: -22, y: -70, c: '#ffd966', d: '#b88214' },
      { x: 4, y: -75, c: '#ff4d5a', d: '#9c1722' },
      { x: 25, y: -64, c: '#5cd6c8', d: '#1d756b' },
      { x: -28, y: -42, c: '#ff4d5a', d: '#9c1722' },
      { x: -2, y: -45, c: '#ffd966', d: '#b88214' },
      { x: 28, y: -38, c: '#ff4d5a', d: '#9c1722' },
    ];
    for (const o of ornaments) {
      this.drawShadedCircle(ctx, o.x, o.y, 5.5, '#ffffff', o.c, o.d);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lights = [
      { x: -6, y: -118 },
      { x: 9, y: -108 },
      { x: -16, y: -84 },
      { x: 16, y: -78 },
      { x: -14, y: -56 },
      { x: 14, y: -52 },
      { x: -34, y: -32 },
      { x: 0, y: -34 },
      { x: 34, y: -30 },
    ];
    lights.forEach((l, i) => {
      const a = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(timeSec * 4.2 + i * 0.9));
      const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, 13);
      g.addColorStop(0, `rgba(255, 234, 150, ${a})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, 13, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    const starPulse = 0.85 + 0.15 * Math.sin(timeSec * 3.5);
    this.drawStar(ctx, 0, -150, 5, 13 * starPulse, 5.8 * starPulse, '#ffe378', '#ffd24c');

    ctx.restore();
  }

  drawSnowman(ctx, timeSec) {
    this.drawContactShadow(ctx, 0, 0, 44, 11, 0.44);

    const wobble = Math.sin(timeSec * 2.1) * 0.032;

    const sprite = this.sprites.snowman;
    if (sprite.ready) {
      if (!this.snowmanRig) {
        this.snowmanRig = this.buildSnowmanRig(sprite.img);
      }

      const img = sprite.img;
      const drawH = 160;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      const ox = -drawW * 0.5;
      const oy = -drawH + 6;
      const bob = Math.abs(Math.sin(timeSec * 3.0)) * 3.5;

      ctx.save();
      ctx.translate(0, -bob);
      ctx.rotate(wobble * 1.3);

      if (this.snowmanRig) {
        const rig = this.snowmanRig;
        const sx = drawW / rig.iw;
        const sy = drawH / rig.ih;

        // Подвижные ручки-веточки за краем снежного кома
        for (const arm of rig.arms) {
          const angle = arm.isRight
            ? Math.sin(timeSec * 5.2) * 0.32
            : -Math.sin(timeSec * 2.6 + 0.7) * 0.14;

          ctx.save();
          ctx.translate(ox + arm.px * sx, oy + arm.py * sy);
          ctx.rotate(angle);
          ctx.drawImage(
            arm.canvas,
            (arm.sx - arm.px) * sx,
            (arm.sy - arm.py) * sy,
            arm.sw * sx,
            arm.sh * sy
          );
          ctx.restore();
        }

        ctx.drawImage(rig.body, ox, oy, drawW, drawH);
      } else {
        ctx.drawImage(img, ox, oy, drawW, drawH);
      }

      ctx.restore();
      return;
    }

    const wave = Math.sin(timeSec * 4.8) * 0.28;

    ctx.save();
    ctx.rotate(wobble);

    ctx.save();
    ctx.translate(24, -68);
    ctx.rotate(-0.45 + wave);
    ctx.strokeStyle = '#6b462e';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(24, -18);
    ctx.moveTo(15, -11);
    ctx.lineTo(22, -23);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#6b462e';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -68);
    ctx.lineTo(-44, -54);
    ctx.moveTo(-36, -60);
    ctx.lineTo(-45, -66);
    ctx.stroke();

    this.drawShadedCircle(ctx, 0, -32, 34, '#ffffff', '#e8f3ff', '#b9d4ee');
    this.drawShadedCircle(ctx, 0, -76, 25, '#ffffff', '#e8f3ff', '#b9d4ee');
    this.drawShadedCircle(ctx, 0, -114, 19, '#ffffff', '#eef6ff', '#c2daf2');

    const scarfGrad = ctx.createLinearGradient(-18, -98, 18, -86);
    scarfGrad.addColorStop(0, '#e64249');
    scarfGrad.addColorStop(1, '#a61c24');
    ctx.fillStyle = scarfGrad;
    ctx.beginPath();
    ctx.roundRect(-19, -98, 38, 11, 5.5);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(7, -91, 10, 22, 4.5);
    ctx.fill();
    ctx.fillStyle = '#fff3dc';
    ctx.fillRect(7, -76, 10, 3.5);
    ctx.fillRect(-10, -98, 4, 11);
    ctx.fillRect(4, -98, 4, 11);

    [-76, -62, -40].forEach((py) => {
      this.drawShadedCircle(ctx, 0, py, 3.2, '#5a647a', '#262b38', '#11141c');
    });

    ctx.fillStyle = 'rgba(255, 130, 145, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-10, -110, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -110, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawEye(ctx, -6.5, -118, 2.9, false);
    this.drawEye(ctx, 6.5, -118, 2.9, false);

    ctx.fillStyle = '#252a36';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * 3.5, -106 + Math.abs(i) * -0.7, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const carrotGrad = ctx.createLinearGradient(0, -116, 18, -111);
    carrotGrad.addColorStop(0, '#ff9838');
    carrotGrad.addColorStop(1, '#d94f14');
    ctx.fillStyle = carrotGrad;
    ctx.beginPath();
    ctx.moveTo(0, -116);
    ctx.lineTo(17, -112);
    ctx.lineTo(0, -109);
    ctx.closePath();
    ctx.fill();

    const hatGrad = ctx.createLinearGradient(-16, -150, 16, -124);
    hatGrad.addColorStop(0, '#3e5485');
    hatGrad.addColorStop(1, '#1e2a4a');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.arc(0, -124, 18, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c3d66';
    ctx.beginPath();
    ctx.roundRect(-19, -128, 38, 8, 4);
    ctx.fill();
    this.drawShadedCircle(ctx, 0, -145, 7, '#ffffff', '#edf2f8', '#c0cfe0');

    ctx.restore();
  }
}

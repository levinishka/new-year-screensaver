import { CONFIG } from '../config.js';
import { CozyRoomScene } from './cozyRoom.js';
import { WinterNightScene } from './winterNight.js';
import { LightsGarlandsScene } from './lightsGarlands.js';
import { FireworksCityScene } from './fireworksCity.js';
import { CozyWindowScene } from './cozyWindow.js';
import { CitySquareScene } from './citySquare.js';
import { WinterTrainScene } from './winterTrain.js';
import { IceRinkScene } from './iceRink.js';
import { MountainChaletScene } from './mountainChalet.js';
import { SparklersCandlesScene } from './sparklersCandles.js';

export class SceneManager {
  constructor(onSceneChange) {
    this.fireworksScene = new FireworksCityScene();
    this.scenes = [
      new CozyRoomScene(),
      new WinterNightScene(),
      new LightsGarlandsScene(),
      this.fireworksScene,
      new CozyWindowScene(),
      new CitySquareScene(),
      new WinterTrainScene(),
      new IceRinkScene(),
      new MountainChaletScene(),
      new SparklersCandlesScene(),
    ];
    this.fireworksIndex = this.scenes.indexOf(this.fireworksScene);
    this.currentIndex = 0;
    this.nextIndex = null;
    this.transitionElapsed = 0;
    this.sceneElapsed = 0;
    this.onSceneChange = onSceneChange;

    // Буфер для плавного кроссфейда между сценами
    this.offscreen = document.createElement('canvas');
    this.offCtx = this.offscreen.getContext('2d');
  }

  resize(w, h, dpr) {
    this.offscreen.width = Math.max(1, Math.floor(w * dpr));
    this.offscreen.height = Math.max(1, Math.floor(h * dpr));
    this.offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const s of this.scenes) {
      s.resize(w, h);
    }
  }

  getCurrentSceneName() {
    return this.scenes[this.currentIndex].name;
  }

  nextScene(targetIndex = null) {
    if (this.nextIndex !== null) return;
    const candidate =
      targetIndex !== null ? targetIndex : (this.currentIndex + 1) % this.scenes.length;
    if (candidate === this.currentIndex) return;
    this.nextIndex = candidate;
    this.transitionElapsed = 0;
    this.sceneElapsed = 0;
  }

  setCelebrationMode(enabled) {
    this.fireworksScene.setCelebrationMode(enabled);
    if (enabled && this.currentIndex !== this.fireworksIndex) {
      this.nextScene(this.fireworksIndex);
    }
  }

  update(dt, timeSec) {
    const dtMs = dt * 1000;
    this.sceneElapsed += dtMs;

    this.scenes[this.currentIndex].update(dt, timeSec);
    if (this.nextIndex !== null) {
      this.scenes[this.nextIndex].update(dt, timeSec);
      this.transitionElapsed += dtMs;
      if (this.transitionElapsed >= CONFIG.sceneTransitionMs) {
        this.currentIndex = this.nextIndex;
        this.nextIndex = null;
        this.transitionElapsed = 0;
        if (this.onSceneChange) {
          this.onSceneChange(this.getCurrentSceneName());
        }
      }
    } else if (this.sceneElapsed >= CONFIG.sceneDurationMs) {
      this.nextScene();
    }
  }

  draw(ctx, w, h, timeSec) {
    this.scenes[this.currentIndex].draw(ctx, timeSec);

    if (this.nextIndex !== null) {
      const alpha = Math.min(1, this.transitionElapsed / CONFIG.sceneTransitionMs);
      this.offCtx.clearRect(0, 0, w, h);
      this.scenes[this.nextIndex].draw(this.offCtx, timeSec);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.offscreen, 0, 0);
      ctx.restore();
    }
  }
}

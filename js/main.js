import { AudioEngine } from './audio.js';
import { CharactersLayer } from './characters.js';
import { CountdownController } from './countdown.js';
import { SceneManager } from './scenes/sceneManager.js';
import { WishManager } from './wishes.js';

const bgCanvas = document.getElementById('bg-canvas');
const overlayCanvas = document.getElementById('overlay-canvas');
const bgCtx = bgCanvas.getContext('2d');
const overlayCtx = overlayCanvas.getContext('2d');

const startOverlay = document.getElementById('start-overlay');
const startBtn = document.getElementById('start-btn');
const hudControls = document.getElementById('hud-controls');
const scenePill = document.getElementById('scene-pill');
const btnMute = document.getElementById('btn-mute');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnHelp = document.getElementById('btn-help');
const helpModal = document.getElementById('help-modal');
const helpClose = document.getElementById('help-close');

const audio = new AudioEngine();
const sceneManager = new SceneManager((name) => {
  scenePill.textContent = name;
});
const characters = new CharactersLayer();
const wishManager = new WishManager(
  document.getElementById('wish-card'),
  document.getElementById('wish-text')
);
const countdown = new CountdownController({
  audio,
  sceneManager,
  characters,
  wishManager,
});

let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

function resize() {
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  for (const canvas of [bgCanvas, overlayCanvas]) {
    canvas.width = Math.max(1, Math.floor(viewW * dpr));
    canvas.height = Math.max(1, Math.floor(viewH * dpr));
  }
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  sceneManager.resize(viewW, viewH, dpr);
  characters.resize(viewW, viewH);
}

window.addEventListener('resize', resize);
resize();

// Автоскрытие курсора и HUD при бездействии
let idleTimer = null;
function wakeUI() {
  document.body.classList.remove('cursor-hidden');
  hudControls.classList.remove('hud-hidden');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (helpModal.classList.contains('hidden')) {
      document.body.classList.add('cursor-hidden');
      hudControls.classList.add('hud-hidden');
    }
  }, 3000);
}

window.addEventListener('mousemove', wakeUI);
window.addEventListener('mousedown', wakeUI);
wakeUI();

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    // Полноэкранный режим может быть заблокирован политикой браузера
  }
}

function updateMuteIcon() {
  btnMute.textContent = audio.isMuted() ? '🔇' : '🔊';
}

startBtn.addEventListener('click', async () => {
  await audio.unlock();
  startOverlay.classList.add('hidden');
  setTimeout(() => {
    startOverlay.style.display = 'none';
  }, 600);
  await toggleFullscreen();
  wishManager.init();
});

btnMute.addEventListener('click', async () => {
  await audio.unlock();
  audio.toggleMute();
  updateMuteIcon();
});

btnFullscreen.addEventListener('click', toggleFullscreen);

function toggleHelp(forceState = null) {
  const show = forceState !== null ? forceState : helpModal.classList.contains('hidden');
  helpModal.classList.toggle('hidden', !show);
  if (show) wakeUI();
}

btnHelp.addEventListener('click', () => toggleHelp(true));
helpClose.addEventListener('click', () => toggleHelp(false));
helpModal.addEventListener('click', (e) => {
  if (e.target === helpModal) toggleHelp(false);
});

window.addEventListener('keydown', async (e) => {
  const key = e.key.toLowerCase();
  if (key === 't' || key === 'е') {
    await audio.unlock();
    countdown.toggleTestFinale();
  } else if (key === 'n' || key === 'т') {
    sceneManager.nextScene();
    scenePill.textContent = sceneManager.getCurrentSceneName();
  } else if (key === 's' || key === 'ы') {
    characters.summonSheep();
  } else if (key === 'd' || key === 'в') {
    characters.summonDedMoroz();
  } else if (key === 'c' || key === 'с') {
    characters.summonSnegurochka();
  } else if (key === 'p' || key === 'з') {
    characters.summonPenguin();
  } else if (key === 'o' || key === 'щ') {
    characters.summonOwl();
  } else if (key === 'g' || key === 'п') {
    characters.summonCameo();
  } else if (key === 'w' || key === 'ц') {
    wishManager.showNextWishNow();
  } else if (key === 'm' || key === 'ь') {
    await audio.unlock();
    audio.toggleMute();
    updateMuteIcon();
  } else if (key === 'f' || key === 'а') {
    toggleFullscreen();
  } else if (key === 'h' || key === 'р') {
    toggleHelp();
  } else if (e.key === 'Escape') {
    if (!helpModal.classList.contains('hidden')) {
      toggleHelp(false);
    } else {
      countdown.stopTestFinale();
    }
  }
});

// Главный цикл 60 FPS
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  const timeSec = ts / 1000;

  countdown.update();
  const isFinale = countdown.isFinale();

  sceneManager.update(dt, timeSec);
  characters.update(dt, isFinale);

  bgCtx.clearRect(0, 0, viewW, viewH);
  sceneManager.draw(bgCtx, viewW, viewH, timeSec);

  overlayCtx.clearRect(0, 0, viewW, viewH);
  characters.draw(overlayCtx, timeSec, isFinale);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

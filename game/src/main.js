// Boot: one canvas, one scene at a time (title, run, end), and the shots the screenshots are taken
// from. Space, click or ArrowUp jumps, ArrowDown ducks, P pauses, R restarts.
import { Run } from './run.js';
import { Sound } from './sound.js';
import { drawTitle, drawEnd } from './screens.js';
import { drawShot, shotFor } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const sound = new Sound();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1');

const run = new Run(seed);
let scene = 'title';
let paused = false;
let duckHeld = false;
let best = 0;
let last = performance.now();

if (params.get('selftest')) {
  selfTest();
} else if (shot) {
  document.body.classList.add('shot');
  const posed = shotFor(shot, seed);
  scene = posed.kind;
  drawShot(ctx, posed);
  if (params.get('export') === 'jpeg') {
    // The screenshot export: the game hands out a JPEG of its own canvas, so a capture is the
    // game's real render rather than a crop of a page.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const quality = Number(params.get('q') ?? '0.86');
      const url = canvas.toDataURL('image/jpeg', quality);
      document.body.innerHTML = '<pre id="export">' + url + '</pre>';
      document.title = 'exported';
    }));
  } else {
    loop(() => drawShot(ctx, posed), () => false);
  }
} else {
  startTitle();
}

function startTitle() {
  scene = 'title';
  run.reset(seed);
  run.farmer.gap = 250;
  run.turkey.stride = 1.2;
}

function startRun() {
  sound.open();
  run.reset(seed + Math.floor(Math.random() * 1000));
  scene = 'run';
  paused = false;
  sound.jump();
}

function handleAction() {
  if (scene === 'title' || (scene === 'caught') || (scene === 'escaped')) {
    startRun();
    return;
  }
  if (scene === 'run') {
    run.jump();
    sound.jump();
  }
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowUp') {
    event.preventDefault();
    handleAction();
  } else if (event.code === 'ArrowDown') {
    event.preventDefault();
    duckHeld = true;
    run.duck(true);
  } else if (event.code === 'KeyP' && scene === 'run') {
    paused = !paused;
  } else if (event.code === 'KeyR') {
    startRun();
  } else if (event.code === 'KeyM') {
    sound.toggle();
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'ArrowDown') {
    duckHeld = false;
    run.duck(false);
  }
});

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  handleAction();
});

// A headless check that the run really simulates: it steps the world for a few seconds, jumping
// now and then, and reports the frames and the outcome in the page title.
function selfTest() {
  const probe = new Run(3);
  let frames = 0;
  let errors = 0;
  try {
    for (let i = 0; i < 360; i++) {
      if (i % 45 === 0) probe.jump();
      probe.update(1 / 60);
      probe.draw(ctx);
      frames++;
    }
  } catch (error) {
    errors += 1;
    document.title = `selftest failed: ${error && error.message}`;
  }
  if (errors === 0) {
    document.title = `selftest ok frames=${frames} meters=${Math.floor(probe.meters)} lives=${probe.lives} state=${probe.state} corn=${probe.corn}`;
  }
  document.body.classList.add('shot');
}

function frame() {
  const now = performance.now();
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (scene === 'title') {
    drawTitle(ctx, run, best);
    return;
  }
  if (scene === 'run') {
    if (!paused) {
      const wasState = run.state;
      run.update(dt);
      if (wasState === 'run' && run.state !== 'run') {
        best = Math.max(best, Math.round(run.score));
        if (run.state === 'caught') sound.caught();
        else sound.escaped();
      }
      scene = run.state === 'run' ? 'run' : run.state;
      run.draw(ctx);
    } else {
      run.draw(ctx);
      ctx.fillStyle = 'rgba(20, 10, 8, .55)';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = '#ffe6bd';
      ctx.textAlign = 'center';
      ctx.font = '900 56px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText('PAUSED', 640, 340);
      ctx.font = '600 20px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = 'rgba(246, 231, 200, .75)';
      ctx.fillText('P to carry on, R to start again', 640, 386);
      ctx.textAlign = 'left';
    }
    return;
  }
  drawEnd(ctx, run);
}

function loop(render, done) {
  render();
  if (!done()) requestAnimationFrame(() => loop(render, done));
}

if (!shot) {
  requestAnimationFrame(function tick() {
    frame();
    requestAnimationFrame(tick);
  });
}

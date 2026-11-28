// The three poses the entry's screenshots are taken from, so a shot is a real render of the game
// in a fixed state: the title, a run in play, and the end card.
import { Run } from './run.js';
import { Hazard } from './hazards.js';
import { GROUND_Y, stageFor } from './stage.js';
import { drawTitle, drawEnd } from './screens.js';

function placeHazards(run, specs) {
  run.hazards = specs.map(([kind, x]) => new Hazard(kind, x, run.speed));
}

export function poseTitle() {
  const run = new Run(11);
  run.farmer.gap = 250;
  run.turkey.stride = 1.2;
  return { kind: 'title', run };
}

export function posePlay() {
  const run = new Run(4);
  run.meters = 318;
  run.cam = 318 * 40;
  run.speed = 540;
  run.stage = stageFor(run.meters);
  run.score = 4820;
  run.corn = 27;
  run.lives = 2;
  run.combo = 3;
  run.comboTimer = 1.4;
  run.farmer.gap = 176;
  run.turkey.y = GROUND_Y - 92;
  run.turkey.onGround = false;
  run.turkey.vy = -120;
  run.turkey.flapping = 0.7;
  run.turkey.invulnerable = 0;
  placeHazards(run, [
    ['knife', 528],
    ['pan', 792],
    ['oven', 1010],
    ['crate', 1180],
  ]);
  run.hazards[0].spin = 0.32;
  run.hazards[1].phase = 0.6;
  run.hazards[2].phase = 1.1;
  run.kernels = [
    { x: 402, y: GROUND_Y - 46, spin: 0.4, taken: false },
    { x: 444, y: GROUND_Y - 46, spin: 1.1, taken: false },
    { x: 486, y: GROUND_Y - 92, spin: 2.0, taken: false },
    { x: 640, y: GROUND_Y - 150, spin: 0.8, taken: false },
    { x: 886, y: GROUND_Y - 46, spin: 1.4, taken: false },
  ];
  return { kind: 'play', run };
}

export function poseKitchen() {
  const run = new Run(9);
  run.meters = 712;
  run.cam = 712 * 40;
  run.speed = 720;
  run.stage = stageFor(run.meters);
  run.score = 9140;
  run.corn = 48;
  run.lives = 1;
  run.combo = 0;
  run.farmer.gap = 205;
  run.turkey.y = GROUND_Y;
  run.turkey.onGround = true;
  run.turkey.ducking = true;
  run.turkey.stride = 3.1;
  placeHazards(run, [
    ['pan', 486],
    ['knife', 700],
    ['oven', 906],
    ['knife', 1150],
  ]);
  run.hazards[0].phase = 1.4;
  run.hazards[1].spin = 0.22;
  run.hazards[3].spin = -0.3;
  run.kernels = [
    { x: 560, y: GROUND_Y - 44, spin: 0.3, taken: false },
    { x: 604, y: GROUND_Y - 44, spin: 1.2, taken: false },
    { x: 830, y: GROUND_Y - 120, spin: 0.6, taken: false },
    { x: 1040, y: GROUND_Y - 44, spin: 2.1, taken: false },
  ];
  return { kind: 'play', run };
}

export function poseEnd(kind = 'caught') {
  const run = new Run(4);
  run.meters = kind === 'escaped' ? 1000 : 742;
  run.cam = run.meters * 40;
  run.speed = 640;
  run.stage = stageFor(run.meters);
  run.score = kind === 'escaped' ? 12840 : 9310;
  run.corn = kind === 'escaped' ? 64 : 41;
  run.lives = kind === 'escaped' ? 1 : 0;
  run.best = 9310;
  run.state = kind;
  run.farmer.gap = kind === 'escaped' ? 420 : 96;
  run.turkey.stride = 2.4;
  return { kind: 'end', run };
}

export function drawShot(ctx, shot) {
  if (shot.kind === 'title') drawTitle(ctx, shot.run, 9310);
  else if (shot.kind === 'play') shot.run.draw(ctx);
  else drawEnd(ctx, shot.run);
}

export function shotFor(name, seed) {
  if (name === 'start' || name === 'title') return poseTitle();
  if (name === 'kitchen') return poseKitchen();
  if (name === 'end') return poseEnd(seed % 2 === 0 ? 'escaped' : 'caught');
  return posePlay();
}

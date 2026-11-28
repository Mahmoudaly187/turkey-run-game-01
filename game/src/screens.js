// The two screens that bookend a run: the title, and the end card for caught or escaped.
import { drawSky, drawMidground, drawGround, drawProps } from './scenery.js';
import { STAGES } from './stage.js';

function vignette(ctx, strength = 0.55) {
  const g = ctx.createRadialGradient(640, 340, 260, 640, 360, 820);
  g.addColorStop(0, 'rgba(20, 10, 8, 0)');
  g.addColorStop(1, `rgba(20, 10, 8, ${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(28, 14, 10, .72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 214, 160, .22)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawTitle(ctx, run, best) {
  const stage = STAGES[0];
  drawSky(ctx, 120, stage);
  drawMidground(ctx, 120, stage);
  drawGround(ctx, 120, stage);
  drawProps(ctx, 120, stage);

  // The chase, staged on the right: the turkey is ahead, the farmer is gaining on it.
  ctx.save();
  ctx.translate(600, 0);
  run.farmer.draw(ctx);
  run.turkey.draw(ctx, stage);
  ctx.restore();

  // A scrim on the left keeps the copy legible over the farm.
  const scrim = ctx.createLinearGradient(0, 0, 820, 0);
  scrim.addColorStop(0, 'rgba(24, 12, 8, .88)');
  scrim.addColorStop(0.55, 'rgba(24, 12, 8, .62)');
  scrim.addColorStop(1, 'rgba(24, 12, 8, 0)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, 860, 720);
  vignette(ctx, 0.45);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(255, 236, 200, .8)';
  ctx.font = '700 21px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('A THANKSGIVING ESCAPE  ·  THREE STAGES  ·  1000 M', 72, 104);

  ctx.fillStyle = '#ffe9c4';
  ctx.font = '900 104px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('TURKEY', 64, 208);
  ctx.fillStyle = '#e8603c';
  ctx.fillText('TROUBLE', 64, 306);

  ctx.fillStyle = 'rgba(255, 236, 200, .94)';
  ctx.font = '600 24px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Outrun the farmer. Snatch the corn.', 72, 354);
  ctx.fillText('Reach the gate before the oven gets you.', 72, 388);

  panel(ctx, 64, 420, 500, 166);
  const rows = [
    ['SPACE / CLICK', 'jump — hold it to flap further'],
    ['DOWN ARROW', 'duck under the swinging pans'],
    ['P / R', 'pause / restart the run'],
  ];
  rows.forEach((row, i) => {
    const y = 462 + i * 40;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f0b357';
    ctx.font = '700 17px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(row[0], 96, y);
    ctx.fillStyle = 'rgba(246, 231, 200, .84)';
    ctx.font = '500 17px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(row[1], 262, y);
  });

  const pulse = 0.62 + Math.sin(Date.now() / 320) * 0.38;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = 'rgba(255, 243, 214, .16)';
  ctx.beginPath();
  ctx.roundRect(64, 606, 500, 54, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = '800 26px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', 96, 642);
  ctx.globalAlpha = 1;

  if (best > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f0b357';
    ctx.font = '800 20px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`PERSONAL BEST ${best}`, 64, 700);
  }
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, run) {
  const escaped = run.state === 'escaped';
  const stage = run.stage;
  drawSky(ctx, run.cam, stage);
  drawMidground(ctx, run.cam, stage);
  drawGround(ctx, run.cam, stage);
  run.turkey.draw(ctx, stage);
  if (!escaped) run.farmer.draw(ctx);
  vignette(ctx, escaped ? 0.35 : 0.7);

  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#ffe6bd' : '#ffb28f';
  ctx.font = '900 96px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 210);

  ctx.fillStyle = 'rgba(255, 236, 200, .9)';
  ctx.font = '600 24px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(
    escaped
      ? 'You made the gate. Somebody else is Thanksgiving dinner this year.'
      : 'The farmer has you by the tail feathers. The oven is already warm.',
    640,
    258,
  );

  panel(ctx, 380, 300, 520, 236);
  const stats = [
    ['DISTANCE', `${Math.floor(run.meters)} m`],
    ['CORN GATHERED', String(run.corn)],
    ['SCORE', String(Math.round(run.score))],
    ['BEST', String(run.best)],
  ];
  stats.forEach((row, i) => {
    const y = 356 + i * 44;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(246, 231, 200, .7)';
    ctx.font = '700 19px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(row[0], 420, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f0b357';
    ctx.font = '800 24px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(row[1], 860, y);
  });

  ctx.textAlign = 'center';
  const pulse = 0.6 + Math.sin(Date.now() / 320) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff3d6';
  ctx.font = '800 28px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('PRESS SPACE TO RUN AGAIN', 640, 610);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255, 236, 200, .6)';
  ctx.font = '600 17px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Tip: hold jump to flap across the knives, and duck under the pans.', 640, 660);
  ctx.textAlign = 'left';
}

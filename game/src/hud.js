// The heads-up display: score, distance to the gate, lives, the stage, and the farmer's closeness.
import { stageProgress } from './stage.js';

function heart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#d6403f' : 'rgba(214, 64, 63, .22)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-12, -4, -8, -14, 0, -8);
  ctx.bezierCurveTo(8, -14, 12, -4, 0, 6);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, run) {
  // A soft dark band so the numbers read over any sky.
  const band = ctx.createLinearGradient(0, 0, 0, 128);
  band.addColorStop(0, 'rgba(28, 14, 10, .55)');
  band.addColorStop(1, 'rgba(28, 14, 10, 0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, 1280, 128);

  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f8e6c2';
  ctx.font = '700 15px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('SCORE', 48, 30);
  ctx.font = '800 34px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(String(Math.round(run.score)).padStart(5, '0'), 48, 50);

  ctx.font = '700 15px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = '#f8e6c2';
  ctx.fillText('DISTANCE', 250, 30);
  ctx.font = '800 34px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(`${Math.floor(run.meters)}m`, 250, 50);
  ctx.font = '600 14px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = 'rgba(248, 230, 194, .72)';
  ctx.fillText(`of ${1000}m to the gate`, 250, 88);

  // Stage name and progress.
  ctx.textAlign = 'center';
  ctx.font = '700 16px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = run.stage.accent;
  ctx.fillText(run.stage.name, 640, 30);
  const progress = Math.min(1, run.meters / 1000);
  ctx.fillStyle = 'rgba(248, 230, 194, .18)';
  ctx.beginPath();
  ctx.roundRect(500, 58, 280, 12, 6);
  ctx.fill();
  ctx.fillStyle = run.stage.accent;
  ctx.beginPath();
  ctx.roundRect(500, 58, Math.max(12, 280 * progress), 12, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(248, 230, 194, .8)';
  ctx.font = '600 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(progress >= 1 ? 'GATE REACHED' : `STAGE ${['I', 'II', 'III'][['farmyard', 'barn', 'kitchen'].indexOf(run.stage.id)]} · ${Math.round(stageProgress(run.meters) * 100)}%`, 640, 78);

  // Corn and lives.
  ctx.textAlign = 'right';
  ctx.font = '700 15px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = '#f8e6c2';
  ctx.fillText('CORN', 1064, 30);
  ctx.font = '800 34px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = '#f7d06a';
  ctx.fillText(String(run.corn), 1064, 50);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8e6c2';
  ctx.font = '700 15px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('LIVES', 1120, 30);
  for (let i = 0; i < 3; i++) heart(ctx, 1140 + i * 30, 70, i < run.lives);

  // The farmer's pressure: a warm edge that grows as he closes in.
  const danger = run.danger;
  if (danger > 0.35) {
    const edge = ctx.createRadialGradient(640, 380, 420, 640, 380, 800);
    edge.addColorStop(0, 'rgba(150, 20, 12, 0)');
    edge.addColorStop(1, `rgba(150, 20, 12, ${(danger - 0.35) * 0.9})`);
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, 1280, 720);
  }

  if (run.combo > 1) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd77a';
    ctx.font = '800 30px ui-sans-serif, system-ui, sans-serif';
    ctx.globalAlpha = 0.9;
    ctx.fillText(`x${run.combo} CORN COMBO`, 640, 140);
    ctx.globalAlpha = 1;
  }

  if (run.toast) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.max(0, Math.min(1, run.toast.life * 1.4));
    ctx.fillStyle = '#ffd0b0';
    ctx.font = '900 46px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(run.toast.text, 640, 210);
    ctx.globalAlpha = 1;
  }

  // A warning ribbon when the farmer is almost on top of the turkey.
  if (run.farmer.gap < 170) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(40, 8, 6, .55)';
    ctx.beginPath();
    ctx.roundRect(490, 610, 300, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#ffc0a2';
    ctx.font = '800 20px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('HE IS RIGHT BEHIND YOU', 640, 622);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// Everything behind the turkey: sky, sun, hills, barn and fence, then the ground it runs on.
// Only the possession of the scene moves; the painting never allocates per frame.
import { GROUND_Y, HORIZON_Y } from './stage.js';

function hill(ctx, baseY, amplitude, wavelength, offset, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y + 30);
  for (let x = 0; x <= 1280; x += 8) {
    const y = baseY - Math.sin((x + offset) / wavelength) * amplitude;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, HORIZON_Y + 30);
  ctx.closePath();
  ctx.fill();
}

function barn(ctx, x, y, scale, body, roof) {
  ctx.fillStyle = body;
  ctx.fillRect(x, y, 200 * scale, 130 * scale);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 18 * scale, y + 4);
  ctx.lineTo(x + 100 * scale, y - 62 * scale);
  ctx.lineTo(x + 218 * scale, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(30, 16, 12, .55)';
  ctx.fillRect(x + 74 * scale, y + 52 * scale, 52 * scale, 78 * scale);
  ctx.strokeStyle = 'rgba(255, 236, 200, .28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 74 * scale, y + 52 * scale);
  ctx.lineTo(x + 126 * scale, y + 130 * scale);
  ctx.moveTo(x + 126 * scale, y + 52 * scale);
  ctx.lineTo(x + 74 * scale, y + 130 * scale);
  ctx.stroke();
}

function fence(ctx, offset, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 6;
  const step = 46;
  const start = -((offset % step) + step) % step;
  for (let x = start; x < 1280; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, HORIZON_Y - 46);
    ctx.lineTo(x, HORIZON_Y + 8);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y - 34);
  ctx.lineTo(1280, HORIZON_Y - 34);
  ctx.moveTo(0, HORIZON_Y - 16);
  ctx.lineTo(1280, HORIZON_Y - 16);
  ctx.stroke();
}

export function drawSky(ctx, cam, stage) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, GROUND_Y + 8);

  ctx.fillStyle = stage.sun;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(1020, 168, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.arc(1020, 168, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  const glow = ctx.createLinearGradient(0, HORIZON_Y - 190, 0, HORIZON_Y + 10);
  glow.addColorStop(0, 'rgba(255, 236, 200, 0)');
  glow.addColorStop(1, 'rgba(255, 236, 200, .30)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, HORIZON_Y - 190, 1280, 200);

  hill(ctx, 452, 44, 210, cam * 0.06, stage.far);
  hill(ctx, 508, 28, 140, cam * 0.12, stage.near);
}

export function drawMidground(ctx, cam, stage) {
  const scroll = cam * 0.35;
  const first = -(scroll % 980);
  for (let i = 0; i < 3; i++) {
    barn(ctx, first + i * 980 + 120, 372, 0.72, stage.near, stage.far);
  }
  fence(ctx, scroll, 'rgba(58, 32, 24, .55)');
}

export function drawGround(ctx, cam, stage) {
  const floor = ctx.createLinearGradient(0, HORIZON_Y, 0, 720);
  floor.addColorStop(0, stage.groundTop);
  floor.addColorStop(0.22, stage.ground);
  floor.addColorStop(1, '#2b1712');
  ctx.fillStyle = floor;
  ctx.fillRect(0, HORIZON_Y, 1280, 720 - HORIZON_Y);
  ctx.fillStyle = 'rgba(255, 240, 214, .16)';
  ctx.fillRect(0, HORIZON_Y, 1280, 4);

  // Tracks and small stones in the lane the turkey runs in.
  const step = 120;
  const start = -((cam % step) + step) % step;
  for (let x = start; x < 1280; x += step) {
    ctx.fillStyle = 'rgba(255, 236, 200, .09)';
    ctx.fillRect(x, GROUND_Y + 26, step * 0.6, 7);
    ctx.fillRect(x + 30, GROUND_Y + 62, step * 0.4, 6);
    ctx.fillStyle = 'rgba(0, 0, 0, .10)';
    ctx.fillRect(x + 12, GROUND_Y - 8, step * 0.5, 5);
  }
}

export function drawProps(ctx, cam, stage) {
  const step = 640;
  const start = -((cam * 1.15 % step) + step) % step;
  for (let i = -1; i < 4; i++) {
    const x = start + i * step;
    const kind = (Math.round((cam * 1.15 - x) / step) + 8) % 3;
    if (kind === 0) {
      // A hay bale.
      ctx.fillStyle = '#c99a3f';
      ctx.beginPath();
      ctx.roundRect(x + 60, GROUND_Y - 56, 96, 56, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 84, 28, .55)';
      ctx.lineWidth = 4;
      for (let k = 1; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(x + 60, GROUND_Y - 56 + k * 14);
        ctx.lineTo(x + 156, GROUND_Y - 56 + k * 14);
        ctx.stroke();
      }
    } else if (kind === 1) {
      // Pumpkins.
      for (let p = 0; p < 2; p++) {
        const px = x + 120 + p * 58;
        const r = p === 0 ? 26 : 18;
        ctx.fillStyle = p === 0 ? '#d9762c' : '#e08a3a';
        ctx.beginPath();
        ctx.ellipse(px, GROUND_Y - r * 0.7, r, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120, 60, 20, .5)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px - r * 0.5, GROUND_Y - r * 1.15);
        ctx.quadraticCurveTo(px, GROUND_Y - r * 0.2, px - r * 0.5, GROUND_Y + r * 0.05);
        ctx.moveTo(px + r * 0.5, GROUND_Y - r * 1.15);
        ctx.quadraticCurveTo(px, GROUND_Y - r * 0.2, px + r * 0.5, GROUND_Y + r * 0.05);
        ctx.stroke();
        ctx.fillStyle = '#6f5a2a';
        ctx.fillRect(px - 3, GROUND_Y - r * 1.3, 6, 10);
      }
    } else {
      // A crow on the fence, watching.
      const cx = x + 200;
      ctx.fillStyle = '#2b2320';
      ctx.beginPath();
      ctx.ellipse(cx, GROUND_Y - 46, 12, 8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 9, GROUND_Y - 55, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a33c';
      ctx.beginPath();
      ctx.moveTo(cx + 13, GROUND_Y - 55);
      ctx.lineTo(cx + 19, GROUND_Y - 53);
      ctx.lineTo(cx + 13, GROUND_Y - 51);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2f2a';
      ctx.fillRect(cx - 12, GROUND_Y - 48, 4, 8);
      ctx.fillRect(cx + 4, GROUND_Y - 48, 4, 8);
    }
  }
}

export function drawLeaves(ctx, leaves) {
  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.spin);
    ctx.fillStyle = leaf.colour;
    ctx.globalAlpha = leaf.alpha;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

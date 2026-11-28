// The dangers between the turkey and the gate: carving knives and ovens to jump, hanging pans to
// duck, and hay crates. Each is drawn from shapes and carries the box that decides a hit.
import { GROUND_Y } from './stage.js';

const STEEL = '#cfd8e3';
const STEEL_DARK = '#8f9aa8';
const HANDLE = '#6b3f2a';
const OVEN = '#4c4a4d';
const OVEN_HOT = '#f08a3c';
const PAN = '#3b3b40';
const PAN_INNER = '#5c5c63';
const HAY = '#d9a94a';
const HAY_DARK = '#a97c2f';

export const HAZARD_KINDS = {
  knife: { width: 118, height: 96, from: 0.9, heightOffset: 70 },
  oven: { width: 96, height: 70, from: 0.9, heightOffset: 0 },
  crate: { width: 86, height: 62, from: 0.9, heightOffset: 0 },
  pan: { width: 96, height: 150, from: 1.6, heightOffset: 116 },
};

export class Hazard {
  constructor(kind, x, speed) {
    const spec = HAZARD_KINDS[kind];
    this.kind = kind;
    this.x = x;
    this.width = spec.width;
    this.height = spec.height;
    this.speed = speed;
    this.spin = 0;
    this.phase = 0;
    this.y = GROUND_Y - spec.height - 0;
    this.lift = spec.heightOffset;
    this.passed = false;
  }

  get box() {
    return {
      x: this.x - this.width / 2,
      y: GROUND_Y - this.lift - this.height,
      w: this.width,
      h: this.height,
    };
  }

  update(dt) {
    this.x -= this.speed * dt;
    this.spin += dt * (this.kind === 'knife' ? 4.5 : 2.2);
    this.phase += dt;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, GROUND_Y - this.lift);

    if (this.kind === 'knife') {
      ctx.translate(0, -46);
      ctx.rotate(this.spin);
      // A cleaver: a broad blade with a straight spine, a curved edge and a riveted handle.
      ctx.strokeStyle = 'rgba(38, 42, 50, .6)';
      ctx.lineWidth = 5;
      ctx.fillStyle = STEEL;
      ctx.beginPath();
      ctx.moveTo(-46, -22);
      ctx.lineTo(42, -30);
      ctx.quadraticCurveTo(58, -6, 40, 20);
      ctx.lineTo(-46, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = STEEL_DARK;
      ctx.beginPath();
      ctx.moveTo(-46, 16);
      ctx.quadraticCurveTo(6, 24, 40, 20);
      ctx.quadraticCurveTo(6, 12, -46, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, .6)';
      ctx.beginPath();
      ctx.moveTo(-40, -16);
      ctx.lineTo(36, -23);
      ctx.lineTo(36, -15);
      ctx.lineTo(-40, -9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = HANDLE;
      ctx.beginPath();
      ctx.roundRect(-84, -8, 40, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#c9a35f';
      ctx.beginPath();
      ctx.arc(-74, 2, 3, 0, Math.PI * 2);
      ctx.arc(-58, 2, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.kind === 'oven') {
      const glow = 0.62 + Math.sin(this.phase * 4) * 0.12;
      ctx.translate(0, -40);
      // Body.
      ctx.fillStyle = OVEN;
      ctx.beginPath();
      ctx.roundRect(-48, -40, 96, 82, 10);
      ctx.fill();
      // Knobs.
      ctx.fillStyle = '#2f2d30';
      for (let i = 0; i < 3; i++) ctx.fillRect(-34 + i * 26, -34, 16, 8);
      // Hot mouth.
      ctx.fillStyle = `rgba(240, 138, 60, ${glow})`;
      ctx.beginPath();
      ctx.roundRect(-34, -16, 68, 34, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 214, 150, .85)';
      ctx.beginPath();
      ctx.roundRect(-28, -10, 56, 6, 3);
      ctx.fill();
      // The open door, dropped forward.
      ctx.fillStyle = '#3b393c';
      ctx.beginPath();
      ctx.roundRect(-46, 22, 92, 16, 5);
      ctx.fill();
      ctx.strokeStyle = '#8f9aa8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-30, 30);
      ctx.lineTo(30, 30);
      ctx.stroke();
      // Heat coming off it.
      ctx.strokeStyle = `rgba(255, 190, 120, ${glow * 0.5})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-26 + i * 26, -46 - Math.sin(this.phase * 3 + i) * 4);
        ctx.quadraticCurveTo(-18 + i * 26, -60, -26 + i * 26, -72);
        ctx.stroke();
      }
    } else if (this.kind === 'crate') {
      ctx.translate(0, -30);
      ctx.fillStyle = HAY;
      ctx.beginPath();
      ctx.roundRect(-42, -30, 84, 60, 6);
      ctx.fill();
      ctx.strokeStyle = HAY_DARK;
      ctx.lineWidth = 4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-42, i * 18 - 6);
        ctx.lineTo(42, i * 18 - 14);
        ctx.stroke();
      }
      ctx.strokeStyle = '#8a6423';
      ctx.lineWidth = 5;
      ctx.strokeRect(-42, -30, 84, 60);
    } else if (this.kind === 'pan') {
      // A pan on a hook, swinging at head height: duck under it.
      const swing = Math.sin(this.phase * 3) * 0.12;
      ctx.save();
      // The beam it hangs from, so it reads as a hazard and not a floating pan.
      ctx.strokeStyle = '#c9b79c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -420);
      ctx.lineTo(0, -this.height - 6);
      ctx.stroke();
      ctx.fillStyle = '#6a4128';
      ctx.beginPath();
      ctx.roundRect(-14, -this.height - 16, 28, 18, 5);
      ctx.fill();
      ctx.save();
      ctx.translate(0, -this.height);
      ctx.strokeStyle = '#6d6d75';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 34);
      ctx.stroke();
      ctx.rotate(swing);
      ctx.fillStyle = PAN;
      ctx.beginPath();
      ctx.ellipse(0, 44, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAN_INNER;
      ctx.beginPath();
      ctx.ellipse(0, 40, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PAN;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(30, 44);
      ctx.lineTo(56, 34);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    ctx.restore();
  }
}

export function hazardPlan(rng, stage, meters) {
  const roll = rng();
  const hard = meters > 260;
  if (roll < (hard ? 0.34 : 0.46)) return 'knife';
  if (roll < (hard ? 0.6 : 0.74)) return 'oven';
  if (roll < 0.86) return 'pan';
  return 'crate';
}

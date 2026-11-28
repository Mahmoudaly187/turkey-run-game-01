// The farmer: he chases the turkey from behind, closes in when it is hit, and falls back when it
// eats. He is drawn with his pitchfork so the threat reads at a glance.
import { GROUND_Y } from './stage.js';

const DENIM = '#3f5d7a';
const DENIM_DARK = '#2f4659';
const SHIRT = '#c9553f';
const SKIN = '#e8b98d';
const STRAW = '#e0b25c';
const STRAW_DARK = '#b9893c';
const FORK = '#8a6a45';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 470;
    this.stride = 0;
    this.lunge = 0;
    this.dust = [];
  }

  get x() {
    return 300 - this.gap;
  }

  push(amount) {
    this.gap = Math.min(600, this.gap + amount);
  }

  close(amount) {
    this.gap = Math.max(0, this.gap - amount);
  }

  update(dt, speed, danger) {
    this.gap = Math.max(0, this.gap - (14 + speed * 0.02 + danger * 90) * dt);
    this.stride += dt * (9 + speed * 0.012);
    this.lunge = this.gap < 150 ? 1 : Math.max(0, this.lunge - dt * 2);
    if (this.gap < 260 && Math.random() < dt * 9) {
      this.dust.push({ x: this.x + 20, y: GROUND_Y - 6, r: 4 + Math.random() * 6, life: 0.7 });
    }
    for (const puff of this.dust) {
      puff.life -= dt;
      puff.r += dt * 16;
      puff.x -= speed * dt * 0.35;
    }
    this.dust = this.dust.filter((puff) => puff.life > 0);
  }

  draw(ctx) {
    for (const puff of this.dust) {
      ctx.fillStyle = `rgba(210, 180, 140, ${Math.max(0, puff.life) * 0.35})`;
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const x = this.x;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    ctx.scale(1.4, 1.4);

    ctx.fillStyle = 'rgba(24, 12, 8, .25)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 32, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const swing = Math.sin(this.stride) * 16;
    ctx.strokeStyle = DENIM_DARK;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + swing, -2);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - swing, -2);
    ctx.stroke();

    // Torso.
    ctx.fillStyle = DENIM;
    ctx.beginPath();
    ctx.roundRect(-20, -82, 40, 52, 10);
    ctx.fill();
    ctx.fillStyle = SHIRT;
    ctx.beginPath();
    ctx.roundRect(-18, -92, 36, 18, 8);
    ctx.fill();

    // Arm and pitchfork, thrust forward when he is close.
    const reach = 20 + this.lunge * 16;
    ctx.strokeStyle = SKIN;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(12, -80);
    ctx.lineTo(18 + reach * 0.4, -70);
    ctx.stroke();

    ctx.save();
    ctx.translate(18 + reach * 0.4, -70);
    ctx.rotate(-0.35 - this.lunge * 0.25);
    ctx.strokeStyle = FORK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(58, -26);
    ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(58, -26);
      ctx.lineTo(76, -34 + i * 7);
      ctx.stroke();
    }
    ctx.restore();

    // Head, hat and glare.
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.arc(0, -104, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = STRAW;
    ctx.beginPath();
    ctx.ellipse(0, -114, 27, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = STRAW_DARK;
    ctx.beginPath();
    ctx.roundRect(-14, -130, 28, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#2a1a12';
    ctx.beginPath();
    ctx.arc(6, -104, 2.4, 0, Math.PI * 2);
    ctx.arc(-6, -104, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8c5a3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -96);
    ctx.quadraticCurveTo(0, -89, 9, -96);
    ctx.stroke();

    ctx.restore();
  }
}

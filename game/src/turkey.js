// The turkey: a runner with two moves that matter, a jump with a short flap and a duck, drawn
// from shapes so the art needs no image files.
import { GROUND_Y } from './stage.js';

const BODY = '#7d4a2b';
const BODY_DARK = '#5c3420';
const FEATHER = '#c1502e';
const FEATHER_TIP = '#f0a54a';
const SKIN = '#e9d3b9';
const WATTLE = '#cc3f43';
const BEAK = '#f2b23f';

export const TURKEY = {
  x: 300,
  width: 96,
  height: 76,
  duckHeight: 46,
  artScale: 1.3,
};

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.flapping = 0;
    this.stride = 0;
    this.invulnerable = 0;
    this.hurt = 0;
    this.caught = 0;
    this.escaped = 0;
  }

  get box() {
    const height = this.ducking && this.onGround ? TURKEY.duckHeight : TURKEY.height;
    return { x: TURKEY.x - TURKEY.width / 2, y: this.y - height, w: TURKEY.width, h: height };
  }

  jump() {
    if (!this.onGround || this.caught) return false;
    this.vy = -980;
    this.onGround = false;
    this.ducking = false;
    this.flapping = 1;
    return true;
  }

  flap(held) {
    if (held && !this.onGround && this.vy > -260) this.vy = Math.max(this.vy - 26, -300);
  }

  duck(on) {
    if (this.onGround) this.ducking = on;
  }

  hit() {
    if (this.invulnerable > 0) return false;
    this.invulnerable = 1.1;
    this.hurt = 1;
    return true;
  }

  get caughtNow() {
    return this.caught > 0;
  }

  update(dt) {
    if (!this.onGround) {
      this.vy += 2500 * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
      }
    } else {
      this.stride += dt * 15;
    }
    this.flapping = Math.max(0, this.flapping - dt * 2.2);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.hurt = Math.max(0, this.hurt - dt * 2.4);
  }

  draw(ctx, stage) {
    const body = this.box;
    const cx = TURKEY.x;
    const baseY = this.y;
    const squash = this.onGround ? 1 : 0.94;
    const blink = this.invulnerable > 0 && Math.floor(this.invulnerable * 14) % 2 === 0;

    // Shadow on the ground, wherever the turkey is above it.
    const lift = GROUND_Y - baseY;
    ctx.fillStyle = 'rgba(24, 12, 8, .28)';
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 4, Math.max(18, 46 - lift * 0.08), 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(TURKEY.artScale, TURKEY.artScale);

    if (blink) ctx.globalAlpha = 0.55;
    if (this.hurt > 0) ctx.rotate(Math.sin(this.hurt * 30) * 0.06);

    // Legs, with a stride that only runs on the ground.
    ctx.strokeStyle = BEAK;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const swing = this.onGround ? Math.sin(this.stride) * 14 : -6;
    ctx.beginPath();
    ctx.moveTo(-8, body.h - 44);
    ctx.lineTo(-8 + swing, -4);
    ctx.moveTo(10, body.h - 44);
    ctx.lineTo(10 - swing, -4);
    ctx.stroke();

    // Fan tail.
    for (let i = 0; i < 5; i++) {
      const angle = -0.55 + i * 0.28;
      ctx.save();
      ctx.translate(-30, -body.h + 14);
      ctx.rotate(angle);
      ctx.fillStyle = i % 2 === 0 ? FEATHER : FEATHER_TIP;
      ctx.beginPath();
      ctx.ellipse(-16, 0, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(60, 24, 14, .25)';
      ctx.beginPath();
      ctx.ellipse(-30, 0, 6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body.
    const bodyH = body.h * squash;
    ctx.fillStyle = BODY;
    ctx.beginPath();
    ctx.ellipse(0, -bodyH / 2, 36, bodyH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = BODY_DARK;
    ctx.beginPath();
    ctx.ellipse(-6, -bodyH / 2 + 6, 26, bodyH / 2 - 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 150, 96, .5)';
    ctx.beginPath();
    ctx.ellipse(14, -bodyH / 2 - 4, 15, bodyH / 3.4, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping in the air.
    const flap = this.onGround ? Math.sin(this.stride * 0.9) * 0.12 : Math.sin(this.flapping * 18) * 0.5;
    ctx.save();
    ctx.translate(-4, -bodyH / 2 - 2);
    ctx.rotate(flap);
    ctx.fillStyle = '#a2663f';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 30, 18, .55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 190, 120, .7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-22, -3);
    ctx.lineTo(8, -3);
    ctx.moveTo(-20, 4);
    ctx.lineTo(4, 4);
    ctx.stroke();
    ctx.restore();

    // Neck and head, held high.
    const neckX = 22;
    const neckY = this.ducking ? -bodyH + 6 : -bodyH - 6;
    ctx.strokeStyle = SKIN;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(16, -bodyH * 0.85);
    ctx.quadraticCurveTo(28, -bodyH - 18, neckX + 4, neckY - 16);
    ctx.stroke();

    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.arc(neckX + 6, neckY - 20, 12, 0, Math.PI * 2);
    ctx.fill();

    // Wattle and beak.
    ctx.fillStyle = WATTLE;
    ctx.beginPath();
    ctx.ellipse(neckX + 8, neckY - 10, 5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = BEAK;
    ctx.beginPath();
    ctx.moveTo(neckX + 17, neckY - 23);
    ctx.lineTo(neckX + 31, neckY - 19);
    ctx.lineTo(neckX + 17, neckY - 14);
    ctx.closePath();
    ctx.fill();

    // Eye.
    ctx.fillStyle = '#2a1a12';
    ctx.beginPath();
    ctx.arc(neckX + 10, neckY - 24, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

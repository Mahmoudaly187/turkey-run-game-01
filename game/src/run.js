// One run of the escape: the world scrolls, dangers come, corn pays, the farmer closes in, and the
// run ends when the turkey is caught or reaches the gate.
import { GROUND_Y, stageFor, stageProgress } from './stage.js';
import { drawSky, drawMidground, drawGround, drawProps, drawLeaves } from './scenery.js';
import { Turkey, TURKEY } from './turkey.js';
import { Farmer } from './farmer.js';
import { Hazard, hazardPlan } from './hazards.js';
import { makeRng, between } from './rng.js';
import { drawHud } from './hud.js';

export const GATE_METERS = 1000;

export class Run {
  constructor(seed = 7) {
    this.seed = seed;
    this.reset(seed);
  }

  reset(seed = this.seed) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.cam = 0;
    this.speed = 330;
    this.meters = 0;
    this.corn = 0;
    this.score = 0;
    this.lives = 3;
    this.best = this.best ?? 0;
    this.shake = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.toast = null;
    this.hazards = [];
    this.kernels = [];
    this.leaves = [];
    this.particles = [];
    this.stage = stageFor(0);
    this.nextHazardAt = 820;
    this.nextCornAt = 420;
    this.state = 'run';
    this.endedAt = 0;
    this.time = 0;
    this.startLeaves();
  }

  startLeaves() {
    for (let i = 0; i < 14; i++) {
      this.leaves.push({
        x: this.rng() * 1280,
        y: this.rng() * 420,
        spin: this.rng() * Math.PI,
        spinSpeed: between(this.rng, -1.4, 1.4),
        size: between(this.rng, 5, 10),
        alpha: between(this.rng, 0.25, 0.6),
        colour: this.stage.leaf,
        drift: between(this.rng, 18, 52),
      });
    }
  }

  get danger() {
    return Math.max(0, Math.min(1, 1 - this.farmer.gap / 470));
  }

  jump() {
    if (this.state !== 'run') return;
    if (this.turkey.jump()) this.puff(TURKEY.x - 20, GROUND_Y - 6, '#e8c9a0', 6);
  }

  duck(on) {
    this.turkey.duck(on);
  }

  puff(x, y, colour, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: between(this.rng, -90, 40),
        vy: between(this.rng, -140, -20),
        life: between(this.rng, 0.35, 0.7),
        size: between(this.rng, 3, 7),
        colour,
      });
    }
  }

  spawn(meters) {
    const plan = hazardPlan(this.rng, this.stage, meters);
    this.hazards.push(new Hazard(plan, 1280 + 80, this.speed));

  }

  spawnKernels() {
    const height = this.rng() < 0.35 ? GROUND_Y - 150 : GROUND_Y - 52;
    const count = this.rng() < 0.3 ? 3 : 1;
    for (let i = 0; i < count; i++) {
      this.kernels.push({ x: 1280 + 60 + i * 46, y: height, spin: 0, taken: false });
    }

  }

  hit(kind) {
    if (!this.turkey.hit()) return;
    this.lives -= 1;
    this.combo = 0;
    this.farmer.close(105);
    this.shake = 1;
    this.puff(TURKEY.x, GROUND_Y - 40, '#c1502e', 10);
    this.toast = { text: kind === 'pan' ? 'DUCK!' : 'OOF!', life: 0.9 };
    if (this.lives <= 0) this.end('caught');
  }

  end(kind) {
    if (this.state !== 'run') return;
    this.state = kind;
    this.endedAt = this.time;
    this.best = Math.max(this.best, Math.round(this.score));
    if (kind === 'caught') this.puff(TURKEY.x, GROUND_Y - 40, '#c1502e', 16);
  }

  update(dt) {
    this.time += dt;
    if (this.state !== 'run') return;

    this.speed = Math.min(900, this.speed + 9 * dt);
    this.cam += this.speed * dt;
    this.meters = this.cam / 40;
    this.score += this.speed * dt * 0.08;
    this.stage = stageFor(this.meters);
    this.shake = Math.max(0, this.shake - dt * 3);
    if (this.toast) {
      this.toast.life -= dt;
      if (this.toast.life <= 0) this.toast = null;
    }

    if (this.cam >= this.nextHazardAt) {
      this.spawn(this.meters);
      this.nextHazardAt = this.cam + between(this.rng, 430, 700);
    }
    if (this.cam >= this.nextCornAt) {
      this.spawnKernels();
      this.nextCornAt = this.cam + between(this.rng, 320, 560);
    }

    this.turkey.update(dt);
    this.farmer.update(dt, this.speed, this.danger);

    for (const hazard of this.hazards) {
      hazard.update(dt);
      const a = hazard.box;
      const b = this.turkey.box;
      if (!hazard.passed && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
        hazard.passed = true;
        this.hit(hazard.kind);
      }
    }
    this.hazards = this.hazards.filter((h) => h.x > -140);

    for (const kernel of this.kernels) {
      kernel.x -= this.speed * dt;
      kernel.spin += dt * 4;
      const b = this.turkey.box;
      if (!kernel.taken && Math.abs(kernel.x - (b.x + b.w / 2)) < 40 && kernel.y > b.y - 14 && kernel.y < b.y + b.h + 14) {
        kernel.taken = true;
        this.corn += 1;
        this.combo = Math.min(9, this.combo + 1);
        this.comboTimer = 2;
        this.score += 25 + this.combo * 5;
        this.farmer.push(22);
        this.puff(kernel.x, kernel.y, '#f0c869', 5);
      }
    }
    this.kernels = this.kernels.filter((k) => !k.taken && k.x > -60);

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    for (const leaf of this.leaves) {
      leaf.y += leaf.drift * dt;
      leaf.x -= this.speed * dt * 0.12;
      leaf.spin += leaf.spinSpeed * dt;
      if (leaf.y > 720 || leaf.x < -30) {
        leaf.y = -20;
        leaf.x = this.rng() * 1280;
        leaf.colour = this.stage.leaf;
      }
    }

    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 340 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (this.farmer.gap <= 0) this.end('caught');
    if (this.meters >= GATE_METERS) this.end('escaped');
  }

  draw(ctx) {
    const shakeX = this.shake > 0 ? Math.sin(this.time * 60) * 6 * this.shake : 0;
    const shakeY = this.shake > 0 ? Math.cos(this.time * 48) * 5 * this.shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    drawSky(ctx, this.cam, this.stage);
    drawMidground(ctx, this.cam, this.stage);
    drawGround(ctx, this.cam, this.stage);
    drawProps(ctx, this.cam, this.stage);

    for (const hazard of this.hazards) hazard.draw(ctx);
    for (const kernel of this.kernels) this.drawKernel(ctx, kernel);
    this.farmer.draw(ctx);
    this.turkey.draw(ctx, this.stage);

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawLeaves(ctx, this.leaves);
    ctx.restore();

    drawHud(ctx, this);
  }

  drawKernel(ctx, kernel) {
    ctx.save();
    ctx.translate(kernel.x, kernel.y + Math.sin(this.time * 3 + kernel.x * 0.01) * 4);
    ctx.rotate(kernel.spin);
    ctx.fillStyle = '#f7d06a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9962f';
    ctx.beginPath();
    ctx.ellipse(0, 3, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

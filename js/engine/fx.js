(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});

  class FXManager {
    constructor() {
      this.particles = [];
      this.rings = [];
      this.scorches = [];
      this.popups = [];
      this.shake = 0;
      this.hitstop = 0;
      this.flashAlpha = 0;
      this.flashColor = '#ffffff';
    }

    clear() {
      this.particles.length = 0;
      this.rings.length = 0;
      this.scorches.length = 0;
      this.popups.length = 0;
      this.shake = 0;
      this.hitstop = 0;
      this.flashAlpha = 0;
    }

    addShake(amount) {
      this.shake = Math.min(22, Math.max(this.shake, amount));
    }

    addHitstop(seconds) {
      this.hitstop = Math.min(0.12, Math.max(this.hitstop, seconds));
    }

    addFlash(alpha, color) {
      this.flashAlpha = Math.max(this.flashAlpha, alpha);
      this.flashColor = color || '#fff4d6';
    }

    spawnExplosion(x, y, radius = 140, colorPrimary = '#ff7b29', colorCore = '#fff2b8') {
      // Shockwave ring
      this.rings.push({
        x,
        y,
        r: 10,
        maxR: radius,
        life: 0,
        maxLife: 0.32,
        color: colorPrimary,
        lineWidth: 6
      });
      this.rings.push({
        x,
        y,
        r: 4,
        maxR: radius * 0.65,
        life: 0,
        maxLife: 0.2,
        color: colorCore,
        lineWidth: 3
      });

      // Persistent fading scorch decal
      this.scorches.push({
        x,
        y,
        r: Math.min(48, radius * 0.28),
        life: 0,
        maxLife: 6
      });
      if (this.scorches.length > 24) this.scorches.shift();

      // Core flash burst + radial embers
      const count = 26;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 90 + Math.random() * 340;
        const isCore = i % 3 === 0;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: isCore ? 4 + Math.random() * 4 : 2.5 + Math.random() * 3.5,
          life: 0,
          maxLife: 0.26 + Math.random() * 0.34,
          gravity: isCore ? 140 : 420,
          drag: 0.94,
          color: isCore ? colorCore : colorPrimary,
          shape: 'circle'
        });
      }

      // Smoke puffs
      for (let i = 0; i < 8; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 75;
        this.particles.push({
          x: x + Math.cos(ang) * 10,
          y: y + Math.sin(ang) * 10,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          size: 8 + Math.random() * 10,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          gravity: -45,
          drag: 0.96,
          color: 'rgba(130, 138, 160, 0.5)',
          shape: 'circle'
        });
      }
    }

    spawnImplosion(x, y, radius = 200, color = '#a855f7') {
      // Contracting ring
      this.rings.push({
        x,
        y,
        r: radius * 0.72,
        maxR: 6,
        life: 0,
        maxLife: 0.28,
        color,
        lineWidth: 5,
        contract: true
      });
      this.rings.push({
        x,
        y,
        r: 8,
        maxR: radius * 0.45,
        life: 0,
        maxLife: 0.25,
        color: '#e9d5ff',
        lineWidth: 2.5
      });

      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24 + Math.random() * 0.25;
        const dist = 55 + Math.random() * (radius * 0.55);
        const px = x + Math.cos(ang) * dist;
        const py = y + Math.sin(ang) * dist;
        const pullSpd = dist / 0.26;
        this.particles.push({
          x: px,
          y: py,
          vx: -Math.cos(ang) * pullSpd,
          vy: -Math.sin(ang) * pullSpd,
          size: 3 + Math.random() * 3,
          life: 0,
          maxLife: 0.26,
          gravity: 0,
          drag: 1,
          color: i % 2 === 0 ? color : '#f3e8ff',
          shape: 'circle'
        });
      }
    }

    spawnSparks(x, y, count = 6, color = '#ffd166') {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 30,
          size: 1.8 + Math.random() * 2.2,
          life: 0,
          maxLife: 0.18 + Math.random() * 0.2,
          gravity: 380,
          drag: 0.96,
          color,
          shape: 'circle'
        });
      }
    }

    spawnDebris(x, y, color = '#8d99ae', count = 10) {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI + Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 220;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          size: 4 + Math.random() * 5,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.45,
          gravity: 780,
          drag: 0.985,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
          color,
          shape: 'rect'
        });
      }
    }

    spawnPopup(x, y, text, color = '#ffffff') {
      this.popups.push({
        x,
        y,
        vy: -48,
        text,
        color,
        life: 0,
        maxLife: 0.95
      });
    }

    consumeHitstop(dt) {
      if (this.hitstop > 0) {
        this.hitstop = Math.max(0, this.hitstop - dt);
        return true;
      }
      return false;
    }

    update(dt) {
      this.shake = Math.max(0, this.shake - dt * 42);
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 3.8);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy *= Math.pow(p.drag, dt * 60);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.rot !== undefined) p.rot += p.vRot * dt;
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          this.rings.splice(i, 1);
        }
      }

      for (let i = this.scorches.length - 1; i >= 0; i--) {
        const s = this.scorches[i];
        s.life += dt;
        if (s.life >= s.maxLife) this.scorches.splice(i, 1);
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life += dt;
        pop.y += pop.vy * dt;
        pop.vy *= 0.95;
        if (pop.life >= pop.maxLife) this.popups.splice(i, 1);
      }
    }

    getShakeOffset() {
      if (this.shake <= 0.1) return { x: 0, y: 0 };
      return {
        x: (Math.random() * 2 - 1) * this.shake,
        y: (Math.random() * 2 - 1) * this.shake
      };
    }

    renderScorches(ctx) {
      for (const s of this.scorches) {
        const alpha = (1 - s.life / s.maxLife) * 0.25;
        ctx.save();
        ctx.fillStyle = `rgba(10, 10, 14, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    render(ctx) {
      // Shockwave rings
      for (const r of this.rings) {
        const t = r.life / r.maxLife;
        const ease = 1 - Math.pow(1 - t, 2);
        const rad = r.contract ? r.r + (r.maxR - r.r) * ease : r.r + (r.maxR - r.r) * ease;
        const alpha = Math.max(0, 1 - t);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1, r.lineWidth * (1 - t * 0.7));
        ctx.beginPath();
        ctx.arc(r.x, r.y, Math.max(1, rad), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of this.particles) {
        const t = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - t);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot || 0);
          const sz = p.size * (1 - t * 0.35);
          ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.5, p.size * (1 - t * 0.45)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating popups
      for (const pop of this.popups) {
        const t = pop.life / pop.maxLife;
        const alpha = t < 0.7 ? 1 : Math.max(0, (1 - t) / 0.3);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(10, 12, 18, 0.85)';
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      // Screen flash
      if (this.flashAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.4, this.flashAlpha);
        ctx.fillStyle = this.flashColor;
        ctx.fillRect(-24, -24, 1008, 588);
        ctx.restore();
      }
    }
  }

  function drawTrajectoryArc(ctx, x0, y0, vx, vy, gravity, steps = 16, color = 'rgba(255,255,255,0.6)', stepDt = 0.045) {
    ctx.save();
    for (let i = 1; i <= steps; i++) {
      const t = i * stepDt;
      const px = x0 + vx * t;
      const py = y0 + vy * t + 0.5 * gravity * t * t;
      const alpha = (1 - i / (steps + 2)) * 0.85;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.6, 3.6 - i * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBlastArrow(ctx, x, y, vx, vy, color = '#ffb703') {
    const mag = Math.hypot(vx, vy);
    if (mag < 20) return;
    const len = Math.min(72, Math.max(24, mag * 0.095));
    const dx = vx / mag;
    const dy = vy / mag;
    const ex = x + dx * len;
    const ey = y + dy * len;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    const head = 8;
    const ang = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - Math.cos(ang - 0.52) * head, ey - Math.sin(ang - 0.52) * head);
    ctx.lineTo(ex - Math.cos(ang + 0.52) * head, ey - Math.sin(ang + 0.52) * head);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  BA.FX = {
    FXManager,
    drawTrajectoryArc,
    drawBlastArrow
  };
})(typeof window !== 'undefined' ? window : globalThis);

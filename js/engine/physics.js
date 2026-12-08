(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function pointInRect(px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  /**
   * Clean axis-separated AABB resolution.
   * body: { x, y, w, h, vx, vy, onGround }
   * rects: array of { x, y, w, h, bounce? }
   */
  function moveAndCollide(body, rects, dt) {
    let hitWall = 0;
    let onCeiling = false;
    let landedSpeed = 0;
    let maxImpactSpeed = 0;
    const prevGround = Boolean(body.onGround);

    // X axis
    body.x += body.vx * dt;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (!rectsOverlap(body, r)) continue;
      maxImpactSpeed = Math.max(maxImpactSpeed, Math.abs(body.vx));
      if (body.vx > 0) {
        body.x = r.x - body.w;
        hitWall = 1;
      } else if (body.vx < 0) {
        body.x = r.x + r.w;
        hitWall = -1;
      }
      if (r.bounce) {
        body.vx = -body.vx * r.bounce;
      } else {
        body.vx = 0;
      }
    }

    // Y axis
    body.onGround = false;
    body.y += body.vy * dt;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (!rectsOverlap(body, r)) continue;
      const spdY = Math.abs(body.vy);
      maxImpactSpeed = Math.max(maxImpactSpeed, spdY);
      if (body.vy > 0) {
        body.y = r.y - body.h;
        if (!prevGround) landedSpeed = spdY;
        body.onGround = true;
        if (r.bounce) {
          body.vy = -Math.max(280, body.vy * r.bounce);
          body.onGround = false;
        } else {
          body.vy = 0;
        }
      } else if (body.vy < 0) {
        body.y = r.y + r.h;
        onCeiling = true;
        body.vy = 0;
      }
    }

    return {
      onGround: body.onGround,
      onCeiling,
      hitWall,
      landedSpeed,
      impactSpeed: maxImpactSpeed
    };
  }

  /**
   * Outward explosion impulse with smooth inverse-distance falloff and upward lift bias
   * so standing over a bomb launches reliably upwards without NaN when dist === 0.
   */
  function computeBlastImpulse(entityCx, entityCy, bombX, bombY, radius, maxImpulse, upwardBias = 0.28) {
    const dx = entityCx - bombX;
    const dy = entityCy - bombY;
    const d = Math.hypot(dx, dy);
    if (d > radius) return { vx: 0, vy: 0, falloff: 0 };

    // Smooth falloff: strong inside core, gentle decay toward rim
    const norm = clamp(d / radius, 0, 1);
    const falloff = Math.pow(1 - norm * 0.68, 1.15);

    let nx, ny;
    if (d < 4) {
      nx = 0;
      ny = -1;
    } else {
      nx = dx / d;
      ny = dy / d;
    }

    // Apply upward bias when near or above bomb horizontal line
    ny = ny - upwardBias;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;

    const mag = maxImpulse * falloff;
    return {
      vx: nx * mag,
      vy: ny * mag,
      falloff
    };
  }

  /**
   * Inward void/implosion impulse pulling entity strongly toward bomb center
   * for slingshot arcs past overhangs.
   */
  function computeImplosionImpulse(entityCx, entityCy, bombX, bombY, radius, maxPull) {
    const dx = bombX - entityCx;
    const dy = bombY - entityCy;
    const d = Math.hypot(dx, dy);
    if (d > radius || d < 2) return { vx: 0, vy: 0, falloff: 0 };

    const norm = clamp(d / radius, 0, 1);
    // Sweet spot: pulls hard from mid-to-close distance to slingshot past center
    const falloff = clamp(1 - norm * 0.55, 0.35, 1);
    const mag = maxPull * falloff;
    return {
      vx: (dx / d) * mag,
      vy: (dy / d) * mag,
      falloff
    };
  }

  /**
   * Raycast segment (x0,y0)->(x1,y1) against array of AABB rects.
   * Returns closest { t, x, y, nx, ny, rect } or null.
   */
  function raycastRects(x0, y0, x1, y1, rects) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    let bestT = 1.0001;
    let bestHit = null;

    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      let tMin = 0;
      let tMax = 1;
      let hitNx = 0;
      let hitNy = 0;

      // X slab
      if (Math.abs(dx) < 1e-8) {
        if (x0 < r.x || x0 > r.x + r.w) continue;
      } else {
        const invX = 1 / dx;
        let t1 = (r.x - x0) * invX;
        let t2 = (r.x + r.w - x0) * invX;
        let nx = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          nx = 1;
        }
        if (t1 > tMin) {
          tMin = t1;
          hitNx = nx;
          hitNy = 0;
        }
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      // Y slab
      if (Math.abs(dy) < 1e-8) {
        if (y0 < r.y || y0 > r.y + r.h) continue;
      } else {
        const invY = 1 / dy;
        let t1 = (r.y - y0) * invY;
        let t2 = (r.y + r.h - y0) * invY;
        let ny = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          ny = 1;
        }
        if (t1 > tMin) {
          tMin = t1;
          hitNx = 0;
          hitNy = ny;
        }
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      if (tMin >= 0 && tMin < bestT) {
        bestT = tMin;
        bestHit = {
          t: tMin,
          x: x0 + dx * tMin,
          y: y0 + dy * tMin,
          nx: hitNx,
          ny: hitNy,
          rect: r
        };
      }
    }

    return bestHit;
  }

  BA.Physics = {
    clamp,
    lerp,
    dist,
    rectsOverlap,
    pointInRect,
    moveAndCollide,
    computeBlastImpulse,
    computeImplosionImpulse,
    raycastRects
  };
})(typeof window !== 'undefined' ? window : globalThis);

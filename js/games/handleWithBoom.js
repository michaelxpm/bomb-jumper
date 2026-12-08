(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});
  BA.games = BA.games || {};

  const W = 960;
  const H = 540;
  const GRAVITY = 880;
  const BLAST_RADIUS = 175;
  const PIP_SOLO_IMPULSE = 695;
  const PIP_HEAVY_IMPULSE = 505; // 73% when carrying Royal Teacup!
  const CUP_IMPULSE = 590;
  const CRACK_SPEED = 370;
  const SHATTER_SPEED = 590;
  const MAX_BOMBS = 2;

  const LEVELS = [
    {
      name: 'Fragile First Mile',
      subtitle: 'Toss/drop bombs (LMB / Q) and detonate (SPACE). Plush Velvet Cushions absorb falls!',
      spawn: { x: 84, y: 390 },
      table: { x: 824, y: 268, w: 68, h: 62 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 420, w: 216, h: 120 },
        { x: 300, y: 374, w: 120, h: 166 },
        { x: 520, y: 330, w: 416, h: 210 }
      ],
      hazards: [
        { x: 240, y: 508, w: 60, h: 32 },
        { x: 420, y: 508, w: 100, h: 32 }
      ],
      cushions: [
        { x: 306, y: 362, w: 108, h: 12, spring: false },
        { x: 536, y: 318, w: 112, h: 12, spring: false }
      ],
      switches: [],
      gates: [],
      movers: []
    },
    {
      name: "Newton's Third Tea",
      subtitle: 'Set cup down [E], drop bomb between you & the cup, and split-launch it onto the Bell Switch!',
      spawn: { x: 450, y: 410 },
      table: { x: 836, y: 378, w: 68, h: 62 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 440, w: 912, h: 100 },
        { x: 84, y: 215, w: 170, h: 26 },
        { x: 716, y: 24, w: 28, h: 256 }
      ],
      hazards: [],
      cushions: [
        { x: 94, y: 203, w: 150, h: 12, spring: false },
        { x: 290, y: 428, w: 130, h: 12, spring: false }
      ],
      switches: [
        { id: 'A', x: 168, y: 170, r: 20 }
      ],
      gates: [
        { id: 'A', x: 716, y: 280, w: 28, h: 160, need: ['A'] }
      ],
      movers: []
    },
    {
      name: 'Alley-Oop!',
      subtitle: 'Too heavy to reach that balcony together! Blast the Teacup onto the velvet pad first, then solo-jump!',
      spawn: { x: 105, y: 410 },
      table: { x: 830, y: 128, w: 68, h: 62 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 440, w: 430, h: 100 },
        { x: 520, y: 190, w: 416, h: 350 }
      ],
      hazards: [
        { x: 454, y: 508, w: 66, h: 32 }
      ],
      cushions: [
        { x: 534, y: 178, w: 160, h: 12, spring: false }
      ],
      switches: [],
      gates: [],
      movers: []
    },
    {
      name: 'Cushion Bounce',
      subtitle: 'Springy Trampoline Cushions bounce gently with zero damage. Catch the cup midair!',
      spawn: { x: 76, y: 390 },
      table: { x: 836, y: 258, w: 68, h: 62 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 420, w: 176, h: 120 },
        { x: 286, y: 452, w: 112, h: 88 },
        { x: 512, y: 408, w: 112, h: 132 },
        { x: 734, y: 320, w: 202, h: 220 }
      ],
      hazards: [
        { x: 200, y: 508, w: 86, h: 32 },
        { x: 398, y: 508, w: 114, h: 32 },
        { x: 624, y: 508, w: 110, h: 32 }
      ],
      cushions: [
        { x: 294, y: 438, w: 96, h: 14, spring: true, bounce: 1.05 },
        { x: 520, y: 394, w: 96, h: 14, spring: true, bounce: 1.08 },
        { x: 742, y: 308, w: 84, h: 12, spring: false }
      ],
      switches: [
        { id: 'A', x: 454, y: 175, r: 20 }
      ],
      gates: [
        { id: 'A', x: 734, y: 140, w: 24, h: 180, need: ['A'] }
      ],
      movers: []
    },
    {
      name: 'Royal Dumbwaiter',
      subtitle: 'Ride the plush Serving Trays to ring the top Bell Switch and reach the high kitchen.',
      spawn: { x: 84, y: 432 },
      table: { x: 834, y: 118, w: 68, h: 62 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 462, w: 912, h: 78 },
        { x: 110, y: 208, w: 160, h: 26 },
        { x: 748, y: 180, w: 188, h: 28 },
        { x: 748, y: 24, w: 24, h: 55 }
      ],
      hazards: [
        { x: 580, y: 446, w: 356, h: 16 }
      ],
      cushions: [
        { x: 118, y: 196, w: 144, h: 12, spring: false },
        { x: 754, y: 168, w: 72, h: 12, spring: false }
      ],
      switches: [
        { id: 'A', x: 190, y: 142, r: 20 }
      ],
      gates: [
        { id: 'A', x: 748, y: 79, w: 24, h: 101, need: ['A'] }
      ],
      movers: [
        { x: 340, y: 340, w: 124, h: 22, ax: 310, ay: 360, bx: 530, by: 260, speed: 0.7 }
      ]
    },
    {
      name: 'Grand Banquet Finale',
      subtitle: 'Deliver the unbroken Royal Teacup across spring cushions, trays, and palace gates!',
      spawn: { x: 76, y: 400 },
      table: { x: 836, y: 158, w: 68, h: 62 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 430, w: 170, h: 110 },
        { x: 270, y: 450, w: 100, h: 90 },
        { x: 740, y: 220, w: 196, h: 320 },
        { x: 740, y: 24, w: 24, h: 86 }
      ],
      hazards: [
        { x: 194, y: 508, w: 76, h: 32 },
        { x: 370, y: 508, w: 370, h: 32 }
      ],
      cushions: [
        { x: 276, y: 436, w: 88, h: 14, spring: true, bounce: 1.06 },
        { x: 748, y: 208, w: 80, h: 12, spring: false }
      ],
      switches: [
        { id: 'A', x: 460, y: 145, r: 20 }
      ],
      gates: [
        { id: 'A', x: 740, y: 110, w: 24, h: 110, need: ['A'] }
      ],
      movers: [
        { x: 470, y: 310, w: 126, h: 22, ax: 430, ay: 345, bx: 590, by: 255, speed: 0.85 }
      ]
    }
  ];

  function createGame(api) {
    const P = api.physics;
    const fx = new api.fx.FXManager();

    let levelIdx = 0;
    let level = LEVELS[0];
    let mode = 'playing'; // 'playing' | 'won' | 'shattered'

    let player = {};
    let cup = {};
    let bombs = [];
    let switches = [];
    let gates = [];
    let movers = [];
    let timeElapsed = 0;

    function buildLevel() {
      level = LEVELS[levelIdx];
      mode = 'playing';
      fx.clear();

      player = {
        x: level.spawn.x,
        y: level.spawn.y,
        w: 24,
        h: 30,
        vx: 0,
        vy: 0,
        onGround: false,
        facing: 1,
        squashX: 1,
        squashY: 1
      };

      cup = {
        x: level.spawn.x + 2,
        y: level.spawn.y - 20,
        w: 22,
        h: 20,
        vx: 0,
        vy: 0,
        onGround: false,
        held: true,
        integrity: 3, // 3..1, 0 = shattered!
        throwGrace: 0,
        slosh: 0,
        angle: 0
      };

      bombs = [];
      switches = level.switches.map((s) => ({
        id: s.id,
        x: s.x,
        y: s.y,
        r: s.r,
        activated: false
      }));
      gates = level.gates.map((g) => ({
        id: g.id,
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        need: g.need.slice(),
        open: false,
        openAnim: 0
      }));
      movers = level.movers.map((m) => ({
        x: m.ax,
        y: m.ay,
        prevX: m.ax,
        prevY: m.ay,
        w: m.w,
        h: m.h,
        ax: m.ax,
        ay: m.ay,
        bx: m.bx,
        by: m.by,
        speed: m.speed,
        phase: 0
      }));

      timeElapsed = 0;
    }

    function getSolidRects(forCup) {
      const list = level.walls.slice();
      for (const g of gates) {
        if (!g.open) list.push(g);
      }
      for (const m of movers) {
        list.push(m);
      }
      if (forCup) {
        for (const c of level.cushions) {
          if (c.spring) {
            list.push({ x: c.x, y: c.y, w: c.w, h: c.h, bounce: c.bounce || 1.05, isCushion: true });
          }
        }
      } else {
        for (const c of level.cushions) {
          if (c.spring) {
            list.push({ x: c.x, y: c.y, w: c.w, h: c.h, bounce: c.bounce || 1.02, isCushion: true });
          }
        }
      }
      return list;
    }

    function isPointOnCushion(x, y, w, h) {
      const probe = { x: x - 2, y: y + h - 4, w: w + 4, h: 12 };
      for (const c of level.cushions) {
        if (P.rectsOverlap(probe, c)) return true;
      }
      return false;
    }

    function updateGates() {
      const activeIds = new Set(switches.filter((s) => s.activated).map((s) => s.id));
      for (const g of gates) {
        if (g.need.every((id) => activeIds.has(id)) && !g.open) {
          g.open = true;
          fx.spawnPopup(g.x + g.w * 0.5, g.y - 10, 'GATE OPEN!', '#6ee7b7');
        }
      }
    }

    function checkSwitchesFor(cx, cy, r) {
      for (const sw of switches) {
        if (!sw.activated && Math.hypot(cx - sw.x, cy - sw.y) <= sw.r + r) {
          sw.activated = true;
          api.audio.playSwitch();
          fx.spawnSparks(sw.x, sw.y, 16, '#fde047');
          fx.spawnPopup(sw.x, sw.y - 24, `BELL ${sw.id} RUNG!`, '#fde047');
          updateGates();
        }
      }
    }

    function shatterTeacup(reason) {
      if (mode !== 'playing') return;
      mode = 'shattered';
      cup.integrity = 0;
      cup.held = false;
      api.audio.playShatter();
      fx.spawnDebris(cup.x + 11, cup.y + 10, '#f8fafc', 16);
      fx.spawnSparks(cup.x + 11, cup.y + 10, 12, '#d97706');
      fx.addShake(12);
      fx.spawnPopup(cup.x + 11, cup.y - 16, reason || 'MY TEA!!', '#fb7185');
      setTimeout(() => {
        if (mode === 'shattered') buildLevel();
      }, 780);
    }

    function damageTeacup(impactSpd) {
      if (cup.integrity <= 0 || mode !== 'playing') return;
      if (impactSpd >= SHATTER_SPEED) {
        shatterTeacup('MY TEA!!');
        return;
      }
      cup.integrity -= 1;
      if (cup.integrity <= 0) {
        shatterTeacup('SHATTERED!');
        return;
      }
      api.audio.playClink();
      fx.spawnSparks(cup.x + 11, cup.y + 10, 8, '#fde047');
      fx.spawnPopup(cup.x + 11, cup.y - 14, 'CRACK!', '#fb923c');
      fx.addShake(5);
    }

    function placeBomb(tossToCursor) {
      if (mode !== 'playing') return;
      if (bombs.length >= MAX_BOMBS) {
        bombs.shift();
      }
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;

      if (tossToCursor) {
        const ptr = api.getPointer();
        const dx = ptr.x - pcx;
        const dy = ptr.y - pcy;
        const len = Math.hypot(dx, dy) || 1;
        bombs.push({
          x: pcx + (dx / len) * 14,
          y: pcy + (dy / len) * 14,
          vx: (dx / len) * 410 + player.vx * 0.25,
          vy: (dy / len) * 410 - 60,
          w: 16,
          h: 16,
          onGround: false
        });
      } else {
        bombs.push({
          x: pcx,
          y: player.y + player.h - 8,
          vx: 0,
          vy: 20,
          w: 16,
          h: 16,
          onGround: false
        });
      }
      api.audio.playSwitch();
    }

    function toggleHoldOrLob() {
      if (mode !== 'playing') return;
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;

      if (cup.held) {
        // Gently lob or set down toward facing / cursor
        cup.held = false;
        cup.throwGrace = 0.34;
        const ptr = api.getPointer();
        const dx = ptr.x - pcx;
        const dy = ptr.y - pcy;
        const dist = Math.hypot(dx, dy);
        if (dist > 36) {
          const ux = dx / dist;
          const uy = dy / dist;
          cup.x = pcx - cup.w * 0.5 + ux * 16;
          cup.y = player.y - 8;
          cup.vx = ux * 310 + player.vx * 0.3;
          cup.vy = Math.min(-140, uy * 310 - 80);
        } else {
          cup.x = pcx + player.facing * 24 - cup.w * 0.5;
          cup.y = player.y + player.h - cup.h;
          cup.vx = player.facing * 65;
          cup.vy = -40;
        }
        api.audio.playJump();
      } else {
        const ccx = cup.x + cup.w * 0.5;
        const ccy = cup.y + cup.h * 0.5;
        if (Math.hypot(ccx - pcx, ccy - pcy) <= 56) {
          cup.held = true;
          cup.vx = 0;
          cup.vy = 0;
          api.audio.playClink();
          fx.spawnPopup(pcx, player.y - 24, 'CAUGHT!', '#6ee7b7');
        }
      }
    }

    function detonateAllBombs() {
      if (mode !== 'playing' || bombs.length === 0) return;
      const list = bombs.slice();
      bombs = [];

      for (const b of list) {
        const bx = b.x;
        const by = b.y;
        fx.spawnExplosion(bx, by, BLAST_RADIUS, '#f59e0b', '#fef3c7');
        fx.addShake(10);
        fx.addHitstop(0.025);
        api.audio.playBlast(1.0);

        // Impulse on Pip
        const pcx = player.x + player.w * 0.5;
        const pcy = player.y + player.h * 0.5;
        const pipPower = cup.held ? PIP_HEAVY_IMPULSE : PIP_SOLO_IMPULSE;
        const pImp = P.computeBlastImpulse(pcx, pcy, bx, by, BLAST_RADIUS, pipPower, 0.3);
        if (pImp.falloff > 0) {
          player.vx = player.vx * 0.35 + pImp.vx;
          player.vy = (pImp.vy < 0 ? Math.min(player.vy * 0.2, 0) : player.vy * 0.35) + pImp.vy;
          player.onGround = false;
          player.squashX = 0.78;
          player.squashY = 1.24;
        }

        // Impulse on loose Teacup (Newton's 3rd law split!)
        if (!cup.held) {
          const ccx = cup.x + cup.w * 0.5;
          const ccy = cup.y + cup.h * 0.5;
          const cImp = P.computeBlastImpulse(ccx, ccy, bx, by, BLAST_RADIUS, CUP_IMPULSE, 0.36);
          if (cImp.falloff > 0) {
            cup.vx = cup.vx * 0.3 + cImp.vx;
            cup.vy = (cImp.vy < 0 ? Math.min(cup.vy * 0.2, 0) : cup.vy * 0.3) + cImp.vy;
            cup.onGround = false;
            cup.throwGrace = 0.28;
            cup.slosh = 1.0;
          }
        }
      }
    }

    function updateMovers(dt) {
      for (const m of movers) {
        m.prevX = m.x;
        m.prevY = m.y;
        m.phase += dt * m.speed;
        const t = 0.5 - 0.5 * Math.cos(m.phase * Math.PI);
        m.x = P.lerp(m.ax, m.bx, t);
        m.y = P.lerp(m.ay, m.by, t);
        const dx = m.x - m.prevX;
        const dy = m.y - m.prevY;

        // Carry Pip if standing on mover
        const pFeet = { x: player.x, y: player.y + player.h, w: player.w, h: 4 };
        if (player.onGround && P.rectsOverlap(pFeet, { x: m.prevX, y: m.prevY - 2, w: m.w, h: 8 })) {
          player.x += dx;
          player.y += dy;
        }
        // Carry loose cup if resting on mover
        if (!cup.held) {
          const cFeet = { x: cup.x, y: cup.y + cup.h, w: cup.w, h: 4 };
          if (cup.onGround && P.rectsOverlap(cFeet, { x: m.prevX, y: m.prevY - 2, w: m.w, h: 8 })) {
            cup.x += dx;
            cup.y += dy;
          }
        }
      }
    }

    function updateBombs(dt) {
      const solids = getSolidRects(false);
      for (const b of bombs) {
        b.vy = Math.min(820, b.vy + GRAVITY * dt);
        b.vx *= b.onGround ? Math.pow(0.75, dt * 60) : Math.pow(0.985, dt * 60);
        const body = { x: b.x - 8, y: b.y - 8, w: 16, h: 16, vx: b.vx, vy: b.vy, onGround: b.onGround };
        P.moveAndCollide(body, solids, dt);
        b.x = body.x + 8;
        b.y = body.y + 8;
        b.vx = body.vx;
        b.vy = body.vy;
        b.onGround = body.onGround;
      }
    }

    function updatePlayerAndCup(dt) {
      const moveLeft = api.isKeyDown('KeyA') || api.isKeyDown('ArrowLeft');
      const moveRight = api.isKeyDown('KeyD') || api.isKeyDown('ArrowRight');
      const jumpKey = api.isKeyDown('KeyW') || api.isKeyDown('ArrowUp');

      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (dir !== 0) player.facing = dir;

      const accel = player.onGround ? 1900 : 1020;
      const maxWalk = cup.held ? 210 : 240;
      if (dir !== 0) {
        const target = dir * maxWalk;
        if (Math.abs(player.vx) <= maxWalk || Math.sign(player.vx) !== dir) {
          if (player.vx < target) player.vx = Math.min(target, player.vx + accel * dt);
          else if (player.vx > target) player.vx = Math.max(target, player.vx - accel * dt);
        }
      } else {
        const friction = player.onGround ? 1650 : 95;
        if (Math.abs(player.vx) <= friction * dt) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * friction * dt;
      }

      if (jumpKey && player.onGround) {
        player.vy = cup.held ? -285 : -325;
        player.onGround = false;
        player.squashX = 0.82;
        player.squashY = 1.2;
        api.audio.playJump();
      }

      player.vy = Math.min(920, player.vy + GRAVITY * dt);
      const pRes = P.moveAndCollide(player, getSolidRects(false), dt);
      if (pRes.landedSpeed > 180) {
        player.squashX = 1.22;
        player.squashY = 0.8;
        api.audio.playLand();
      }
      player.squashX = P.lerp(player.squashX, 1, Math.min(1, dt * 14));
      player.squashY = P.lerp(player.squashY, 1, Math.min(1, dt * 14));

      // Check Pip hazards
      for (const h of level.hazards) {
        if (P.rectsOverlap(player, h)) {
          shatterTeacup('OOPS!');
          return;
        }
      }
      if (player.y > H + 40) {
        shatterTeacup('DROPPED!');
        return;
      }

      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;

      checkSwitchesFor(pcx, pcy, 16);

      // Update Teacup
      cup.slosh = Math.max(0, cup.slosh - dt * 2.2);
      if (cup.throwGrace > 0) cup.throwGrace -= dt;

      if (cup.held) {
        cup.x = pcx - cup.w * 0.5 + player.facing * 4;
        cup.y = player.y - cup.h + 2;
        cup.vx = player.vx;
        cup.vy = player.vy;
        cup.angle = P.clamp(player.vx * 0.0008, -0.18, 0.18);
      } else {
        cup.vy = Math.min(920, cup.vy + GRAVITY * dt);
        cup.vx *= cup.onGround ? Math.pow(0.84, dt * 60) : Math.pow(0.99, dt * 60);
        if (Math.abs(cup.vx) < 4) cup.vx = 0;

        const cRes = P.moveAndCollide(cup, getSolidRects(true), dt);
        cup.angle = cup.onGround ? 0 : P.clamp(cup.vx * 0.0014, -0.35, 0.35);

        const cushioned = isPointOnCushion(cup.x, cup.y, cup.w, cup.h);
        if (cRes.impactSpeed > CRACK_SPEED && !cushioned) {
          damageTeacup(cRes.impactSpeed);
          if (mode !== 'playing') return;
        } else if (cRes.landedSpeed > 140 && cushioned) {
          fx.spawnSparks(cup.x + 11, cup.y + 20, 6, '#fda4af');
        }

        // Check cup hazards
        for (const h of level.hazards) {
          if (P.rectsOverlap(cup, h)) {
            shatterTeacup('MY TEA!!');
            return;
          }
        }
        if (cup.y > H + 40) {
          shatterTeacup('MY TEA!!');
          return;
        }

        const ccx = cup.x + cup.w * 0.5;
        const ccy = cup.y + cup.h * 0.5;
        checkSwitchesFor(ccx, ccy, 14);

        // Generous automatic Midair Catch if falling toward Pip!
        if (cup.throwGrace <= 0 && !cup.onGround && Math.hypot(ccx - pcx, ccy - pcy) <= 44) {
          cup.held = true;
          cup.vx = 0;
          cup.vy = 0;
          api.audio.playClink();
          fx.spawnSparks(pcx, pcy - 10, 10, '#6ee7b7');
          fx.spawnPopup(pcx, player.y - 26, 'NICE CATCH!', '#6ee7b7');
        }
      }

      // Check Delivery at King's Table
      const deliveredByCarry = cup.held && P.rectsOverlap(player, level.table);
      const deliveredByCup = !cup.held && P.rectsOverlap(cup, level.table);
      if (deliveredByCarry || deliveredByCup) {
        mode = 'won';
        api.completeLevel({
          levelIdx,
          stars: cup.integrity,
          title: 'Royal Tea Delivered!',
          subtitle:
            cup.integrity === 3
              ? 'Pristine porcelain! Not a single drop spilled.'
              : cup.integrity === 2
              ? 'One hairline crack — the King squints approvingly.'
              : 'Barely holding together, yet still warm!',
          stats: [
            { label: 'Porcelain Integrity', value: `${cup.integrity}/3` },
            { label: 'Time', value: `${timeElapsed.toFixed(1)}s` }
          ]
        });
      }
    }

    function update(dt) {
      timeElapsed += dt;
      fx.update(dt);
      if (fx.consumeHitstop(dt)) return;

      for (const g of gates) {
        if (g.open && g.openAnim < 1) g.openAnim = Math.min(1, g.openAnim + dt * 4);
      }

      if (mode !== 'playing') return;
      updateMovers(dt);
      updateBombs(dt);
      updatePlayerAndCup(dt);
    }

    function render(ctx) {
      const shake = fx.getShakeOffset();
      ctx.save();
      ctx.translate(shake.x, shake.y);

      // Storybook Burgundy & Gold Royal Palace Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1a0f18');
      bg.addColorStop(0.65, '#261420');
      bg.addColorStop(1, '#140c14');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle palace wallpaper arches
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.05)';
      ctx.lineWidth = 2;
      for (let x = 60; x < W; x += 140) {
        ctx.beginPath();
        ctx.arc(x + 40, 220, 55, Math.PI, 0);
        ctx.lineTo(x + 95, 450);
        ctx.moveTo(x - 15, 220);
        ctx.lineTo(x - 15, 450);
        ctx.stroke();
      }

      fx.renderScorches(ctx);

      // Hazards (Royal Guard Spikes)
      for (const h of level.hazards) {
        ctx.fillStyle = '#4c0519';
        ctx.fillRect(h.x, h.y + 8, h.w, h.h - 8);
        ctx.fillStyle = '#e11d48';
        for (let sx = h.x; sx < h.x + h.w - 4; sx += 16) {
          ctx.beginPath();
          ctx.moveTo(sx, h.y + 10);
          ctx.lineTo(sx + 8, h.y - 2);
          ctx.lineTo(sx + 16, h.y + 10);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Walls
      for (const w of level.walls) {
        ctx.fillStyle = '#31212b';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#5c3d4f';
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
        ctx.fillStyle = '#4a3140';
        ctx.fillRect(w.x + 2, w.y + 2, Math.max(0, w.w - 4), Math.min(5, w.h));
      }

      // Moving Serving Trays
      for (const m of movers) {
        ctx.save();
        ctx.fillStyle = '#b45309';
        ctx.fillRect(m.x, m.y + 6, m.w, m.h - 6);
        // Plush velvet tray top
        ctx.fillStyle = '#be123c';
        ctx.fillRect(m.x + 4, m.y, m.w - 8, 8);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(m.x + 1, m.y + 1, m.w - 2, m.h - 2);
        ctx.restore();
      }

      // Velvet Cushions & Trampolines
      for (const c of level.cushions) {
        ctx.save();
        ctx.fillStyle = c.spring ? '#059669' : '#be123c';
        ctx.strokeStyle = c.spring ? '#fde047' : '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.w, c.h, 6);
        ctx.fill();
        ctx.stroke();
        if (c.spring) {
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillStyle = '#fef3c7';
          ctx.textAlign = 'center';
          ctx.fillText('BOUNCE', c.x + c.w * 0.5, c.y + 9);
        }
        ctx.restore();
      }

      // Gates
      for (const g of gates) {
        const hRem = g.h * (1 - g.openAnim);
        if (hRem <= 1) continue;
        ctx.save();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(g.x + 4, g.y, g.w - 8, hRem);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x + 4, g.y, g.w - 8, hRem);
        ctx.restore();
      }

      // Bell Switches
      for (const sw of switches) {
        ctx.save();
        ctx.fillStyle = sw.activated ? '#22c55e' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.font = '700 14px sans-serif';
        ctx.fillStyle = '#451a03';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔔', sw.x, sw.y + 1);
        ctx.restore();
      }

      // King's Serving Table (Goal)
      {
        const tb = level.table;
        ctx.save();
        ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.fillRect(tb.x - 6, tb.y - 10, tb.w + 12, tb.h + 10);
        // Table legs & cloth
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tb.x + 6, tb.y + 24, 8, tb.h - 24);
        ctx.fillRect(tb.x + tb.w - 14, tb.y + 24, 8, tb.h - 24);
        ctx.fillStyle = '#be123c';
        ctx.fillRect(tb.x, tb.y + 16, tb.w, 16);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(tb.x, tb.y + 16, tb.w, 16);
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.fillText("KING'S TABLE", tb.x + tb.w * 0.5, tb.y + 4);
        ctx.restore();
      }

      // Preview arrows for BOTH Pip and Teacup when bombs are placed!
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      const ccx = cup.x + cup.w * 0.5;
      const ccy = cup.y + cup.h * 0.5;

      for (const b of bombs) {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(b.x, b.y, BLAST_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const pPower = cup.held ? PIP_HEAVY_IMPULSE : PIP_SOLO_IMPULSE;
        const pImp = P.computeBlastImpulse(pcx, pcy, b.x, b.y, BLAST_RADIUS, pPower, 0.3);
        if (pImp.falloff > 0) {
          api.fx.drawBlastArrow(ctx, pcx, pcy, pImp.vx, pImp.vy, '#fb923c');
        }
        if (!cup.held) {
          const cImp = P.computeBlastImpulse(ccx, ccy, b.x, b.y, BLAST_RADIUS, CUP_IMPULSE, 0.36);
          if (cImp.falloff > 0) {
            api.fx.drawBlastArrow(ctx, ccx, ccy, cImp.vx, cImp.vy, '#67e8f9');
          }
        }
      }

      // Bombs
      for (const b of bombs) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.fillStyle = '#292524';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, -11, 3 + Math.sin(timeElapsed * 20), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Player (Pip goblin courier)
      if (mode !== 'shattered') {
        const pby = player.y + player.h;
        ctx.save();
        ctx.translate(pcx, pby);
        ctx.scale(player.squashX, player.squashY);

        // Pointy goblin ears
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.moveTo(-10, -22);
        ctx.lineTo(-18, -26);
        ctx.lineTo(-9, -16);
        ctx.moveTo(10, -22);
        ctx.lineTo(18, -26);
        ctx.lineTo(9, -16);
        ctx.fill();

        // Royal courier vest
        ctx.fillStyle = '#be123c';
        ctx.beginPath();
        ctx.roundRect(-10, -18, 20, 18, 5);
        ctx.fill();

        // Head
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-9, -29, 18, 15, 6);
        ctx.fill();
        ctx.stroke();

        // Courier cap
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-9, -31, 18, 5);

        // Eyes
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-3 + player.facing * 2, -22, 2, 0, Math.PI * 2);
        ctx.arc(3 + player.facing * 2, -22, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Royal Teacup!
      if (cup.integrity > 0) {
        ctx.save();
        ctx.translate(ccx, ccy);
        ctx.rotate(cup.angle);

        // Saucer
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-13, 7, 26, 3);

        // Porcelain cup body
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-9, -7, 18, 14, [2, 2, 7, 7]);
        ctx.fill();
        ctx.stroke();

        // Handle
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(9, 0, 5, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();

        // Hot tea surface
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-7, -6, 14, 3);

        // Crack decals if damaged
        if (cup.integrity < 3) {
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-4, -5);
          ctx.lineTo(-1, 1);
          ctx.lineTo(-4, 5);
          ctx.stroke();
        }
        if (cup.integrity === 1) {
          ctx.beginPath();
          ctx.moveTo(4, -4);
          ctx.lineTo(2, 3);
          ctx.stroke();
        }
        ctx.restore();

        // Fall danger indicator if loose & falling fast!
        if (!cup.held && cup.vy > CRACK_SPEED) {
          ctx.save();
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillStyle = cup.vy >= SHATTER_SPEED ? '#fb7185' : '#fde047';
          ctx.textAlign = 'center';
          ctx.fillText('! CATCH !', ccx, cup.y - 10);
          ctx.restore();
        }
      }

      fx.render(ctx);

      // Level banner
      ctx.save();
      ctx.fillStyle = 'rgba(20, 12, 20, 0.78)';
      ctx.beginPath();
      ctx.roundRect(32, 30, 660, 28, 7);
      ctx.fill();
      ctx.font = '500 12px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#fef3c7';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${levelIdx + 1}. ${level.name} — ${level.subtitle}`, 44, 44);
      ctx.restore();

      ctx.restore();
    }

    function onPointerDown(x, y, button) {
      if (mode !== 'playing') return;
      if (button === 2) {
        toggleHoldOrLob();
      } else {
        placeBomb(true);
      }
    }

    function onKeyDown(code) {
      if (mode !== 'playing') return;
      if (code === 'Space') {
        detonateAllBombs();
      } else if (code === 'KeyE') {
        toggleHoldOrLob();
      } else if (code === 'KeyQ') {
        placeBomb(false);
      }
    }

    function getHudState() {
      const cups = '☕'.repeat(Math.max(0, cup.integrity)) + '·'.repeat(Math.max(0, 3 - cup.integrity));
      return [
        { text: `Porcelain: ${cups}`, tone: cup.integrity === 3 ? 'accent' : cup.integrity === 1 ? 'violet' : '' },
        { text: cup.held ? 'HOLDING (Heavy 73%)' : 'SOLO (Light 100%)', tone: cup.held ? '' : 'cyan' },
        { text: `Bombs: ${bombs.length}/${MAX_BOMBS}` }
      ];
    }

    return {
      startLevel(idx) {
        levelIdx = P.clamp(idx, 0, LEVELS.length - 1);
        buildLevel();
      },
      restart() {
        buildLevel();
      },
      update,
      render,
      onKeyDown,
      onKeyUp() {},
      onPointerDown,
      onPointerMove() {},
      onPointerUp() {},
      pause() {},
      resume() {},
      destroy() {
        fx.clear();
      },
      getHudState
    };
  }

  function renderPreview(ctx, w, h, t) {
    ctx.fillStyle = '#1a0f18';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#31212b';
    ctx.fillRect(16, 112, 328, 38);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(236, 104, 72, 8);

    const cycle = t % 2.4;
    const p = cycle / 2.4;

    // Bomb in middle
    const bx = 152;
    const by = 102;
    if (p < 0.35) {
      ctx.fillStyle = '#292524';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p < 0.55) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx, by, (p - 0.35) * 140, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Opposite split-launch arcs!
    const fly = Math.max(0, (p - 0.35) / 0.65);
    const pipX = 128 - fly * 65;
    const pipY = 106 - Math.sin(fly * Math.PI) * 35;
    const cupX = 176 + fly * 92;
    const cupY = 102 - Math.sin(fly * Math.PI) * 55;

    // Pip
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.roundRect(pipX - 6, pipY - 16, 12, 16, 4);
    ctx.fill();

    // Teacup
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cupX - 6, cupY - 8, 12, 10, 2);
    ctx.fill();
    ctx.stroke();
  }

  BA.games.handleWithBoom = {
    id: 'handleWithBoom',
    title: 'HANDLE WITH BOOM',
    subtitle: 'Two-Body Tea Delivery',
    genre: 'Slapstick Physics Puzzle',
    badge: 'DELIVERY',
    accent: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.42)',
    hook: 'Blast both Pip and a hilariously fragile Royal Teacup in opposite directions using Newton’s Third Law.',
    levelNames: LEVELS.map((l) => l.name),
    controls: [
      { keys: 'A / D / W', action: 'Move & Hop' },
      { keys: 'E / RMB', action: 'Set Down / Lob / Catch Teacup' },
      { keys: 'LMB / Q', action: 'Toss or Drop Delivery Bomb' },
      { keys: 'SPACE', action: 'Detonate Bombs!' }
    ],
    renderPreview,
    create: createGame
  };
})(typeof window !== 'undefined' ? window : globalThis);

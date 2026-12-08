(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});
  BA.games = BA.games || {};

  const W = 960;
  const H = 540;
  const GRAVITY = 880;
  const BOMB_GRAVITY = 360;
  const THROW_SPEED = 780;
  const BLAST_RADIUS = 185;
  const BLAST_IMPULSE = 685;
  const VOID_RADIUS = 250;
  const VOID_PULL = 735;
  const MAX_ACTIVE_BOMBS = 4;
  const MAX_AIR_THROWS = 2;
  const MAX_FOCUS = 1.2;

  const LEVELS = [
    {
      name: 'Push & Pull 101',
      subtitle: 'LMB Blast pushes away. RMB / Q Void pulls you toward ceilings — SPACE to detonate!',
      spawn: { x: 82, y: 386 },
      exit: { x: 854, y: 166, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 420, w: 210, h: 120 },
        { x: 430, y: 340, w: 185, h: 200 },
        { x: 640, y: 120, w: 165, h: 32 },
        { x: 775, y: 230, w: 161, h: 310 }
      ],
      hazards: [
        { x: 234, y: 506, w: 196, h: 34 },
        { x: 615, y: 506, w: 160, h: 34 }
      ],
      bouncePads: [],
      crates: [],
      plates: [],
      lasers: [],
      shards: [
        { x: 332, y: 280 },
        { x: 522, y: 285 },
        { x: 710, y: 210 }
      ]
    },
    {
      name: 'The Slingshot',
      subtitle: 'Stick a Violet Void Bomb to the overhead beam to slingshot across the chasm!',
      spawn: { x: 80, y: 366 },
      exit: { x: 856, y: 246, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 400, w: 196, h: 140 },
        { x: 400, y: 140, w: 170, h: 36 },
        { x: 745, y: 310, w: 191, h: 230 }
      ],
      hazards: [
        { x: 220, y: 506, w: 525, h: 34 }
      ],
      bouncePads: [],
      crates: [],
      plates: [],
      lasers: [],
      shards: [
        { x: 345, y: 255 },
        { x: 485, y: 235 },
        { x: 640, y: 220 }
      ]
    },
    {
      name: 'Heavy Lifting',
      subtitle: 'Yoink the Alloy Crate onto the green Pressure Plate to disable the Laser Barrier.',
      spawn: { x: 82, y: 406 },
      exit: { x: 858, y: 376, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 440, w: 912, h: 100 },
        { x: 210, y: 215, w: 165, h: 26 },
        { x: 350, y: 185, w: 25, h: 30 },
        { x: 748, y: 24, w: 28, h: 226 }
      ],
      hazards: [],
      bouncePads: [],
      crates: [
        { x: 265, y: 170, w: 38, h: 38 }
      ],
      plates: [
        { id: 'A', x: 540, y: 430, w: 66, h: 10 }
      ],
      lasers: [
        { id: 'A', x: 754, y: 250, w: 16, h: 190, need: ['A'] }
      ],
      shards: [
        { x: 284, y: 120 },
        { x: 573, y: 340 },
        { x: 675, y: 250 }
      ]
    },
    {
      name: 'Polarity Shaft',
      subtitle: 'Climb the reactor shaft by alternating Blast launches and ceiling Void pulls.',
      spawn: { x: 88, y: 438 },
      exit: { x: 846, y: 80, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 472, w: 912, h: 68 },
        { x: 550, y: 360, w: 386, h: 28 },
        { x: 24, y: 258, w: 325, h: 28 },
        { x: 385, y: 176, w: 155, h: 28 },
        { x: 580, y: 144, w: 356, h: 28 }
      ],
      hazards: [
        { x: 640, y: 456, w: 296, h: 16 }
      ],
      bouncePads: [],
      crates: [],
      plates: [],
      lasers: [],
      shards: [
        { x: 460, y: 330 },
        { x: 185, y: 205 },
        { x: 462, y: 122 }
      ]
    },
    {
      name: 'Dual Vault',
      subtitle: 'Deliver both Alloy Crates onto Plates A & B to unlock the vault exit.',
      spawn: { x: 78, y: 386 },
      exit: { x: 862, y: 356, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 420, w: 216, h: 120 },
        { x: 240, y: 474, w: 140, h: 66 },
        { x: 380, y: 420, w: 556, h: 120 },
        { x: 645, y: 196, w: 135, h: 24 },
        { x: 788, y: 24, w: 28, h: 230 }
      ],
      hazards: [],
      bouncePads: [],
      crates: [
        { x: 290, y: 432, w: 38, h: 38 },
        { x: 695, y: 154, w: 38, h: 38 }
      ],
      plates: [
        { id: 'A', x: 440, y: 410, w: 62, h: 10 },
        { id: 'B', x: 565, y: 410, w: 62, h: 10 }
      ],
      lasers: [
        { id: 'AB', x: 794, y: 254, w: 16, h: 166, need: ['A', 'B'] }
      ],
      shards: [
        { x: 309, y: 325 },
        { x: 530, y: 265 },
        { x: 714, y: 108 }
      ]
    },
    {
      name: 'Singularity Run',
      subtitle: 'Chain Repulsor Pads, Void overheads, and crate triggers in one high-altitude gauntlet!',
      spawn: { x: 76, y: 396 },
      exit: { x: 862, y: 156, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 430, w: 186, h: 110 },
        { x: 260, y: 455, w: 110, h: 85 },
        { x: 405, y: 118, w: 155, h: 32 },
        { x: 540, y: 350, w: 185, h: 28 },
        { x: 775, y: 220, w: 161, h: 320 },
        { x: 775, y: 24, w: 26, h: 85 }
      ],
      hazards: [
        { x: 210, y: 508, w: 50, h: 32 },
        { x: 370, y: 508, w: 405, h: 32 }
      ],
      bouncePads: [
        { x: 282, y: 443, w: 66, h: 12, boost: -585 }
      ],
      crates: [
        { x: 560, y: 308, w: 38, h: 38 }
      ],
      plates: [
        { id: 'A', x: 642, y: 340, w: 62, h: 10 }
      ],
      lasers: [
        { id: 'A', x: 780, y: 109, w: 16, h: 111, need: ['A'] }
      ],
      shards: [
        { x: 315, y: 270 },
        { x: 482, y: 220 },
        { x: 675, y: 245 }
      ]
    }
  ];

  function createGame(api) {
    const P = api.physics;
    const fx = new api.fx.FXManager();

    let levelIdx = 0;
    let level = LEVELS[0];
    let mode = 'playing'; // 'playing' | 'won' | 'dead'

    let player = {};
    let bombs = [];
    let crates = [];
    let plates = [];
    let lasers = [];
    let shards = [];
    let collectedShards = 0;
    let tethers = [];
    let timeElapsed = 0;

    function buildLevel() {
      level = LEVELS[levelIdx];
      mode = 'playing';
      fx.clear();

      player = {
        x: level.spawn.x,
        y: level.spawn.y,
        w: 24,
        h: 32,
        vx: 0,
        vy: 0,
        onGround: false,
        facing: 1,
        airThrows: MAX_AIR_THROWS,
        focusTime: MAX_FOCUS,
        squashX: 1,
        squashY: 1
      };

      bombs = [];
      tethers = [];
      crates = level.crates.map((c) => ({
        x: c.x,
        y: c.y,
        w: c.w,
        h: c.h,
        vx: 0,
        vy: 0,
        onGround: false
      }));

      plates = level.plates.map((p) => ({
        id: p.id,
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        pressed: false
      }));

      lasers = level.lasers.map((l) => ({
        id: l.id,
        x: l.x,
        y: l.y,
        w: l.w,
        h: l.h,
        need: l.need.slice(),
        active: true
      }));

      shards = level.shards.map((s) => ({
        x: s.x,
        y: s.y,
        r: 12,
        collected: false
      }));
      collectedShards = 0;
      timeElapsed = 0;
    }

    function getSolidRects(excludeCrate) {
      const list = level.walls.slice();
      for (const l of lasers) {
        if (l.active) list.push(l);
      }
      for (const c of crates) {
        if (c !== excludeCrate) list.push(c);
      }
      return list;
    }

    function throwBomb(kind) {
      if (mode !== 'playing') return;
      if (!player.onGround && player.airThrows <= 0) {
        fx.spawnPopup(player.x + 12, player.y - 16, 'Land to refill throws!', '#94a3b8');
        api.audio.playFail();
        return;
      }

      const ptr = api.getPointer();
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.42;
      const dx = ptr.x - pcx;
      const dy = ptr.y - pcy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;

      if (bombs.length >= MAX_ACTIVE_BOMBS) {
        const old = bombs.shift();
        fx.spawnSparks(old.x, old.y, 5, '#64748b');
      }

      bombs.push({
        kind, // 'blast' | 'void'
        x: pcx + ux * 16,
        y: pcy + uy * 16,
        vx: ux * THROW_SPEED + player.vx * 0.25,
        vy: uy * THROW_SPEED + player.vy * 0.15,
        stuck: false,
        nx: 0,
        ny: -1,
        age: 0
      });

      if (!player.onGround) player.airThrows -= 1;
      player.facing = ux >= 0 ? 1 : -1;
      api.audio.playJump();
      fx.spawnSparks(pcx + ux * 16, pcy + uy * 16, 6, kind === 'void' ? '#c084fc' : '#ffb703');
    }

    function detonateOne(bomb) {
      const isVoid = bomb.kind === 'void';
      const radius = isVoid ? VOID_RADIUS : BLAST_RADIUS;

      if (isVoid) {
        fx.spawnImplosion(bomb.x, bomb.y, radius, '#a855f7');
        fx.addShake(9);
        fx.addHitstop(0.028);
        api.audio.playImplode(1.05);
      } else {
        fx.spawnExplosion(bomb.x, bomb.y, radius, '#ff8c2b', '#fff5cc');
        fx.addShake(11);
        fx.addHitstop(0.032);
        api.audio.playBlast(1.05);
      }

      // Apply impulse to Player
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      if (isVoid) {
        const imp = P.computeImplosionImpulse(pcx, pcy, bomb.x, bomb.y, radius, VOID_PULL);
        if (imp.falloff > 0) {
          player.vx = player.vx * 0.3 + imp.vx;
          player.vy = player.vy * 0.25 + imp.vy - 95;
          player.onGround = false;
          player.squashX = 0.78;
          player.squashY = 1.24;
          tethers.push({ x1: pcx, y1: pcy, x2: bomb.x, y2: bomb.y, life: 0, maxLife: 0.24 });
        }
      } else {
        const imp = P.computeBlastImpulse(pcx, pcy, bomb.x, bomb.y, radius, BLAST_IMPULSE, 0.28);
        if (imp.falloff > 0) {
          player.vx = player.vx * 0.38 + imp.vx;
          player.vy = (imp.vy < 0 ? Math.min(player.vy * 0.2, 0) : player.vy * 0.35) + imp.vy;
          player.onGround = false;
          player.squashX = 0.76;
          player.squashY = 1.28;
        }
      }

      // Apply impulse to Crates
      for (const c of crates) {
        const ccx = c.x + c.w * 0.5;
        const ccy = c.y + c.h * 0.5;
        if (isVoid) {
          const imp = P.computeImplosionImpulse(ccx, ccy, bomb.x, bomb.y, radius, VOID_PULL * 0.9);
          if (imp.falloff > 0) {
            c.vx += imp.vx;
            c.vy += imp.vy - 90;
            c.onGround = false;
            tethers.push({ x1: ccx, y1: ccy, x2: bomb.x, y2: bomb.y, life: 0, maxLife: 0.24 });
          }
        } else {
          const imp = P.computeBlastImpulse(ccx, ccy, bomb.x, bomb.y, radius, BLAST_IMPULSE * 0.92, 0.34);
          if (imp.falloff > 0) {
            c.vx += imp.vx;
            c.vy += imp.vy;
            c.onGround = false;
          }
        }
      }
    }

    function detonateNext(all) {
      if (mode !== 'playing' || bombs.length === 0) return;
      if (all) {
        const list = bombs.slice();
        bombs = [];
        for (const b of list) detonateOne(b);
      } else {
        const b = bombs.shift();
        detonateOne(b);
      }
    }

    function triggerDeath(reason) {
      if (mode !== 'playing') return;
      mode = 'dead';
      fx.spawnDebris(player.x + 12, player.y + 16, '#a855f7', 14);
      fx.addShake(9);
      api.audio.playFail();
      fx.spawnPopup(player.x + 12, player.y - 16, reason || 'VAPORIZED!', '#ff595e');
      setTimeout(() => {
        if (mode === 'dead') buildLevel();
      }, 620);
    }

    function updateBombs(simDt) {
      const staticWalls = level.walls.slice();
      for (const l of lasers) {
        if (l.active) staticWalls.push(l);
      }

      for (const b of bombs) {
        b.age += simDt;
        if (b.stuck) continue;
        const nx = b.x + b.vx * simDt;
        const ny = b.y + (b.vy + BOMB_GRAVITY * simDt * 0.5) * simDt;
        b.vy += BOMB_GRAVITY * simDt;

        const hit = P.raycastRects(b.x, b.y, nx, ny, staticWalls);
        if (hit) {
          b.x = hit.x + hit.nx * 9;
          b.y = hit.y + hit.ny * 9;
          b.nx = hit.nx;
          b.ny = hit.ny;
          b.vx = 0;
          b.vy = 0;
          b.stuck = true;
          api.audio.playSwitch();
          fx.spawnSparks(b.x, b.y, 5, b.kind === 'void' ? '#c084fc' : '#ffd166');
        } else {
          b.x = nx;
          b.y = ny;
          if (b.x < 24 || b.x > W - 24 || b.y < 24 || b.y > H + 40) {
            b.stuck = true;
          }
        }
      }
    }

    function updateCratesAndPlates(simDt) {
      for (const c of crates) {
        c.vy = Math.min(860, c.vy + GRAVITY * simDt);
        c.vx *= c.onGround ? Math.pow(0.82, simDt * 60) : Math.pow(0.985, simDt * 60);
        if (Math.abs(c.vx) < 4) c.vx = 0;

        const res = P.moveAndCollide(c, getSolidRects(c), simDt);
        if (res.landedSpeed > 220) {
          api.audio.playLand();
        }
        c.x = P.clamp(c.x, 24, W - 24 - c.w);
      }

      // Check Pressure Plates
      const activeIds = new Set();
      for (const pl of plates) {
        const triggerBox = { x: pl.x - 2, y: pl.y - 10, w: pl.w + 4, h: pl.h + 12 };
        let isPressed = P.rectsOverlap(player, triggerBox);
        if (!isPressed) {
          for (const c of crates) {
            if (P.rectsOverlap(c, triggerBox)) {
              isPressed = true;
              break;
            }
          }
        }
        if (isPressed && !pl.pressed) {
          api.audio.playSwitch();
          fx.spawnSparks(pl.x + pl.w * 0.5, pl.y, 10, '#4ade80');
        }
        pl.pressed = isPressed;
        if (isPressed) activeIds.add(pl.id);
      }

      for (const l of lasers) {
        const shouldDisable = l.need.every((id) => activeIds.has(id));
        if (l.active && shouldDisable) {
          fx.spawnPopup(l.x + l.w * 0.5, l.y + 18, 'LASER OFF', '#6ee7b7');
        }
        l.active = !shouldDisable;
      }
    }

    function updatePlayer(simDt) {
      const moveLeft = api.isKeyDown('KeyA') || api.isKeyDown('ArrowLeft');
      const moveRight = api.isKeyDown('KeyD') || api.isKeyDown('ArrowRight');
      const jumpKey = api.isKeyDown('KeyW') || api.isKeyDown('ArrowUp');

      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (dir !== 0) player.facing = dir;

      const accel = player.onGround ? 1900 : 1080;
      const maxWalk = 235;
      if (dir !== 0) {
        const target = dir * maxWalk;
        if (Math.abs(player.vx) <= maxWalk || Math.sign(player.vx) !== dir) {
          if (player.vx < target) player.vx = Math.min(target, player.vx + accel * simDt);
          else if (player.vx > target) player.vx = Math.max(target, player.vx - accel * simDt);
        }
      } else {
        const friction = player.onGround ? 1650 : 95;
        if (Math.abs(player.vx) <= friction * simDt) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * friction * simDt;
      }

      if (jumpKey && player.onGround) {
        player.vy = -325;
        player.onGround = false;
        player.squashX = 0.82;
        player.squashY = 1.22;
        api.audio.playJump();
      }

      player.vy = Math.min(940, player.vy + GRAVITY * simDt);

      const res = P.moveAndCollide(player, getSolidRects(null), simDt);
      if (player.onGround) {
        player.airThrows = MAX_AIR_THROWS;
        player.focusTime = Math.min(MAX_FOCUS, player.focusTime + simDt * 2.5);
      }
      if (res.landedSpeed > 180) {
        player.squashX = 1.24;
        player.squashY = 0.78;
        api.audio.playLand();
      }

      player.squashX = P.lerp(player.squashX, 1, Math.min(1, simDt * 14));
      player.squashY = P.lerp(player.squashY, 1, Math.min(1, simDt * 14));

      // Bounce pads
      for (const pad of level.bouncePads) {
        if (P.rectsOverlap(player, { x: pad.x, y: pad.y - 4, w: pad.w, h: pad.h + 4 })) {
          player.vy = pad.boost;
          player.onGround = false;
          player.airThrows = MAX_AIR_THROWS;
          api.audio.playJump();
          fx.spawnSparks(pad.x + pad.w * 0.5, pad.y, 12, '#22d3ee');
        }
      }

      // Hazards
      for (const h of level.hazards) {
        if (P.rectsOverlap(player, h)) {
          triggerDeath('ZAPPED!');
          return;
        }
      }
      if (player.y > H + 40) {
        triggerDeath('VOIDED!');
        return;
      }

      // Collect Data-Shards
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      for (const s of shards) {
        if (!s.collected && Math.hypot(pcx - s.x, pcy - s.y) <= s.r + 16) {
          s.collected = true;
          collectedShards += 1;
          api.audio.playCollect();
          fx.spawnSparks(s.x, s.y, 12, '#22d3ee');
          fx.spawnPopup(s.x, s.y - 14, '+SHARD', '#67e8f9');
        }
      }

      // Exit check
      if (P.rectsOverlap(player, level.exit)) {
        mode = 'won';
        const stars = collectedShards === shards.length ? 3 : collectedShards >= 1 ? 2 : 1;
        api.completeLevel({
          levelIdx,
          stars,
          title: `${level.name} Cleared!`,
          subtitle: 'Mastery of push & pull propulsion.',
          stats: [
            { label: 'Data Shards', value: `${collectedShards}/${shards.length}` },
            { label: 'Time', value: `${timeElapsed.toFixed(1)}s` }
          ]
        });
      }
    }

    function isFocusActive() {
      const ptr = api.getPointer();
      return (
        mode === 'playing' &&
        !player.onGround &&
        player.focusTime > 0.02 &&
        (ptr.down || ptr.rightDown || api.isKeyDown('ShiftLeft') || api.isKeyDown('ShiftRight'))
      );
    }

    function update(dt) {
      timeElapsed += dt;
      fx.update(dt);
      if (fx.consumeHitstop(dt)) return;

      for (let i = tethers.length - 1; i >= 0; i--) {
        tethers[i].life += dt;
        if (tethers[i].life >= tethers[i].maxLife) tethers.splice(i, 1);
      }

      if (mode !== 'playing') return;

      const focusing = isFocusActive();
      let simDt = dt;
      if (focusing) {
        simDt = dt * 0.35;
        player.focusTime = Math.max(0, player.focusTime - dt);
      }

      updateBombs(simDt);
      updateCratesAndPlates(simDt);
      updatePlayer(simDt);
    }

    function render(ctx) {
      const shake = fx.getShakeOffset();
      ctx.save();
      ctx.translate(shake.x, shake.y);

      // Obsidian Sci-Fi Blueprint Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a0d16');
      bg.addColorStop(1, '#121226');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Blueprint grid
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.055)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Focus slow-mo vignette
      if (isFocusActive()) {
        ctx.save();
        const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, 180, W * 0.5, H * 0.5, 560);
        vg.addColorStop(0, 'rgba(168, 85, 247, 0)');
        vg.addColorStop(1, 'rgba(139, 92, 246, 0.28)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      fx.renderScorches(ctx);

      // Hazards (Plasma Spikes)
      for (const h of level.hazards) {
        ctx.fillStyle = '#881337';
        ctx.fillRect(h.x, h.y + 8, h.w, h.h - 8);
        ctx.fillStyle = '#fb7185';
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
        ctx.fillStyle = '#1b2033';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#364166';
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
      }

      // Repulsor Bounce Pads
      for (const pad of level.bouncePads) {
        ctx.save();
        ctx.fillStyle = '#083344';
        ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(pad.x + 3, pad.y, pad.w - 6, 4);
        ctx.restore();
      }

      // Pressure Plates
      for (const pl of plates) {
        ctx.save();
        const py = pl.pressed ? pl.y + 4 : pl.y;
        ctx.fillStyle = pl.pressed ? '#22c55e' : '#eab308';
        ctx.fillRect(pl.x, py, pl.w, pl.pressed ? pl.h - 4 : pl.h);
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.fillText(pl.id, pl.x + pl.w * 0.5, pl.y - 5);
        ctx.restore();
      }

      // Laser Barriers
      for (const l of lasers) {
        if (!l.active) {
          ctx.save();
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.35)';
          ctx.setLineDash([4, 6]);
          ctx.strokeRect(l.x + 4, l.y, l.w - 8, l.h);
          ctx.restore();
          continue;
        }
        ctx.save();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
        ctx.fillRect(l.x - 4, l.y, l.w + 8, l.h);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(l.x + 4, l.y, l.w - 8, l.h);
        ctx.fillStyle = '#ffe4e6';
        ctx.fillRect(l.x + 6, l.y, l.w - 12, l.h);
        ctx.restore();
      }

      // Crates
      for (const c of crates) {
        ctx.save();
        ctx.fillStyle = '#334155';
        ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
        ctx.beginPath();
        ctx.moveTo(c.x + 4, c.y + 4);
        ctx.lineTo(c.x + c.w - 4, c.y + c.h - 4);
        ctx.moveTo(c.x + c.w - 4, c.y + 4);
        ctx.lineTo(c.x + 4, c.y + c.h - 4);
        ctx.stroke();
        ctx.restore();
      }

      // Exit Portal
      {
        const ex = level.exit;
        ctx.save();
        ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
        ctx.beginPath();
        ctx.roundRect(ex.x - 6, ex.y - 6, ex.w + 12, ex.h + 6, 12);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ex.x, ex.y, ex.w, ex.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#67e8f9';
        ctx.textAlign = 'center';
        ctx.fillText('EXIT', ex.x + ex.w * 0.5, ex.y - 10);
        ctx.restore();
      }

      // Data-Shards
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        if (s.collected) continue;
        const bob = Math.sin(timeElapsed * 4.2 + i) * 4;
        ctx.save();
        ctx.translate(s.x, s.y + bob);
        ctx.rotate(timeElapsed * 1.4 + i);
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#cffafe';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(9, 0);
        ctx.lineTo(0, 11);
        ctx.lineTo(-9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Void Tether Beams
      for (const t of tethers) {
        const alpha = 1 - t.life / t.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#d8b4fe';
        ctx.lineWidth = 4 * alpha;
        ctx.beginPath();
        ctx.moveTo(t.x1, t.y1);
        ctx.lineTo(t.x2, t.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Aim Trajectory & Ghost Surface Marker
      if (mode === 'playing') {
        const ptr = api.getPointer();
        const pcx = player.x + player.w * 0.5;
        const pcy = player.y + player.h * 0.42;
        const dx = ptr.x - pcx;
        const dy = ptr.y - pcy;
        const len = Math.hypot(dx, dy) || 1;
        const vx = (dx / len) * THROW_SPEED;
        const vy = (dy / len) * THROW_SPEED;
        api.fx.drawTrajectoryArc(ctx, pcx, pcy, vx, vy, BOMB_GRAVITY, 12, 'rgba(226, 232, 240, 0.45)', 0.035);

        // Raycast short preview for sticky spot
        const hit = P.raycastRects(pcx, pcy, pcx + (dx / len) * 460, pcy + (dy / len) * 460, level.walls);
        if (hit) {
          ctx.save();
          ctx.strokeStyle = 'rgba(216, 180, 254, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(hit.x + hit.nx * 9, hit.y + hit.ny * 9, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Active Bombs + Live Polarity Arrows
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;

      bombs.forEach((b, idx) => {
        const isVoid = b.kind === 'void';
        const rad = isVoid ? VOID_RADIUS : BLAST_RADIUS;
        const col = isVoid ? '#a855f7' : '#ff8c2b';

        // Radius ring for oldest bomb (next to detonate!)
        ctx.save();
        ctx.strokeStyle = idx === 0 ? (isVoid ? 'rgba(192, 132, 252, 0.34)' : 'rgba(255, 170, 60, 0.34)') : 'rgba(255,255,255,0.1)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = idx === 0 ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Preview impulse arrow on player if oldest bomb affects player
        if (idx === 0) {
          if (isVoid) {
            const imp = P.computeImplosionImpulse(pcx, pcy, b.x, b.y, rad, VOID_PULL);
            if (imp.falloff > 0) api.fx.drawBlastArrow(ctx, pcx, pcy, imp.vx, imp.vy, '#d8b4fe');
          } else {
            const imp = P.computeBlastImpulse(pcx, pcy, b.x, b.y, rad, BLAST_IMPULSE, 0.28);
            if (imp.falloff > 0) api.fx.drawBlastArrow(ctx, pcx, pcy, imp.vx, imp.vy, '#ffd166');
          }
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        if (isVoid) {
          // Swirling violet singularity
          ctx.fillStyle = '#2e1065';
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.rotate(timeElapsed * 5);
          ctx.strokeStyle = '#e9d5ff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, Math.PI);
          ctx.stroke();
        } else {
          // Amber blast orb
          ctx.fillStyle = '#431407';
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Order badge (1 = next SPACE)
        ctx.rotate(0);
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(idx === 0 ? '★' : String(idx + 1), 0, -16);
        ctx.restore();
      });

      // Player (Polari twin-core droid)
      if (mode !== 'dead') {
        const pby = player.y + player.h;
        ctx.save();
        ctx.translate(pcx, pby);
        ctx.scale(player.squashX, player.squashY);

        // Twin glowing shoulder cores (amber left, violet right)
        ctx.fillStyle = '#ff8c2b';
        ctx.beginPath();
        ctx.arc(-10, -20, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(10, -20, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Chassis
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-11, -30, 22, 29, 7);
        ctx.fill();
        ctx.stroke();

        // Visor
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(-8 + player.facing * 2, -25, 16, 9, 4);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-2 + player.facing * 3, -20.5, 2, 0, Math.PI * 2);
        ctx.arc(4 + player.facing * 3, -20.5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Air-throw pips above Polari
        for (let i = 0; i < MAX_AIR_THROWS; i++) {
          const filled = i < player.airThrows;
          ctx.fillStyle = filled ? '#d8b4fe' : 'rgba(148, 163, 184, 0.25)';
          ctx.beginPath();
          ctx.arc(pcx - 6 + i * 12, player.y - 10, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      fx.render(ctx);

      // Level banner
      ctx.save();
      ctx.fillStyle = 'rgba(10, 13, 22, 0.75)';
      ctx.beginPath();
      ctx.roundRect(32, 30, 620, 28, 7);
      ctx.fill();
      ctx.font = '500 12px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${levelIdx + 1}. ${level.name} — ${level.subtitle}`, 44, 44);
      ctx.restore();

      ctx.restore();
    }

    function onPointerDown(x, y, button, e) {
      if (mode !== 'playing') return;
      const isVoid = button === 2 || (e && e.shiftKey);
      throwBomb(isVoid ? 'void' : 'blast');
    }

    function onKeyDown(code, e) {
      if (mode !== 'playing') return;
      if (code === 'Space' || code === 'KeyE') {
        detonateNext(Boolean(e && e.shiftKey));
      } else if (code === 'KeyQ' || code === 'KeyK') {
        throwBomb('void');
      }
    }

    function getHudState() {
      const nextKind = bombs[0] ? (bombs[0].kind === 'void' ? 'NEXT: VOID' : 'NEXT: BLAST') : 'READY';
      return [
        { text: 'LMB: Blast', tone: 'accent' },
        { text: 'RMB / Q: Void', tone: 'violet' },
        { text: `Active: ${bombs.length}/${MAX_ACTIVE_BOMBS} (${nextKind})` },
        { text: `Air Throws: ${player.airThrows}/${MAX_AIR_THROWS}` },
        { text: `Shards: ★ ${collectedShards}/${shards.length}`, tone: 'cyan' }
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
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, w, h);

    // Overhead beam + side ledges
    ctx.fillStyle = '#1f2640';
    ctx.fillRect(14, 114, 74, 36);
    ctx.fillRect(140, 42, 80, 18);
    ctx.fillRect(272, 96, 74, 54);

    // Void bomb on ceiling
    const vx = 180;
    const vy = 66;
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(vx, vy, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#2e1065';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(vx, vy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Blast bomb on right
    const bx = 258;
    const by = 112;
    ctx.fillStyle = '#431407';
    ctx.strokeStyle = '#ff8c2b';
    ctx.beginPath();
    ctx.arc(bx, by, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Polari slingshot arc
    const p = (t * 0.55) % 1;
    const px = 48 + p * 255;
    const py = 104 - Math.sin(p * Math.PI) * 56;
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.45)';
    ctx.lineWidth = 2;
    if (p > 0.25 && p < 0.65) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(vx, vy);
      ctx.stroke();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(px - 7, py - 18, 14, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px - 4, py - 14, 8, 4);
  }

  BA.games.implodeExplode = {
    id: 'implodeExplode',
    title: 'BANG & YOINK',
    subtitle: 'Dual-Polarity Physics',
    genre: 'Push / Pull Acrobatics',
    badge: 'POLARITY',
    accent: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.44)',
    hook: 'Stick Amber Blast Bombs to push away and Violet Void Bombs to yank yourself past ceilings in midair.',
    levelNames: LEVELS.map((l) => l.name),
    controls: [
      { keys: 'A / D / W', action: 'Move & Hop' },
      { keys: 'Left Click', action: 'Throw Blast (Push)' },
      { keys: 'Right Click / Q', action: 'Throw Void (Pull)' },
      { keys: 'SPACE / E', action: 'Detonate Next (Shift: All)' },
      { keys: 'Hold Click in Air', action: 'Focus Slow-Mo' }
    ],
    renderPreview,
    create: createGame
  };
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});
  BA.games = BA.games || {};

  const W = 960;
  const H = 540;
  const SHAFT_X = 160;
  const SHAFT_W = 640;
  const COLS = 20;
  const TILE = 32; // 20 * 32 = 640
  const GRAVITY = 880;
  const PX_PER_METER = 14;

  // Tile types
  const T_AIR = 0;
  const T_ROCK = 1;
  const T_GOLD = 2;
  const T_STEEL = 3;
  const T_GAS = 4;

  const UPGRADE_POOL = [
    {
      id: 'bouncer',
      name: 'Bouncer Bombs',
      icon: '🏀',
      desc: 'Thrown bombs ricochet off walls & gain +15% blast radius.'
    },
    {
      id: 'cluster',
      name: 'Cluster Cracker',
      icon: '🧨',
      desc: 'Every bomb spawns 2 mini-crackers that carve extra rock!'
    },
    {
      id: 'overclock',
      name: 'Overclock Mag',
      icon: '⚡',
      desc: '+1 max bomb slot and 35% faster midair recharge.'
    },
    {
      id: 'shield',
      name: 'Magma Shield',
      icon: '🛡️',
      desc: 'Blocks 1 lava contact with an emergency sky-rocket!'
    },
    {
      id: 'magnet',
      name: 'Blast Magnet',
      icon: '🧲',
      desc: 'Auto-pulls gems from afar and adds +15% blast lift.'
    },
    {
      id: 'voidhook',
      name: 'Void Hook',
      icon: '🌀',
      desc: 'RMB / Q fires a Violet Pull Bomb to yank upward!'
    }
  ];

  function createGame(api) {
    const P = api.physics;
    const fx = new api.fx.FXManager();

    let mode = 'playing'; // 'playing' | 'upgrade' | 'dead'
    let paused = false;

    let grid = new Map(); // key `${col},${row}` -> tileType
    let generatedTopRow = 12;
    let startY = 350;
    let camY = 0;
    let lavaY = 580;

    let player = {};
    let bombs = [];
    let gems = [];
    let upgrades = {};
    let upgradeChoices = [];

    let altitude = 0;
    let maxAltitude = 0;
    let bestAltitude = 0;
    let score = 0;
    let airCombo = 0;
    let heat = 0;
    let mag = 3;
    let maxMag = 3;
    let rechargeTimer = 0;
    let nextAirlockAlt = 150;
    let savedRunRecord = false;
    let timeElapsed = 0;

    function key(c, r) {
      return `${c},${r}`;
    }

    function getTile(c, r) {
      if (c <= 0 || c >= COLS - 1) return T_STEEL;
      if (r >= 13) return T_STEEL;
      return grid.get(key(c, r)) || T_AIR;
    }

    function setTile(c, r, type) {
      if (c <= 0 || c >= COLS - 1) return;
      if (type === T_AIR) grid.delete(key(c, r));
      else grid.set(key(c, r), type);
    }

    function generateChunk(topRow) {
      // Generates 4 rows: topRow, topRow+1, topRow+2, topRow+3
      // Guaranteed climbable openings + staggered steel girders
      const gap1 = 2 + Math.floor(Math.random() * 6);
      const gap2 = 10 + Math.floor(Math.random() * 6);

      for (let r = topRow; r < topRow + 4; r++) {
        const isGirderRow = (r - topRow) === 3;
        const isRockBand = (r - topRow) <= 1;

        for (let c = 1; c < COLS - 1; c++) {
          if (c === 0 || c === COLS - 1) {
            setTile(c, r, T_STEEL);
            continue;
          }
          // Leave clean air chimneys at gap1 & gap2
          if (Math.abs(c - gap1) <= 1 || Math.abs(c - gap2) <= 1) {
            setTile(c, r, T_AIR);
            continue;
          }

          if (isRockBand) {
            const roll = Math.random();
            if (roll < 0.06) setTile(c, r, T_GAS);
            else if (roll < 0.16) setTile(c, r, T_GOLD);
            else if (roll < 0.64) setTile(c, r, T_ROCK);
          } else if (Math.random() < 0.18) {
            setTile(c, r, T_ROCK);
          }
        }

        if (isGirderRow) {
          // Place 2 reliable 3-tile steel footholds away from blocking entire shaft
          const leftSteel = 2 + Math.floor(Math.random() * 4);
          const rightSteel = 12 + Math.floor(Math.random() * 4);
          for (let dx = 0; dx < 3; dx++) {
            setTile(leftSteel + dx, r, T_STEEL);
            setTile(rightSteel + dx, r, T_STEEL);
          }
        }
      }
    }

    function ensureRowsAbove(targetRow) {
      while (generatedTopRow > targetRow) {
        generatedTopRow -= 4;
        generateChunk(generatedTopRow);
      }
    }

    function pruneRowsBelow(bottomRow) {
      for (const k of grid.keys()) {
        const parts = k.split(',');
        const r = parseInt(parts[1], 10);
        if (r > bottomRow) grid.delete(k);
      }
    }

    function initRun() {
      const prog = api.storage.getGameProgress('upblast');
      bestAltitude = prog.bestAltitude || 0;

      mode = 'playing';
      paused = false;
      fx.clear();
      grid.clear();

      // Solid base platform at row 12..13
      for (let c = 1; c < COLS - 1; c++) {
        setTile(c, 12, T_STEEL);
      }
      // Friendly starter rock arch above spawn to teach rock carving right away!
      for (let c = 4; c <= 15; c++) {
        if (c !== 9 && c !== 10) setTile(c, 6, T_ROCK);
      }
      setTile(7, 6, T_GOLD);
      setTile(12, 6, T_GAS);

      generatedTopRow = 4;
      ensureRowsAbove(-32);

      startY = 12 * TILE - 32;
      player = {
        x: SHAFT_X + SHAFT_W * 0.5 - 12,
        y: startY,
        w: 24,
        h: 30,
        vx: 0,
        vy: 0,
        onGround: false,
        facing: 1,
        squashX: 1,
        squashY: 1,
        invuln: 0
      };

      camY = player.y - 310;
      lavaY = startY + 250;

      bombs = [];
      gems = [];
      upgrades = {
        bouncer: 0,
        cluster: 0,
        overclock: 0,
        shield: 0,
        magnet: 0,
        voidhook: 0
      };
      upgradeChoices = [];

      altitude = 0;
      maxAltitude = 0;
      score = 0;
      airCombo = 0;
      heat = 0;
      maxMag = 3;
      mag = 3;
      rechargeTimer = 0;
      nextAirlockAlt = 150;
      savedRunRecord = false;
      timeElapsed = 0;
    }

    function getNearbyTileRects(x, y, w, h) {
      const rects = [];
      const minC = Math.max(0, Math.floor((x - SHAFT_X) / TILE) - 1);
      const maxC = Math.min(COLS - 1, Math.floor((x + w - SHAFT_X) / TILE) + 1);
      const minR = Math.floor(y / TILE) - 1;
      const maxR = Math.floor((y + h) / TILE) + 1;

      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const t = getTile(c, r);
          if (t !== T_AIR) {
            rects.push({
              x: SHAFT_X + c * TILE,
              y: r * TILE,
              w: TILE,
              h: TILE,
              type: t,
              c,
              r
            });
          }
        }
      }
      return rects;
    }

    function openUpgradeAirlock() {
      mode = 'upgrade';
      // Pick 3 distinct upgrades from pool (excluding voidhook/shield if already maxed, or allow stacking!)
      const available = UPGRADE_POOL.filter((u) => {
        if (u.id === 'voidhook' && upgrades.voidhook > 0) return false;
        if (u.id === 'shield' && upgrades.shield > 0) return false;
        return true;
      });
      const shuffled = available.slice().sort(() => Math.random() - 0.5);
      upgradeChoices = shuffled.slice(0, 3);
      api.audio.playSwitch();
    }

    function pickUpgrade(idx) {
      if (mode !== 'upgrade' || !upgradeChoices[idx]) return;
      const chosen = upgradeChoices[idx];
      upgrades[chosen.id] = (upgrades[chosen.id] || 0) + 1;
      if (chosen.id === 'overclock') {
        maxMag = 3 + upgrades.overclock;
        mag = maxMag;
      }
      api.audio.playCollect();
      fx.spawnPopup(player.x + 12, player.y - 24, `+${chosen.name.toUpperCase()}!`, '#fde047');
      nextAirlockAlt += 150;
      mode = 'playing';
    }

    function spawnBomb(kind, x, y, vx, vy, fuse, bounceLeft) {
      bombs.push({
        kind, // 'blast' | 'void' | 'mini'
        x,
        y,
        vx,
        vy,
        fuse,
        stuck: false,
        bounceLeft: bounceLeft || 0
      });
    }

    function throwAimedBomb(kind) {
      if (mode !== 'playing') return;
      if (kind === 'void' && !upgrades.voidhook) return;
      if (mag <= 0) {
        fx.spawnPopup(player.x + 12, player.y - 16, 'Recharging...', '#94a3b8');
        return;
      }

      const ptr = api.getPointer();
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.4;
      const worldAimX = ptr.x;
      const worldAimY = ptr.y + camY;
      const dx = worldAimX - pcx;
      const dy = worldAimY - pcy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;

      mag -= 1;
      player.facing = ux >= 0 ? 1 : -1;
      api.audio.playJump();
      spawnBomb(
        kind,
        pcx + ux * 14,
        pcy + uy * 14,
        ux * 620 + player.vx * 0.25,
        uy * 620 + player.vy * 0.15,
        kind === 'void' ? 0.28 : 0.46,
        kind === 'blast' && upgrades.bouncer ? 1 + upgrades.bouncer : 0
      );
    }

    function dropFootBomb() {
      if (mode !== 'playing') return;
      if (mag <= 0) {
        fx.spawnPopup(player.x + 12, player.y - 16, 'Recharging...', '#94a3b8');
        return;
      }
      mag -= 1;
      const pcx = player.x + player.w * 0.5;
      const pby = player.y + player.h + 2;
      spawnBomb('blast', pcx, pby, 0, 120, 0.08, 0);
    }

    function detonateBomb(b) {
      const isVoid = b.kind === 'void';
      const isMini = b.kind === 'mini';
      const baseRad = isVoid ? 225 : isMini ? 90 : 132 + (heat / 100) * 32 + upgrades.bouncer * 14;
      const baseImp = (isVoid ? 690 : isMini ? 320 : 660) * (1 + upgrades.magnet * 0.15);

      if (isVoid) {
        fx.spawnImplosion(b.x, b.y, baseRad, '#a855f7');
        api.audio.playImplode(1.0);
        fx.addShake(8);
      } else {
        fx.spawnExplosion(b.x, b.y, baseRad, isMini ? '#fb923c' : '#ff6b2b', '#fff5cc');
        api.audio.playBlast(isMini ? 0.65 : 1.0);
        fx.addShake(isMini ? 5 : 10);
        if (!isMini) fx.addHitstop(0.02);
      }

      // Carve destructible tiles inside blast radius!
      if (!isVoid) {
        const minC = Math.max(1, Math.floor((b.x - baseRad - SHAFT_X) / TILE));
        const maxC = Math.min(COLS - 2, Math.floor((b.x + baseRad - SHAFT_X) / TILE));
        const minR = Math.floor((b.y - baseRad) / TILE);
        const maxR = Math.floor((b.y + baseRad) / TILE);

        let carvedCount = 0;
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const t = getTile(c, r);
            if (t === T_AIR || t === T_STEEL) continue;
            const tx = SHAFT_X + c * TILE + TILE * 0.5;
            const ty = r * TILE + TILE * 0.5;
            if (Math.hypot(tx - b.x, ty - b.y) <= baseRad * 0.88) {
              setTile(c, r, T_AIR);
              carvedCount += 1;
              if (t === T_ROCK) {
                fx.spawnDebris(tx, ty, '#64748b', 5);
                if (Math.random() < 0.35) {
                  gems.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 90, vy: -120, val: 25, color: '#38bdf8' });
                }
              } else if (t === T_GOLD) {
                fx.spawnDebris(tx, ty, '#fbbf24', 7);
                gems.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 110, vy: -150, val: 100, color: '#fde047' });
                gems.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 110, vy: -170, val: 100, color: '#fde047' });
              } else if (t === T_GAS) {
                fx.spawnPopup(tx, ty - 16, 'GAS CHAIN!', '#4ade80');
                fx.spawnExplosion(tx, ty, 190, '#4ade80', '#ecfccb');
                api.audio.playBlast(1.3);
                // Recursive chain blast from gas pocket!
                spawnBomb('blast', tx, ty, 0, 0, 0.01, 0);
              }
            }
          }
        }
        if (carvedCount > 0) {
          api.audio.playRockBreak();
          score += carvedCount * 15 * Math.max(1, airCombo);
          heat = Math.min(100, heat + carvedCount * 4);
        }
      }

      // Apply impulse on Mole-Bot
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      if (isVoid) {
        const imp = P.computeImplosionImpulse(pcx, pcy, b.x, b.y, baseRad, baseImp);
        if (imp.falloff > 0) {
          player.vx = player.vx * 0.3 + imp.vx;
          player.vy = player.vy * 0.2 + imp.vy - 100;
          player.onGround = false;
          airCombo += 1;
          heat = Math.min(100, heat + 12);
        }
      } else {
        const imp = P.computeBlastImpulse(pcx, pcy, b.x, b.y, baseRad, baseImp, 0.34);
        if (imp.falloff > 0) {
          player.vx = player.vx * 0.38 + imp.vx;
          player.vy = (imp.vy < 0 ? Math.min(player.vy * 0.2, 0) : player.vy * 0.35) + imp.vy;
          player.onGround = false;
          player.squashX = 0.76;
          player.squashY = 1.28;
          if (!isMini) {
            airCombo += 1;
            heat = Math.min(100, heat + 10);
            if (airCombo >= 2) {
              fx.spawnPopup(pcx, player.y - 16, `HEAT x${airCombo}`, '#ff9f43');
            }
          }
        }
      }

      // Cluster Cracker mini-bombs
      if (b.kind === 'blast' && upgrades.cluster > 0) {
        const count = 2 * upgrades.cluster;
        for (let i = 0; i < count; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          spawnBomb('mini', b.x, b.y, side * (140 + i * 35), -220 - Math.random() * 80, 0.32, 0);
        }
      }
    }

    function updateBombs(dt) {
      for (let i = bombs.length - 1; i >= 0; i--) {
        const b = bombs[i];
        b.fuse -= dt;
        if (b.fuse <= 0) {
          bombs.splice(i, 1);
          detonateBomb(b);
          continue;
        }
        if (b.stuck) continue;

        b.vy += 600 * dt;
        const nx = b.x + b.vx * dt;
        const ny = b.y + b.vy * dt;
        const rects = getNearbyTileRects(Math.min(b.x, nx) - 16, Math.min(b.y, ny) - 16, Math.abs(nx - b.x) + 32, Math.abs(ny - b.y) + 32);
        const hit = P.raycastRects(b.x, b.y, nx, ny, rects);
        if (hit) {
          if (hit.rect.type === T_GAS) {
            b.x = hit.x;
            b.y = hit.y;
            bombs.splice(i, 1);
            detonateBomb(b);
            continue;
          }
          if (b.bounceLeft > 0) {
            b.bounceLeft -= 1;
            if (hit.nx !== 0) b.vx = -b.vx * 0.72;
            if (hit.ny !== 0) b.vy = -b.vy * 0.72;
            b.x = hit.x + hit.nx * 5;
            b.y = hit.y + hit.ny * 5;
            api.audio.playSwitch();
          } else {
            b.x = hit.x + hit.nx * 6;
            b.y = hit.y + hit.ny * 6;
            b.vx = 0;
            b.vy = 0;
            b.stuck = true;
            // Shorten remaining fuse cleanly upon impact for snappy feel!
            b.fuse = Math.min(b.fuse, 0.16);
          }
        } else {
          b.x = nx;
          b.y = ny;
        }
      }
    }

    function updateGems(dt) {
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      const magnetDist = 64 + upgrades.magnet * 140;

      for (let i = gems.length - 1; i >= 0; i--) {
        const g = gems[i];
        const d = Math.hypot(pcx - g.x, pcy - g.y);
        if (d < magnetDist) {
          g.vx = ((pcx - g.x) / Math.max(1, d)) * 420;
          g.vy = ((pcy - g.y) / Math.max(1, d)) * 420;
        } else {
          g.vy = Math.min(480, g.vy + 520 * dt);
        }
        g.x = P.clamp(g.x + g.vx * dt, SHAFT_X + TILE + 6, SHAFT_X + SHAFT_W - TILE - 6);
        g.y += g.vy * dt;

        if (d < 24) {
          score += g.val;
          heat = Math.min(100, heat + 6);
          api.audio.playCollect();
          fx.spawnPopup(g.x, g.y - 10, `+${g.val}`, g.color);
          gems.splice(i, 1);
          continue;
        }
        if (g.y > lavaY + 30) {
          gems.splice(i, 1);
        }
      }
    }

    function update(dt) {
      timeElapsed += dt;
      fx.update(dt);
      if (fx.consumeHitstop(dt)) return;
      if (paused || mode !== 'playing') return;

      // Player movement
      const moveLeft = api.isKeyDown('KeyA') || api.isKeyDown('ArrowLeft');
      const moveRight = api.isKeyDown('KeyD') || api.isKeyDown('ArrowRight');
      const jumpKey = api.isKeyDown('KeyW') || api.isKeyDown('ArrowUp');

      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (dir !== 0) player.facing = dir;

      const accel = player.onGround ? 2100 : 1350;
      const maxWalk = 250;
      if (dir !== 0) {
        const target = dir * maxWalk;
        if (Math.abs(player.vx) <= maxWalk || Math.sign(player.vx) !== dir) {
          if (player.vx < target) player.vx = Math.min(target, player.vx + accel * dt);
          else if (player.vx > target) player.vx = Math.max(target, player.vx - accel * dt);
        }
      } else {
        const friction = player.onGround ? 1800 : 85;
        if (Math.abs(player.vx) <= friction * dt) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * friction * dt;
      }

      if (jumpKey && player.onGround) {
        player.vy = -345;
        player.onGround = false;
        player.squashX = 0.82;
        player.squashY = 1.22;
        api.audio.playJump();
      }

      player.vy = Math.min(920, player.vy + GRAVITY * dt);

      const solids = getNearbyTileRects(player.x, player.y, player.w, player.h);
      const res = P.moveAndCollide(player, solids, dt);
      if (player.onGround) {
        mag = maxMag;
        rechargeTimer = 0;
        if (res.landedSpeed > 150) {
          airCombo = 0;
          player.squashX = 1.24;
          player.squashY = 0.78;
          api.audio.playLand();
        }
      } else {
        heat = Math.max(0, heat - dt * 8);
        if (mag < maxMag) {
          const interval = Math.max(0.28, 0.58 * Math.pow(0.68, upgrades.overclock));
          rechargeTimer += dt;
          if (rechargeTimer >= interval) {
            rechargeTimer -= interval;
            mag += 1;
          }
        }
      }

      if (player.invuln > 0) player.invuln -= dt;
      player.squashX = P.lerp(player.squashX, 1, Math.min(1, dt * 14));
      player.squashY = P.lerp(player.squashY, 1, Math.min(1, dt * 14));

      updateBombs(dt);
      updateGems(dt);

      // Altitude & camera
      altitude = Math.max(0, Math.round((startY - player.y) / PX_PER_METER));
      if (altitude > maxAltitude) {
        score += (altitude - maxAltitude) * 5;
        maxAltitude = altitude;
      }

      const targetCam = Math.min(camY + 40, player.y - 295);
      camY = P.lerp(camY, targetCam, Math.min(1, dt * 8));

      // Generate procedural rock chunks ahead
      ensureRowsAbove(Math.floor((camY - 260) / TILE));
      pruneRowsBelow(Math.floor((lavaY + 180) / TILE));

      // Rising Molten Magma (gentle ramp + soft rubberband)
      const lavaSpeed = Math.min(82, 34 + maxAltitude * 0.055);
      lavaY -= lavaSpeed * dt;
      if (lavaY - player.y > 460) {
        lavaY = player.y + 460;
      }

      // Check Upgrade Airlock every 150m
      if (maxAltitude >= nextAirlockAlt) {
        openUpgradeAirlock();
        return;
      }

      // Lava contact check
      if (player.y + player.h > lavaY + 8 && player.invuln <= 0) {
        if (upgrades.shield > 0) {
          upgrades.shield -= 1;
          player.invuln = 1.4;
          player.vy = -820;
          fx.spawnExplosion(player.x + 12, player.y + 28, 175, '#38bdf8', '#ffffff');
          fx.addShake(14);
          api.audio.playBlast(1.3);
          fx.spawnPopup(player.x + 12, player.y - 20, 'SHIELD ROCKET!', '#38bdf8');
        } else {
          mode = 'dead';
          fx.spawnExplosion(player.x + 12, player.y + 15, 130, '#ff4500', '#ffd166');
          fx.addShake(14);
          savedRunRecord = true;
          const rec = api.storage.saveUpblastRecord(maxAltitude, score);
          api.gameOver({
            title: rec.isNewBestAlt ? 'NEW ALTITUDE RECORD!' : 'Melted in the Core!',
            subtitle: `Mole-Bot X9 climbed ${maxAltitude}m up the crumbling mine.`,
            stats: [
              { label: 'Max Altitude', value: `${maxAltitude}m` },
              { label: 'Best Ever', value: `${rec.record.bestAltitude}m` },
              { label: 'Score', value: score }
            ]
          });
        }
      }
    }

    function renderSidePanels(ctx) {
      // Left Telemetry Panel (0..160)
      ctx.fillStyle = '#0d0f17';
      ctx.fillRect(0, 0, SHAFT_X, H);
      ctx.fillRect(SHAFT_X + SHAFT_W, 0, W - (SHAFT_X + SHAFT_W), H);

      ctx.strokeStyle = '#293045';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(SHAFT_X, 0);
      ctx.lineTo(SHAFT_X, H);
      ctx.moveTo(SHAFT_X + SHAFT_W, 0);
      ctx.lineTo(SHAFT_X + SHAFT_W, H);
      ctx.stroke();

      // Left gauges
      ctx.save();
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('ALTITUDE', 18, 42);
      ctx.font = '700 28px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fb923c';
      ctx.fillText(`${maxAltitude}m`, 18, 72);

      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`BEST: ${Math.max(bestAltitude, maxAltitude)}m`, 18, 96);

      ctx.fillText('SCORE', 18, 136);
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fde047';
      ctx.fillText(String(score), 18, 160);

      // Heat Combo Gauge
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`HEAT x${Math.max(1, airCombo)}`, 18, 206);
      ctx.fillStyle = '#1e2436';
      ctx.fillRect(18, 216, 124, 14);
      const hg = ctx.createLinearGradient(18, 0, 142, 0);
      hg.addColorStop(0, '#f59e0b');
      hg.addColorStop(1, '#ef4444');
      ctx.fillStyle = hg;
      ctx.fillRect(18, 216, (124 * heat) / 100, 14);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(18, 216, 124, 14);

      // Next Airlock distance
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`AIRLOCK @ ${nextAirlockAlt}m`, 18, 264);

      // Lava warning
      const lavaDistM = Math.max(0, Math.round((lavaY - (player.y + player.h)) / PX_PER_METER));
      ctx.fillStyle = lavaDistM < 8 ? '#fb7185' : '#94a3b8';
      ctx.fillText(`MAGMA: ${lavaDistM}m`, 18, 294);
      if (lavaDistM < 8 && Math.floor(timeElapsed * 8) % 2 === 0) {
        ctx.fillStyle = '#ef4444';
        ctx.fillText('! CLIMB FAST !', 18, 314);
      }

      // Right Telemetry Panel (Bombs + Upgrades)
      const rx = SHAFT_X + SHAFT_W + 18;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('BOMB MAG', rx, 42);
      for (let i = 0; i < maxMag; i++) {
        ctx.fillStyle = i < mag ? '#fb923c' : '#1e2436';
        ctx.strokeStyle = i < mag ? '#fde047' : '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rx + 14 + i * 30, 68, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = '#94a3b8';
      ctx.fillText('MODS INSTALLED', rx, 114);
      let uy = 138;
      for (const u of UPGRADE_POOL) {
        const count = upgrades[u.id] || 0;
        if (count > 0) {
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '700 11px "Space Grotesk", sans-serif';
          ctx.fillText(`${u.icon} ${u.name}${count > 1 ? ' x' + count : ''}`, rx, uy);
          uy += 22;
        }
      }
      if (uy === 138) {
        ctx.fillStyle = '#475569';
        ctx.font = '500 11px "Space Grotesk", sans-serif';
        ctx.fillText('Reach 150m for', rx, uy);
        ctx.fillText('first Upgrade!', rx, uy + 16);
      }

      // Quick tip
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#64748b';
      ctx.fillText('SPACE: Foot Blast', rx, H - 56);
      ctx.fillText('LMB: Aim Throw', rx, H - 38);
      if (upgrades.voidhook) {
        ctx.fillStyle = '#c084fc';
        ctx.fillText('RMB/Q: Void Hook', rx, H - 20);
      }
      ctx.restore();
    }

    function render(ctx) {
      const shake = fx.getShakeOffset();
      ctx.save();

      // Shaft background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#110f18');
      bg.addColorStop(1, '#261314');
      ctx.fillStyle = bg;
      ctx.fillRect(SHAFT_X, 0, SHAFT_W, H);

      // Clip shaft world rendering cleanly inside 160..800
      ctx.save();
      ctx.beginPath();
      ctx.rect(SHAFT_X, 0, SHAFT_W, H);
      ctx.clip();
      ctx.translate(shake.x, shake.y - camY);

      // Altitude markers every 50m + Personal Best line
      const minVisY = camY - 40;
      const maxVisY = camY + H + 40;
      const firstMark = Math.floor(Math.max(0, (startY - maxVisY) / PX_PER_METER) / 50) * 50;
      const lastMark = Math.ceil(Math.max(0, (startY - minVisY) / PX_PER_METER) / 50) * 50;

      ctx.font = '700 11px "JetBrains Mono", monospace';
      for (let m = firstMark; m <= lastMark; m += 50) {
        if (m <= 0) continue;
        const my = startY - m * PX_PER_METER;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(SHAFT_X + TILE, my);
        ctx.lineTo(SHAFT_X + SHAFT_W - TILE, my);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fillText(`${m}m`, SHAFT_X + TILE + 8, my - 5);
      }

      if (bestAltitude > 0) {
        const by = startY - bestAltitude * PX_PER_METER;
        if (by >= minVisY && by <= maxVisY) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.setLineDash([7, 6]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(SHAFT_X + TILE, by);
          ctx.lineTo(SHAFT_X + SHAFT_W - TILE, by);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#fde047';
          ctx.fillText(`BEST ${bestAltitude}m`, SHAFT_X + SHAFT_W - 110, by - 6);
        }
      }

      // Render visible grid tiles
      const startRow = Math.floor(minVisY / TILE);
      const endRow = Math.ceil(maxVisY / TILE);
      for (let r = startRow; r <= endRow; r++) {
        for (let c = 0; c < COLS; c++) {
          const t = getTile(c, r);
          if (t === T_AIR) continue;
          const tx = SHAFT_X + c * TILE;
          const ty = r * TILE;

          if (t === T_STEEL) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(tx, ty, TILE, TILE);
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(tx + 1, ty + 1, TILE - 2, TILE - 2);
          } else if (t === T_ROCK) {
            ctx.fillStyle = '#473c38';
            ctx.fillRect(tx, ty, TILE, TILE);
            ctx.strokeStyle = '#786258';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(tx + 1, ty + 1, TILE - 2, TILE - 2);
            ctx.fillStyle = '#352b27';
            ctx.fillRect(tx + 6, ty + 7, 9, 6);
          } else if (t === T_GOLD) {
            ctx.fillStyle = '#524026';
            ctx.fillRect(tx, ty, TILE, TILE);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(tx + 6, ty + 8, 8, 6);
            ctx.fillRect(tx + 18, ty + 16, 8, 7);
          } else if (t === T_GAS) {
            ctx.fillStyle = '#14532d';
            ctx.fillRect(tx, ty, TILE, TILE);
            ctx.fillStyle = '#4ade80';
            ctx.beginPath();
            ctx.arc(tx + TILE * 0.5, ty + TILE * 0.5, 9 + Math.sin(timeElapsed * 8 + c) * 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Gems
      for (const g of gems) {
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y - 6);
        ctx.lineTo(g.x + 5, g.y);
        ctx.lineTo(g.x, g.y + 6);
        ctx.lineTo(g.x - 5, g.y);
        ctx.closePath();
        ctx.fill();
      }

      // Aim reticle trajectory preview
      if (mode === 'playing') {
        const ptr = api.getPointer();
        if (ptr.x > SHAFT_X && ptr.x < SHAFT_X + SHAFT_W) {
          const pcx = player.x + player.w * 0.5;
          const pcy = player.y + player.h * 0.4;
          const dx = ptr.x - pcx;
          const dy = ptr.y + camY - pcy;
          const len = Math.hypot(dx, dy) || 1;
          api.fx.drawTrajectoryArc(ctx, pcx, pcy, (dx / len) * 620, (dy / len) * 620, 600, 9, 'rgba(251, 146, 60, 0.45)', 0.03);
        }
      }

      // Bombs
      for (const b of bombs) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.fillStyle = b.kind === 'void' ? '#581c87' : '#292524';
        ctx.strokeStyle = b.kind === 'void' ? '#c084fc' : '#fb923c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, b.kind === 'mini' ? 6 : 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Player (Mole-Bot X9 with headlamp)
      if (mode !== 'dead') {
        const pcx = player.x + player.w * 0.5;
        const pby = player.y + player.h;
        ctx.save();
        ctx.translate(pcx, pby);
        ctx.scale(player.squashX, player.squashY);

        // Headlamp beam
        ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
        ctx.beginPath();
        ctx.moveTo(player.facing * 4, -22);
        ctx.lineTo(player.facing * 95, -52);
        ctx.lineTo(player.facing * 95, 2);
        ctx.closePath();
        ctx.fill();

        // Bot chassis
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#fed7aa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-11, -28, 22, 27, 7);
        ctx.fill();
        ctx.stroke();

        // Helmet & lamp
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -24, 9, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(player.facing * 7, -25, 3, 0, Math.PI * 2);
        ctx.fill();

        // Visor
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-7 + player.facing * 2, -18, 14, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-4 + player.facing * 3, -16, 8, 3);
        ctx.restore();
      }

      // Rising Molten Magma
      {
        const lg = ctx.createLinearGradient(0, lavaY - 24, 0, lavaY + 260);
        lg.addColorStop(0, 'rgba(255, 80, 0, 0)');
        lg.addColorStop(0.14, '#ff5400');
        lg.addColorStop(0.4, '#dc2626');
        lg.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = lg;
        ctx.fillRect(SHAFT_X, lavaY - 24, SHAFT_W, 420);

        // Bubbling crust
        ctx.fillStyle = '#fde047';
        for (let bx = SHAFT_X + 24; bx < SHAFT_X + SHAFT_W - 24; bx += 28) {
          const wave = Math.sin(timeElapsed * 5 + bx * 0.06) * 4;
          ctx.beginPath();
          ctx.arc(bx, lavaY + wave, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      fx.render(ctx);
      ctx.restore(); // end shaft clip

      renderSidePanels(ctx);

      // Upgrade Airlock Choice Overlay
      if (mode === 'upgrade') {
        ctx.save();
        ctx.fillStyle = 'rgba(8, 10, 18, 0.82)';
        ctx.fillRect(SHAFT_X, 0, SHAFT_W, H);

        ctx.font = '700 22px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.fillText(`AIRLOCK REACHED — ${nextAirlockAlt}m!`, SHAFT_X + SHAFT_W * 0.5, 118);

        ctx.font = '500 13px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText('Pick 1 Drill Upgrade (Click card or press 1, 2, 3)', SHAFT_X + SHAFT_W * 0.5, 146);

        const cardW = 176;
        const cardH = 195;
        const gap = 18;
        const startX = SHAFT_X + (SHAFT_W - (cardW * 3 + gap * 2)) * 0.5;
        upgradeChoices.forEach((u, idx) => {
          const cx = startX + idx * (cardW + gap);
          const cy = 180;
          ctx.fillStyle = '#171c2b';
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(cx, cy, cardW, cardH, 12);
          ctx.fill();
          ctx.stroke();

          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillStyle = '#fb923c';
          ctx.fillText(`[${idx + 1}]`, cx + cardW * 0.5, cy + 24);

          ctx.font = '32px sans-serif';
          ctx.fillText(u.icon, cx + cardW * 0.5, cy + 68);

          ctx.font = '700 14px "Space Grotesk", sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(u.name, cx + cardW * 0.5, cy + 105);

          // Wrap description
          ctx.font = '500 11.5px "Space Grotesk", sans-serif';
          ctx.fillStyle = '#94a3b8';
          const words = u.desc.split(' ');
          let line = '';
          let ly = cy + 130;
          for (const w of words) {
            const test = line ? line + ' ' + w : w;
            if (ctx.measureText(test).width > cardW - 22) {
              ctx.fillText(line, cx + cardW * 0.5, ly);
              line = w;
              ly += 16;
            } else {
              line = test;
            }
          }
          if (line) ctx.fillText(line, cx + cardW * 0.5, ly);
        });
        ctx.restore();
      }

      ctx.restore();
    }

    function onPointerDown(x, y, button) {
      if (mode === 'upgrade') {
        const cardW = 176;
        const cardH = 195;
        const gap = 18;
        const startX = SHAFT_X + (SHAFT_W - (cardW * 3 + gap * 2)) * 0.5;
        for (let i = 0; i < upgradeChoices.length; i++) {
          const cx = startX + i * (cardW + gap);
          const cy = 180;
          if (x >= cx && x <= cx + cardW && y >= cy && y <= cy + cardH) {
            pickUpgrade(i);
            return;
          }
        }
        return;
      }
      if (mode !== 'playing') return;
      throwAimedBomb(button === 2 ? 'void' : 'blast');
    }

    function onKeyDown(code) {
      if (mode === 'upgrade') {
        if (code === 'Digit1') pickUpgrade(0);
        else if (code === 'Digit2') pickUpgrade(1);
        else if (code === 'Digit3') pickUpgrade(2);
        return;
      }
      if (mode !== 'playing') return;
      if (code === 'Space') {
        dropFootBomb();
      } else if (code === 'KeyQ' && upgrades.voidhook) {
        throwAimedBomb('void');
      }
    }

    function getHudState() {
      return [
        { text: `Altitude: ${maxAltitude}m`, tone: 'accent' },
        { text: `Best: ${Math.max(bestAltitude, maxAltitude)}m` },
        { text: `Score: ${score}` },
        { text: `Heat: x${Math.max(1, airCombo)}` },
        { text: `Mag: ${mag}/${maxMag}`, tone: mag > 0 ? 'green' : '' }
      ];
    }

    return {
      startLevel() {
        initRun();
      },
      restart() {
        initRun();
      },
      update,
      render,
      onKeyDown,
      onKeyUp() {},
      onPointerDown,
      onPointerMove() {},
      onPointerUp() {},
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
      },
      destroy() {
        paused = true;
        if (!savedRunRecord && maxAltitude > 0) {
          savedRunRecord = true;
          api.storage.saveUpblastRecord(maxAltitude, score);
        }
        fx.clear();
      },
      getHudState
    };
  }

  function renderPreview(ctx, w, h, t) {
    ctx.fillStyle = '#120d16';
    ctx.fillRect(0, 0, w, h);

    // Side shaft walls
    ctx.fillStyle = '#293045';
    ctx.fillRect(0, 0, 52, h);
    ctx.fillRect(w - 52, 0, 52, h);

    // Destructible rock blocks
    ctx.fillStyle = '#52403a';
    for (let c = 0; c < 8; c++) {
      if (c === 3 || c === 4) continue;
      ctx.fillRect(68 + c * 28, 48, 26, 24);
    }

    // Rising lava at bottom
    const lavaWave = Math.sin(t * 4) * 3;
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(52, h - 22 + lavaWave, w - 104, 30);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(52, h - 24 + lavaWave, w - 104, 5);

    // Mole-bot climbing blast
    const p = (t * 0.8) % 1;
    const my = h - 38 - p * 72;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 8, my - 20, 16, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(w * 0.5, my - 18, 7, Math.PI, 0);
    ctx.fill();
  }

  BA.games.upblast = {
    id: 'upblast',
    title: 'UPBLAST',
    subtitle: 'Destructible Mine Climber',
    genre: 'Vertical Arcade Climb',
    badge: 'ENDLESS',
    accent: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.44)',
    hook: 'Carve upward through rock ceilings with bombs to outrun rising magma and install wild drill mods every 150m.',
    levelNames: null,
    controls: [
      { keys: 'A / D / W', action: 'Move & Hop' },
      { keys: 'SPACE', action: 'Quick Foot Blast (Climb!)' },
      { keys: 'LMB (Aim)', action: 'Throw Carving Bomb' },
      { keys: 'RMB / Q', action: 'Void Hook (Once Unlocked)' },
      { keys: '1 / 2 / 3', action: 'Pick Airlock Upgrade' }
    ],
    renderPreview,
    create: createGame
  };
})(typeof window !== 'undefined' ? window : globalThis);

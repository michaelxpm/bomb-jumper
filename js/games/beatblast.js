(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});
  BA.games = BA.games || {};

  const W = 960;
  const H = 540;
  const GRAVITY = 900;
  const BASS_RADIUS = 175;
  const BASS_IMPULSE = 705;
  const SNARE_RADIUS = 140;
  const SNARE_IMPULSE = 495;
  const PERFECT_WINDOW = 0.135; // seconds +- around beat

  const BASS_LINES = [
    [110, 110, 130.81, 146.83],
    [98, 98, 123.47, 146.83],
    [110, 130.81, 146.83, 164.81],
    [87.31, 110, 130.81, 164.81],
    [110, 146.83, 164.81, 196.0]
  ];

  const STAGES = [
    {
      name: 'Soundcheck',
      bpm: 105,
      subtitle: 'Drop Bass Bombs (SPACE / LMB) on Beats 1-3 — they ALWAYS blow on Beat 4!',
      spawn: { x: 82, y: 396 },
      exit: { x: 856, y: 246, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 430, w: 230, h: 110 },
        { x: 375, y: 370, w: 185, h: 170 },
        { x: 685, y: 310, w: 251, h: 230 }
      ],
      hazards: [
        { x: 254, y: 508, w: 121, h: 32 },
        { x: 560, y: 508, w: 125, h: 32 }
      ],
      beatPlatforms: [],
      lasers: [],
      speakers: [],
      notes: [
        { x: 310, y: 300 },
        { x: 468, y: 310 },
        { x: 620, y: 235 },
        { x: 765, y: 250 }
      ]
    },
    {
      name: 'Synth Step',
      bpm: 112,
      subtitle: 'Cyan Beat Platforms phase every 2 beats — time your Bass launches with the groove!',
      spawn: { x: 80, y: 396 },
      exit: { x: 858, y: 206, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 430, w: 196, h: 110 },
        { x: 750, y: 270, w: 186, h: 270 }
      ],
      hazards: [
        { x: 220, y: 508, w: 530, h: 32 }
      ],
      beatPlatforms: [
        { x: 285, y: 380, w: 120, h: 22, group: 0 }, // solid on beats 1-2
        { x: 475, y: 320, w: 125, h: 22, group: 1 }  // solid on beats 3-4
      ],
      lasers: [],
      speakers: [],
      notes: [
        { x: 345, y: 315 },
        { x: 435, y: 235 },
        { x: 538, y: 265 },
        { x: 675, y: 200 }
      ]
    },
    {
      name: 'Double Time',
      bpm: 118,
      subtitle: 'Use SHIFT / RMB for fast 1-beat Snare Crackers and dodge Beat-2 Equalizer Lasers!',
      spawn: { x: 80, y: 406 },
      exit: { x: 860, y: 236, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 440, w: 216, h: 100 },
        { x: 315, y: 375, w: 145, h: 165 },
        { x: 535, y: 315, w: 150, h: 225 },
        { x: 760, y: 300, w: 176, h: 240 }
      ],
      hazards: [
        { x: 240, y: 508, w: 75, h: 32 },
        { x: 460, y: 508, w: 75, h: 32 },
        { x: 685, y: 508, w: 75, h: 32 }
      ],
      beatPlatforms: [],
      lasers: [
        { x: 380, y: 120, w: 16, h: 255, fireBeat: 1 }, // Beat 2
        { x: 604, y: 90, w: 16, h: 225, fireBeat: 2 }   // Beat 3
      ],
      speakers: [],
      notes: [
        { x: 280, y: 310 },
        { x: 488, y: 245 },
        { x: 720, y: 215 },
        { x: 810, y: 240 }
      ]
    },
    {
      name: 'Neon Drop',
      bpm: 125,
      subtitle: 'Ride Disco Speakers (boost on Beat 4!) and climb the synth tower.',
      spawn: { x: 82, y: 438 },
      exit: { x: 848, y: 80, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 472, w: 912, h: 68 },
        { x: 470, y: 356, w: 220, h: 26 },
        { x: 140, y: 244, w: 230, h: 26 },
        { x: 560, y: 144, w: 376, h: 28 }
      ],
      hazards: [
        { x: 700, y: 456, w: 236, h: 16 }
      ],
      beatPlatforms: [
        { x: 410, y: 204, w: 115, h: 22, group: 1 }
      ],
      lasers: [
        { x: 250, y: 24, w: 16, h: 220, fireBeat: 1 }
      ],
      speakers: [
        { x: 285, y: 448, w: 72, h: 24 }
      ],
      notes: [
        { x: 320, y: 315 },
        { x: 580, y: 300 },
        { x: 200, y: 185 },
        { x: 468, y: 150 }
      ]
    },
    {
      name: 'Encore Finale',
      bpm: 132,
      subtitle: 'Full club groove! Chain Beat Platforms, Speakers, and Perfect Beat-4 blasts.',
      spawn: { x: 76, y: 406 },
      exit: { x: 862, y: 136, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 440, w: 170, h: 100 },
        { x: 758, y: 200, w: 178, h: 340 }
      ],
      hazards: [
        { x: 194, y: 508, w: 564, h: 32 }
      ],
      beatPlatforms: [
        { x: 255, y: 385, w: 110, h: 22, group: 0 },
        { x: 575, y: 270, w: 115, h: 22, group: 0 }
      ],
      lasers: [
        { x: 525, y: 24, w: 16, h: 330, fireBeat: 2 }
      ],
      speakers: [
        { x: 418, y: 348, w: 76, h: 24 }
      ],
      notes: [
        { x: 310, y: 325 },
        { x: 456, y: 210 },
        { x: 632, y: 215 },
        { x: 725, y: 155 }
      ]
    }
  ];

  function createGame(api) {
    const P = api.physics;
    const fx = new api.fx.FXManager();

    let stageIdx = 0;
    let stage = STAGES[0];
    let mode = 'playing'; // 'playing' | 'won' | 'dead'
    let paused = false;

    let player = {};
    let bombs = [];
    let notes = [];
    let collectedNotes = 0;

    // Rhythm state
    let beatDur = 60 / 105;
    let songTime = 0;
    let nextScheduleBeat = 0;
    let lastVisualBeat = -1;
    let beatPulse = 0;
    let dropPulse = 0;
    let combo = 0;
    let maxCombo = 0;
    let score = 0;
    let perfectDrops = 0;
    let totalDrops = 0;
    let eqBars = new Array(16).fill(0.2);

    function initStage() {
      stage = STAGES[stageIdx];
      mode = 'playing';
      paused = false;
      fx.clear();

      beatDur = 60 / stage.bpm;
      songTime = 0;
      nextScheduleBeat = 0;
      lastVisualBeat = -1;
      beatPulse = 1;
      dropPulse = 0;
      combo = 0;
      maxCombo = 0;
      score = 0;
      perfectDrops = 0;
      totalDrops = 0;

      player = {
        x: stage.spawn.x,
        y: stage.spawn.y,
        w: 26,
        h: 32,
        vx: 0,
        vy: 0,
        onGround: false,
        facing: 1,
        squashX: 1,
        squashY: 1
      };

      bombs = [];
      notes = stage.notes.map((n) => ({
        x: n.x,
        y: n.y,
        r: 13,
        collected: false
      }));
      collectedNotes = 0;
    }

    function getCurrentBeatInfo() {
      const floatBeat = songTime / beatDur;
      const beatIndex = Math.floor(floatBeat);
      const beatFrac = floatBeat - beatIndex;
      const beatInBar = ((beatIndex % 4) + 4) % 4; // 0,1,2,3 (Beat 4 is 3)
      const nearestBeat = Math.round(floatBeat);
      const distSec = Math.abs(floatBeat - nearestBeat) * beatDur;
      return { floatBeat, beatIndex, beatFrac, beatInBar, distSec };
    }

    function isPlatformSolid(plat, beatInBar) {
      if (plat.group === 0) return beatInBar === 0 || beatInBar === 1;
      return beatInBar === 2 || beatInBar === 3;
    }

    function isLaserActive(laser, beatInBar, beatFrac) {
      return beatInBar === laser.fireBeat && beatFrac < 0.52;
    }

    function getSolidRects(beatInBar) {
      const list = stage.walls.slice();
      for (const sp of stage.speakers) {
        list.push(sp);
      }
      for (const bp of stage.beatPlatforms) {
        if (isPlatformSolid(bp, beatInBar)) list.push(bp);
      }
      return list;
    }

    function scheduleAudioBeat(beatNum, whenAudio) {
      const inBar = beatNum % 4;
      const barNum = Math.floor(beatNum / 4);
      const bassLine = BASS_LINES[stageIdx % BASS_LINES.length];

      // Kick on 0 & 2 (every beat in stage 3+)
      if (inBar === 0 || inBar === 2 || stageIdx >= 3) {
        api.audio.scheduleKick(whenAudio);
      }
      // Snare on 1 & 3 (from stage 2+)
      if (stageIdx >= 1 && (inBar === 1 || inBar === 3)) {
        api.audio.scheduleSnare(whenAudio);
      }
      // Hi-hat on every beat + offbeat from stage 2+
      api.audio.scheduleHat(whenAudio, inBar === 3);
      if (stageIdx >= 2) {
        api.audio.scheduleHat(whenAudio + beatDur * 0.5, false);
      }
      // Bassline from stage 1+
      if (stageIdx >= 1) {
        const freq = bassLine[(inBar + barNum) % bassLine.length];
        api.audio.scheduleBass(whenAudio, freq, beatDur * 0.65);
      }
      // Extra sub-drop punch on Beat 4!
      if (inBar === 3) {
        api.audio.scheduleDrop(whenAudio);
      }
    }

    function dropBomb(kind) {
      if (mode !== 'playing') return;
      const info = getCurrentBeatInfo();
      const isPerfect = info.distSec <= PERFECT_WINDOW;
      totalDrops += 1;

      if (isPerfect) {
        perfectDrops += 1;
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        score += 250 * combo;
      } else {
        combo = 0;
        score += 75;
      }

      // Compute target beat index
      let targetBeat;
      if (kind === 'snare') {
        targetBeat = info.beatIndex + 1;
        if ((targetBeat * beatDur - songTime) < 0.14) targetBeat += 1;
      } else {
        // Bass Bomb always lands on Beat 4 (beatIndex % 4 === 3)
        const barBase = Math.floor(info.beatIndex / 4) * 4;
        targetBeat = barBase + 3;
        if (targetBeat * beatDur - songTime < 0.1) {
          targetBeat += 4;
        }
      }

      const pcx = player.x + player.w * 0.5;
      const pby = player.y + player.h - 4;
      bombs.push({
        kind, // 'bass' | 'snare'
        x: pcx,
        y: pby - 6,
        targetBeat,
        perfect: isPerfect,
        spawnBeat: info.floatBeat
      });

      api.audio.playSwitch();
      if (isPerfect) {
        fx.spawnSparks(pcx, pby, 12, '#fde047');
        fx.spawnPopup(pcx, player.y - 16, `PERFECT! x${combo}`, '#fde047');
      } else {
        fx.spawnSparks(pcx, pby, 5, kind === 'bass' ? '#ec4899' : '#22d3ee');
      }
    }

    function detonateBomb(b) {
      const isBass = b.kind === 'bass';
      const radius = isBass ? BASS_RADIUS : SNARE_RADIUS;
      const baseImpulse = isBass ? BASS_IMPULSE : SNARE_IMPULSE;
      const impulse = b.perfect ? baseImpulse * 1.18 : baseImpulse;
      const color = b.perfect ? '#fde047' : isBass ? '#ec4899' : '#22d3ee';

      fx.spawnExplosion(b.x, b.y, radius, color, '#ffffff');
      fx.addShake(isBass ? 12 : 7);
      fx.addHitstop(0.025);
      api.audio.playBlast(isBass ? 1.15 : 0.8);

      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      const imp = P.computeBlastImpulse(pcx, pcy, b.x, b.y, radius, impulse, 0.32);
      if (imp.falloff > 0) {
        player.vx = player.vx * 0.35 + imp.vx;
        player.vy = (imp.vy < 0 ? Math.min(player.vy * 0.2, 0) : player.vy * 0.35) + imp.vy;
        player.onGround = false;
        player.squashX = 0.74;
        player.squashY = 1.3;
      }
    }

    function triggerDeath(reason) {
      if (mode !== 'playing') return;
      mode = 'dead';
      fx.spawnDebris(player.x + 13, player.y + 16, '#ec4899', 16);
      fx.addShake(10);
      api.audio.playFail();
      fx.spawnPopup(player.x + 13, player.y - 16, reason || 'OFF BEAT!', '#fb7185');
      setTimeout(() => {
        if (mode === 'dead') initStage();
      }, 650);
    }

    function onVisualBeat(beatIdx) {
      const inBar = ((beatIdx % 4) + 4) % 4;
      beatPulse = inBar === 3 ? 1.4 : 1.0;
      if (inBar === 3) dropPulse = 1.0;

      for (let i = 0; i < eqBars.length; i++) {
        eqBars[i] = 0.45 + Math.random() * (inBar === 3 ? 0.55 : 0.38);
      }

      // Detonate any bombs scheduled at or before this beat!
      for (let i = bombs.length - 1; i >= 0; i--) {
        if (bombs[i].targetBeat <= beatIdx) {
          const b = bombs.splice(i, 1)[0];
          detonateBomb(b);
        }
      }

      // Disco Bounce Speakers pop on Beat 4
      if (inBar === 3) {
        for (const sp of stage.speakers) {
          fx.spawnSparks(sp.x + sp.w * 0.5, sp.y, 10, '#22d3ee');
          const zone = { x: sp.x - 4, y: sp.y - 18, w: sp.w + 8, h: 24 };
          if (P.rectsOverlap(player, zone)) {
            player.vy = -590;
            player.onGround = false;
            player.squashX = 0.75;
            player.squashY = 1.32;
            fx.spawnPopup(sp.x + sp.w * 0.5, sp.y - 24, 'BASS BOOST!', '#22d3ee');
          }
        }
      }
    }

    function updatePlayer(dt, beatInBar, beatFrac) {
      const moveLeft = api.isKeyDown('KeyA') || api.isKeyDown('ArrowLeft');
      const moveRight = api.isKeyDown('KeyD') || api.isKeyDown('ArrowRight');
      const jumpKey = api.isKeyDown('KeyW') || api.isKeyDown('ArrowUp');

      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (dir !== 0) player.facing = dir;

      const accel = player.onGround ? 1900 : 1080;
      const maxWalk = 238;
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
        player.vy = -318;
        player.onGround = false;
        player.squashX = 0.82;
        player.squashY = 1.22;
        api.audio.playJump();
      }

      player.vy = Math.min(940, player.vy + GRAVITY * dt);

      const solids = getSolidRects(beatInBar);
      const res = P.moveAndCollide(player, solids, dt);
      if (res.landedSpeed > 180) {
        player.squashX = 1.24;
        player.squashY = 0.78;
        api.audio.playLand();
      }

      player.squashX = P.lerp(player.squashX, 1, Math.min(1, dt * 14));
      player.squashY = P.lerp(player.squashY, 1, Math.min(1, dt * 14));

      // Hazards & Lasers
      for (const h of stage.hazards) {
        if (P.rectsOverlap(player, h)) {
          triggerDeath('FLOOR OUT!');
          return;
        }
      }
      for (const l of stage.lasers) {
        if (isLaserActive(l, beatInBar, beatFrac) && P.rectsOverlap(player, l)) {
          triggerDeath('LASER PULSE!');
          return;
        }
      }
      if (player.y > H + 40) {
        triggerDeath('DROPPED!');
        return;
      }

      // Collect Golden Notes
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      for (const n of notes) {
        if (!n.collected && Math.hypot(pcx - n.x, pcy - n.y) <= n.r + 16) {
          n.collected = true;
          collectedNotes += 1;
          score += 500;
          api.audio.playCollect();
          fx.spawnSparks(n.x, n.y, 12, '#fde047');
          fx.spawnPopup(n.x, n.y - 14, '+500 ♪', '#fde047');
        }
      }

      // Exit check
      if (P.rectsOverlap(player, stage.exit)) {
        mode = 'won';
        const noteRatio = collectedNotes / Math.max(1, notes.length);
        const perfectRatio = perfectDrops / Math.max(1, totalDrops);
        const rank = noteRatio === 1 && (perfectRatio >= 0.5 || maxCombo >= 2) ? 'S' : noteRatio >= 0.5 ? 'A' : 'B';
        api.completeLevel({
          levelIdx: stageIdx,
          rank,
          title: `${stage.name} Cleared!`,
          subtitle: `Grooved at ${stage.bpm} BPM with ${perfectDrops} Perfect Beat drops!`,
          stats: [
            { label: 'Score', value: score },
            { label: 'Max Combo', value: `x${maxCombo}` },
            { label: 'Notes ♪', value: `${collectedNotes}/${notes.length}` }
          ]
        });
      }
    }

    function update(dt) {
      fx.update(dt);
      if (fx.consumeHitstop(dt)) return;
      if (paused) return;

      beatPulse = Math.max(0, beatPulse - dt * 3.4);
      dropPulse = Math.max(0, dropPulse - dt * 2.2);
      for (let i = 0; i < eqBars.length; i++) {
        eqBars[i] = Math.max(0.12, eqBars[i] - dt * 1.4);
      }

      if (mode !== 'playing') return;

      songTime += dt;

      // Schedule Web Audio beats up to 100ms ahead cleanly inside active update
      const audioCtx = api.audio.getContext();
      while (nextScheduleBeat * beatDur <= songTime + 0.1) {
        if (audioCtx && audioCtx.state === 'running') {
          const offset = Math.max(0.005, nextScheduleBeat * beatDur - songTime);
          scheduleAudioBeat(nextScheduleBeat, audioCtx.currentTime + offset);
        }
        nextScheduleBeat += 1;
      }

      const info = getCurrentBeatInfo();
      if (info.beatIndex > lastVisualBeat) {
        for (let b = lastVisualBeat + 1; b <= info.beatIndex; b++) {
          onVisualBeat(b);
        }
        lastVisualBeat = info.beatIndex;
      }

      updatePlayer(dt, info.beatInBar, info.beatFrac);
    }

    function render(ctx) {
      const shake = fx.getShakeOffset();
      const info = getCurrentBeatInfo();
      ctx.save();
      ctx.translate(shake.x, shake.y);

      // Cyber-club synthwave background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#090714');
      bg.addColorStop(0.65, '#170c2b');
      bg.addColorStop(1, '#260b2e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Background 16-bar Equalizer
      const barW = W / eqBars.length;
      for (let i = 0; i < eqBars.length; i++) {
        const bh = eqBars[i] * 190;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(236, 72, 153, 0.11)' : 'rgba(34, 211, 238, 0.09)';
        ctx.fillRect(i * barW + 4, H - bh - 24, barW - 8, bh);
      }

      // Beat 4 bass drop border pulse
      if (dropPulse > 0.05) {
        ctx.save();
        ctx.strokeStyle = `rgba(236, 72, 153, ${(dropPulse * 0.45).toFixed(3)})`;
        ctx.lineWidth = 8;
        ctx.strokeRect(24, 24, W - 48, H - 48);
        ctx.restore();
      }

      fx.renderScorches(ctx);

      // Hazards
      for (const h of stage.hazards) {
        ctx.fillStyle = '#831843';
        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(h.x, h.y, h.w, 4);
      }

      // Walls
      for (const w of stage.walls) {
        ctx.fillStyle = '#1c1836';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#4c3f7a';
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
      }

      // Beat Platforms
      for (const bp of stage.beatPlatforms) {
        const solid = isPlatformSolid(bp, info.beatInBar);
        const aboutToSwitch =
          (bp.group === 0 && info.beatInBar === 1 && info.beatFrac > 0.5) ||
          (bp.group === 1 && info.beatInBar === 3 && info.beatFrac > 0.5) ||
          (bp.group === 0 && info.beatInBar === 3 && info.beatFrac > 0.5) ||
          (bp.group === 1 && info.beatInBar === 1 && info.beatFrac > 0.5);
        const blink = aboutToSwitch && Math.floor(songTime * 16) % 2 === 0;

        ctx.save();
        if (solid) {
          ctx.fillStyle = blink ? '#67e8f9' : '#0891b2';
          ctx.fillRect(bp.x, bp.y, bp.w, bp.h);
          ctx.strokeStyle = '#a5f3fc';
          ctx.lineWidth = 2;
          ctx.strokeRect(bp.x + 1, bp.y + 1, bp.w - 2, bp.h - 2);
        } else {
          ctx.strokeStyle = blink ? 'rgba(103, 232, 249, 0.7)' : 'rgba(34, 211, 238, 0.28)';
          ctx.setLineDash([6, 5]);
          ctx.lineWidth = 2;
          ctx.strokeRect(bp.x + 1, bp.y + 1, bp.w - 2, bp.h - 2);
        }
        ctx.restore();
      }

      // Equalizer Lasers
      for (const l of stage.lasers) {
        const firing = isLaserActive(l, info.beatInBar, info.beatFrac);
        const warning =
          info.beatInBar === ((l.fireBeat + 3) % 4) ||
          (info.beatInBar === l.fireBeat && !firing);

        ctx.save();
        if (firing) {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.32)';
          ctx.fillRect(l.x - 6, l.y, l.w + 12, l.h);
          ctx.fillStyle = '#fb7185';
          ctx.fillRect(l.x + 3, l.y, l.w - 6, l.h);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(l.x + 6, l.y, l.w - 12, l.h);
        } else if (warning) {
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(l.x + l.w * 0.5, l.y);
          ctx.lineTo(l.x + l.w * 0.5, l.y + l.h);
          ctx.stroke();
        }
        // Emitter box
        ctx.fillStyle = '#312e81';
        ctx.fillRect(l.x - 4, l.y, l.w + 8, 12);
        ctx.restore();
      }

      // Disco Bounce Speakers
      for (const sp of stage.speakers) {
        const bump = info.beatInBar === 3 && info.beatFrac < 0.35 ? -6 : 0;
        ctx.save();
        ctx.fillStyle = '#3b0764';
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2.5;
        ctx.fillRect(sp.x, sp.y + bump, sp.w, sp.h - bump);
        ctx.strokeRect(sp.x, sp.y + bump, sp.w, sp.h - bump);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(sp.x + 8, sp.y + bump + 4, sp.w - 16, 5);
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fbcfe8';
        ctx.textAlign = 'center';
        ctx.fillText('BEAT 4 BOOST', sp.x + sp.w * 0.5, sp.y + bump + 18);
        ctx.restore();
      }

      // Exit Stage Portal
      {
        const ex = stage.exit;
        ctx.save();
        ctx.fillStyle = 'rgba(236, 72, 153, 0.16)';
        ctx.beginPath();
        ctx.roundRect(ex.x - 6, ex.y - 6, ex.w + 12, ex.h + 6, 12);
        ctx.fill();
        ctx.fillStyle = '#1e1035';
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ex.x, ex.y, ex.w, ex.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#f9a8d4';
        ctx.textAlign = 'center';
        ctx.fillText('STAGE', ex.x + ex.w * 0.5, ex.y - 10);
        ctx.restore();
      }

      // Golden Music Notes
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        if (n.collected) continue;
        const bob = Math.sin(songTime * 5 + i) * 4;
        ctx.save();
        ctx.translate(n.x, n.y + bob);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 20px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♪', 0, 1);
        ctx.restore();
      }

      // Placed Rhythm Bombs
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;

      for (const b of bombs) {
        const isBass = b.kind === 'bass';
        const rad = isBass ? BASS_RADIUS : SNARE_RADIUS;
        const beatsLeft = Math.max(0, b.targetBeat - info.floatBeat);
        const col = b.perfect ? '#fde047' : isBass ? '#ec4899' : '#22d3ee';

        // Blast ring + shrinking beat ring
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.25;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 14 + beatsLeft * 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Blast arrow on player
        const imp = P.computeBlastImpulse(
          pcx,
          pcy,
          b.x,
          b.y,
          rad,
          b.perfect ? (isBass ? BASS_IMPULSE : SNARE_IMPULSE) * 1.18 : isBass ? BASS_IMPULSE : SNARE_IMPULSE,
          0.32
        );
        if (imp.falloff > 0) {
          api.fx.drawBlastArrow(ctx, pcx, pcy, imp.vx, imp.vy, col);
        }

        // Bomb body
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isBass ? '4' : '1', 0, 1);
        ctx.restore();
      }

      // Contracting Beat Ring around Boombox so player can time drops right on character!
      if (mode === 'playing') {
        const shrink = (1 - info.beatFrac) * 26 + 18;
        const inWindow = info.distSec <= PERFECT_WINDOW;
        ctx.save();
        ctx.strokeStyle = inWindow ? '#fde047' : 'rgba(236, 72, 153, 0.45)';
        ctx.lineWidth = inWindow ? 2.8 : 1.5;
        ctx.beginPath();
        ctx.arc(pcx, pcy, shrink, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Player (Boombox bot)
      if (mode !== 'dead') {
        const pby = player.y + player.h;
        const bounce = beatPulse * 0.09;
        ctx.save();
        ctx.translate(pcx, pby);
        ctx.scale(player.squashX + bounce, player.squashY - bounce * 0.5);

        // Headphones / VU ears
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(-15, -24, 4, 12);
        ctx.fillRect(11, -24, 4, 12);

        // Speaker chassis
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-12, -31, 24, 30, 6);
        ctx.fill();
        ctx.stroke();

        // Speaker cone face
        ctx.fillStyle = '#090714';
        ctx.beginPath();
        ctx.arc(player.facing * 2, -16, 7.5 + beatPulse * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(player.facing * 2, -16, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      fx.render(ctx);

      // Top Stage Info Banner
      ctx.save();
      ctx.fillStyle = 'rgba(9, 7, 20, 0.78)';
      ctx.beginPath();
      ctx.roundRect(32, 30, 650, 28, 7);
      ctx.fill();
      ctx.font = '500 12px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#f3e8ff';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${stageIdx + 1}. ${stage.name} (${stage.bpm} BPM) — ${stage.subtitle}`, 44, 44);
      ctx.restore();

      // Prominent Bottom Rhythm Rail [ 1 ] [ 2 ] [ 3 ] [ 💥 4 ]
      {
        const railW = 360;
        const railH = 40;
        const rx = (W - railW) * 0.5;
        const ry = H - 52;
        ctx.save();
        ctx.fillStyle = 'rgba(9, 7, 20, 0.88)';
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(rx, ry, railW, railH, 10);
        ctx.fill();
        ctx.stroke();

        const labels = ['1', '2', '3', '💥 4'];
        const slotW = railW / 4;
        for (let i = 0; i < 4; i++) {
          const sx = rx + i * slotW;
          const active = info.beatInBar === i;
          if (active) {
            ctx.fillStyle = i === 3 ? 'rgba(236, 72, 153, 0.45)' : 'rgba(34, 211, 238, 0.28)';
            ctx.beginPath();
            ctx.roundRect(sx + 4, ry + 4, slotW - 8, railH - 8, 7);
            ctx.fill();
          }
          ctx.font = '700 14px "JetBrains Mono", monospace';
          ctx.fillStyle = active ? '#ffffff' : i === 3 ? '#f472b6' : '#94a3b8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(labels[i], sx + slotW * 0.5, ry + railH * 0.5 + 1);
        }

        // Smooth playhead needle
        const progressInBar = ((info.beatInBar + info.beatFrac) / 4) * railW;
        ctx.fillStyle = '#fde047';
        ctx.fillRect(rx + progressInBar - 2, ry + 2, 4, railH - 4);
        ctx.restore();
      }

      ctx.restore();
    }

    function onKeyDown(code) {
      if (mode !== 'playing') return;
      if (code === 'Space') {
        dropBomb('bass');
      } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyE') {
        dropBomb('snare');
      }
    }

    function onPointerDown(x, y, button) {
      if (mode !== 'playing') return;
      dropBomb(button === 2 ? 'snare' : 'bass');
    }

    function getHudState() {
      const info = getCurrentBeatInfo();
      return [
        { text: `${stage.bpm} BPM · Beat ${info.beatInBar + 1}/4`, tone: info.beatInBar === 3 ? 'accent' : 'violet' },
        { text: `Combo: x${combo}`, tone: combo > 0 ? 'accent' : '' },
        { text: `Score: ${score}` },
        { text: `Notes ♪: ${collectedNotes}/${notes.length}`, tone: 'cyan' }
      ];
    }

    return {
      startLevel(idx) {
        stageIdx = P.clamp(idx, 0, STAGES.length - 1);
        initStage();
      },
      restart() {
        initStage();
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
        fx.clear();
      },
      getHudState
    };
  }

  function renderPreview(ctx, w, h, t) {
    ctx.fillStyle = '#0b0817';
    ctx.fillRect(0, 0, w, h);

    // Equalizer bars
    const beat = (t * 2) % 4;
    const pulse = Math.max(0, 1 - (beat % 1) * 2.2);
    for (let i = 0; i < 12; i++) {
      const bh = 18 + ((Math.sin(t * 6 + i) * 0.5 + 0.5) * 45) + pulse * 24;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(236, 72, 153, 0.25)' : 'rgba(34, 211, 238, 0.2)';
      ctx.fillRect(10 + i * 28, h - bh, 22, bh);
    }

    // Platforms
    ctx.fillStyle = '#1c1836';
    ctx.fillRect(18, 108, 92, 42);
    ctx.fillRect(240, 86, 102, 64);

    // Beat rail preview
    ctx.fillStyle = 'rgba(12, 10, 24, 0.9)';
    ctx.strokeStyle = '#ec4899';
    ctx.beginPath();
    ctx.roundRect(90, 42, 180, 22, 6);
    ctx.fill();
    ctx.stroke();
    const bi = Math.floor(beat);
    ctx.fillStyle = bi === 3 ? '#ec4899' : '#22d3ee';
    ctx.fillRect(94 + bi * 44, 45, 40, 16);

    // Boombox hop
    const arc = Math.abs(Math.sin(t * Math.PI));
    const px = 75 + ((t * 50) % 200);
    const py = 102 - arc * 48;
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - 8, py - 20, 16, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(px, py - 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  BA.games.beatblast = {
    id: 'beatblast',
    title: 'BEATBLAST',
    subtitle: 'Rhythm-Synced Jumper',
    genre: 'Music Platformer',
    badge: 'RHYTHM',
    accent: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.44)',
    hook: 'Every Bass Bomb detonates on Beat 4 — drop on the musical beat for Perfect golden shockwaves!',
    levelNames: STAGES.map((s) => s.name),
    controls: [
      { keys: 'A / D / W', action: 'Move & Hop' },
      { keys: 'SPACE / LMB', action: 'Bass Bomb (Blows on Beat 4)' },
      { keys: 'SHIFT / RMB / E', action: 'Snare Cracker (Next Beat)' },
      { keys: 'On Beat (±135ms)', action: 'Golden Perfect Lift + Combo!' }
    ],
    renderPreview,
    create: createGame
  };
})(typeof window !== 'undefined' ? window : globalThis);

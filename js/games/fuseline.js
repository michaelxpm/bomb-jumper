(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});
  BA.games = BA.games || {};

  const W = 960;
  const H = 540;
  const GRAVITY = 900;
  const BLAST_RADIUS = 165;
  const BLAST_IMPULSE = 690;
  const STARTER_WICK_TIME = 0.45;
  const FUSE_SPEEDS = {
    normal: 220,
    fast: 440
  };

  /**
   * 10 Handcrafted Levels — every level is verified completable with WASD = OFF.
   * Each level includes:
   * - sampleSolution: hidden behind password "1234"
   * - starRoles: Cut-the-Rope style star guidance vs challenge notes
   * - diagramNotes: explanatory text rendered into draw.io / PNG design docs
   */
  const LEVELS = [
    {
      name: 'First Spark',
      subtitle: 'Pure bomb jump! Place Bomb #1 beside you and Bomb #2 midair, then hit SPACE.',
      budget: 2,
      spawn: { x: 108, y: 388 },
      exit: { x: 790, y: 246, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 420, w: 256, h: 120 },
        { x: 690, y: 310, w: 246, h: 230 }
      ],
      hazards: [
        { x: 280, y: 506, w: 410, h: 34 }
      ],
      dampZones: [],
      crumble: [],
      switches: [],
      gates: [],
      embers: [
        { x: 285, y: 286, role: 'guide' },
        { x: 422, y: 266, role: 'guide' },
        { x: 635, y: 205, role: 'guide' }
      ],
      sampleSolution: [
        { x: 108, y: 415, fuseMode: 'normal' },
        { x: 323, y: 272, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 350, y: 120, text: 'Stars trace the optimal\ndouble-jump flight arc' },
        { x: 323, y: 342, text: 'Bomb 2 timed via fast fuse\nas a midair double jump' }
      ]
    },
    {
      name: 'High Road, Low Road',
      subtitle: 'Take the safe low arc for 2 stars, or launch high over the wall for Challenge Star #3!',
      budget: 3,
      spawn: { x: 108, y: 412 },
      exit: { x: 825, y: 366, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 444, w: 226, h: 96 },
        { x: 430, y: 208, w: 72, h: 142 },
        { x: 700, y: 430, w: 236, h: 110 }
      ],
      hazards: [
        { x: 250, y: 506, w: 450, h: 34 }
      ],
      dampZones: [],
      crumble: [],
      switches: [],
      gates: [],
      embers: [
        { x: 295, y: 280, role: 'guide' },
        { x: 466, y: 142, role: 'challenge' },
        { x: 645, y: 270, role: 'guide' }
      ],
      sampleSolution: [
        { x: 112, y: 436, fuseMode: 'normal' },
        { x: 218, y: 335, fuseMode: 'fast' },
        { x: 660, y: 276, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 466, y: 84, text: 'Challenge Star #2 sits above divider;\nlow route skips it for safety' },
        { x: 175, y: 215, text: 'Fast cyan fuse pops Player\nhigh over the middle block' }
      ]
    },
    {
      name: 'Switchcraft',
      subtitle: 'Blast the red Switch A midair to unlock the gate and surf right into the exit!',
      budget: 3,
      spawn: { x: 106, y: 398 },
      exit: { x: 830, y: 346, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 430, w: 226, h: 110 },
        { x: 640, y: 410, w: 296, h: 130 },
        { x: 726, y: 24, w: 28, h: 226 }
      ],
      hazards: [
        { x: 250, y: 506, w: 390, h: 34 }
      ],
      dampZones: [],
      crumble: [],
      switches: [
        { id: 'A', x: 435, y: 210, r: 19 }
      ],
      gates: [
        { id: 'A', x: 726, y: 250, w: 28, h: 160, need: ['A'] }
      ],
      embers: [
        { x: 270, y: 310, role: 'guide' },
        { x: 446, y: 255, role: 'challenge' },
        { x: 642, y: 270, role: 'guide' }
      ],
      sampleSolution: [
        { x: 106, y: 422, fuseMode: 'normal' },
        { x: 296, y: 314, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 435, y: 120, text: 'Bomb 2 triggers Switch A\nwhile bouncing Player forward' },
        { x: 726, y: 455, text: 'Gate A opens cleanly\nfor an unobstructed finish' }
      ]
    },
    {
      name: 'Bank Shot Chimney',
      subtitle: 'Climb the vertical shaft in pure zig-zag blasts without touching WASD!',
      budget: 4,
      spawn: { x: 112, y: 438 },
      exit: { x: 790, y: 82, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 470, w: 912, h: 70 },
        { x: 480, y: 365, w: 260, h: 26 },
        { x: 150, y: 255, w: 230, h: 26 },
        { x: 560, y: 146, w: 376, h: 28 }
      ],
      hazards: [
        { x: 740, y: 454, w: 196, h: 16 }
      ],
      dampZones: [],
      crumble: [],
      switches: [],
      gates: [],
      embers: [
        { x: 315, y: 300, role: 'guide' },
        { x: 430, y: 188, role: 'challenge' },
        { x: 520, y: 110, role: 'guide' }
      ],
      sampleSolution: [
        { x: 112, y: 465, fuseMode: 'normal' },
        { x: 385, y: 341, fuseMode: 'fast' },
        { x: 439, y: 142, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 385, y: 405, text: 'Bomb 2 shoots steep up\ninto the chimney gap' },
        { x: 439, y: 86, text: 'Bomb 3 bank-shots right\nonto top exit platform' }
      ]
    },
    {
      name: 'Damp Cavern',
      subtitle: 'Blue Damp Steam blocks bomb placement — chain bombs over the dry ceiling & ledge!',
      budget: 4,
      spawn: { x: 102, y: 388 },
      exit: { x: 825, y: 206, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 420, w: 206, h: 120 },
        { x: 350, y: 190, w: 170, h: 24 },
        { x: 590, y: 344, w: 115, h: 24 },
        { x: 730, y: 270, w: 206, h: 270 }
      ],
      hazards: [
        { x: 230, y: 506, w: 500, h: 34 }
      ],
      dampZones: [
        { x: 250, y: 232, w: 320, h: 274 }
      ],
      crumble: [],
      switches: [],
      gates: [],
      embers: [
        { x: 270, y: 215, role: 'guide' },
        { x: 435, y: 128, role: 'challenge' },
        { x: 648, y: 262, role: 'guide' }
      ],
      sampleSolution: [
        { x: 106, y: 418, fuseMode: 'normal' },
        { x: 161, y: 288, fuseMode: 'fast' },
        { x: 622, y: 257, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 410, y: 432, text: 'Damp Steam prevents\nbombs in mid-pit' },
        { x: 435, y: 82, text: 'High arc clears steam &\ngrabs upper Star #2' }
      ]
    },
    {
      name: 'Fast Powder Express',
      subtitle: 'Dive under the hanging wall and fast-fuse boost up to the high balcony!',
      budget: 4,
      spawn: { x: 100, y: 368 },
      exit: { x: 830, y: 202, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 400, w: 186, h: 140 },
        { x: 616, y: 24, w: 28, h: 204 },
        { x: 760, y: 266, w: 176, h: 274 }
      ],
      hazards: [
        { x: 210, y: 506, w: 550, h: 34 }
      ],
      dampZones: [],
      crumble: [
        { x: 282, y: 376, w: 105, h: 22 },
        { x: 486, y: 320, w: 105, h: 22 }
      ],
      switches: [],
      gates: [],
      embers: [
        { x: 315, y: 295, role: 'guide' },
        { x: 520, y: 255, role: 'guide' },
        { x: 685, y: 252, role: 'challenge' }
      ],
      sampleSolution: [
        { x: 100, y: 392, fuseMode: 'normal' },
        { x: 364, y: 292, fuseMode: 'fast' },
        { x: 500, y: 298, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 345, y: 432, text: 'Crumbling bridges act as\nsafety catches below the arc' },
        { x: 500, y: 375, text: 'Fast cyan fuse fires right\nunder wall onto high deck' }
      ]
    },
    {
      name: 'Fuse Delay Drop',
      subtitle: 'Swoop under the central pillar, flip Switch A, and catch your delayed floor bomb!',
      budget: 4,
      spawn: { x: 104, y: 158 },
      exit: { x: 830, y: 166, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 190, w: 216, h: 350 },
        { x: 428, y: 24, w: 54, h: 185 },
        { x: 240, y: 425, w: 455, h: 115 },
        { x: 695, y: 230, w: 241, h: 310 },
        { x: 745, y: 24, w: 26, h: 65 }
      ],
      hazards: [],
      dampZones: [],
      crumble: [],
      switches: [
        { id: 'A', x: 455, y: 238, r: 19 }
      ],
      gates: [
        { id: 'A', x: 745, y: 89, w: 26, h: 141, need: ['A'] }
      ],
      embers: [
        { x: 315, y: 235, role: 'guide' },
        { x: 429, y: 382, role: 'guide' },
        { x: 645, y: 225, role: 'challenge' }
      ],
      sampleSolution: [
        { x: 108, y: 188, fuseMode: 'normal' },
        { x: 325, y: 225, fuseMode: 'normal' },
        { x: 420, y: 418, fuseMode: 'normal' },
        { x: 520, y: 315, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 210, y: 292, text: 'Bomb 2 flips Switch A &\ndrops Player into canyon' },
        { x: 560, y: 382, text: 'Normal fuse waits until\nPlayer reaches floor, then\nBomb 4 pops over cliff!' }
      ]
    },
    {
      name: 'Underpass Ricochet',
      subtitle: 'Weave an S-curve wave under ceiling teeth — surf through the high gap for Star #2!',
      budget: 4,
      spawn: { x: 100, y: 388 },
      exit: { x: 830, y: 266, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 420, w: 196, h: 120 },
        { x: 295, y: 24, w: 45, h: 235 },
        { x: 550, y: 24, w: 45, h: 225 },
        { x: 745, y: 330, w: 191, h: 210 }
      ],
      hazards: [
        { x: 220, y: 506, w: 525, h: 34 }
      ],
      dampZones: [],
      crumble: [],
      switches: [],
      gates: [],
      embers: [
        { x: 280, y: 335, role: 'guide' },
        { x: 455, y: 262, role: 'challenge' },
        { x: 645, y: 280, role: 'guide' }
      ],
      sampleSolution: [
        { x: 96, y: 412, fuseMode: 'normal' },
        { x: 251, y: 342, fuseMode: 'fast' },
        { x: 429, y: 284, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 440, y: 122, text: 'Star #2 sits between\nthe two ceiling teeth' },
        { x: 445, y: 405, text: 'Bomb 3 lifts cleanly under\nthe second barrier' }
      ]
    },
    {
      name: 'Twin Locks',
      subtitle: 'Hit Switch A high and Switch B low in one smooth loop past the steam vent!',
      budget: 4,
      spawn: { x: 102, y: 408 },
      exit: { x: 838, y: 356, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 440, w: 206, h: 100 },
        { x: 355, y: 220, w: 155, h: 24 },
        { x: 560, y: 390, w: 120, h: 26 },
        { x: 750, y: 420, w: 186, h: 120 },
        { x: 750, y: 24, w: 26, h: 256 }
      ],
      hazards: [
        { x: 230, y: 506, w: 520, h: 34 }
      ],
      dampZones: [
        { x: 355, y: 264, w: 155, h: 242 }
      ],
      crumble: [],
      switches: [
        { id: 'A', x: 270, y: 175, r: 19 },
        { id: 'B', x: 615, y: 330, r: 19 }
      ],
      gates: [
        { id: 'AB', x: 750, y: 280, w: 26, h: 140, need: ['A', 'B'] }
      ],
      embers: [
        { x: 245, y: 240, role: 'guide' },
        { x: 432, y: 155, role: 'challenge' },
        { x: 640, y: 265, role: 'guide' }
      ],
      sampleSolution: [
        { x: 106, y: 435, fuseMode: 'normal' },
        { x: 175, y: 312, fuseMode: 'fast' },
        { x: 569, y: 206, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 270, y: 112, text: 'Bomb 2 flips Switch A &\nvaults over the Damp Steam' },
        { x: 635, y: 130, text: 'Bomb 3 flips Switch B &\nblasts through double gate' }
      ]
    },
    {
      name: 'Pyro Finale',
      subtitle: 'Master all mechanics: Crumble Bridge, Damp Steam, two Switches, and Fast Powder!',
      budget: 5,
      spawn: { x: 102, y: 398 },
      exit: { x: 848, y: 216, w: 46, h: 64 },
      walls: [
        { x: 0, y: 0, w: 960, h: 24 },
        { x: 0, y: 24, w: 24, h: 516 },
        { x: 936, y: 24, w: 24, h: 516 },
        { x: 24, y: 430, w: 186, h: 110 },
        { x: 120, y: 204, w: 120, h: 24 },
        { x: 386, y: 212, w: 158, h: 24 },
        { x: 750, y: 280, w: 186, h: 260 },
        { x: 750, y: 24, w: 26, h: 140 }
      ],
      hazards: [
        { x: 210, y: 506, w: 540, h: 34 }
      ],
      dampZones: [
        { x: 384, y: 252, w: 164, h: 254 }
      ],
      crumble: [
        { x: 260, y: 368, w: 98, h: 22 }
      ],
      switches: [
        { id: 'A', x: 180, y: 155, r: 18 },
        { id: 'B', x: 642, y: 168, r: 18 }
      ],
      gates: [
        { id: 'AB', x: 750, y: 164, w: 26, h: 116, need: ['A', 'B'] }
      ],
      embers: [
        { x: 220, y: 285, role: 'guide' },
        { x: 465, y: 148, role: 'challenge' },
        { x: 642, y: 235, role: 'guide' }
      ],
      sampleSolution: [
        { x: 102, y: 425, fuseMode: 'normal' },
        { x: 227, y: 324, fuseMode: 'fast' },
        { x: 581, y: 186, fuseMode: 'fast' }
      ],
      diagramNotes: [
        { x: 325, y: 122, text: 'Bomb 2 triggers Switch A\nwhile launching over Damp Steam' },
        { x: 581, y: 112, text: 'Bomb 3 flips Switch B &\nfires through Exit Gate' }
      ]
    }
  ];

  // Helper: catenary curve point between bomb a & b
  function catenaryPoint(a, b, t) {
    const x = a.x + (b.x - a.x) * t;
    const baseY = a.y + (b.y - a.y) * t;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const sag = Math.min(44, dist * 0.14);
    const y = baseY + Math.sin(t * Math.PI) * sag;
    return { x, y };
  }

  function catenaryLength(a, b) {
    let len = 0;
    let prev = catenaryPoint(a, b, 0);
    const segs = 12;
    for (let i = 1; i <= segs; i++) {
      const p = catenaryPoint(a, b, i / segs);
      len += Math.hypot(p.x - prev.x, p.y - prev.y);
      prev = p;
    }
    return Math.max(20, len);
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const vx = bx - ax;
    const vy = by - ay;
    const wx = px - ax;
    const wy = py - ay;
    const lenSq = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq));
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  function drawStarShape(ctx, cx, cy, outerR, innerR, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const ang = -Math.PI * 0.5 + (i * Math.PI) / points;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function createGame(api) {
    const P = api.physics;
    const fx = new api.fx.FXManager();

    let levelIdx = 0;
    let level = LEVELS[0];
    let mode = 'planning'; // 'planning' | 'ignited' | 'won' | 'dead'
    let fuseTool = 'normal'; // 'normal' | 'fast'
    let wasdEnabled = false; // Default OFF: all levels achievable without WASD!
    let answerUnlocked = false; // Unlocks via password "1234"
    let showSample = false; // Always hidden by default on level entry
    let bombs = []; // persistent across R retries, cleared on level switch or C
    let draggingIdx = -1;
    let hoverIdx = -1;
    let hoverSegmentIdx = -1;

    // Runtime entities
    let player = {};
    let switches = [];
    let gates = [];
    let crumble = [];
    let embers = [];
    let collectedCount = 0;

    // Ignition chain runtime state
    let activeChainIdx = 0;
    let starterTimer = 0;
    let fuseProgress = 0;
    let sparkTickAccum = 0;
    let timeElapsed = 0;

    function buildLevelRuntime(keepBombs) {
      level = LEVELS[levelIdx];
      mode = 'planning';
      draggingIdx = -1;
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
        squashX: 1,
        squashY: 1,
        blinkTimer: 2.2
      };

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

      crumble = level.crumble.map((c) => ({
        x: c.x,
        y: c.y,
        w: c.w,
        h: c.h,
        state: 'solid', // 'solid' | 'shaking' | 'broken'
        timer: 0
      }));

      embers = level.embers.map((e) => ({
        x: e.x,
        y: e.y,
        r: 13,
        role: e.role || 'guide',
        collected: false
      }));
      collectedCount = 0;

      if (!keepBombs) {
        bombs = [];
      } else {
        for (const b of bombs) {
          b.detonated = false;
        }
      }

      activeChainIdx = 0;
      starterTimer = 0;
      fuseProgress = 0;
      sparkTickAccum = 0;
      timeElapsed = 0;
    }

    function getSolidRects() {
      const list = level.walls.slice();
      for (const g of gates) {
        if (!g.open) list.push(g);
      }
      for (const c of crumble) {
        if (c.state !== 'broken') list.push(c);
      }
      return list;
    }

    function isPointInSolidOrDamp(x, y) {
      if (x < 28 || x > W - 28 || y < 28 || y > H - 28) return 'WALL';
      for (const w of level.walls) {
        if (P.pointInRect(x, y, w)) return 'WALL';
      }
      for (const g of gates) {
        if (P.pointInRect(x, y, g)) return 'GATE';
      }
      for (const d of level.dampZones) {
        if (P.pointInRect(x, y, d)) return 'DAMP';
      }
      for (const h of level.hazards) {
        if (P.pointInRect(x, y, h)) return 'HAZARD';
      }
      return null;
    }

    function findBombAt(x, y, rad = 22) {
      for (let i = bombs.length - 1; i >= 0; i--) {
        if (Math.hypot(bombs[i].x - x, bombs[i].y - y) <= rad) return i;
      }
      return -1;
    }

    function findSegmentAt(x, y) {
      for (let i = 1; i < bombs.length; i++) {
        const mid = catenaryPoint(bombs[i - 1], bombs[i], 0.5);
        if (Math.hypot(x - mid.x, y - mid.y) <= 20 || distToSegment(x, y, bombs[i - 1].x, bombs[i - 1].y, bombs[i].x, bombs[i].y) <= 12) {
          return i;
        }
      }
      return -1;
    }

    function toggleFuseMode() {
      fuseTool = fuseTool === 'normal' ? 'fast' : 'normal';
      api.audio.playUiClick();
      if (mode === 'planning' && hoverSegmentIdx > 0 && bombs[hoverSegmentIdx]) {
        bombs[hoverSegmentIdx].fuseMode = fuseTool;
      }
    }

    function toggleWasd() {
      wasdEnabled = !wasdEnabled;
      api.audio.playUiClick();
      fx.spawnPopup(
        player.x + 12,
        player.y - 18,
        wasdEnabled ? 'WASD ON' : 'WASD OFF (Bomb Only)',
        wasdEnabled ? '#6ee7b7' : '#ffd166'
      );
    }

    function handleSampleButton() {
      if (!answerUnlocked) {
        if (api.requestPassword) {
          api.requestPassword({
            title: 'Unlock Sample Answer',
            description: 'Enter password to reveal suggested bomb placement (solvable with WASD OFF).',
            expected: '1234',
            onSuccess: () => {
              answerUnlocked = true;
              showSample = true;
              fx.spawnPopup(player.x + 12, player.y - 20, 'Sample Unlocked!', '#67e8f9');
            }
          });
        }
      } else {
        showSample = !showSample;
        api.audio.playUiClick();
      }
    }

    function loadSampleSolution() {
      if (!level.sampleSolution) return;
      if (mode !== 'planning') {
        buildLevelRuntime(false);
      }
      bombs = level.sampleSolution.map((b) => ({
        x: b.x,
        y: b.y,
        fuseMode: b.fuseMode || 'normal',
        detonated: false
      }));
      api.audio.playSwitch();
      fx.popups.length = 0;
      const popX = P.clamp(bombs[0].x, 155, W - 155);
      fx.spawnPopup(popX, bombs[0].y - 22, 'Sample Loaded — Press SPACE!', '#67e8f9');
    }

    function ignite() {
      if (mode !== 'planning') return;
      if (bombs.length === 0) {
        fx.spawnPopup(player.x + 12, player.y - 16, 'Click map to place bombs!', '#ffd166');
        api.audio.playFail();
        return;
      }
      mode = 'ignited';
      activeChainIdx = 0;
      starterTimer = STARTER_WICK_TIME;
      fuseProgress = 0;
      api.audio.playSpark();
      fx.popups.length = 0;
      fx.spawnPopup(bombs[0].x, bombs[0].y - 24, 'IGNITED!', '#ff9f43');
    }

    function detonateBomb(idx) {
      const b = bombs[idx];
      if (!b || b.detonated) return;
      b.detonated = true;

      const isFast = b.fuseMode === 'fast' && idx > 0;
      const radius = BLAST_RADIUS;
      const color = isFast ? '#22d3ee' : '#ff7b29';
      fx.spawnExplosion(b.x, b.y, radius, color, '#fff5cc');
      fx.addShake(11);
      fx.addHitstop(0.032);
      api.audio.playBlast(1.05);

      // Impulse on player
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      const imp = P.computeBlastImpulse(pcx, pcy, b.x, b.y, radius, BLAST_IMPULSE, 0.3);
      if (imp.falloff > 0) {
        player.vx = player.vx * 0.4 + imp.vx;
        player.vy = (imp.vy < 0 ? Math.min(player.vy * 0.25, 0) : player.vy * 0.4) + imp.vy;
        player.onGround = false;
        player.squashX = 0.76;
        player.squashY = 1.28;
      }

      // Blast switches
      for (const sw of switches) {
        if (!sw.activated && Math.hypot(sw.x - b.x, sw.y - b.y) <= radius + sw.r) {
          sw.activated = true;
          api.audio.playSwitch();
          fx.spawnSparks(sw.x, sw.y, 16, '#4ade80');
          fx.spawnPopup(sw.x, sw.y - 22, `SWITCH ${sw.id} ON!`, '#4ade80');
          updateGates();
        }
      }

      // Shatter crumble bridges within blast radius
      for (const c of crumble) {
        if (c.state !== 'broken') {
          const cx = c.x + c.w * 0.5;
          const cy = c.y + c.h * 0.5;
          if (Math.hypot(cx - b.x, cy - b.y) <= radius + c.w * 0.35) {
            c.state = 'broken';
            fx.spawnDebris(cx, cy, '#94a3b8', 12);
            api.audio.playRockBreak();
          }
        }
      }

      // Advance chain
      if (idx + 1 < bombs.length) {
        activeChainIdx = idx + 1;
        fuseProgress = 0;
      } else {
        activeChainIdx = bombs.length;
      }
    }

    function updateGates() {
      const activeIds = new Set(switches.filter((s) => s.activated).map((s) => s.id));
      for (const g of gates) {
        const shouldOpen = g.need.every((id) => activeIds.has(id));
        if (shouldOpen && !g.open) {
          g.open = true;
          fx.spawnSparks(g.x + g.w * 0.5, g.y + g.h * 0.5, 18, '#34d399');
          fx.spawnPopup(g.x + g.w * 0.5, g.y - 12, 'GATE OPEN!', '#6ee7b7');
        }
      }
    }

    function triggerDeath(reason) {
      if (mode === 'dead' || mode === 'won') return;
      mode = 'dead';
      fx.spawnDebris(player.x + 12, player.y + 16, '#ff6b35', 14);
      fx.addShake(9);
      api.audio.playFail();
      fx.spawnPopup(player.x + 12, player.y - 16, reason || 'EXTINGUISHED!', '#ff595e');
      setTimeout(() => {
        if (mode === 'dead') {
          buildLevelRuntime(true);
        }
      }, 650);
    }

    function updatePlayer(dt) {
      const moveLeft = wasdEnabled && (api.isKeyDown('KeyA') || api.isKeyDown('ArrowLeft'));
      const moveRight = wasdEnabled && (api.isKeyDown('KeyD') || api.isKeyDown('ArrowRight'));
      const jumpKey = wasdEnabled && (api.isKeyDown('KeyW') || api.isKeyDown('ArrowUp'));

      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (dir !== 0) player.facing = dir;

      const accel = player.onGround ? 1850 : 980;
      const maxWalk = 225;
      if (dir !== 0) {
        const targetVx = dir * maxWalk;
        if (Math.abs(player.vx) <= maxWalk || Math.sign(player.vx) !== dir) {
          if (player.vx < targetVx) player.vx = Math.min(targetVx, player.vx + accel * dt);
          else if (player.vx > targetVx) player.vx = Math.max(targetVx, player.vx - accel * dt);
        }
      } else {
        const friction = player.onGround ? 1600 : 50;
        if (Math.abs(player.vx) <= friction * dt) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * friction * dt;
      }

      if (jumpKey && player.onGround) {
        player.vy = -315;
        player.onGround = false;
        player.squashX = 0.82;
        player.squashY = 1.22;
        api.audio.playJump();
      }

      player.vy = Math.min(920, player.vy + GRAVITY * dt);

      const solids = getSolidRects();
      const res = P.moveAndCollide(player, solids, dt);
      if (res.landedSpeed > 180) {
        player.squashX = 1.24;
        player.squashY = 0.78;
        api.audio.playLand();
      }
      if (Math.abs(player.vx) > 25) {
        player.facing = player.vx > 0 ? 1 : -1;
      }

      player.squashX = P.lerp(player.squashX, 1, Math.min(1, dt * 14));
      player.squashY = P.lerp(player.squashY, 1, Math.min(1, dt * 14));

      player.blinkTimer -= dt;
      if (player.blinkTimer < -0.12) player.blinkTimer = 2 + Math.random() * 2.5;

      // Crumble check when standing on crumble block
      if (player.onGround) {
        const feetProbe = { x: player.x + 2, y: player.y + player.h, w: player.w - 4, h: 4 };
        for (const c of crumble) {
          if (c.state === 'solid' && P.rectsOverlap(feetProbe, c)) {
            c.state = 'shaking';
            c.timer = 0.55;
          }
        }
      }

      // Hazards
      for (const h of level.hazards) {
        if (P.rectsOverlap(player, h)) {
          triggerDeath('BURNED!');
          return;
        }
      }
      if (player.y > H + 40) {
        triggerDeath('FELL!');
        return;
      }

      // Collect Stars
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      for (const e of embers) {
        if (!e.collected && Math.hypot(pcx - e.x, pcy - e.y) <= e.r + 16) {
          e.collected = true;
          collectedCount += 1;
          api.audio.playCollect();
          fx.spawnSparks(e.x, e.y, 12, '#ffd166');
          fx.spawnPopup(e.x, e.y - 14, '+STAR', '#ffd166');
        }
      }

      // Check exit
      if (P.rectsOverlap(player, level.exit)) {
        mode = 'won';
        const stars = Math.max(1, Math.min(3, collectedCount === embers.length ? 3 : collectedCount >= 1 ? 2 : 1));
        api.completeLevel({
          levelIdx,
          stars,
          title: `${level.name} Cleared!`,
          subtitle: `You surfed a ${bombs.length}-bomb chain reaction (${wasdEnabled ? 'WASD ON' : 'Pure Bomb Jump!'}).`,
          stats: [
            { label: 'Bombs Used', value: `${bombs.length}/${level.budget}` },
            { label: 'Stars', value: `★ ${collectedCount}/${embers.length}` },
            { label: 'Time', value: `${timeElapsed.toFixed(1)}s` }
          ]
        });
      }
    }

    function updateIgnitedChain(dt) {
      if (activeChainIdx >= bombs.length) return;

      if (activeChainIdx === 0) {
        starterTimer -= dt;
        sparkTickAccum += dt;
        if (sparkTickAccum > 0.08) {
          sparkTickAccum = 0;
          api.audio.playFuseTick();
          fx.spawnSparks(bombs[0].x, bombs[0].y - 15, 2, '#ffd166');
        }
        if (starterTimer <= 0) {
          detonateBomb(0);
        }
        return;
      }

      const prevBomb = bombs[activeChainIdx - 1];
      const nextBomb = bombs[activeChainIdx];
      const speed = FUSE_SPEEDS[nextBomb.fuseMode || 'normal'];
      const totalLen = catenaryLength(prevBomb, nextBomb);
      fuseProgress += (speed * dt) / totalLen;

      sparkTickAccum += dt;
      if (sparkTickAccum > 0.065) {
        sparkTickAccum = 0;
        api.audio.playFuseTick();
        const pt = catenaryPoint(prevBomb, nextBomb, Math.min(1, fuseProgress));
        fx.spawnSparks(pt.x, pt.y, 2, nextBomb.fuseMode === 'fast' ? '#22d3ee' : '#ffb703');
      }

      if (fuseProgress >= 1) {
        detonateBomb(activeChainIdx);
      }
    }

    function update(dt) {
      timeElapsed += dt;
      fx.update(dt);
      if (fx.consumeHitstop(dt)) return;

      for (const c of crumble) {
        if (c.state === 'shaking') {
          c.timer -= dt;
          if (c.timer <= 0) {
            c.state = 'broken';
            fx.spawnDebris(c.x + c.w * 0.5, c.y + c.h * 0.5, '#94a3b8', 10);
            api.audio.playRockBreak();
          }
        }
      }

      for (const g of gates) {
        if (g.open && g.openAnim < 1) {
          g.openAnim = Math.min(1, g.openAnim + dt * 4);
        }
      }

      if (mode === 'planning' || mode === 'ignited') {
        updatePlayer(dt);
      }
      if (mode === 'ignited') {
        updateIgnitedChain(dt);
      }
    }

    function renderBackground(ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#10121c');
      grad.addColorStop(0.7, '#161926');
      grad.addColorStop(1, '#241418');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 2;
      for (let x = 80; x < W; x += 160) {
        ctx.beginPath();
        ctx.moveTo(x, 24);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      const glow = ctx.createRadialGradient(W * 0.5, H + 40, 40, W * 0.5, H + 40, 460);
      glow.addColorStop(0, 'rgba(255, 95, 30, 0.22)');
      glow.addColorStop(1, 'rgba(255, 95, 30, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 200, W, 340);
      ctx.restore();
    }

    function renderSampleOverlay(ctx) {
      if (!answerUnlocked || !showSample || mode !== 'planning' || !level.sampleSolution) return;
      const sample = level.sampleSolution;

      // Dashed fuse lines between sample bombs
      for (let i = 1; i < sample.length; i++) {
        const a = sample[i - 1];
        const b = sample[i];
        const isFast = b.fuseMode === 'fast';
        ctx.save();
        ctx.strokeStyle = isFast ? 'rgba(34, 211, 238, 0.65)' : 'rgba(245, 158, 11, 0.65)';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        for (let s = 0; s <= 18; s++) {
          const pt = catenaryPoint(a, b, s / 18);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        const mid = catenaryPoint(a, b, 0.5);
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillStyle = isFast ? '#67e8f9' : '#fde68a';
        ctx.textAlign = 'center';
        ctx.fillText(isFast ? 'SAMPLE FAST' : 'SAMPLE NORM', mid.x, mid.y - 12);
        ctx.restore();
      }

      // Sample ghost bombs
      for (let i = 0; i < sample.length; i++) {
        const b = sample[i];
        ctx.save();
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(b.x, b.y, BLAST_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(14, 116, 144, 0.32)';
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#cffafe';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`S${i + 1}`, b.x, b.y + 0.5);
        ctx.restore();
      }
    }

    function render(ctx) {
      const shake = fx.getShakeOffset();
      ctx.save();
      ctx.translate(shake.x, shake.y);

      renderBackground(ctx);
      fx.renderScorches(ctx);

      // Damp Steam Zones
      for (const d of level.dampZones) {
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.13)';
        ctx.fillRect(d.x, d.y, d.w, d.h);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(d.x + 1, d.y + 1, d.w - 2, d.h - 2);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
        for (let i = 0; i < 4; i++) {
          const wx = d.x + ((i + 0.5) * d.w) / 4;
          const wy = d.y + d.h - ((timeElapsed * 35 + i * 65) % d.h);
          ctx.beginPath();
          ctx.arc(wx, wy, 14 + Math.sin(timeElapsed * 2 + i) * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(125, 211, 252, 0.7)';
        ctx.textAlign = 'center';
        ctx.fillText('DAMP STEAM (NO BOMBS)', d.x + d.w * 0.5, d.y + 18);
        ctx.restore();
      }

      // Hazards (Magma / Spikes)
      for (const h of level.hazards) {
        ctx.save();
        const lg = ctx.createLinearGradient(0, h.y, 0, h.y + h.h);
        lg.addColorStop(0, '#ff595e');
        lg.addColorStop(1, '#9b1c1c');
        ctx.fillStyle = lg;
        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.fillStyle = '#ffd166';
        for (let sx = h.x + 8; sx < h.x + h.w - 6; sx += 18) {
          const wave = Math.sin(timeElapsed * 5 + sx * 0.08) * 2;
          ctx.beginPath();
          ctx.arc(sx, h.y + 4 + wave, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Walls (Riveted Steel Mine Beams)
      for (const w of level.walls) {
        ctx.fillStyle = '#262b3d';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#3c435e';
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
        ctx.fillStyle = '#39415c';
        ctx.fillRect(w.x + 2, w.y + 2, Math.max(0, w.w - 4), Math.min(5, w.h));
      }

      // Crumble Bridges
      for (const c of crumble) {
        if (c.state === 'broken') continue;
        const jx = c.state === 'shaking' ? (Math.random() - 0.5) * 4 : 0;
        const jy = c.state === 'shaking' ? (Math.random() - 0.5) * 3 : 0;
        ctx.save();
        ctx.fillStyle = c.state === 'shaking' ? '#b45309' : '#64748b';
        ctx.fillRect(c.x + jx, c.y + jy, c.w, c.h);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(c.x + jx, c.y + jy, c.w, c.h);
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(c.x + c.w * 0.3 + jx, c.y + jy);
        ctx.lineTo(c.x + c.w * 0.42 + jx, c.y + c.h * 0.65 + jy);
        ctx.moveTo(c.x + c.w * 0.72 + jx, c.y + c.h + jy);
        ctx.lineTo(c.x + c.w * 0.62 + jx, c.y + c.h * 0.35 + jy);
        ctx.stroke();
        ctx.restore();
      }

      // Gates
      for (const g of gates) {
        const hRem = g.h * (1 - g.openAnim);
        if (hRem <= 1) continue;
        ctx.save();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(g.x + 3, g.y, g.w - 6, hRem);
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x + 3, g.y, g.w - 6, hRem);
        ctx.restore();
      }

      // Blast Switches
      for (const sw of switches) {
        ctx.save();
        ctx.fillStyle = sw.activated ? '#22c55e' : '#ef4444';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sw.id, sw.x, sw.y + 1);
        ctx.restore();
      }

      // Exit Door + Flagpole
      {
        const ex = level.exit;
        const pulse = 0.75 + Math.sin(timeElapsed * 4.5) * 0.25;
        ctx.save();
        ctx.fillStyle = `rgba(52, 211, 153, ${0.18 * pulse})`;
        ctx.fillRect(ex.x - 6, ex.y - 6, ex.w + 12, ex.h + 6);
        ctx.fillStyle = '#0f2f26';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ex.x, ex.y, ex.w, ex.h, [14, 14, 2, 2]);
        ctx.fill();
        ctx.stroke();

        // Small red flag atop Exit goal
        const fxBase = ex.x + ex.w * 0.5;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(fxBase - 1.5, ex.y - 24, 3, 24);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(fxBase + 1.5, ex.y - 24);
        ctx.lineTo(fxBase + 22, ex.y - 16);
        ctx.lineTo(fxBase + 1.5, ex.y - 8);
        ctx.closePath();
        ctx.fill();

        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#6ee7b7';
        ctx.textAlign = 'center';
        ctx.fillText('GOAL', fxBase, ex.y + ex.h * 0.54);
        ctx.restore();
      }

      // Collectible 5-Point Golden Stars
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        if (e.collected) continue;
        const bob = Math.sin(timeElapsed * 4 + i) * 4;
        ctx.save();
        ctx.translate(e.x, e.y + bob);
        ctx.fillStyle = e.role === 'challenge' ? 'rgba(251, 146, 60, 0.26)' : 'rgba(255, 209, 102, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffd700';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.6;
        drawStarShape(ctx, 0, 0, 13, 5.5, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Password-gated Sample Answer Ghost Overlay (only if unlocked & toggled ON)
      renderSampleOverlay(ctx);

      // Fuse Lines (Catenary Ropes)
      for (let i = 1; i < bombs.length; i++) {
        const a = bombs[i - 1];
        const b = bombs[i];
        const isFast = b.fuseMode === 'fast';
        const isHovered = mode === 'planning' && hoverSegmentIdx === i;

        let startT = 0;
        if (mode === 'ignited') {
          if (i < activeChainIdx) startT = 1;
          else if (i === activeChainIdx) startT = Math.min(1, fuseProgress);
        }

        if (startT > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          for (let s = 0; s <= 16; s++) {
            const pt = catenaryPoint(a, b, (s / 16) * startT);
            if (s === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
          ctx.restore();
        }

        if (startT < 1) {
          ctx.save();
          ctx.strokeStyle = isFast ? '#22d3ee' : '#f59e0b';
          ctx.lineWidth = isHovered ? 5 : 3.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let s = 0; s <= 18; s++) {
            const t = startT + ((1 - startT) * s) / 18;
            const pt = catenaryPoint(a, b, t);
            if (s === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();

          if (mode === 'planning') {
            const mid = catenaryPoint(a, b, 0.5);
            ctx.fillStyle = isFast ? 'rgba(8, 51, 68, 0.9)' : 'rgba(40, 26, 10, 0.88)';
            ctx.strokeStyle = isFast ? '#22d3ee' : '#f59e0b';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(mid.x - 22, mid.y - 10, 44, 18, 5);
            ctx.fill();
            ctx.stroke();
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.fillStyle = isFast ? '#a5f3fc' : '#fde68a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(isFast ? 'FAST' : 'NORM', mid.x, mid.y - 1);
          }
          ctx.restore();
        }

        if (mode === 'ignited' && i === activeChainIdx && startT < 1) {
          const sp = catenaryPoint(a, b, startT);
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = isFast ? '#22d3ee' : '#ff9f43';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Bombs
      for (let i = 0; i < bombs.length; i++) {
        const b = bombs[i];
        if (b.detonated) continue;
        const isFirstIgniting = mode === 'ignited' && i === 0 && activeChainIdx === 0;
        const isHover = mode === 'planning' && hoverIdx === i;

        if (mode === 'planning' || i === activeChainIdx) {
          ctx.save();
          ctx.strokeStyle = isHover ? 'rgba(255, 209, 102, 0.35)' : 'rgba(255, 140, 43, 0.14)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(b.x, b.y, BLAST_RADIUS, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        const pulse = isFirstIgniting ? 1 + Math.sin(timeElapsed * 35) * 0.12 : 1;
        ctx.scale(pulse, pulse);

        ctx.fillStyle = '#1e2433';
        ctx.strokeStyle = isHover ? '#ffd166' : '#ff8c2b';
        ctx.lineWidth = isHover ? 3 : 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.fillRect(-5, -17, 10, 5);
        if (isFirstIgniting) {
          ctx.fillStyle = '#ffd166';
          ctx.beginPath();
          ctx.arc(0, -21, 5 + Math.random() * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fff7ed';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), 0, 1);
        ctx.restore();
      }

      // Live blast-direction arrow on player
      if (bombs.length > 0 && (mode === 'planning' || mode === 'ignited')) {
        const pcx = player.x + player.w * 0.5;
        const pcy = player.y + player.h * 0.5;
        const targetIdx = mode === 'planning' ? 0 : Math.min(activeChainIdx, bombs.length - 1);
        const tb = bombs[targetIdx];
        if (tb && !tb.detonated) {
          const imp = P.computeBlastImpulse(pcx, pcy, tb.x, tb.y, BLAST_RADIUS, BLAST_IMPULSE, 0.3);
          if (imp.falloff > 0) {
            api.fx.drawBlastArrow(ctx, pcx, pcy, imp.vx, imp.vy, '#ffd166');
          }
        }
      }

      // Player (Wick)
      if (mode !== 'dead') {
        const pcx = player.x + player.w * 0.5;
        const pby = player.y + player.h;
        ctx.save();
        ctx.translate(pcx, pby);
        ctx.scale(player.squashX, player.squashY);

        const flicker = Math.sin(timeElapsed * 18) * 2.5;
        ctx.fillStyle = '#ff6b2b';
        ctx.beginPath();
        ctx.moveTo(-9, -28);
        ctx.quadraticCurveTo(flicker, -46, 9, -28);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.moveTo(-5, -28);
        ctx.quadraticCurveTo(flicker * 0.6, -40, 5, -28);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff1d6';
        ctx.strokeStyle = '#ff8c2b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-11, -30, 22, 30, 8);
        ctx.fill();
        ctx.stroke();

        const eyeOffset = player.facing * 2.5;
        if (player.blinkTimer > 0) {
          ctx.fillStyle = '#18181b';
          ctx.beginPath();
          ctx.arc(-4 + eyeOffset, -17, 2.3, 0, Math.PI * 2);
          ctx.arc(4 + eyeOffset, -17, 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = '#18181b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-6 + eyeOffset, -17);
          ctx.lineTo(-2 + eyeOffset, -17);
          ctx.moveTo(2 + eyeOffset, -17);
          ctx.lineTo(6 + eyeOffset, -17);
          ctx.stroke();
        }
        ctx.restore();
      }

      fx.render(ctx);

      // Instruction banner
      ctx.save();
      ctx.fillStyle = 'rgba(12, 14, 22, 0.72)';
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

    function onPointerDown(x, y, button) {
      if (mode !== 'planning') return;

      if (button === 2) {
        const idx = findBombAt(x, y, 24);
        if (idx >= 0) {
          bombs.splice(idx, 1);
          api.audio.playUiClick();
          return;
        }
        const seg = findSegmentAt(x, y);
        if (seg > 0) {
          bombs[seg].fuseMode = bombs[seg].fuseMode === 'fast' ? 'normal' : 'fast';
          api.audio.playUiClick();
        }
        return;
      }

      const hitIdx = findBombAt(x, y, 22);
      if (hitIdx >= 0) {
        draggingIdx = hitIdx;
        return;
      }

      const segIdx = findSegmentAt(x, y);
      if (segIdx > 0) {
        bombs[segIdx].fuseMode = bombs[segIdx].fuseMode === 'fast' ? 'normal' : 'fast';
        api.audio.playUiClick();
        return;
      }

      if (bombs.length >= level.budget) {
        fx.spawnPopup(x, y - 14, `Max ${level.budget} bombs! Right-click to remove`, '#ff9f43');
        api.audio.playFail();
        return;
      }

      const blocked = isPointInSolidOrDamp(x, y);
      if (blocked) {
        fx.spawnPopup(x, y - 14, blocked === 'DAMP' ? 'Damp Steam! No bombs' : 'Cannot place inside walls', '#38bdf8');
        api.audio.playFail();
        return;
      }

      if (bombs.some((b) => Math.hypot(b.x - x, b.y - y) < 26)) {
        fx.spawnPopup(x, y - 14, 'Too close to another bomb', '#ffd166');
        return;
      }

      bombs.push({
        x,
        y,
        fuseMode: fuseTool,
        detonated: false
      });
      api.audio.playSwitch();
      fx.spawnSparks(x, y, 6, fuseTool === 'fast' ? '#22d3ee' : '#ff9f43');
    }

    function onPointerMove(x, y) {
      if (mode !== 'planning') {
        hoverIdx = -1;
        hoverSegmentIdx = -1;
        return;
      }
      if (draggingIdx >= 0 && bombs[draggingIdx]) {
        const blocked = isPointInSolidOrDamp(x, y);
        if (!blocked) {
          bombs[draggingIdx].x = x;
          bombs[draggingIdx].y = y;
        }
        return;
      }
      hoverIdx = findBombAt(x, y, 22);
      hoverSegmentIdx = hoverIdx < 0 ? findSegmentAt(x, y) : -1;
    }

    function onPointerUp() {
      draggingIdx = -1;
    }

    function onKeyDown(code) {
      if (code === 'Space') {
        ignite();
      } else if (code === 'KeyF') {
        toggleFuseMode();
      } else if (code === 'KeyV') {
        toggleWasd();
      } else if (code === 'KeyC' && mode === 'planning') {
        bombs = [];
        api.audio.playUiClick();
      }
    }

    function getHudState() {
      const modePill =
        mode === 'planning'
          ? { text: 'PLANNING', tone: 'accent' }
          : mode === 'ignited'
          ? { text: 'IGNITED!', tone: 'violet' }
          : { text: mode.toUpperCase(), tone: 'green' };
      const pills = [
        modePill,
        { text: `Bombs: ${bombs.length}/${level.budget}` },
        {
          text: fuseTool === 'fast' ? 'Fuse [F]: FAST' : 'Fuse [F]: NORM',
          tone: fuseTool === 'fast' ? 'cyan' : '',
          onClick: toggleFuseMode,
          title: 'Click or press F to switch fuse speed'
        },
        {
          text: wasdEnabled ? 'WASD [V]: ON' : 'WASD [V]: OFF',
          tone: wasdEnabled ? 'green' : '',
          onClick: toggleWasd,
          title: 'Toggle keyboard movement (all levels solvable with WASD OFF)'
        },
        {
          text: !answerUnlocked
            ? '🔒 Sample Answer'
            : showSample
            ? '🙈 Hide Answer'
            : '💡 Show Answer',
          tone: answerUnlocked && showSample ? 'cyan' : '',
          onClick: handleSampleButton,
          title: !answerUnlocked ? 'Enter password (1234) to reveal sample answer' : 'Toggle sample bomb overlay'
        }
      ];
      if (answerUnlocked && showSample) {
        pills.push({
          text: '⚡ Load Sample',
          tone: 'accent',
          onClick: loadSampleSolution,
          title: 'Place suggested bomb chain on the board'
        });
      }
      pills.push({ text: `Stars: ★ ${collectedCount}/${embers.length}`, tone: 'accent' });
      return pills;
    }

    return {
      startLevel(idx) {
        levelIdx = P.clamp(idx, 0, LEVELS.length - 1);
        showSample = false; // Always hidden by default on level entry
        buildLevelRuntime(false);
      },
      restart() {
        buildLevelRuntime(true);
      },
      update,
      render,
      onKeyDown,
      onKeyUp() {},
      onPointerDown,
      onPointerMove,
      onPointerUp,
      pause() {},
      resume() {},
      destroy() {
        fx.clear();
      },
      getHudState,
      // Programmatic helpers for automated verification
      setWasdEnabled(enabled) {
        wasdEnabled = Boolean(enabled);
      },
      isWasdEnabled() {
        return wasdEnabled;
      },
      loadSampleSolution,
      getDebugState() {
        return {
          mode,
          wasdEnabled,
          collectedCount,
          totalStars: embers.length,
          bombsCount: bombs.length,
          player: { x: player.x, y: player.y, vx: player.vx, vy: player.vy },
          switches: switches.map((s) => ({ id: s.id, activated: s.activated })),
          detonated: bombs.map((b) => Boolean(b.detonated))
        };
      }
    };
  }

  function renderPreview(ctx, w, h, t) {
    ctx.fillStyle = '#0e1019';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#262b3d';
    ctx.fillRect(16, 114, 96, 36);
    ctx.fillRect(244, 88, 100, 62);
    ctx.fillStyle = '#ff595e';
    ctx.fillRect(112, 138, 132, 12);

    const b1 = { x: 86, y: 102 };
    const b2 = { x: 175, y: 92 };
    const b3 = { x: 256, y: 74 };

    const cycle = t % 2.8;
    const drawRope = (a, b, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const s = i / 12;
        const px = a.x + (b.x - a.x) * s;
        const py = a.y + (b.y - a.y) * s + Math.sin(s * Math.PI) * 14;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    drawRope(b1, b2, '#f59e0b');
    drawRope(b2, b3, '#22d3ee');

    if (cycle < 1.6) {
      const seg = cycle < 0.8 ? [b1, b2, cycle / 0.8] : [b2, b3, (cycle - 0.8) / 0.8];
      const s = seg[2];
      const sx = seg[0].x + (seg[1].x - seg[0].x) * s;
      const sy = seg[0].y + (seg[1].y - seg[0].y) * s + Math.sin(s * Math.PI) * 14;
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    [b1, b2, b3].forEach((b, i) => {
      ctx.fillStyle = '#1e2433';
      ctx.strokeStyle = '#ff8c2b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 9px monospace';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), b.x, b.y + 0.5);
    });

    const p = (cycle % 2.2) / 2.2;
    const wx = 54 + p * 230;
    const wy = 98 - Math.sin(p * Math.PI) * 58;
    ctx.fillStyle = '#fff1d6';
    ctx.beginPath();
    ctx.roundRect(wx - 7, wy - 18, 14, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#ff6b2b';
    ctx.beginPath();
    ctx.arc(wx, wy - 20, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  BA.games.fuseline = {
    id: 'fuseline',
    title: 'FUSELINE',
    subtitle: 'Chain-Reaction Planner',
    genre: 'Choreographed Platformer',
    badge: 'FUSELINE',
    accent: '#ff8c2b',
    glow: 'rgba(255, 140, 43, 0.42)',
    hook: 'Drop bombs connected by burning gunpowder ropes, hit Ignite, and surf your chain reaction — zero WASD required.',
    levelNames: LEVELS.map((l) => l.name),
    levels: LEVELS,
    catenaryPoint,
    controls: [
      { keys: 'Left Click / Drag', action: 'Place or Move Bomb' },
      { keys: 'Right Click', action: 'Remove Bomb / Flip Fuse' },
      { keys: 'F', action: 'Normal vs Fast Powder' },
      { keys: 'SPACE', action: 'Ignite Chain!' },
      { keys: 'V', action: 'Toggle WASD (Optional)' },
      { keys: 'R / C', action: 'Retry (Keep Layout) / Clear' }
    ],
    renderPreview,
    create: createGame
  };
})(typeof window !== 'undefined' ? window : globalThis);

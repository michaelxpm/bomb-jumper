import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ROOT = path.resolve(import.meta.dirname, '..');

const FILES = [
  'js/engine/storage.js',
  'js/engine/audio.js',
  'js/engine/fx.js',
  'js/engine/physics.js',
  'js/games/fuseline.js'
];

const memStorage = new Map();
const sandbox = {
  console,
  Math,
  setTimeout,
  clearTimeout,
  performance: { now: () => Date.now() },
  localStorage: {
    getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
    setItem: (k, v) => memStorage.set(k, String(v))
  }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const rel of FILES) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(code, sandbox, { filename: rel });
}

const BA = sandbox.BombArcade;
const fuselineDef = BA.games.fuseline;
assert.ok(fuselineDef && Array.isArray(fuselineDef.levels), 'fuseline levels missing');

const LEVELS = fuselineDef.levels;
const exportData = {
  width: 960,
  height: 540,
  levels: []
};

let allPassed = true;

for (let idx = 0; idx < LEVELS.length; idx++) {
  const lvl = LEVELS[idx];
  let wonInfo = null;

  const inst = fuselineDef.create({
    width: 960,
    height: 540,
    storage: BA.Storage,
    audio: BA.Audio,
    fx: BA.FX,
    physics: BA.Physics,
    isKeyDown: () => false, // ZERO WASD / Arrow keys pressed!
    getPointer: () => ({ x: 480, y: 270, down: false, rightDown: false }),
    setHud: () => {},
    completeLevel: (info) => {
      wonInfo = info;
    },
    gameOver: () => {}
  });

  inst.startLevel(idx);
  assert.equal(inst.isWasdEnabled(), false, `Level ${idx + 1} should start with WASD OFF`);

  // Validate sample bombs via real pointer placement or sample load
  const sample = lvl.sampleSolution || [];
  assert.ok(sample.length > 0 && sample.length <= lvl.budget, `Level ${idx + 1} invalid sample budget`);

  // Place sample bombs via actual onPointerDown clicks (switching fuse tool when needed) to verify placement rules!
  let currentTool = 'normal';
  for (let bi = 0; bi < sample.length; bi++) {
    const sb = sample[bi];
    const desired = sb.fuseMode || 'normal';
    if (desired !== currentTool) {
      inst.onKeyDown('KeyF');
      currentTool = desired;
    }
    inst.onPointerDown(sb.x, sb.y, 0);
  }

  const preState = inst.getDebugState();
  if (preState.bombsCount !== sample.length) {
    console.error(`FAIL Lv ${idx + 1} (${lvl.name}): only ${preState.bombsCount}/${sample.length} sample bombs passed placement checks!`);
    allPassed = false;
  }

  // Press SPACE to ignite!
  inst.onKeyDown('Space');

  const pathPoints = [];
  const detonationEvents = [];
  let prevDetonated = preState.detonated.slice();
  let died = false;

  for (let frame = 0; frame < 600; frame++) {
    inst.update(1 / 60);
    const dbg = inst.getDebugState();

    if (frame % 2 === 0 || wonInfo) {
      pathPoints.push({
        x: Math.round((dbg.player.x + 12) * 10) / 10,
        y: Math.round((dbg.player.y + 16) * 10) / 10
      });
    }

    for (let bi = 0; bi < dbg.detonated.length; bi++) {
      if (dbg.detonated[bi] && !prevDetonated[bi]) {
        detonationEvents.push({
          bombIdx: bi,
          frame,
          playerX: Math.round(dbg.player.x + 12),
          playerY: Math.round(dbg.player.y + 16)
        });
      }
    }
    prevDetonated = dbg.detonated.slice();

    if (dbg.mode === 'dead') {
      died = true;
      break;
    }
    if (wonInfo) break;
  }

  const finalState = inst.getDebugState();
  const passed = Boolean(wonInfo) && !died;
  if (!passed) {
    allPassed = false;
    console.error(
      `FAIL Lv ${idx + 1} (${lvl.name}): mode=${finalState.mode} died=${died} stars=${finalState.collectedCount}/${finalState.totalStars} end=(${Math.round(finalState.player.x)}, ${Math.round(finalState.player.y)}) switches=${JSON.stringify(finalState.switches)} det=${JSON.stringify(detonationEvents)}`
    );
  } else {
    console.log(
      `PASS Lv ${idx + 1} (${lvl.name}): stars=${finalState.collectedCount}/${finalState.totalStars} frames=${pathPoints.length * 2} dets=${detonationEvents.length}`
    );
  }

  // Deduplicate nearly identical trajectory points for crisp diagram curves
  const simplifiedPath = [];
  for (const pt of pathPoints) {
    const last = simplifiedPath[simplifiedPath.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 12) {
      simplifiedPath.push(pt);
    }
  }
  const endPt = pathPoints[pathPoints.length - 1];
  if (endPt && simplifiedPath[simplifiedPath.length - 1] !== endPt) {
    simplifiedPath.push(endPt);
  }

  exportData.levels.push({
    index: idx + 1,
    name: lvl.name,
    subtitle: lvl.subtitle,
    budget: lvl.budget,
    spawn: lvl.spawn,
    exit: lvl.exit,
    walls: lvl.walls,
    hazards: lvl.hazards,
    dampZones: lvl.dampZones,
    crumble: lvl.crumble,
    switches: lvl.switches,
    gates: lvl.gates,
    embers: lvl.embers,
    sampleSolution: lvl.sampleSolution,
    diagramNotes: lvl.diagramNotes || [],
    verifiedZeroWasd: passed,
    starsCollected: finalState.collectedCount,
    trajectory: simplifiedPath,
    detonations: detonationEvents
  });

  inst.destroy();
}

const outDir = path.join(ROOT, 'diagrams');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'fuseline-levels-export.json'), JSON.stringify(exportData, null, 2));

if (!allPassed) {
  console.error('SOME LEVELS FAILED ZERO-WASD VERIFICATION!');
  process.exit(1);
}
console.log(`ALL ${LEVELS.length} LEVELS VERIFIED ZERO-WASD PASS!`);

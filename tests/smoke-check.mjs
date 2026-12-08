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
  'js/games/fuseline.js',
  'js/games/implodeExplode.js',
  'js/games/beatblast.js',
  'js/games/upblast.js',
  'js/games/handleWithBoom.js'
];

// Minimal browser-like sandbox to load all engine & game scripts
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
  const full = path.join(ROOT, rel);
  const code = fs.readFileSync(full, 'utf8');
  vm.runInContext(code, sandbox, { filename: rel });
}

// Also syntax-check app.js without executing DOM lookups
{
  const appCode = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  new vm.Script(appCode, { filename: 'js/app.js' });
}

const BA = sandbox.BombArcade;
assert.ok(BA, 'BombArcade namespace missing');
assert.ok(BA.Storage && BA.Audio && BA.FX && BA.Physics, 'Shared engine modules missing');

// Physics sanity checks
{
  const zeroBlast = BA.Physics.computeBlastImpulse(100, 100, 100, 100, 150, 600, 0.3);
  assert.ok(!Number.isNaN(zeroBlast.vx) && !Number.isNaN(zeroBlast.vy), 'Zero-distance blast produced NaN');
  assert.ok(zeroBlast.vy < 0, 'Zero-distance blast should propel upward');

  const voidPull = BA.Physics.computeImplosionImpulse(100, 200, 200, 100, 250, 700);
  assert.ok(voidPull.vx > 0 && voidPull.vy < 0, 'Void pull should pull toward bomb center');

  const body = { x: 100, y: 80, w: 20, h: 20, vx: 0, vy: 200, onGround: false };
  const floor = [{ x: 0, y: 100, w: 300, h: 40 }];
  const res = BA.Physics.moveAndCollide(body, floor, 0.05);
  assert.equal(res.onGround, true, 'Body should land on floor');
  assert.equal(body.y, 80, 'Body should sit cleanly atop floor');
}

const EXPECTED_GAMES = {
  fuseline: 10,
  implodeExplode: 6,
  beatblast: 5,
  upblast: 0,
  handleWithBoom: 6
};

// Mock 2D Canvas Context to exercise render() & renderPreview()
function makeMockCtx() {
  return new Proxy(
    {
      measureText: (txt) => ({ width: String(txt).length * 7 }),
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} })
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        return () => {};
      }
    }
  );
}

const mockCtx = makeMockCtx();

for (const [id, expectedLevels] of Object.entries(EXPECTED_GAMES)) {
  const def = BA.games[id];
  assert.ok(def, `Game ${id} failed to register`);
  assert.ok(def.title && def.hook && Array.isArray(def.controls), `Game ${id} missing metadata`);
  assert.equal(typeof def.renderPreview, 'function', `Game ${id} missing renderPreview`);
  def.renderPreview(mockCtx, 360, 155, 1.25);

  if (expectedLevels > 0) {
    assert.equal(def.levelNames.length, expectedLevels, `Game ${id} level count mismatch`);
  }

  const inst = def.create({
    width: 960,
    height: 540,
    storage: BA.Storage,
    audio: BA.Audio,
    fx: BA.FX,
    physics: BA.Physics,
    isKeyDown: () => false,
    getPointer: () => ({ x: 480, y: 270, down: false, rightDown: false }),
    setHud: () => {},
    completeLevel: () => {},
    gameOver: () => {}
  });

  const count = Math.max(1, expectedLevels);
  for (let i = 0; i < count; i++) {
    inst.startLevel(i);
    for (let f = 0; f < 10; f++) {
      inst.update(1 / 60);
    }
    inst.render(mockCtx);
    const hud = inst.getHudState();
    assert.ok(Array.isArray(hud) && hud.length > 0, `Game ${id} level ${i} HUD missing`);
  }
  inst.restart();
  inst.destroy();
  console.log(`PASS ${id} (${expectedLevels || 'endless'} modes verified)`);
}

console.log('ALL SMOKE CHECKS PASSED!');

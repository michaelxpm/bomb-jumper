import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const EXPORT_PATH = path.join(ROOT, 'diagrams', 'fuseline-levels-export.json');
const OUT_DIR = path.join(ROOT, 'diagrams', 'drawio');
const COMBINED_PATH = path.join(ROOT, 'diagrams', 'fuseline-all-levels.drawio');

const data = JSON.parse(fs.readFileSync(EXPORT_PATH, 'utf8'));

function escXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(idx, name) {
  const num = String(idx).padStart(2, '0');
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `level-${num}-${slug}.drawio`;
}

function isFrameBorder(w) {
  return (
    (w.x === 0 && w.y === 0 && w.w === 960 && w.h === 24) ||
    (w.x === 0 && w.y === 24 && w.w === 24 && w.h === 516) ||
    (w.x === 936 && w.y === 24 && w.w === 24 && w.h === 516)
  );
}

function buildDiagramXml(lvl) {
  let nextId = 2;
  const cells = [];

  const addVertex = (value, style, x, y, w, h) => {
    const id = `c_${nextId++}`;
    cells.push(
      `        <mxCell id="${id}" value="${escXml(value)}" style="${escXml(style)}" vertex="1" parent="1">\n` +
      `          <mxGeometry x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" as="geometry" />\n` +
      `        </mxCell>`
    );
    return id;
  };

  const addEdge = (value, style, sx, sy, tx, ty, waypoints = []) => {
    const id = `c_${nextId++}`;
    const ptsXml = waypoints.length
      ? `            <Array as="points">\n${waypoints
          .map((p) => `              <mxPoint x="${Math.round(p.x)}" y="${Math.round(p.y)}" />`)
          .join('\n')}\n            </Array>\n`
      : '';
    cells.push(
      `        <mxCell id="${id}" value="${escXml(value)}" style="${escXml(style)}" edge="1" parent="1">\n` +
      `          <mxGeometry relative="1" as="geometry">\n` +
      `            <mxPoint x="${Math.round(sx)}" y="${Math.round(sy)}" as="sourcePoint" />\n` +
      `            <mxPoint x="${Math.round(tx)}" y="${Math.round(ty)}" as="targetPoint" />\n` +
      ptsXml +
      `          </mxGeometry>\n` +
      `        </mxCell>`
    );
    return id;
  };

  // Title + Puzzle Concept Header
  addVertex(
    `Level ${lvl.index}: ${lvl.name} — ${lvl.subtitle}`,
    'text;html=0;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;fontSize=15;fontStyle=1;fontColor=#1e293b;',
    32,
    26,
    890,
    26
  );

  // Damp Steam Zones (background)
  for (const d of lvl.dampZones) {
    addVertex(
      'Damp Steam\n(No Bombs)',
      'rounded=0;whiteSpace=wrap;html=0;fillColor=#dae8fc;strokeColor=#6c8ebf;dashed=1;strokeWidth=2;fontSize=11;fontColor=#1d4ed8;verticalAlign=bottom;',
      d.x,
      d.y,
      d.w,
      d.h
    );
  }

  // Hazards (Lava/Spikes)
  for (const h of lvl.hazards) {
    addVertex(
      'Hazard (Lava)',
      'rounded=0;whiteSpace=wrap;html=0;fillColor=#f8cecc;strokeColor=#b85450;strokeWidth=2;fontSize=10;fontStyle=1;fontColor=#991b1b;',
      h.x,
      h.y,
      h.w,
      h.h
    );
  }

  // Playable Green Platforms & Walls
  for (const w of lvl.walls) {
    if (isFrameBorder(w)) continue;
    addVertex(
      '',
      'rounded=0;whiteSpace=wrap;html=0;fillColor=#60a917;strokeColor=#2d7600;strokeWidth=2;',
      w.x,
      w.y,
      w.w,
      w.h
    );
  }

  // Crumble Bridges
  for (const c of lvl.crumble) {
    addVertex(
      'Crumble',
      'rounded=0;whiteSpace=wrap;html=0;fillColor=#ffe6cc;strokeColor=#d79b00;dashed=1;strokeWidth=2;fontSize=10;fontColor=#78350f;',
      c.x,
      c.y,
      c.w,
      c.h
    );
  }

  // Locked Gates
  for (const g of lvl.gates) {
    addVertex(
      `Gate ${g.id}`,
      'rounded=0;whiteSpace=wrap;html=0;fillColor=#f8cecc;strokeColor=#b85450;dashed=1;strokeWidth=2;fontSize=10;fontStyle=1;fontColor=#7f1d1d;',
      g.x,
      g.y,
      g.w,
      g.h
    );
  }

  // Blast Switches
  for (const sw of lvl.switches) {
    addVertex(
      `Switch\n${sw.id}`,
      'ellipse;whiteSpace=wrap;html=0;aspect=fixed;fillColor=#e51400;strokeColor=#b20000;fontColor=#ffffff;fontStyle=1;fontSize=10;',
      sw.x - sw.r,
      sw.y - sw.r,
      sw.r * 2,
      sw.r * 2
    );
  }

  // Goal Flagpole + Red Triangle
  {
    const fx = lvl.exit.x + lvl.exit.w * 0.5;
    const baseY = lvl.exit.y + lvl.exit.h;
    addVertex(
      '',
      'rounded=0;whiteSpace=wrap;html=0;fillColor=#ffffff;strokeColor=#334155;strokeWidth=2;',
      fx - 4,
      baseY - 76,
      8,
      76
    );
    addVertex(
      '',
      'triangle;whiteSpace=wrap;html=0;fillColor=#e51400;strokeColor=#b20000;strokeWidth=2;',
      fx + 4,
      baseY - 76,
      42,
      26
    );
  }

  // Trajectory curved path segments (black arrows from verified simulation)
  const traj = lvl.trajectory || [];
  if (traj.length >= 2) {
    // Split trajectory into ~3-4 clean curved arrow segments for tidy editable draw.io edges
    const segCount = Math.min(3, Math.max(1, lvl.sampleSolution.length));
    const step = Math.max(2, Math.floor((traj.length - 1) / segCount));
    for (let s = 0; s < traj.length - 1; s += step) {
      const endIdx = Math.min(traj.length - 1, s + step);
      const p0 = traj[s];
      const p1 = traj[endIdx];
      const midIdx = Math.floor((s + endIdx) / 2);
      const pm = traj[midIdx];
      const wps = midIdx > s && midIdx < endIdx ? [{ x: pm.x, y: pm.y }] : [];
      addEdge(
        '',
        'edgeStyle=none;curved=1;rounded=0;orthogonalLoop=1;jettySize=auto;html=0;strokeColor=#1e293b;strokeWidth=2;endArrow=classic;endFill=1;',
        p0.x,
        p0.y,
        p1.x,
        p1.y,
        wps
      );
    }
  }

  // Stars (5-point yellow stars)
  lvl.embers.forEach((star, idx) => {
    const isChallenge = star.role === 'challenge';
    addVertex(
      isChallenge ? `${idx + 1}*` : String(idx + 1),
      `shape=mxgraph.basic.star;whiteSpace=wrap;html=0;fillColor=#ffd700;strokeColor=${isChallenge ? '#b45309' : '#8a6d00'};strokeWidth=2;fontColor=#422006;fontSize=10;fontStyle=1;`,
      star.x - 16,
      star.y - 16,
      32,
      32
    );
  });

  // Suggested Fuse Connections between Sample Bombs
  const bombs = lvl.sampleSolution || [];
  for (let i = 1; i < bombs.length; i++) {
    const a = bombs[i - 1];
    const b = bombs[i];
    const isFast = b.fuseMode === 'fast';
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5 + Math.min(36, Math.hypot(b.x - a.x, b.y - a.y) * 0.14);
    addEdge(
      isFast ? 'FAST' : 'NORM',
      `edgeStyle=none;curved=1;html=0;dashed=1;strokeColor=${isFast ? '#0891b2' : '#d97706'};strokeWidth=2.5;endArrow=none;fontColor=${isFast ? '#0e7490' : '#b45309'};fontSize=10;fontStyle=1;`,
      a.x,
      a.y,
      b.x,
      b.y,
      [{ x: mx, y: my }]
    );
  }

  // Player (Olive Circle with label cleanly above so Bomb 1 never occludes text)
  addVertex(
    'Player',
    'ellipse;whiteSpace=wrap;html=0;aspect=fixed;fillColor=#6d8764;strokeColor=#3a5431;fontColor=#2f4628;fontStyle=1;fontSize=11;verticalLabelPosition=top;verticalAlign=bottom;labelBackgroundColor=#ffffff;',
    lvl.spawn.x - 9,
    lvl.spawn.y - 7,
    42,
    42
  );

  // Suggested Bombs (Steel-blue Circles)
  bombs.forEach((b, idx) => {
    addVertex(
      `Bomb ${idx + 1}`,
      'ellipse;whiteSpace=wrap;html=0;aspect=fixed;fillColor=#647687;strokeColor=#314354;fontColor=#ffffff;fontStyle=1;fontSize=10;',
      b.x - 16,
      b.y - 16,
      32,
      32
    );
  });

  // Explanatory Text Notes
  for (const note of lvl.diagramNotes || []) {
    addVertex(
      note.text,
      'text;html=0;strokeColor=none;fillColor=rgba(255,255,255,0.85);align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=11;fontColor=#1e293b;',
      note.x - 105,
      note.y - 22,
      210,
      44
    );
  }

  const safeName = escXml(`${String(lvl.index).padStart(2, '0')} ${lvl.name}`);
  return (
    `  <diagram id="fuseline-lvl-${lvl.index}" name="${safeName}">\n` +
    `    <mxGraphModel dx="1040" dy="620" grid="1" gridSize="20" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="960" pageHeight="540" math="0" shadow="0">\n` +
    `      <root>\n` +
    `        <mxCell id="0" />\n` +
    `        <mxCell id="1" parent="0" />\n` +
    cells.join('\n') +
    `\n      </root>\n` +
    `    </mxGraphModel>\n` +
    `  </diagram>`
  );
}

fs.mkdirSync(OUT_DIR, { recursive: true });

const allDiagrams = [];
for (const lvl of data.levels) {
  const diagramBlock = buildDiagramXml(lvl);
  allDiagrams.push(diagramBlock);
  const singleXml =
    `<mxfile host="app.diagrams.net" modified="2026-12-08T00:00:00.000Z" agent="BombJumperArcade" version="24.0.0" type="device">\n` +
    diagramBlock +
    `\n</mxfile>\n`;
  fs.writeFileSync(path.join(OUT_DIR, slugify(lvl.index, lvl.name)), singleXml, 'utf8');
}

const combinedXml =
  `<mxfile host="app.diagrams.net" modified="2026-12-08T00:00:00.000Z" agent="BombJumperArcade" version="24.0.0" type="device">\n` +
  allDiagrams.join('\n') +
  `\n</mxfile>\n`;
fs.writeFileSync(COMBINED_PATH, combinedXml, 'utf8');

console.log(`Generated ${data.levels.length} .drawio files in ${OUT_DIR} + ${COMBINED_PATH}`);

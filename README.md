# Bomb Jumper Arcade

Five original explosive puzzle & action platformers built in zero-dependency HTML5 Canvas + Web Audio API.

**Live Playable Site (GitHub Pages):** https://michaelxpm.github.io/bomb-jumper/

## The 5 Games

1. **FUSELINE** *(10 Levels — Zero-WASD Solvable)*  
   Choreographed chain-reaction platformer. Place numbered bombs linked by gunpowder ropes, toggle Normal (`220 px/s`) vs Fast Flash-Powder (`440 px/s`) fuses, hit `SPACE` to ignite, and surf the blasts. Includes toggleable `WASD [V]: OFF / ON` and password-protected (`1234`) sample bomb placements.
2. **BANG & YOINK** *(6 Levels)*  
   Dual-polarity physics acrobatics using Amber Blast Bombs (push) and Violet Void Bombs (pull/slingshot) with midair focus slow-motion.
3. **BEATBLAST** *(5 Stages, 105–132 BPM)*  
   Rhythm-synced platformer where Bass Bombs always detonate on Beat 4 and Snare Crackers fire on the next beat.
4. **UPBLAST** *(Endless Vertical Climb)*  
   Carve upward through destructible mine ceilings while outrunning rising magma and picking drill upgrades every `150m`.
5. **HANDLE WITH BOOM** *(6 Levels)*  
   Two-body Newton's-Third-Law delivery platformer—launch Pip and the fragile Royal Teacup to the King's Table across plush velvet cushions.

## FUSELINE Design Diagrams

- Multi-page editable draw.io source: `diagrams/fuseline-all-levels.drawio` (plus individual files in `diagrams/drawio/`)
- Rendered 10-level overview sheet: `diagrams/fuseline-level-sheet.png` (plus individual PNGs in `diagrams/png/`)

## Local Run & Automated Verification

Open `index.html` directly in a browser, or run a static server & verification scripts:

```bash
python -m http.server 8765 --bind 127.0.0.1
node tests/verify-fuseline-solutions.mjs
node tests/smoke-check.mjs
```

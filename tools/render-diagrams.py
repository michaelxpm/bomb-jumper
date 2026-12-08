import json
import math
import os
import re
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.path import Path as MplPath

ROOT = Path(__file__).resolve().parent.parent
EXPORT_PATH = ROOT / "diagrams" / "fuseline-levels-export.json"
PNG_DIR = ROOT / "diagrams" / "png"
SHEET_PATH = ROOT / "diagrams" / "fuseline-level-sheet.png"

# Exact draw.io visual palette matching Joel's reference diagram
GRID_COLOR = "#e8edf3"
GREEN_FILL = "#60a917"
GREEN_EDGE = "#2d7600"
PLAYER_FILL = "#6d8764"
PLAYER_EDGE = "#3a5431"
BOMB_FILL = "#647687"
BOMB_EDGE = "#314354"
STAR_FILL = "#ffd700"
STAR_EDGE = "#8a6d00"
CHALLENGE_RING = "#f97316"
FLAG_RED = "#e51400"
FLAG_DARK = "#b20000"
HAZARD_FILL = "#f8cecc"
HAZARD_EDGE = "#b85450"
DAMP_FILL = "#dae8fc"
DAMP_EDGE = "#6c8ebf"
CRUMBLE_FILL = "#ffe6cc"
CRUMBLE_EDGE = "#d79b00"
FUSE_NORM = "#d97706"
FUSE_FAST = "#0891b2"


def slugify(idx: int, name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return f"level-{idx:02d}-{slug}.png"


def is_frame_border(w: dict) -> bool:
    return (
        (w["x"] == 0 and w["y"] == 0 and w["w"] == 960 and w["h"] == 24)
        or (w["x"] == 0 and w["y"] == 24 and w["w"] == 24 and w["h"] == 516)
        or (w["x"] == 936 and w["y"] == 24 and w["w"] == 24 and w["h"] == 516)
    )


def star_polygon(cx: float, cy: float, outer_r: float, inner_r: float):
    verts = []
    for i in range(10):
        ang = -math.pi / 2 + (i * math.pi) / 5
        r = outer_r if i % 2 == 0 else inner_r
        verts.append((cx + math.cos(ang) * r, cy + math.sin(ang) * r))
    return verts


def catenary_pts(a: dict, b: dict, steps: int = 20):
    dist = math.hypot(b["x"] - a["x"], b["y"] - a["y"])
    sag = min(40.0, dist * 0.14)
    xs, ys = [], []
    for i in range(steps + 1):
        t = i / steps
        xs.append(a["x"] + (b["x"] - a["x"]) * t)
        ys.append(a["y"] + (b["y"] - a["y"]) * t + math.sin(t * math.pi) * sag)
    return xs, ys


def draw_level_on_ax(ax, lvl: dict, compact: bool = False):
    ax.set_xlim(18, 942)
    ax.set_ylim(540, 20)  # y inverted to match canvas coordinates cleanly
    ax.set_aspect("equal")
    ax.set_facecolor("#ffffff")

    # Crisp draw.io graph grid (32px major lines)
    for gx in range(32, 940, 32):
        ax.axvline(gx, color=GRID_COLOR, linewidth=0.7 if compact else 0.9, zorder=0)
    for gy in range(32, 540, 32):
        ax.axhline(gy, color=GRID_COLOR, linewidth=0.7 if compact else 0.9, zorder=0)

    # Damp Steam Zones
    for d in lvl["dampZones"]:
        rect = patches.Rectangle(
            (d["x"], d["y"]), d["w"], d["h"],
            facecolor=DAMP_FILL, edgecolor=DAMP_EDGE,
            linewidth=1.5 if compact else 2.0, linestyle="--", alpha=0.65, zorder=1
        )
        ax.add_patch(rect)
        if not compact:
            ax.text(
                d["x"] + d["w"] * 0.5, d["y"] + d["h"] - 16,
                "Damp Steam (No Bombs)", ha="center", va="bottom",
                fontsize=8.5, fontweight="bold", color="#1e40af", zorder=6
            )

    # Hazards (Lava)
    for h in lvl["hazards"]:
        rect = patches.Rectangle(
            (h["x"], h["y"]), h["w"], h["h"],
            facecolor=HAZARD_FILL, edgecolor=HAZARD_EDGE,
            linewidth=1.4 if compact else 1.8, zorder=2
        )
        ax.add_patch(rect)
        if not compact and h["w"] >= 140:
            ax.text(
                h["x"] + h["w"] * 0.5, h["y"] + h["h"] * 0.5,
                "Hazard", ha="center", va="center",
                fontsize=8, fontweight="bold", color="#991b1b", zorder=3
            )

    # Playable Green Platforms & Walls
    for w in lvl["walls"]:
        if is_frame_border(w):
            continue
        rect = patches.Rectangle(
            (w["x"], w["y"]), w["w"], w["h"],
            facecolor=GREEN_FILL, edgecolor=GREEN_EDGE,
            linewidth=1.4 if compact else 2.0, zorder=3
        )
        ax.add_patch(rect)

    # Crumble Bridges
    for c in lvl["crumble"]:
        rect = patches.Rectangle(
            (c["x"], c["y"]), c["w"], c["h"],
            facecolor=CRUMBLE_FILL, edgecolor=CRUMBLE_EDGE,
            linewidth=1.4 if compact else 1.8, linestyle="--", zorder=3
        )
        ax.add_patch(rect)
        if not compact:
            ax.text(
                c["x"] + c["w"] * 0.5, c["y"] + c["h"] * 0.5,
                "Crumble", ha="center", va="center",
                fontsize=7.5, fontweight="bold", color="#78350f", zorder=4
            )

    # Locked Gates
    for g in lvl["gates"]:
        rect = patches.Rectangle(
            (g["x"], g["y"]), g["w"], g["h"],
            facecolor=HAZARD_FILL, edgecolor=HAZARD_EDGE,
            linewidth=1.5 if compact else 2.0, linestyle="--", zorder=3
        )
        ax.add_patch(rect)
        if not compact:
            ax.text(
                g["x"] + g["w"] * 0.5, g["y"] + g["h"] * 0.5,
                f"Gate {g['id']}", rotation=90, ha="center", va="center",
                fontsize=8, fontweight="bold", color="#7f1d1d", zorder=4
            )

    # Blast Switches
    for sw in lvl["switches"]:
        circ = patches.Circle(
            (sw["x"], sw["y"]), sw["r"],
            facecolor=FLAG_RED, edgecolor=FLAG_DARK,
            linewidth=1.5 if compact else 2.0, zorder=4
        )
        ax.add_patch(circ)
        ax.text(
            sw["x"], sw["y"], f"Sw {sw['id']}" if not compact else sw["id"],
            ha="center", va="center", fontsize=6.5 if compact else 8,
            fontweight="bold", color="#ffffff", zorder=5
        )

    # Goal Flagpole + Red Pennant
    ex = lvl["exit"]
    fx = ex["x"] + ex["w"] * 0.5
    base_y = ex["y"] + ex["h"]
    pole = patches.Rectangle(
        (fx - 3.5, base_y - 78), 7, 78,
        facecolor="#ffffff", edgecolor="#334155", linewidth=1.2 if compact else 1.6, zorder=4
    )
    ax.add_patch(pole)
    tri = patches.Polygon(
        [(fx + 3.5, base_y - 78), (fx + 46, base_y - 63), (fx + 3.5, base_y - 48)],
        facecolor=FLAG_RED, edgecolor=FLAG_DARK, linewidth=1.2 if compact else 1.6, zorder=4
    )
    ax.add_patch(tri)

    # Verified Zero-WASD Flight Trajectory Curve + Directional Arrowheads
    traj = lvl.get("trajectory", [])
    if len(traj) >= 2:
        txs = [p["x"] for p in traj]
        tys = [p["y"] for p in traj]
        ax.plot(txs, tys, color="#111827", linewidth=1.4 if compact else 2.0, zorder=5)
        # Add clean arrowheads along path
        arrow_indices = [len(traj) // 3, (2 * len(traj)) // 3, len(traj) - 1]
        for ai in arrow_indices:
            ai = max(1, min(len(traj) - 1, ai))
            p_prev = traj[ai - 1]
            p_curr = traj[ai]
            if math.hypot(p_curr["x"] - p_prev["x"], p_curr["y"] - p_prev["y"]) < 1:
                continue
            ax.annotate(
                "",
                xy=(p_curr["x"], p_curr["y"]),
                xytext=(p_prev["x"], p_prev["y"]),
                arrowprops=dict(arrowstyle="-|>", color="#111827", lw=1.4 if compact else 2.0, mutation_scale=10 if compact else 14),
                zorder=6,
            )

    # Fuse Lines between Suggested Bombs
    bombs = lvl.get("sampleSolution", [])
    notes = lvl.get("diagramNotes", [])
    for i in range(1, len(bombs)):
        a = bombs[i - 1]
        b = bombs[i]
        is_fast = b.get("fuseMode") == "fast"
        fxs, fys = catenary_pts(a, b)
        col = FUSE_FAST if is_fast else FUSE_NORM
        ax.plot(fxs, fys, color=col, linestyle="--", linewidth=1.6 if compact else 2.4, zorder=4)
        chord = math.hypot(b["x"] - a["x"], b["y"] - a["y"])
        if not compact and chord >= 165:
            mid = len(fxs) // 2
            lx, ly = fxs[mid], fys[mid] + 16
            near_note = any(math.hypot(n["x"] - lx, n["y"] - ly) < 75 for n in notes)
            if not near_note:
                ax.text(
                    lx, ly,
                    "FAST FUSE" if is_fast else "NORMAL FUSE",
                    ha="center", va="top", fontsize=7.0, fontweight="bold",
                    color="#0e7490" if is_fast else "#b45309",
                    bbox=dict(boxstyle="round,pad=0.18", fc="white", ec=col, lw=0.8, alpha=0.92),
                    zorder=7
                )

    # Collectibles: Yellow 5-Point Stars
    for idx, star in enumerate(lvl["embers"]):
        is_ch = star.get("role") == "challenge"
        if is_ch and not compact:
            ring = patches.Circle(
                (star["x"], star["y"]), 22,
                facecolor="none", edgecolor=CHALLENGE_RING,
                linewidth=1.3, linestyle=":", zorder=6
            )
            ax.add_patch(ring)
        poly = patches.Polygon(
            star_polygon(star["x"], star["y"], 16 if compact else 18, 7 if compact else 8),
            facecolor=STAR_FILL, edgecolor=STAR_EDGE, linewidth=1.2 if compact else 1.5, zorder=7
        )
        ax.add_patch(poly)
        if not compact:
            ax.text(
                star["x"], star["y"] + 1, str(idx + 1),
                ha="center", va="center", fontsize=7.5, fontweight="bold", color="#422006", zorder=8
            )

    # Player (Olive Circle + crisp label clear of Bomb 1)
    pcx = lvl["spawn"]["x"] + 12
    pcy = lvl["spawn"]["y"] + 12
    p_circ = patches.Circle(
        (pcx, pcy), 20 if compact else 21,
        facecolor=PLAYER_FILL, edgecolor=PLAYER_EDGE, linewidth=1.5 if compact else 2.0, zorder=8
    )
    ax.add_patch(p_circ)
    if compact:
        ax.text(pcx + 4, pcy - 5, "P", ha="center", va="center", fontsize=7, fontweight="bold", color="#ffffff", zorder=9)
    else:
        ax.text(
            pcx + 6, pcy - 30, "Player",
            ha="center", va="bottom", fontsize=8.0, fontweight="bold", color="#2f4628",
            bbox=dict(boxstyle="round,pad=0.18", fc="#ffffff", ec=PLAYER_EDGE, lw=0.9, alpha=0.94),
            zorder=11
        )

    # Suggested Bombs (Steel-blue Circles)
    for idx, b in enumerate(bombs):
        b_circ = patches.Circle(
            (b["x"], b["y"]), 15 if compact else 16,
            facecolor=BOMB_FILL, edgecolor=BOMB_EDGE, linewidth=1.4 if compact else 1.8, zorder=9
        )
        ax.add_patch(b_circ)
        ax.text(
            b["x"], b["y"], f"Bomb\n{idx + 1}" if not compact else f"B{idx + 1}",
            ha="center", va="center", fontsize=6.0 if compact else 6.8,
            fontweight="bold", color="#ffffff", zorder=10
        )

    # Annotation Callouts (full single-level PNGs)
    if not compact:
        for note in lvl.get("diagramNotes", []):
            ax.text(
                note["x"], note["y"], note["text"],
                ha="center", va="center", fontsize=8.5, color="#1e293b",
                bbox=dict(boxstyle="round,pad=0.35", fc="#ffffff", ec="#cbd5e1", lw=1.0, alpha=0.92),
                zorder=11
            )

    ax.set_xticks([])
    ax.set_yticks([])
    for spine in ax.spines.values():
        spine.set_edgecolor("#cbd5e1")
        spine.set_linewidth(1.2)


def render_single(lvl: dict, out_path: Path):
    fig = plt.figure(figsize=(12, 7.2), dpi=100, facecolor="#f8fafc")
    ax = fig.add_axes([0.03, 0.11, 0.94, 0.78])
    draw_level_on_ax(ax, lvl, compact=False)

    # Top Title & Subtitle
    fig.text(
        0.03, 0.95,
        f"FUSELINE — Level {lvl['index']}: {lvl['name']}   (Zero-WASD Solvable | Budget: {lvl['budget']} Bombs)",
        fontsize=14, fontweight="bold", color="#0f172a", va="top"
    )
    fig.text(
        0.03, 0.912,
        lvl["subtitle"],
        fontsize=10, color="#475569", va="top"
    )

    # Bottom Legend matching draw.io symbols (compact to never clip)
    fig.text(
        0.5, 0.045,
        "Legend:  [Olive] Player   [Steel] Bomb 1..N   [Amber/Cyan Dash] Norm (220px/s) / Fast (440px/s) Fuse   "
        "[Gold Star] Guide / Challenge (: ring)   [Red Flag] Goal",
        ha="center", va="center", fontsize=8.0, color="#334155",
        bbox=dict(boxstyle="round,pad=0.4", fc="#ffffff", ec="#cbd5e1", lw=1.0)
    )

    fig.savefig(out_path, dpi=100, facecolor=fig.get_facecolor())
    plt.close(fig)


def render_sheet(levels: list, out_path: Path):
    fig, axes = plt.subplots(2, 5, figsize=(20, 9.2), dpi=110, facecolor="#f8fafc")
    fig.subplots_adjust(left=0.02, right=0.98, top=0.89, bottom=0.07, wspace=0.08, hspace=0.22)

    fig.suptitle(
        "FUSELINE — All 10 Puzzle Level Designs & Suggested Zero-WASD Bomb Placements",
        fontsize=17, fontweight="bold", color="#0f172a", y=0.96
    )

    for idx, ax in enumerate(axes.flat):
        if idx < len(levels):
            lvl = levels[idx]
            draw_level_on_ax(ax, lvl, compact=True)
            ax.set_title(
                f"Lv {lvl['index']}: {lvl['name']} ({len(lvl['sampleSolution'])}B)",
                fontsize=10.5, fontweight="bold", color="#1e293b", pad=6
            )
        else:
            ax.axis("off")

    fig.text(
        0.5, 0.025,
        "Olive = Player | Steel Blue = Bomb 1..N | Dashed Amber/Cyan = Normal/Fast Fuse | "
        "Black Curve = Verified Zero-WASD Arc | Yellow Star = Collectible | Red Flag = Goal",
        ha="center", va="center", fontsize=10, color="#334155"
    )
    fig.savefig(out_path, dpi=110, facecolor=fig.get_facecolor())
    plt.close(fig)


def main():
    with open(EXPORT_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    PNG_DIR.mkdir(parents=True, exist_ok=True)
    levels = data["levels"]

    for lvl in levels:
        out_file = PNG_DIR / slugify(lvl["index"], lvl["name"])
        render_single(lvl, out_file)

    render_sheet(levels, SHEET_PATH)
    print(f"Rendered {len(levels)} PNG diagrams in {PNG_DIR} + overview sheet {SHEET_PATH}")


if __name__ == "__main__":
    main()

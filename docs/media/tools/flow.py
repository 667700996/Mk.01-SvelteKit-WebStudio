"""Draws the split of the client JavaScript, js-flow-light.svg and -dark.svg.

    node docs/tools/measure-bundle.mjs > bundle.json
    python3 docs/media/tools/flow.py bundle.json

Every byte is counted once: a band is as thick as its share of the whole.
"""
import json
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "diagrams"
W, H, BAR, GAP = 900, 470, 12, 14
FONT = "Inter,-apple-system,Segoe UI,Helvetica,Arial,sans-serif"
THEMES = {
    "light": {"ink": "#0b0b0c", "soft": "#4b4c52", "home": "#2450e6", "labs": "#832acd", "other": "#8b8c93", "band": 0.26},
    "dark": {"ink": "#f3f3f4", "soft": "#a6a7ad", "home": "#7b96ff", "labs": "#bb80e7", "other": "#8b8c93", "band": 0.34},
}


def split(bundle):
    """[name, bytes, colour] of the second column, and of the parts of its last entry."""
    title = lambda slug: slug.replace("-", " ").title()
    own = sorted(((title(k), v["gzip"], "labs") for k, v in bundle["own"].items()), key=lambda x: -x[1])
    labs = [*own, ("Shared by labs", bundle["sharedByLabs"]["gzip"], "labs")]
    middle = [
        ("Home and runtime", bundle["home"]["gzip"], "home"),
        ("Other pages", bundle["otherPages"]["gzip"], "other"),
        ("Lab chunks", sum(b for _, b, _ in labs), "labs"),
    ]
    return middle, labs


def draw(bundle, theme):
    t = THEMES[theme]
    middle, labs = split(bundle)
    total = sum(b for _, b, _ in middle)
    scale = (H - 40 - GAP * (len(labs) + 1)) / total
    kb = lambda b: f"{b / 1000:.1f}"
    out = []
    x = [6, 330, 640]

    def column(items, at, top):
        placed = []
        for name, size, colour in items:
            placed.append((name, size, colour, top))
            out.append(f'<rect x="{at}" y="{top:.1f}" width="{BAR}" height="{size * scale:.1f}" rx="2" fill="{t[colour]}"/>')
            mid = top + size * scale / 2 + 5
            out.append(
                f'<text x="{at + BAR + 10}" y="{mid:.1f}" fill="{t["ink"]}">{name}'
                f'<tspan dx="8" fill="{t["soft"]}">{kb(size)} kB</tspan></text>'
            )
            top += size * scale + GAP
        return placed

    def band(x0, y0, x1, y1, size, colour):
        h, m = size * scale, (x0 + x1) / 2
        out.insert(
            0,
            f'<path d="M{x0} {y0:.1f}C{m} {y0:.1f} {m} {y1:.1f} {x1} {y1:.1f}V{y1 + h:.1f}'
            f'C{m} {y1 + h:.1f} {m} {y0 + h:.1f} {x0} {y0 + h:.1f}Z" fill="{t[colour]}" opacity="{t["band"]}"/>',
        )

    first = column([("Client JavaScript", total, "other")], x[0], 40)[0]
    second = column(middle, x[1], 14)
    third = column(labs, x[2], H - 14 - sum(b for _, b, _ in labs) * scale - GAP * (len(labs) - 1))
    y = first[3]
    for _, size, colour, top in second:
        band(x[0] + BAR, y, x[1], top, size, colour)
        y += size * scale
    y = second[-1][3]
    for _, size, colour, top in third:
        band(x[1] + BAR, y, x[2], top, size, colour)
        y += size * scale
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" '
        f'font-family="{FONT}" font-size="16"><title>{kb(total)} kB of client JavaScript, gzip</title>{"".join(out)}</svg>\n'
    )


if __name__ == "__main__":
    measured = json.loads(Path(sys.argv[1]).read_text())
    for name in THEMES:
        (OUT / f"js-flow-{name}.svg").write_text(draw(measured, name))

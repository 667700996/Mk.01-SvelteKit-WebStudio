"""Builds the README's vector art: hero banner, metric wall, divider and icons.

    python3 -m pip install fonttools brotli uharfbuzz
    python3 docs/media/tools/svgs.py          # run from the repository root

Every word is converted to outlines with the site's own fonts (Inter and
IBM Plex Mono from node_modules), because GitHub shows SVGs as images and
images cannot load web fonts. Every animation starts from the finished frame,
so a renderer without CSS animation still shows the whole picture, and every
animation stops within 5 s (WCAG 2.2.2): the playhead turns once, the cursor
blinks four times and each orbit drifts for 4.8 s.
"""

import io
import math
import os
import re

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
MEDIA = os.path.join(ROOT, "docs", "media")
INTER = os.path.join(ROOT, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")
PLEX = os.path.join(ROOT, "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-{w}-normal.woff2")

# Tokens from src/lib/styles/tokens.css; companion hues are rotateHue(accent, θ)
# from src/lib/engine/color.ts at the angles the fluid and orbit scenes use.
THEMES = {
    "light": dict(bg="#ffffff", raised="#f5f5f6", fg="#0b0b0c", fg2="#4b4c52", fg3="#6e6f76",
                  line="#e4e4e7", strong="#c9c9ce", accent="#2450e6",
                  hues=["#2450e6", "#0070cf", "#832acd", "#b0008e"]),
    "dark": dict(bg="#0b0b0c", raised="#141416", fg="#f3f3f4", fg2="#a6a7ad", fg3="#86878e",
                 line="#232326", strong="#3a3a3f", accent="#7b96ff",
                 hues=["#7b96ff", "#00aaf2", "#bb80e7", "#e172b4"]),
}


class Face:
    """A font instance that turns a string into one SVG path, shaped by HarfBuzz."""

    def __init__(self, path, wght=None):
        font = TTFont(path)
        if wght is not None and "fvar" in font:
            font = instantiateVariableFont(font, {"wght": wght})
        font.flavor = None
        buf = io.BytesIO()
        font.save(buf)
        data = buf.getvalue()
        self.font = TTFont(io.BytesIO(data))
        self.glyphs = self.font.getGlyphSet()
        self.order = self.font.getGlyphOrder()
        self.upem = self.font["head"].unitsPerEm
        self.hb = hb.Font(hb.Face(data))

    def _shape(self, text):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb, buf, {"kern": True, "liga": True})
        return buf.glyph_infos, buf.glyph_positions

    def width(self, text, size, tracking=0.0):
        infos, pos = self._shape(text)
        return sum(p.x_advance for p in pos) * size / self.upem + tracking * max(0, len(infos) - 1)

    def path(self, text, x, y, size, tracking=0.0, anchor="start"):
        infos, pos = self._shape(text)
        s = size / self.upem
        w = self.width(text, size, tracking)
        cx = x - (w if anchor == "end" else w / 2 if anchor == "middle" else 0)
        out = []
        for info, p in zip(infos, pos):
            pen = SVGPathPen(self.glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
            name = self.order[info.codepoint]
            self.glyphs[name].draw(TransformPen(pen, (s, 0, 0, -s, cx + p.x_offset * s, y - p.y_offset * s)))
            out.append(pen.getCommands())
            cx += p.x_advance * s + tracking
        return "".join(out)


SANS_BOLD = Face(INTER, 700)
SANS_MED = Face(INTER, 500)
SANS = Face(INTER, 400)
MONO = Face(PLEX.format(w=400))
MONO_MED = Face(PLEX.format(w=500))


def text(face, s, x, y, size, fill, tracking=0.0, anchor="start", extra=""):
    return f'<path fill="{fill}" {extra} d="{face.path(s, x, y, size, tracking, anchor)}"/>'


def euclid(k, n, r=0):
    """Bjorklund's rhythm in closed form, as src/lib/engine/audio/theory.ts builds it."""
    return [((i + r) * k) % n < k for i in range(n)]


def mulberry32(a):
    def rnd():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return rnd


MOTION_OFF = "@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }"


# ── Hero ────────────────────────────────────────────────────────────────────

# patternsFor(0.45, 0x2a): the density and seed SonicOrbit.svelte starts with.
DEFAULT_SCORE = {
    "kick": "x . . . x . . . x . . . x . . .",  # E(4,16)
    "hat": "x . x . x . x x . x . x . x x .",   # E(9,16), rotated 2
    "bass": ". . x . . x . . x . . x . . x .",  # E(5,16), seeded rotation
    "bell": ". x . . x . . x . x . . x . . x",  # E(6,16), seeded rotation
}

W, H = 1280, 440
CX, CY = 1004, 220
BAR = 4.0  # seconds per bar: the playhead's revolution
DRIFT = 4.8  # seconds each orbit drifts before it holds still


def score(t, cx, cy, k=1.0):
    """Orbital shells and the default score's rings around (cx, cy), scaled by k."""
    o = []
    # Orbital shells: dashed ellipses whose dots drift, like the instanced particles.
    rnd = mulberry32(0x4D4B01)
    for s in range(7):
        rx = (70 + s * 17) * k
        ry = rx * (0.5 + 0.12 * math.sin(s * 1.7))
        rot = -32 + s * 9
        hue = t["hues"][s % 4]
        dash = 2 + int(rnd() * 9)
        dur = 16 + s * 4 + rnd() * 6
        op = 0.35 + 0.4 * rnd()
        rev = "animation-direction:reverse;" if s % 2 else ""
        o.append(f'<ellipse class="orbit" cx="{cx}" cy="{cy}" rx="{rx:.1f}" ry="{ry:.1f}" '
                 f'transform="rotate({rot:.1f} {cx} {cy})" fill="none" stroke="{hue}" stroke-opacity="{op:.2f}" '
                 f'stroke-width="{2.2 * k:.1f}" stroke-linecap="round" stroke-dasharray="0 {dash * k:.1f}" '
                 f'style="animation-duration:{dur:.1f}s;animation-iteration-count:{DRIFT / round(dur, 1):.3f};{rev}"/>')

    # Sonic Orbit's default score: patternsFor(0.45, 0x2a) in src/lib/engine/audio/engine.ts.
    rings = [(DEFAULT_SCORE["kick"], 190, t["fg"]), (DEFAULT_SCORE["hat"], 172, t["hues"][1]),
             (DEFAULT_SCORE["bass"], 154, t["hues"][2]), (DEFAULT_SCORE["bell"], 136, t["accent"])]
    for pattern, radius, color in rings:
        radius *= k
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{radius:.1f}" fill="none" stroke="{t["line"]}"/>')
        for i, on in enumerate(c == "x" for c in pattern.split()):
            a = -math.pi / 2 + i / 16 * 2 * math.pi
            x, y = cx + radius * math.cos(a), cy + radius * math.sin(a)
            if on:
                o.append(f'<circle class="hit" cx="{x:.1f}" cy="{y:.1f}" r="{3.6 * k:.1f}" fill="{color}" '
                         f'style="animation-delay:{i / 16 * BAR:.3f}s"/>')
            else:
                o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{1.6 * k:.1f}" fill="{t["fg3"]}" opacity=".5"/>')
    o.append(f'<g class="head" style="transform-origin:{cx}px {cy}px"><line x1="{cx}" y1="{cy}" x2="{cx}" '
             f'y2="{cy - 194 * k:.1f}" stroke="{t["accent"]}" stroke-width="{1.5 * k:.1f}" stroke-linecap="round"/>'
             f'<circle cx="{cx}" cy="{cy - 194 * k:.1f}" r="{3 * k:.1f}" fill="{t["accent"]}"/></g>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{4 * k:.1f}" fill="{t["accent"]}"/>')
    return o


def hero(theme, narrow=False):
    t = THEMES[theme]
    w, h = (640, 540) if narrow else (W, H)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" '
         f'aria-labelledby="title"><title id="title">MK.01 · Digital matter, engineered. Eleven labs. Every engine '
         f'hand-written. Zero runtime dependencies.</title>']
    o.append(f"""<style>
.rise {{ animation: rise .9s cubic-bezier(.2,.7,.2,1) backwards; }}
@keyframes rise {{ from {{ opacity: 0; transform: translateY(14px); }} }}
.head {{ animation: spin {BAR}s linear 1; }}
@keyframes spin {{ to {{ transform: rotate(360deg); }} }}
.hit {{ transform-box: fill-box; transform-origin: center; animation: hit {BAR * 0.12:.2f}s linear 1; }}
@keyframes hit {{ from {{ transform: scale(1.9); }} to {{ transform: scale(1); }} }}
.orbit {{ animation: drift linear 1 forwards; }}
@keyframes drift {{ to {{ stroke-dashoffset: -600; }} }}
.blink {{ animation: blink 1.2s steps(1) 4; }}
@keyframes blink {{ 50% {{ opacity: 0; }} }}
{MOTION_OFF}
</style>""")
    o.append(f'<rect width="{w}" height="{h}" rx="20" fill="{t["bg"]}"/>')
    o.append(f'<rect x=".5" y=".5" width="{w - 1}" height="{h - 1}" rx="19.5" fill="none" stroke="{t["line"]}"/>')

    def rise(delay, body):
        return f'<g class="rise" style="animation-delay:{delay}s">{body}</g>'

    if narrow:
        # Shown at about 324 px wide on a phone, so every size here is about twice what it reads as.
        margin = 44
        for x in (margin, w / 2, w - margin):
            o.append(f'<line x1="{x:.1f}" y1="0" x2="{x:.1f}" y2="{h}" stroke="{t["line"]}"/>')
        o.append(rise(.05, text(MONO, "MK.01 · DESIGN-ENGINEERING", margin, 76, 22, t["fg3"], 1.2)
                      + text(MONO, "PORTFOLIO · SVELTEKIT", margin, 110, 22, t["fg3"], 1.2)))
        o.append(rise(.15, text(SANS_BOLD, "Digital", margin - 3, 214, 92, t["fg"], -3.6)))
        o.append(rise(.22, text(SANS_BOLD, "matter,", margin - 3, 300, 92, t["fg"], -3.6)))
        eng = "engineered"
        o.append(rise(.3, text(SANS_BOLD, eng, margin - 3, 386, 92, t["fg"], -3.6)
                      + text(SANS_BOLD, ".", margin - 3 + SANS_BOLD.width(eng, 92, -3.6) - 3.6, 386, 92, t["accent"])))
        o.append(rise(.5, text(SANS, "Eleven labs. Every engine hand-written.", margin, 448, 30, t["fg2"])
                      + text(SANS, "Zero runtime dependencies.", margin, 490, 30, t["fg2"])))
        # The score sits beside the short first lines of the headline.
        o += score(t, 506, 196, 0.5)
        o.append("</svg>")
        return "\n".join(o)

    # The 12-column grid the site draws under G: 64 px margins, 24 px gutters.
    margin, gutter = 64, 24
    col = (W - 2 * margin - 11 * gutter) / 12
    xs = [margin] + [margin + i * (col + gutter) - gutter / 2 for i in range(1, 12)] + [W - margin]
    for x in xs:
        o.append(f'<line x1="{x:.1f}" y1="0" x2="{x:.1f}" y2="{H}" stroke="{t["line"]}"/>')

    o.append(rise(.05, text(MONO, "MK.01 · DESIGN-ENGINEERING PORTFOLIO · SVELTEKIT", margin, 76, 20, t["fg3"], 1.2)))
    o.append(rise(.15, text(SANS_BOLD, "Digital matter,", margin - 4, 196, 104, t["fg"], -4.2)))
    eng = "engineered"
    o.append(rise(.3, text(SANS_BOLD, eng, margin - 4, 296, 104, t["fg"], -4.2)
                  + text(SANS_BOLD, ".", margin - 4 + SANS_BOLD.width(eng, 104, -4.2) - 4.2, 296, 104, t["accent"])))
    sub = "Eleven labs. Every engine hand-written. Zero runtime dependencies."
    sw = SANS.width(sub, 22)
    # The stack is listed in text right under the banner, so the banner doesn't repeat it.
    o.append(rise(.5, text(SANS, sub, margin, 360, 22, t["fg2"])
                  + f'<rect class="blink" x="{margin + sw + 8:.1f}" y="343" width="7" height="20" fill="{t["accent"]}"/>'))
    o += score(t, CX, CY)
    o.append(text(MONO, "THE RINGS: SONIC ORBIT'S DEFAULT SCORE", margin, H - 28, 18, t["fg3"], 0.8))
    o.append("</svg>")
    return "\n".join(o)


# ── Metric wall ─────────────────────────────────────────────────────────────



def metrics_from_readme():
    """The figures come from the README's own description of the card wall, so the two cannot differ."""
    with open(os.path.join(ROOT, "README.md"), encoding="utf-8") as f:
        said = re.search(r'alt="Eight figures: ([^"]+)\."', f.read()).group(1).split("; ")
    figure = [re.search(r"\d[\d,]*", part).group() for part in said]
    files = sum(name.endswith(".test.ts") for _, _, names in os.walk(os.path.join(ROOT, "src")) for name in names)
    labels = [
        ("lines of engine source", "non-blank, with comments", "src/lib/engine"),
        ("GLSL shaders", "hand-written", "src/lib/engine"),
        ("instanced particles", "at most, in one draw call", "audio/orbit.ts"),
        ("runtime dependencies", "devDependencies only", "package.json"),
        ("home page JavaScript", "gzip, first load", "production build"),
        ("unit tests", f"Vitest, {files} files", "npm run test:unit"),
        ("browser tests", "desktop + Pixel 7", "npm run test:e2e"),
        ("routes checked by axe", "light and dark themes", "tests/a11y.test.ts"),
    ]
    units = ["", "", "", "", " kB", "", "", ""]
    return [(value + unit, *label) for value, unit, label in zip(figure, units, labels)]


METRICS = metrics_from_readme()


def metrics(theme, narrow=False):
    """Eight cards: four across for the desktop column, two across for phones.

    The narrow wall is drawn at 600 px and shown at about 324 px, so its type
    is set larger to stay legible."""
    t = THEMES[theme]
    if narrow:
        w, gap, cols, ch = 600, 12, 2, 190
        size = dict(value=50, label=21, note=17, source=17, pad=22)
    else:
        w, gap, cols, ch = 1280, 16, 4, (400 - 16) / 2
        size = dict(value=44, label=20, note=17, source=15, pad=24)
    rows = len(METRICS) // cols
    h = round(rows * ch + (rows - 1) * gap)
    cw = (w - gap * (cols - 1)) / cols
    alt = "; ".join(f"{v} {a}" for v, a, _, _ in METRICS)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" '
         f'aria-labelledby="title"><title id="title">{alt}</title>',
         f"<style>.card {{ animation: in .7s cubic-bezier(.2,.7,.2,1) backwards; }} "
         f"@keyframes in {{ from {{ opacity: 0; transform: translateY(10px); }} }} {MOTION_OFF}</style>"]
    for i, (value, label, note, source) in enumerate(METRICS):
        x = (i % cols) * (cw + gap)
        y = (i // cols) * (ch + gap)
        hue = t["hues"][i % 4]
        o.append(f'<g class="card" style="animation-delay:{i * 0.06:.2f}s">')
        o.append(f'<rect x="{x + .5:.1f}" y="{y + .5:.1f}" width="{cw - 1:.1f}" height="{ch - 1:.1f}" rx="14" '
                 f'fill="{t["raised"]}" stroke="{t["line"]}"/>')
        p, k = size["pad"], size["value"] / 44
        o.append(f'<rect x="{x + p:.1f}" y="{y + 26:.1f}" width="20" height="3" rx="1.5" fill="{hue}"/>')
        o.append(text(SANS_BOLD, value, x + p - 2, y + 26 + 56 * k, size["value"], t["fg"], -1.4 * k))
        o.append(text(SANS_MED, label, x + p, y + 26 + 56 * k + 11 + size["label"], size["label"], t["fg"]))
        o.append(text(SANS, note, x + p, y + 26 + 56 * k + 18 + size["label"] + size["note"], size["note"], t["fg2"]))
        fit = (cw - 2 * p - 0.2 * (len(source) - 1)) / MONO.width(source, 1)
        o.append(text(MONO, source, x + p, y + ch - 20, min(size["source"], fit), t["fg2"], 0.2))
        o.append("</g>")
    o.append("</svg>")
    return "\n".join(o)


# ── Divider ─────────────────────────────────────────────────────────────────


def divider(theme):
    t = THEMES[theme]
    w, h = 1280, 24
    steps = euclid(5, 16)
    span = 16 * 12
    x0 = (w - span) / 2
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" '
         f'aria-label="Section divider">',
         f'<line x1="0" y1="12" x2="{x0 - 16:.0f}" y2="12" stroke="{t["strong"]}"/>',
         f'<line x1="{x0 + span + 12:.0f}" y1="12" x2="{w}" y2="12" stroke="{t["strong"]}"/>']
    for i, on in enumerate(steps):
        cx = x0 + i * 12 + 4
        if on:
            o.append(f'<rect x="{cx - 4:.0f}" y="8" width="8" height="8" rx="2" fill="{t["accent"]}"/>')
        else:
            o.append(f'<circle cx="{cx:.0f}" cy="12" r="1.5" fill="{t["fg3"]}"/>')
    o.append("</svg>")
    return "\n".join(o)


# ── Icons ───────────────────────────────────────────────────────────────────

ICON = "#5b7cfa"  # 3.7:1 on #ffffff and 5.1:1 on #0d1117 (WCAG 1.4.11 asks 3:1)
ICONS = {
    "glance": '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/>'
              '<rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    "why": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
    "gallery": '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/>'
               '<path d="M4 17l5-5 4 4 2.5-2.5L20 18"/>',
    "start": '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z"/>',
    "install": '<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"/>',
    "usage": '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8"/>',
    "architecture": '<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/>',
    "engines": '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>'
               '<path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
    "data": '<ellipse cx="12" cy="6" rx="7" ry="2.75"/><path d="M5 6v12c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75V6"/>'
            '<path d="M5 12c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75"/>',
    "reference": '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/>'
                 '<circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    "performance": '<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 13l4-4.5"/><circle cx="12" cy="13" r="1.4"/>',
    "quality": '<path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6l7-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    "access": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="7.5" r="1.3"/><path d="M7.5 10.5h9M12 10.5v3.5M12 14l-2.5 4M12 14l2.5 4"/>',
    "decisions": '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/>'
                 '<path d="M6 7v10M18 10c0 4-6 3.5-11 7.5"/>',
    "lineage": '<path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1V5.5z"/><path d="M12 6.5V20"/>',
    "codebase": '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>',
    "dev": '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/>',
    "history": '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    "roadmap": '<path d="M5 21V4M5 4.5c4-2 7 2 11 0v8c-4 2-7-2-11 0"/>',
    "faq": '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5v-9z"/>'
           '<path d="M10 8a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2v.5M12 13.5h.01"/>',
    "glossary": '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    "series": '<rect x="3" y="8" width="9" height="12" rx="1.5"/><path d="M7.5 4.5H18A1.5 1.5 0 0 1 19.5 6v11"/>'
              '<path d="M11 1.5h8.5A1.5 1.5 0 0 1 21 3v8"/>',
    "demo": '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5v-7z"/>',
    "license": '<path d="M12 3v18M5 21h14M4 8h16M7 8l-3 7a3 3 0 0 0 6 0L7 8zM17 8l-3 7a3 3 0 0 0 6 0l-3-7z"/>',
}


def icon(name):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" '
            f'stroke="{ICON}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" role="img" '
            f'aria-label="{name}">{ICONS[name]}</svg>\n')


def write(rel, body):
    path = os.path.join(MEDIA, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        f.write(body if body.endswith("\n") else body + "\n")
    print(f"{os.path.getsize(path):>8}  docs/media/{rel}")


if __name__ == "__main__":
    for theme in THEMES:
        write(f"hero-{theme}.svg", hero(theme))
        write(f"hero-narrow-{theme}.svg", hero(theme, narrow=True))
        write(f"metrics-{theme}.svg", metrics(theme))
        write(f"metrics-narrow-{theme}.svg", metrics(theme, narrow=True))
        write(f"divider-{theme}.svg", divider(theme))
    for name in ICONS:
        write(f"icons/{name}.svg", icon(name))

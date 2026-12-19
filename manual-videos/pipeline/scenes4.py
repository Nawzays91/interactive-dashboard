"""Chapter 4 — Instrument Transformers scenes."""
import math, os
from PIL import Image, ImageDraw
from engine import *
from scenes import header, card, box, bullet_row, keynote_panel, s_chapter, stagger_sfx

IMG4 = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "pdf", "img4")
def P4(n): return os.path.join(IMG4, n)

RED, AMB, CY, GR, SUB, DIM, TXT = C["red"], C["amber"], C["cyan"], C["green"], C["sub"], C["dim"], C["text"]


# ------------------------------------------------------------ helpers
def ic2(name, s=96, color=AMB, w=6):
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = rgba(color)
    if name == "down":
        d.line([s * .5, s * .1, s * .5, s * .75], fill=c, width=w + 2)
        d.polygon([(s * .25, s * .6), (s * .75, s * .6), (s * .5, s * .92)], fill=c)
        d.line([s * .1, s * .1, s * .3, s * .1], fill=c, width=w); d.line([s * .7, s * .1, s * .9, s * .1], fill=c, width=w)
    elif name == "gauge":
        d.arc([s * .08, s * .2, s * .92, s * 1.04], 180, 360, fill=c, width=w)
        d.line([s * .5, s * .62, s * .74, s * .36], fill=c, width=w)
        d.ellipse([s * .43, s * .55, s * .57, s * .69], fill=c)
        for a in range(200, 345, 35):
            r = math.radians(a); d.line([s * .5 + s * .34 * math.cos(r), s * .62 + s * .34 * math.sin(r), s * .5 + s * .42 * math.cos(r), s * .62 + s * .42 * math.sin(r)], fill=c, width=3)
    elif name == "bolt":
        d.polygon([(s * .58, s * .02), (s * .18, s * .56), (s * .46, s * .56), (s * .36, s * .98), (s * .82, s * .4), (s * .54, s * .4)], fill=c)
    elif name == "fuse":
        d.rounded_rectangle([s * .2, s * .3, s * .8, s * .7], 8, outline=c, width=w)
        d.line([0, s * .5, s, s * .5], fill=c, width=w - 2)
    return im


class Count:
    """Number that counts up to its target, e.g. '262 A'."""
    def __init__(self, x, y, t0, target, fmt="{:.0f}", size=56, weight="Bold", color=AMB, dur=0.9, anchor="tl"):
        self.x, self.y, self.t0, self.target, self.fmt, self.size, self.w, self.col, self.dur, self.anchor = x, y, t0, target, fmt, size, weight, color, dur, anchor
        self.cache = {}

    def draw(self, fr, t, ga):
        p = ease((t - self.t0) / self.dur)
        if p <= 0: return
        s = self.fmt.format(self.target * p)
        if s not in self.cache:
            self.cache[s] = text_img(s, self.size, self.w, self.col)
        im = self.cache[s]; x = self.x - (im.width / 2 if self.anchor == "tc" else 0)
        comp(fr, faded(im, min(1, p * 3) * ga), (x, self.y))


def D(fr): return ImageDraw.Draw(fr, "RGBA")


def appear(t, t0, dur=0.4): return ease((t - t0) / dur)


def eq_card(lines, w=820, h=150, accent=AMB, size=34):
    im, pad = rounded(w, h, 18, fill=C["panel"], border=None)
    ImageDraw.Draw(im).rectangle([pad, pad, pad + 7, pad + h - 1], fill=rgba(accent))
    y = pad + 24
    for i, (txt, col, sz, wt) in enumerate(lines):
        t = text_img(txt, sz, wt, col, maxw=w - 70); im.alpha_composite(t, (pad + 36, y)); y += t.height + 10
    return im, pad


def flowing_dots(pts, t0, color, n=6, speed=0.25, r=7, t1=1e9):
    """Several dots moving continuously along a path (current flow)."""
    def f(fr, t, ga):
        a = appear(t, t0, 0.5) * (1 - appear(t, t1, 0.4)) * ga
        if a <= 0: return
        d = D(fr)
        for k in range(n):
            p = ((t - t0) * speed + k / n) % 1.0
            (x, y), _ = poly_point(pts, p)
            d.ellipse([x - r, y - r, x + r, y + r], fill=rgba(color, 230 * a))
    return Func(f, t0)


def wire(pts, t0, color=SUB, width=5, dur=0.5):
    return path_el(pts, t0, dur, color, width, arrow=False)


# ------------------------------------------------------------ scenes
def s_title4(sc, S, Dd, T):
    els, sfx = [], [(0.2, "chime")]
    def wave(fr, t, ga):
        d = D(fr)
        for amp, col, ph in [(60, CY, 0), (40, AMB, 1.7)]:
            pts = [(x, 820 + amp * math.sin(x / 140 + t * 1.4 + ph) * math.sin(x / 900 + 0.3)) for x in range(0, W + 20, 20)]
            d.line(pts, fill=rgba(col, 70 * ga * ease(t / 1.5)), width=3, joint="curve")
    els.append(Func(wave))
    els.append(Sprite(pill("VIDEO SERIES", 22), W / 2, 290, 0.2, "up", anchor="tc"))
    els.append(Sprite(text_img("Distribution Protection Guidebook", 86, "Bold"), W / 2, 350, 0.35, "up", 0.7, anchor="tc"))
    def ul(fr, t, ga):
        w = 260 * ease((t - 0.8) / 0.9); D(fr).rectangle([W / 2 - w, 480, W / 2 + w, 484], fill=rgba(AMB, 255 * ga))
    els.append(Func(ul))
    a = text_img("Chapter 4  ·  ", 48, "SemiBold", AMB); b = text_img("Instrument Transformers", 48, "SemiBold")
    im = Image.new("RGBA", (a.width + b.width, max(a.height, b.height)), (0, 0, 0, 0)); im.alpha_composite(a, (0, 0)); im.alpha_composite(b, (a.width, 0))
    els.append(Sprite(im, W / 2, 560, S[1], "up", anchor="tc")); sfx.append((S[1], "tick"))
    els.append(Sprite(text_img("Built from first principles", 32, "Medium", SUB), W / 2, 640, S[1] + 1.5, "up", anchor="tc"))
    return els, sfx


def s_problem(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    # left world
    im, pad = rounded(640, 560, 24, fill=(40, 24, 30), border=RED, bw=3)
    im.alpha_composite(text_img("PRIMARY SYSTEM", 26, "Bold", RED), (pad + 40, pad + 36))
    im.alpha_composite(text_img("100s of A", 92, "Black", TXT), (pad + 40, pad + 100))
    im.alpha_composite(text_img("11 kV  /  33 kV", 64, "Bold", AMB), (pad + 40, pad + 230))
    im.alpha_composite(text_img("Lethal. Heavy. Untouchable.", 28, "Medium", SUB), (pad + 40, pad + 330))
    els.append(Sprite(im, 120, 270, S[0] + 0.2, "left", pad=pad)); sfx.append((S[0] + 0.2, "tick"))
    els.append(wire([(150, 760), (730, 760)], S[0] + 0.6, AMB, 14, 0.6))
    els.append(flowing_dots([(150, 760), (730, 760)], S[0] + 1.0, (255, 240, 200), 8, 0.6, 6))
    # right world
    im, pad = rounded(640, 560, 24, fill=(20, 44, 40), border=GR, bw=3)
    im.alpha_composite(text_img("PROTECTION RELAY", 26, "Bold", GR), (pad + 40, pad + 36))
    im.alpha_composite(text_img("1 A or 5 A", 92, "Black", TXT), (pad + 40, pad + 100))
    im.alpha_composite(text_img("110 V", 64, "Bold", CY), (pad + 40, pad + 230))
    im.alpha_composite(text_img("Small. Sensitive. Electronic.", 28, "Medium", SUB), (pad + 40, pad + 330))
    els.append(Sprite(im, 1160, 270, S[1], "right", pad=pad)); sfx.append((S[1], "tick"))
    # the gap
    els.append(Sprite(text_img("?", 160, "Black", DIM), 960, 420, S[1] + 1.5, "pop", t1=S[2] - 0.1, anchor="tc"))
    bx, bp = box(330, 220, "Instrument\nTransformer", 38, fill=(70, 52, 10), border=AMB)
    els.append(Sprite(bx, 960 - 165, 430, S[2] + 0.2, "pop", 0.5, pad=bp)); sfx.append((S[2] + 0.2, "chime_soft"))
    els.append(Sprite(pill("CT  ·  VT", 26), 960, 680, S[2] + 0.7, "up", anchor="tc"))
    els.append(path_el([(768, 540), (790, 540)], S[2] + 0.5, 0.3, AMB, 6))
    els.append(path_el([(1128, 540), (1150, 540)], S[2] + 0.6, 0.3, AMB, 6))
    return els, sfx


def s_it_functions(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    items = [("down", "JOB 1  ·  TRANSFORM", "Scale it down", "High primary current & voltage → values suitable for relays", CY),
             ("isolate", "JOB 2  ·  ISOLATE", "Insulate", "Separate the HV primary from the accessible secondary", AMB),
             ("gauge", "JOB 3  ·  STANDARDIZE", "Standard ratings", "Relays & instruments built for a rated current and voltage", GR)]
    for i, (ic, lab, ti, bo, col) in enumerate(items):
        im, pad = rounded(520, 560, 22, fill=C["panel"], border=C["border"])
        d = ImageDraw.Draw(im); d.rounded_rectangle([pad, pad, pad + 519, pad + 8], 4, fill=rgba(col))
        ii = ic2(ic, 110, col) if ic in ("down", "gauge") else icon(ic, 110, col)
        im.alpha_composite(ii, (pad + 205, pad + 50))
        for (txt, sz, wt, cc, y) in [(lab, 24, "Bold", col, 190), (ti, 42, "Bold", TXT, 232)]:
            tt = text_img(txt, sz, wt, cc); im.alpha_composite(tt, (pad + (520 - tt.width) // 2, pad + y))
        tt = text_img(bo, 29, "Regular", SUB, maxw=440, align="center"); im.alpha_composite(tt, (pad + (520 - tt.width) // 2, pad + 310))
        els.append(Sprite(im, 120 + i * 580, 290, S[i + 1], "up", pad=pad)); sfx.append((S[i + 1], "tick"))
    return els, sfx


def s_turns(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    X0, Y0, X1, Y1, th = 300, 300, 860, 860, 80
    def core(fr, t, ga):
        a = appear(t, S[0], 0.6) * ga
        if a <= 0: return
        d = D(fr)
        d.rectangle([X0, Y0, X1, Y1], fill=rgba((70, 84, 104), 255 * a))
        d.rectangle([X0 + th, Y0 + th, X1 - th, Y1 - th], fill=rgba(C["bg2"], 255 * a))
        d.text(((X0 + X1) / 2, Y0 + th / 2), "IRON CORE", font=F(24, "Bold"), fill=rgba(TXT, 200 * a), anchor="mm")
    els.append(Func(core))
    fl = [(X0 + th / 2, Y0 + th / 2), (X1 - th / 2, Y0 + th / 2), (X1 - th / 2, Y1 - th / 2), (X0 + th / 2, Y1 - th / 2), (X0 + th / 2, Y0 + th / 2)]
    els.append(flowing_dots(fl, S[0] + 2.0, (255, 214, 102), 10, 0.18, 7))
    els.append(Sprite(text_img("Φ  flux", 30, "Bold", AMB), (X0 + X1) / 2, Y1 + 20, S[0] + 2.4, "up", anchor="tc"))

    def coil(n, xc, ya, yb, col, t0):
        def f(fr, t, ga):
            a = appear(t, t0, 0.5) * ga
            if a <= 0: return
            d = D(fr)
            for k in range(n):
                y = ya + (yb - ya) * k / max(1, n - 1)
                d.arc([xc - 70, y - 16, xc + 70, y + 16], 0, 180, fill=rgba(col, 255 * a), width=7)
        return Func(f, t0)
    xp, xs = X0 + th / 2, X1 - th / 2
    els.append(coil(4, xp, 500, 660, AMB, S[0] + 0.5))
    els.append(wire([(xp - 70, 500), (150, 500)], S[0] + 0.7, AMB)); els.append(wire([(xp - 70, 660), (150, 660)], S[0] + 0.7, AMB))
    els.append(Sprite(text_img("N₁", 40, "Bold", AMB), 160, 560, S[0] + 0.9, "left"))
    els.append(Sprite(text_img("I₁ in", 28, "SemiBold", SUB), 160, 450, S[0] + 0.9, "left"))
    els.append(flowing_dots([(150, 500), (xp - 70, 500)], S[0] + 1.2, AMB, 3, 0.6, 6))
    els.append(coil(10, xs, 420, 740, CY, S[1]))
    els.append(wire([(xs + 70, 420), (1000, 420), (1000, 520)], S[1] + 0.4, CY)); els.append(wire([(xs + 70, 740), (1000, 740), (1000, 640)], S[1] + 0.4, CY))
    bx, bp = box(110, 120, "Load", 24, border=CY); els.append(Sprite(bx, 945, 520, S[1] + 0.6, "pop", pad=bp))
    els.append(Sprite(text_img("N₂", 40, "Bold", CY), 900, 330, S[1] + 0.5, "up"))
    els.append(Sprite(text_img("V₂ induced", 28, "SemiBold", CY), 1040, 560, S[1] + 0.8, "left"))
    sfx += [(S[0] + 0.5, "tick"), (S[1], "tick")]
    for i, (lines, t0) in enumerate([([("V₂ / V₁  =  N₂ / N₁", TXT, 44, "Bold"), ("Voltage follows the turns", SUB, 26, "Regular")], S[2]),
                                     ([("I₂ / I₁  =  N₁ / N₂", TXT, 44, "Bold"), ("Current goes the opposite way", SUB, 26, "Regular")], S[2] + 3.0)]):
        im, pad = eq_card(lines, 560, 150, [CY, AMB][i])
        els.append(Sprite(im, 1240, 330 + i * 190, t0, "left", pad=pad)); sfx.append((t0, "tick"))
    im, pad = eq_card([("A CT has FEW primary turns and MANY secondary turns", TXT, 28, "SemiBold"), ("→ large primary current becomes a small, safe current", GR, 26, "Medium")], 560, 160, GR)
    els.append(Sprite(im, 1240, 710, S[2] + 4.6, "up", pad=pad))
    return els, sfx


def s_equiv(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    src = Image.open(P4("im-027-000.png")).convert("RGB")
    iw = 1440; ih = int(iw * src.height / src.width)
    ph, pa = rounded(iw + 40, ih + 40, 18, fill=(255, 255, 255), border=C["border"])
    ph.paste(src.resize((iw, ih), Image.LANCZOS), (pa + 20, pa + 20))
    X, Y = 240 - 20, 250
    els.append(Sprite(ph, X, Y, S[0] + 0.2, "up", pad=pa))
    ox, oy = X + 20, Y + 20
    fx = lambda a: ox + a * iw; fy = lambda b: oy + b * ih
    hb = lambda x0, y0, x1, y1: (fx(x0), fy(y0), fx(x1), fy(y1))
    els.append(highlight_el(hb(0.29, 0.0, 0.58, 0.27), S[1] + 0.2, S[1] + Dd[1] * 0.5, AMB, 12, 6))
    els.append(highlight_el(hb(0.64, 0.0, 0.93, 0.27), S[1] + Dd[1] * 0.5, S[2], CY, 12, 6))
    els.append(Sprite(pill("Primary winding:  R p ,  L p", 24), fx(0.43), fy(0.0) - 56, S[1] + 0.2, "up", t1=S[2], anchor="tc"))
    els.append(Sprite(pill("Secondary winding:  R s ,  L s", 24, bg=CY), fx(0.78), fy(0.0) - 56, S[1] + Dd[1] * 0.5, "up", t1=S[2], anchor="tc"))
    sfx += [(S[1] + 0.2, "tick"), (S[1] + Dd[1] * 0.5, "tick")]
    els.append(highlight_el(hb(0.54, 0.27, 0.71, 0.78), S[2], T, RED, 12, 6))
    # current split: most goes to burden, some leaks through Ze
    main = [(fx(0.30), fy(0.155)), (fx(0.95), fy(0.155)), (fx(0.95), fy(0.42))]
    leak = [(fx(0.625), fy(0.155)), (fx(0.625), fy(0.88))]
    els.append(flowing_dots(main, S[2] + 1.0, GR, 7, 0.35, 8))
    els.append(flowing_dots(leak, S[2] + 2.0, RED, 3, 0.35, 8))
    els.append(Sprite(pill("Magnetizing current: lost in the core", 26, fg=TXT, bg=RED), fx(0.625), fy(1.0) + 30, S[2] + 2.0, "up", anchor="tc")); sfx.append((S[2] + 2.0, "alert"))
    els.append(Sprite(pill("To the burden (relay)", 26, bg=GR), fx(0.95), fy(1.0) + 30, S[2] + 1.2, "up", anchor="tc"))
    els.append(Sprite(text_img("Magnetizing current = CT error. When the core saturates, this branch takes over.", 30, "SemiBold", AMB), 960, fy(1.0) + 120, S[2] + Dd[2] * 0.6, "up", anchor="tc"))
    return els, sfx


def s_ct_series(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    yl, xr = 420, 940
    els.append(wire([(120, yl), (1800, yl)], S[0] + 0.1, AMB, 12, 0.8))
    els.append(Sprite(text_img("Main circuit", 26, "SemiBold", SUB), 140, yl - 60, S[0] + 0.3, "up"))
    els.append(flowing_dots([(120, yl), (1800, yl)], S[0] + 0.8, (255, 240, 200), 12, 0.15, 7))
    els.append(Sprite(pill("I p", 28, padx=20), 1650, yl - 64, S[0] + 0.8, "up"))

    def ring(fr, t, ga):
        a = appear(t, S[0] + 0.6, 0.5) * ga
        if a <= 0: return
        d = D(fr)
        d.ellipse([xr - 60, yl - 120, xr + 60, yl + 120], outline=rgba((120, 134, 156), 255 * a), width=30)
        d.line([xr - 30, yl, xr + 30, yl], fill=rgba(AMB, 255 * a), width=12)
    els.append(Func(ring))
    els.append(Sprite(text_img("CT", 30, "Bold"), xr, yl - 180, S[0] + 0.7, "up", anchor="tc"))
    sec = [(xr - 40, yl + 100), (xr - 40, 700), (xr + 40, 700), (xr + 40, yl + 100)]
    els.append(wire([(xr - 40, yl + 100), (xr - 40, 700)], S[0] + 1.6, CY)); els.append(wire([(xr + 40, yl + 100), (xr + 40, 700)], S[0] + 1.6, CY))
    bx, bp = box(260, 130, "Relay", 32, border=CY)
    els.append(Sprite(bx, xr - 130, 700, S[0] + 2.0, "pop", pad=bp))
    els.append(flowing_dots([(xr - 40, yl + 110), (xr - 40, 690)], S[0] + 2.4, RED, 3, 0.5, 7))
    els.append(Sprite(pill("I s", 28, fg=TXT, bg=RED, padx=20), xr - 160, 560, S[0] + 2.4, "up"))
    els.append(path_el([(xr - 130, 765), (300, 765), (300, yl + 50)], S[0] + 3.2, 0.7, AMB, 4))
    els.append(Sprite(text_img("Trip", 26, "SemiBold", AMB), 320, 700, S[0] + 3.6, "up"))
    def cb(fr, t, ga):
        a = appear(t, S[0] + 0.2) * ga
        if a <= 0: return
        d = D(fr); d.rectangle([270, yl - 28, 330, yl + 28], fill=rgba(C["panel2"], 255 * a), outline=rgba(SUB, 255 * a), width=4)
        d.text((300, yl), "CB", font=F(22, "Bold"), fill=rgba(TXT, 255 * a), anchor="mm")
    els.append(Func(cb))
    sfx += [(S[0] + 0.6, "tick"), (S[0] + 2.0, "tick")]
    im, pad = eq_card([("IN SERIES with the circuit", AMB, 32, "Bold"), ("Primary current is set by the load, not by the CT", TXT, 28, "Medium")], 620, 150, AMB)
    els.append(Sprite(im, 1180, 520, S[1], "left", pad=pad)); sfx.append((S[1], "tick"))
    im, pad = eq_card([("Ring CT: conductor = 1-turn primary", CY, 30, "Bold"), ("800 / 5 A  →  160 secondary turns", TXT, 34, "Bold")], 620, 160, CY)
    els.append(Sprite(im, 1180, 720, S[2], "left", pad=pad)); sfx.append((S[2], "tick"))
    els.append(Sprite(pill("1 turn", 24, bg=AMB), xr, yl + 140, S[2] + 1.0, "pop", anchor="tc"))
    return els, sfx


def s_ct_open(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    yl, xr = 360, 450
    els.append(wire([(120, yl), (860, yl)], 0.2, AMB, 12, 0.6))
    els.append(flowing_dots([(120, yl), (860, yl)], 0.6, (255, 240, 200), 8, 0.2, 7))
    def ring(fr, t, ga):
        a = appear(t, 0.4) * ga
        if a <= 0: return
        d = D(fr); d.ellipse([xr - 55, yl - 110, xr + 55, yl + 110], outline=rgba((120, 134, 156), 255 * a), width=28)
        d.line([xr - 28, yl, xr + 28, yl], fill=rgba(AMB, 255 * a), width=12)
    els.append(Func(ring))
    topen = S[1] + 3.2
    def circuit(fr, t, ga):
        a = appear(t, 0.6) * ga
        if a <= 0: return
        d = D(fr); c = rgba(CY, 255 * a)
        d.line([xr - 40, yl + 90, xr - 40, 800, xr + 300, 800, xr + 300, 700], fill=c, width=5)
        d.line([xr + 40, yl + 90, xr + 40, 620, xr + 300, 620, xr + 300, 640], fill=c, width=5)
        th_ = 0 if t < topen else math.radians(50) * ease((t - topen) / 0.3)   # switch blade opens
        px = xr + 300
        d.line([px, 700, px + 60 * math.sin(th_), 700 - 60 * math.cos(th_)], fill=c, width=6)
        d.ellipse([xr + 292, 692, xr + 308, 708], fill=c); d.ellipse([xr + 292, 632, xr + 308, 648], fill=c)
    els.append(Func(circuit))
    els.append(Sprite(text_img("Secondary\ncircuit", 26, "SemiBold", CY), 200, 600, 0.8, "up"))
    els.append(flowing_dots([(xr - 40, yl + 100), (xr - 40, 800), (xr + 300, 800)], 1.0, CY, 4, 0.4, 7, t1=topen))
    im, pad = rounded(1680, 90, 18, fill=(70, 22, 26), border=RED, bw=3)
    t = text_img("NEVER open-circuit the secondary of a CT carrying current", 36, "Bold", TXT); im.alpha_composite(icon("warn", 54, RED, 6), (pad + 30, pad + 16)); im.alpha_composite(t, (pad + 110, pad + (90 - t.height) // 2))
    els.append(Sprite(im, 120, 920, S[0] + 0.5, "up", pad=pad)); sfx.append((S[0] + 0.5, "alert"))
    els.append(Sprite(pill("OPEN", 26, fg=TXT, bg=RED), xr + 360, 720, topen + 0.3, "pop")); sfx.append((topen, "clunk"))
    # voltage meter
    mx, my0, my1 = 1040, 300, 840
    def meter(fr, t, ga):
        a = appear(t, 0.8) * ga
        if a <= 0: return
        d = D(fr)
        d.rounded_rectangle([mx, my0, mx + 90, my1], 14, outline=rgba(C["border"], 255 * a), width=4)
        lvl = 0.04 if t < topen else 0.04 + 0.92 * ease((t - topen - 0.3) / 1.2)
        col = GR if lvl < 0.3 else (AMB if lvl < 0.7 else RED)
        flick = 1 if lvl < 0.8 else 0.85 + 0.15 * math.sin(t * 30)
        d.rounded_rectangle([mx + 10, my1 - 10 - (my1 - my0 - 20) * lvl * flick, mx + 80, my1 - 10], 10, fill=rgba(col, 255 * a))
    els.append(Func(meter))
    els.append(Sprite(text_img("Secondary\nvoltage", 26, "SemiBold", SUB, align="center"), mx + 45, my1 + 10, 0.8, "up", anchor="tc", t1=S[0] + 0.3))
    els.append(Sprite(text_img("few volts", 28, "SemiBold", GR), mx + 110, my1 - 60, 1.0, "left", t1=topen + 0.4))
    els.append(Sprite(text_img("kV !", 56, "Black", RED), mx + 110, my0, topen + 1.2, "pop")); sfx.append((topen + 1.2, "alert"))
    for i, (lines, t0) in enumerate([([("Withstand", AMB, 26, "Bold"), ("Rated primary current for 1 minute with secondary open", TXT, 28, "Medium")], S[2] + 0.5),
                                     ([("If open-circuit V > 3.5 kV", AMB, 26, "Bold"), ("Fit voltage-limiting protection at the secondary terminals", TXT, 28, "Medium")], S[2] + 6.5)]):
        im, pad = eq_card(lines, 560, 190, AMB)
        els.append(Sprite(im, 1260, 300 + i * 240, t0, "left", pad=pad)); sfx.append((t0, "tick"))
    return els, sfx


def s_ct_types(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    src = Image.open(P4("im-030-002.png")).convert("RGB")
    iw, ih = 560, int(560 * src.height / src.width)
    ph, pa = rounded(iw + 30, ih + 30, 18, fill=(255, 255, 255), border=C["border"])
    ph.paste(src.resize((iw, ih), Image.LANCZOS), (pa + 15, pa + 15))
    X, Y = 120, 260; els.append(Sprite(ph, X, Y, 0.3, "up", pad=pa))
    ox, oy = X + 15, Y + 15
    bx = (ox + 0.22 * iw, oy + 0.46 * ih, ox + 0.52 * iw, oy + 0.60 * ih)
    els.append(highlight_el(bx, S[1] + 0.3, T, RED, 10, 6))
    els.append(Sprite(pill("CT  (item 4)", 24, fg=TXT, bg=RED), bx[0], bx[3] + 14, S[1] + 0.5, "pop")); sfx.append((S[1] + 0.3, "tick"))
    els.append(Sprite(text_img("Figure 4.3(a) — switchgear layout", 22, "Regular", DIM), X, Y + ih + 50, 0.6, "up"))
    els.append(Sprite(text_img("Circuit side of the CB  (except busbar sectionalising & coupling)", 26, "SemiBold", AMB, maxw=560), X, Y + ih + 90, S[1] + 1.0, "up"))
    x = 780
    for i, c in enumerate(["Dry type", "Epoxy resin insulation", "IEC 60044-1"]):
        p = pill(c, 26, fg=TXT, bg=C["panel2"], padx=22, pady=10)
        els.append(Sprite(p, x, 260, S[0] + 0.5 + i * 1.6, "up")); sfx.append((S[0] + 0.5 + i * 1.6, "tick")); x += p.width + 18
    for (fn, x, cap, desc, t0) in [("im-031-003.png", 780, "Ring type", "Conductor passes through the window", S[2]),
                                   ("im-031-004.png", 1310, "Wound type", "Has its own primary winding", S[3])]:
        ph, pd = photo(P4(fn), 480, 380)
        w, h = ph.width - 2 * pd, ph.height - 2 * pd
        els.append(Sprite(ph, x, 360 + (380 - h) / 2, t0 - 0.3, "up", 0.6, pad=pd)); sfx.append((t0, "tick"))
        els.append(Sprite(text_img(cap, 36, "Bold", AMB), x, 770, t0, "up"))
        els.append(Sprite(text_img(desc, 26, "Regular", SUB, maxw=480), x, 820, t0 + 0.2, "up"))
    els.append(Sprite(pill("Secondary wiring: 4 mm²  ·  colour coded", 28, padx=26, pady=12), 780, 920, S[4], "up")); sfx.append((S[4], "tick"))
    return els, sfx


def s_knee(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    ox, oy, xw, yh = 230, 900, 940, 600
    Vsat = 0.82
    V = lambda i: Vsat * math.tanh(i / 0.16)          # i, V in 0..1 units
    # knee per definition: V(1.5 i) = 1.1 V(i)
    lo, hi = 0.01, 1.0
    for _ in range(60):
        m = (lo + hi) / 2
        if V(1.5 * m) > 1.1 * V(m): lo = m
        else: hi = m
    ik = lo; vk = V(ik)
    P_ = lambda i, v: (ox + i * xw, oy - v * yh / 0.9)
    def axes(fr, t, ga):
        a = appear(t, S[0] + 0.2, 0.5) * ga
        if a <= 0: return
        d = D(fr); c = rgba(SUB, 255 * a)
        d.line([ox, oy, ox + xw + 20, oy], fill=c, width=4); d.line([ox, oy, ox, oy - yh - 20], fill=c, width=4)
        d.polygon([(ox + xw + 34, oy), (ox + xw + 16, oy - 9), (ox + xw + 16, oy + 9)], fill=c)
        d.polygon([(ox, oy - yh - 34), (ox - 9, oy - yh - 16), (ox + 9, oy - yh - 16)], fill=c)
    els.append(Func(axes))
    els.append(Sprite(text_img("Exciting current  I e", 28, "SemiBold", SUB), ox + xw - 300, oy + 20, S[0] + 0.5, "up"))
    vl = text_img("Exciting voltage  V s", 28, "SemiBold", SUB).rotate(90, expand=True)
    els.append(Sprite(vl, ox - 70, oy - yh + 40, S[0] + 0.5, "up"))
    N = 200; pts = [P_(1.0 * k / N, V(1.0 * k / N)) for k in range(N + 1)]
    kidx = int(ik * N)
    def curve(fr, t, ga):
        d = D(fr)
        p1 = ease((t - S[1] - 0.3) / 2.5); p2 = ease((t - S[2] - 0.2) / 1.5)
        n = int(kidx * p1) + int((N - kidx) * p2)
        if n < 2: return
        if t > S[3]:  # shade saturation zone
            a = appear(t, S[3], 0.6) * ga
            d.rectangle([P_(ik * 1.5, 0)[0], oy - yh, ox + xw, oy], fill=rgba(RED, 28 * a))
        d.line(pts[:n + 1], fill=rgba(RED if t > S[3] else AMB, 255 * ga), width=7, joint="curve")
    els.append(Func(curve))
    kx, ky = P_(ik, vk); k2x, k2y = P_(1.5 * ik, 1.1 * vk)
    def knee(fr, t, ga):
        a = appear(t, S[2] + 1.0) * ga
        if a <= 0: return
        d = D(fr)
        dashed_rect  # noqa
        for (a0, b0) in [((ox, ky), (kx, ky)), ((kx, ky), (kx, oy))]:
            L = math.dist(a0, b0); n = int(L // 20)
            for k in range(n):
                if k % 2 == 0:
                    d.line([a0[0] + (b0[0] - a0[0]) * k / n, a0[1] + (b0[1] - a0[1]) * k / n, a0[0] + (b0[0] - a0[0]) * (k + 1) / n, a0[1] + (b0[1] - a0[1]) * (k + 1) / n], fill=rgba(SUB, 200 * a), width=3)
        d.ellipse([kx - 16, ky - 16, kx + 16, ky + 16], fill=rgba(TXT, 255 * a))
        b = appear(t, S[2] + 3.0) * ga
        if b > 0:
            d.line([kx, ky, kx, k2y], fill=rgba(CY, 255 * b), width=4); d.line([kx, k2y, k2x, k2y], fill=rgba(CY, 120 * b), width=2)
            d.line([kx, ky + 40, k2x, ky + 40], fill=rgba(GR, 255 * b), width=4)
            d.polygon([(k2x, ky + 40), (k2x - 14, ky + 32), (k2x - 14, ky + 48)], fill=rgba(GR, 255 * b))
    els.append(Func(knee))
    els.append(Sprite(text_img("Knee point  V K", 30, "Bold", TXT), kx + 30, ky + 100, S[2] + 1.2, "up")); sfx.append((S[2] + 1.0, "tick"))
    els.append(Sprite(text_img("+10% V", 26, "Bold", CY), kx - 130, (ky + k2y) / 2 - 16, S[2] + 3.2, "left"))
    els.append(Sprite(text_img("+50% I e", 26, "Bold", GR), kx + 10, ky + 56, S[2] + 3.4, "up"))
    els.append(Sprite(text_img("Accurate region", 28, "SemiBold", GR), ox + 30, oy - 90, S[1] + 2.5, "up"))
    els.append(Sprite(text_img("SATURATION", 34, "Black", RED), ox + xw - 260, oy - 150, S[3] + 0.5, "up"))
    rows = [("Below the knee: tiny magnetizing current → accurate", GR, S[1] + 1.0),
            ("At the knee: +10% voltage needs +50% exciting current", CY, S[2] + 0.5),
            ("Above the knee: core saturates → secondary current stops following the primary", RED, S[3] + 0.3)]
    for i, (r, col, t0) in enumerate(rows):
        im, pad = eq_card([(r, TXT, 30, "SemiBold")], 560, 170, col)
        els.append(Sprite(im, 1250, 290 + i * 210, t0, "left", pad=pad)); sfx.append((t0, "tick"))
    return els, sfx


def mini_graph(x, y, w, h, sat, xmax, col, t0, label):
    """Secondary vs primary current: linear until `sat` (× rated) then flat."""
    def f(fr, t, ga):
        a = appear(t, t0, 0.4) * ga
        if a <= 0: return
        d = D(fr)
        d.line([x, y + h, x + w, y + h], fill=rgba(SUB, 255 * a), width=3); d.line([x, y + h, x, y], fill=rgba(SUB, 255 * a), width=3)
        p = ease((t - t0 - 0.3) / 1.6)
        pts = []
        for k in range(101):
            ip = xmax * k / 100 * p
            isec = min(ip, sat) if ip <= sat else sat + (ip - sat) * 0.04
            pts.append((x + ip / xmax * w, y + h - isec / (max(sat, xmax) * 1.05) * h))
        if len(pts) > 1: d.line(pts, fill=rgba(col, 255 * a), width=6, joint="curve")
        d.line([x + sat / xmax * w, y + h, x + sat / xmax * w, y], fill=rgba(col, 90 * a), width=2)
    return Func(f, t0)


def s_compare(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    cols = [(S[1], CY, "METERING CT", "gauge", "Feeds ammeters, energy meters, transducers",
             ["Accuracy is paramount", "Normal range 20–100%; rated accuracy 100–120%", "Saturates beyond ~120%"], 1.2, 2.0, "Saturates at ~1.2 × rated"),
            (S[2], AMB, "PROTECTION CT", "shield", "Feeds relays for CBs and reclosers",
             ["Reliability & stability during faults", "Accurate from rated up to accuracy-limit current", "Many times full load"], 20, 25, "Accurate up to ALF × rated (e.g. 20×)")]
    for i, (t0, col, ti, ic, sub, rows, sat, xmax, gl) in enumerate(cols):
        x = 120 + i * 860
        im, pad = rounded(820, 700, 22, fill=C["panel"], border=col, bw=3)
        ii = ic2(ic, 64, col) if ic == "gauge" else icon(ic, 64, col)
        im.alpha_composite(ii, (pad + 36, pad + 30))
        im.alpha_composite(text_img(ti, 36, "Bold", col), (pad + 120, pad + 34))
        im.alpha_composite(text_img(sub, 26, "Regular", SUB), (pad + 120, pad + 80))
        els.append(Sprite(im, x, 250, t0, "up", pad=pad)); sfx.append((t0, "tick"))
        els.append(mini_graph(x + 70, 400, 320, 200, sat, xmax, col, t0 + 0.6, gl))
        els.append(Sprite(text_img("I primary →", 20, "Regular", DIM), x + 290, 610, t0 + 0.6, "up"))
        els.append(Sprite(text_img("I secondary", 20, "Regular", DIM), x + 78, 380, t0 + 0.6, "up"))
        els.append(Sprite(text_img(gl, 26, "SemiBold", col, maxw=340), x + 440, 460, t0 + 1.8, "left"))
        for k, r in enumerate(rows):
            els.append(Sprite(bullet_row(r, 28, 680, "check", col, isz=30), x + 40, 660 + k * 58, t0 + 1.5 + k * 1.2, "left"))
    for i, (txt, col) in enumerate([("Spec: accuracy class  e.g. 0.2, 0.5", CY), ("Spec: class + accuracy limit factor  e.g. 5P10, 5P20, PX", AMB)]):
        els.append(Sprite(pill(txt, 24, padx=20), 160 + i * 860, 880, S[3] + 0.4 + i * 2.5, "up", t1=None))
        els.append(highlight_el((116 + i * 860, 246, 944 + i * 860, 954), S[3] + 0.4 + i * 2.5, S[3] + 2.6 + i * 3, col, 24, 5))
        sfx.append((S[3] + 0.4 + i * 2.5, "tick"))
    return els, sfx


def s_decode(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    toks = [("15 VA", TXT), ("5", AMB), ("P", CY), ("20", GR)]
    imgs = [text_img(t, 130, "Black", c, lh=1.0) for t, c in toks]
    gaps = [90, 10, 10]
    total = sum(i.width for i in imgs) + sum(gaps); x = (W - total) / 2; xs = []
    for k, im in enumerate(imgs):
        xs.append(x); x += im.width + (gaps[k] if k < 3 else 0)
    for k, im in enumerate(imgs):
        els.append(Sprite(im, xs[k], 240, S[0] + 0.3 + 0.15 * k, "up"))
    sfx.append((S[0] + 0.3, "tick"))
    expl = [("Rated burden", "The load the CT can drive", TXT), ("5% composite error", "at the accuracy limit", AMB),
            ("Protection class", "for relays, not meters", CY), ("Accuracy limit factor", "accurate up to 20 × rated", GR)]
    cx = [xs[k] + imgs[k].width / 2 for k in range(4)]
    cardx = [150, 560, 970, 1380]
    for k, (a, b, col) in enumerate(expl):
        t0 = S[k + 1]
        def br(fr, t, ga, k=k, col=col, t0=t0):
            p = appear(t, t0, 0.5) * ga
            if p <= 0: return
            d = D(fr); x0, x1 = xs[k], xs[k] + imgs[k].width
            d.line([x0, 420, x0, 436, x1, 436, x1, 420], fill=rgba(col, 255 * p), width=5)
            d.line([cx[k], 436, cx[k], 470, cardx[k] + 195, 470, cardx[k] + 195, 500], fill=rgba(col, 255 * p), width=3)
        els.append(Func(br, t0))
        im, pad = rounded(390, 150, 18, fill=C["panel"], border=col, bw=3)
        im.alpha_composite(text_img(a, 32, "Bold", col, maxw=340), (pad + 26, pad + 26))
        im.alpha_composite(text_img(b, 26, "Regular", SUB, maxw=340), (pad + 26, pad + 84))
        els.append(Sprite(im, cardx[k], 505, t0, "up", pad=pad)); sfx.append((t0, "tick"))
    # table 5P vs 10P
    t5 = S[5]
    im, pad = rounded(1000, 250, 18, fill=C["panel"], border=None)
    d = ImageDraw.Draw(im)
    hdr = ["Class", "Current error\n@ rated", "Phase displ.\n@ rated", "Composite error\n@ ALF current"]
    rows = [["5P", "± 1 %", "± 60 min", "5 %"], ["10P", "± 3 %", "—", "10 %"]]
    cw = [160, 270, 270, 300]
    xx = pad + 0
    for j, h in enumerate(hdr):
        im.alpha_composite(text_img(h, 22, "SemiBold", DIM, lh=1.15), (int(xx + 20), pad + 16)); xx += cw[j]
    for r, row in enumerate(rows):
        xx = pad
        for j, c in enumerate(row):
            im.alpha_composite(text_img(c, 34, "Bold", [AMB, TXT, TXT, GR][j]), (int(xx + 20), pad + 100 + r * 70)); xx += cw[j]
    els.append(Sprite(im, 120, 700, t5, "up", pad=pad)); sfx.append((t5, "tick"))
    els.append(Sprite(text_img("Table 4.2", 22, "Regular", DIM), 120, 960, t5 + 0.3, "up"))
    im, pad = eq_card([("Class X", AMB, 34, "Bold"), ("High impedance unit protection", TXT, 28, "SemiBold"), ("Knee point voltage confirmed by calculation", SUB, 26, "Regular")], 620, 250, AMB)
    els.append(Sprite(im, 1180, 700, S[6], "left", pad=pad)); sfx.append((S[6], "tick"))
    els.append(Sprite(pill("TNB typical: 15 VA  5P20", 26), 1180, 975, S[5] + 3.5, "up"))
    return els, sfx


def s_sizing(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    cx, cy = 960, 330
    def tx(fr, t, ga):
        a = appear(t, S[0] + 0.3, 0.6) * ga
        if a <= 0: return
        d = D(fr)
        d.ellipse([cx - 125, cy - 75, cx + 25, cy + 75], outline=rgba(AMB, 255 * a), width=8)
        d.ellipse([cx - 25, cy - 75, cx + 125, cy + 75], outline=rgba(CY, 255 * a), width=8)
        d.line([440, cy, cx - 125, cy], fill=rgba(AMB, 255 * a), width=8); d.line([cx + 125, cy, 1480, cy], fill=rgba(CY, 255 * a), width=8)
    els.append(Func(tx))
    els.append(Sprite(text_img("15 MVA  ·  33 / 11 kV", 36, "Bold"), cx, cy + 95, S[0] + 0.6, "up", anchor="tc"))
    els.append(Sprite(text_img("33 kV side", 30, "Bold", AMB), 440, cy - 60, S[0] + 0.8, "up"))
    l = text_img("11 kV side", 30, "Bold", CY); els.append(Sprite(l, 1480 - l.width, cy - 60, S[0] + 0.8, "up"))
    sfx.append((S[0] + 0.3, "tick"))
    for i, (t0, col, kv, amps, ct, x) in enumerate([(S[1], AMB, 33, 262, "300 / 5", 120), (S[2], CY, 11, 787, "800 / 5", 980)]):
        im, pad = rounded(820, 300, 20, fill=C["panel"], border=col, bw=3)
        im.alpha_composite(text_img(f"I = 15 MVA ÷ (√3 × {kv} kV)", 38, "Bold"), (pad + 36, pad + 30))
        im.alpha_composite(text_img("Full load current", 24, "Regular", SUB), (pad + 36, pad + 96))
        els.append(Sprite(im, x, 480, t0, "up", pad=pad)); sfx.append((t0, "tick"))
        els.append(Count(x + 40, 610, t0 + 1.5, amps, "{:.0f} A", 72, "Black", TXT, 1.2))
        els.append(path_el([(x + 330, 655), (x + 470, 655)], t0 + 3.0, 0.4, col, 6))
        els.append(Sprite(pill("CT  " + ct, 40, padx=28, pady=14), x + 490, 620, t0 + 3.4, "pop")); sfx.append((t0 + 3.4, "chime_soft"))
    im, pad = rounded(1680, 90, 18, fill=(36, 34, 30), border=AMB, bw=2)
    t = text_img("Rule:  calculate full load current  →  pick the next standard ratio above it", 34, "Bold", AMB)
    im.alpha_composite(t, (pad + 40, pad + (90 - t.height) // 2))
    els.append(Sprite(im, 120, 830, S[3], "up", pad=pad)); sfx.append((S[3], "tick"))
    x = 120
    for k, r in enumerate(["50/5", "300/5", "400/5", "600/300/5", "800/400/5", "1600/800/5", "2000/5", "600/300/1", "900/450/1", "1800/900/1"]):
        p = pill(r, 22, fg=TXT, bg=C["panel2"], padx=14, pady=8)
        els.append(Sprite(p, x, 960, S[3] + 1.0 + 0.12 * k, "up")); x += p.width + 12
    return els, sfx


def s_leads(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    b1, p1 = box(300, 190, "CT\n300/5 · 10P10\n15 VA", 28, border=AMB)
    b2, p2 = box(300, 190, "Relay\n5 A · 0.5 VA\n0.02 Ω", 28, border=CY)
    els.append(Sprite(b1, 160, 250, S[0] + 0.3, "pop", pad=p1)); els.append(Sprite(b2, 1460, 250, S[0] + 1.6, "pop", pad=p2))
    els.append(wire([(460, 300), (1460, 300)], S[0] + 2.4, SUB, 6, 0.8)); els.append(wire([(460, 390), (1460, 390)], S[0] + 2.4, SUB, 6, 0.8))
    els.append(Sprite(text_img("CT leads  (R lead)", 28, "SemiBold", SUB), 960, 320, S[0] + 3.0, "up", anchor="tc"))
    sfx += [(S[0] + 0.3, "tick"), (S[0] + 1.6, "tick")]
    els.append(flowing_dots([(460, 300), (1460, 300), (1460, 390), (460, 390)], S[3] + 1.5, RED, 10, 0.5, 7))
    # ruler at S4
    def ruler(fr, t, ga):
        a = appear(t, S[4] + 2.0, 0.5) * ga
        if a <= 0: return
        d = D(fr); y = 470
        d.line([460, y, 1460, y], fill=rgba(GR, 255 * a), width=4)
        for x in (460, 1460): d.line([x, y - 14, x, y + 14], fill=rgba(GR, 255 * a), width=4)
    els.append(Func(ruler))
    els.append(Sprite(pill("max ≈ 50 m of 7/0.29 cable", 30, bg=GR, padx=24, pady=10), 960, 492, S[4] + 2.4, "pop", anchor="tc")); sfx.append((S[4] + 2.4, "chime_soft"))
    cards = [(S[1], AMB, [("Voltage at rated current", SUB, 24, "SemiBold"), ("V = 15 VA ÷ 5 A = 3 V", TXT, 38, "Bold")]),
             (S[2], AMB, [("Knee point (ALF 10)", SUB, 24, "SemiBold"), ("V K ≈ 3 V × 10 = 30 V", TXT, 38, "Bold")]),
             (S[3], RED, [("OCEF needs ≥ 20 × rated", SUB, 24, "SemiBold"), ("I = 20 × 5 A = 100 A   →   R = 30 ÷ 100 = 0.3 Ω", TXT, 34, "Bold")]),
             (S[4], GR, [("7/0.29 cable ≈ 5.7 Ω / km", SUB, 24, "SemiBold"), ("Loop R ≈ 0.3 − 0.02 Ω  →  ≈ 50 m", TXT, 38, "Bold")])]
    for k, (t0, col, lines) in enumerate(cards):
        im, pad = eq_card(lines, 820, 160, col)
        els.append(Sprite(im, 120 + (k % 2) * 860, 590 + (k // 2) * 190, t0 + 0.2, "up", pad=pad)); sfx.append((t0 + 0.2, "tick"))
    # voltage budget bar for knee
    def budget(fr, t, ga):
        a = appear(t, S[2] + 1.5, 0.4) * ga
        if a <= 0: return
        d = D(fr); x0, x1, y = 1020, 1760, 540
    els.append(Func(budget))
    els.append(Sprite(pill("Modern relays: very low burden  →  seldom an issue", 28, bg=GR, padx=24, pady=12), 960, 975, S[5], "up", anchor="tc")); sfx.append((S[5], "tick"))
    return els, sfx


def phase_cols(): return [(220, 60, 60), (240, 200, 40), (60, 120, 230)]


def s_vt(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    names = ["Red", "Yellow", "Blue"]; ys = [290, 340, 390]; xs = [300, 520, 740]
    for k in range(3):
        els.append(wire([(120, ys[k]), (1000, ys[k])], S[0] + 0.2 + 0.15 * k, phase_cols()[k], 10, 0.6))
        els.append(Sprite(text_img(names[k], 22, "Bold", phase_cols()[k]), 1010, ys[k] - 14, S[0] + 0.6, "left"))
    sfx.append((S[0] + 0.2, "tick"))
    for k in range(3):
        x = xs[k]; t0 = S[1] + 0.4 * k
        els.append(wire([(x, ys[k]), (x, 470)], t0, phase_cols()[k], 6, 0.4))
        def vtsym(fr, t, ga, x=x, t0=t0):
            a = appear(t, t0 + 0.3) * ga
            if a <= 0: return
            d = D(fr)
            d.ellipse([x - 45, 470, x + 45, 560], outline=rgba(TXT, 255 * a), width=5)
            d.ellipse([x - 45, 530, x + 45, 620], outline=rgba(CY, 255 * a), width=5)
        els.append(Func(vtsym, t0))
        els.append(wire([(x, 620), (x, 700)], S[2] + 0.3, CY, 5, 0.3))
        sfx.append((t0 + 0.3, "tick"))
    els.append(Sprite(pill("PARALLEL  ·  across the system", 28, padx=24, pady=10), 300, 650, S[1] + 1.4, "up", t1=S[2] - 0.1))
    els.append(wire([(300, 700), (740, 700)], S[2] + 0.6, CY, 5, 0.5))
    els.append(wire([(520, 700), (520, 760)], S[2] + 1.0, CY, 5, 0.3))
    def earth(fr, t, ga):
        a = appear(t, S[2] + 1.2) * ga
        if a <= 0: return
        d = D(fr)
        for k, w in enumerate((60, 40, 20)): d.line([520 - w / 2, 760 + k * 12, 520 + w / 2, 760 + k * 12], fill=rgba(CY, 255 * a), width=4)
    els.append(Func(earth))
    els.append(Sprite(text_img("Star point · neutral earthed", 26, "SemiBold", CY), 580, 740, S[2] + 1.3, "left")); sfx.append((S[2] + 1.2, "tick"))
    im, pad = eq_card([("Ratio", SUB, 24, "SemiBold"), ("V S /√3  :  110 /√3", TXT, 42, "Bold"), ("e.g. 11 kV/√3 : 110/√3   (also 22 kV, 33 kV)", SUB, 26, "Regular")], 820, 200, CY)
    els.append(Sprite(im, 120, 820, S[2] + 3.0, "up", pad=pad)); sfx.append((S[2] + 3.0, "tick"))
    ph, pd = photo(P4("im-037-006.png"), 560, 420)
    els.append(Sprite(ph, 1200, 250, S[0] + 1.0, "right", 0.7, pad=pd))
    els.append(Sprite(text_img("Electromagnetic VT  (Fig 4.5a)", 24, "Regular", DIM), 1200, 250 + ph.height - 2 * pd + 14, S[0] + 1.3, "up"))
    y = 760
    for k, c in enumerate(["Cast resin", "Class 0.5", "≥ 50 VA / phase", "Isolatable for testing", "IEC 60044-2"]):
        p = pill(c, 26, fg=TXT, bg=C["panel2"], padx=20, pady=10)
        xx = 1060 + (k % 2) * 380 if k < 4 else 1060
        yy = y + (k // 2) * 70
        els.append(Sprite(p, xx, yy, S[3] + 0.5 + k * 1.1, "up")); sfx.append((S[3] + 0.5 + k * 1.1, "tick"))
    return els, sfx


def s_vt_uses(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    ph, pd = photo(P4("im-037-007.png"), 560, 560)
    els.append(Sprite(ph, 120, 270, 0.3, "left", 0.7, pad=pd))
    els.append(Sprite(text_img("VTs inside the switchgear compartment (Fig 4.5b)", 22, "Regular", DIM, maxw=560), 120, 270 + ph.height - 2 * pd + 14, 0.6, "up"))
    items = [("Metering", "Measurement / metering"), ("AVR", "Automatic Voltage Regulation"), ("Directional OCEF", "Voltage tells fault direction"),
             ("ATS", "Automatic Transfer Scheme"), ("Reverse power", "Renewable energy interconnection"), ("Under / over voltage", "Not widely used in distribution")]
    w, h = 520, 200
    for i, (a, b) in enumerate(items):
        x, y = 760 + (i % 2) * 550, 260 + (i // 2) * 230; t0 = S[i] + (0.9 if i == 0 else 0)
        col = DIM if i == 5 else CY
        im, pad = rounded(w, h, 18, fill=C["panel"], border=C["border"])
        d = ImageDraw.Draw(im); d.ellipse([pad + 26, pad + 30, pad + 74, pad + 78], fill=rgba(col))
        d.text((pad + 50, pad + 55), str(i + 1), font=F(26, "Bold"), fill=rgba(C["bg1"]), anchor="mm")
        im.alpha_composite(text_img(a, 34, "Bold", TXT if i < 5 else SUB), (pad + 96, pad + 32))
        im.alpha_composite(text_img(b, 26, "Regular", SUB, maxw=w - 120), (pad + 96, pad + 90))
        els.append(Sprite(im, x, y, t0, "pop", 0.4, pad=pad)); sfx.append((t0, "tick"))
        els.append(highlight_el((x - 4, y - 4, x + w + 4, y + h + 4), t0 + 0.1, t0 + Dd[i] + 0.2, CY, 20, 4))
    return els, sfx


def s_vt_share(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    bx, bp = box(240, 120, "VT", 40, border=CY); els.append(Sprite(bx, 200, 360, S[0] + 0.2, "pop", pad=bp))
    for k, (lab, y, col) in enumerate([("Protection", 290, AMB), ("Metering", 490, GR)]):
        t0 = S[0] + 1.2 + k * 0.8
        els.append(wire([(440, 420), (560, 420), (560, y + 40), (1100, y + 40)], t0, SUB, 5, 0.6))
        def fz(fr, t, ga, y=y, t0=t0):
            a = appear(t, t0 + 0.4) * ga
            if a <= 0: return
            comp(fr, faded(ic2("fuse", 90, AMB, 5), a), (760, y - 5))
        els.append(Func(fz, t0))
        b, p = box(260, 90, lab, 30, border=col); els.append(Sprite(b, 1100, y - 5, t0 + 0.5, "pop", pad=p)); sfx.append((t0 + 0.5, "tick"))
    els.append(Sprite(text_img("separate fuses", 26, "SemiBold", AMB), 720, 590, S[0] + 3.0, "up"))
    for i, (lines, col, t0) in enumerate([([("Shared burden ≤ 10 VA", GR, 34, "Bold"), ("Sharing allowed, with separate fusing", TXT, 28, "Medium")], GR, S[0] + 4.5),
                                          ([("Shared burden > 10 VA", RED, 34, "Bold"), ("Use a 100 VA VT", TXT, 28, "Medium")], RED, S[1])]):
        im, pad = eq_card(lines, 820, 160, col)
        els.append(Sprite(im, 120 + i * 860, 720, t0, "up", pad=pad)); sfx.append((t0, "tick"))
    return els, sfx


def s_vt_fuse(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    X = 520
    els.append(wire([(140, 290), (960, 290)], S[0] + 0.2, RED, 12, 0.6))
    els.append(Sprite(text_img("11 kV busbar", 26, "SemiBold", RED), 140, 240, S[0] + 0.4, "up"))
    els.append(wire([(X, 290), (X, 340)], S[0] + 0.6, SUB, 6, 0.2)); els.append(wire([(X, 420), (X, 470)], S[0] + 0.8, SUB, 6, 0.2))
    fuse_ok, fp = box(200, 80, "Fuse 3.15 A", 24, border=AMB)
    els.append(Sprite(fuse_ok, X - 100, 340, S[0] + 0.7, "pop", pad=fp))
    vt, vp = box(220, 150, "VT", 40, border=CY); els.append(Sprite(vt, X - 110, 470, S[0] + 0.9, "pop", pad=vp))
    els.append(wire([(X, 620), (X, 690)], S[0] + 1.1, CY, 5, 0.2)); els.append(wire([(X, 760), (X, 830)], S[0] + 1.2, CY, 5, 0.2))
    mcb, mp = box(160, 70, "MCB", 26, border=SUB); els.append(Sprite(mcb, X - 80, 690, S[0] + 1.2, "pop", pad=mp))
    mr, mrp = box(260, 100, "Meter / Relay", 28, border=GR); els.append(Sprite(mr, X - 130, 830, S[0] + 1.4, "pop", pad=mrp))
    els.append(Sprite(text_img("PRIMARY", 22, "Bold", DIM), X + 140, 370, S[0] + 1.0, "left"))
    els.append(Sprite(text_img("SECONDARY  110 V", 22, "Bold", DIM), X + 140, 650, S[0] + 1.2, "left"))
    sfx.append((S[0] + 0.7, "tick"))
    # scenario A
    tA, tB, tC = S[1], S[2], S[3]
    els.append(Sprite(ic2("bolt", 90, RED), X + 120, 490, tA + 0.5, "pop", t1=tB - 0.2)); sfx.append((tA + 0.5, "alert"))
    els.append(pulse_el([(X, 290), (X, 380), (X, 520)], tA + 0.8, tA + 3.0, RED, 0.7, 14))
    blown, bp2 = box(200, 80, "BLOWN", 26, fill=(120, 30, 34), border=RED)
    els.append(Sprite(blown, X - 100, 340, tA + 3.0, "pop", 0.25, t1=tB - 0.2, pad=bp2)); sfx.append((tA + 3.0, "clunk"))
    # scenario B
    els.append(Sprite(ic2("bolt", 80, RED), X + 120, 770, tB + 0.4, "pop", t1=tC - 0.2)); sfx.append((tB + 0.4, "alert"))
    els.append(pulse_el([(X, 830), (X, 620)], tB + 0.6, tC, RED, 0.8, 12))
    els.append(pulse_el([(X, 470), (X, 290)], tB + 1.4, tC, (255, 160, 160), 0.8, 5))
    els.append(Sprite(pill("÷ ~100", 26, fg=TXT, bg=C["panel2"]), X + 110, 420, tB + 1.6, "pop", t1=tC - 0.2))
    els.append(Sprite(pill("fuse holds", 24, bg=GR), X - 330, 360, tB + 3.0, "pop", t1=tC - 0.2))
    els.append(highlight_el((X - 86, 684, X + 86, 766), tC + 0.3, T, AMB, 12, 5))
    cards = [(tA, RED, [("Fault INSIDE the VT", RED, 30, "Bold"), ("Winding or secondary bushing → fuse blows → VT isolated. System does NOT trip.", TXT, 27, "Medium")]),
             (tB, AMB, [("Fault on the SECONDARY circuit", AMB, 30, "Bold"), ("Reflected current ~100× smaller → fuse does NOT blow", TXT, 27, "Medium")]),
             (tC, CY, [("So: MCB on the secondary side", CY, 30, "Bold"), ("But prone to tampering & nuisance tripping → incorrect energy readings", TXT, 27, "Medium")])]
    for k, (t0, col, lines) in enumerate(cards):
        im, pad = eq_card(lines, 760, 200, col)
        els.append(Sprite(im, 1040, 250 + k * 235, t0 + 0.3, "left", pad=pad)); sfx.append((t0 + 0.3, "tick"))
    return els, sfx


def s_recap4(sc, S, Dd, T):
    els = header(sc, S); sfx = []
    rows = ["Instrument transformers scale down, isolate & standardize",
            "CT = series device, driven by the load · never open-circuit the secondary",
            "5P20 = 5% composite error at 20 × rated current · check knee point vs burden & leads",
            "VT = parallel device · star-connected · 110 V secondary · 3.15 A primary fuse"]
    for i, r in enumerate(rows):
        im, pad = rounded(1680, 140, 18, fill=C["panel"], border=None)
        d = ImageDraw.Draw(im); d.rectangle([pad, pad, pad + 8, pad + 139], fill=rgba(AMB))
        im.alpha_composite(icon("check", 46, GR), (pad + 40, pad + 47))
        t = text_img(r, 34, "SemiBold", maxw=1500); im.alpha_composite(t, (pad + 116, pad + (140 - t.height) // 2))
        els.append(Sprite(im, 120, 260 + i * 175, S[i + 1], "left", pad=pad)); sfx.append((S[i + 1], "tick"))
    return els, sfx


def s_end4(sc, S, Dd, T):
    els = []
    els.append(Sprite(pill("UP NEXT", 24), W / 2, 330, 0.2, "up", anchor="tc"))
    els.append(Sprite(text_img("Chapter 5  ·  DC System", 72, "Bold"), W / 2, 400, 0.4, "up", 0.7, anchor="tc"))
    els.append(Sprite(text_img("Thank you for watching", 40, "Medium", SUB), W / 2, 560, 2.0, "up", anchor="tc"))
    els.append(Sprite(text_img("Distribution Protection Guidebook", 28, "SemiBold", DIM), W / 2, 900, 0.8, "up", anchor="tc"))
    return els, [(0.2, "chime")]


BUILD = dict(title4=s_title4, chapter=s_chapter, problem=s_problem, it_functions=s_it_functions, turns=s_turns, equiv=s_equiv,
             ct_series=s_ct_series, ct_open=s_ct_open, ct_types=s_ct_types, knee=s_knee, compare=s_compare, decode=s_decode,
             sizing=s_sizing, leads=s_leads, vt=s_vt, vt_uses=s_vt_uses, vt_share=s_vt_share, vt_fuse=s_vt_fuse,
             recap4=s_recap4, end4=s_end4)

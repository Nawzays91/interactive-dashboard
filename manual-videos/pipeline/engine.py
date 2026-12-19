"""Tiny 2D animation engine: sprites + dynamic elements composited with PIL."""
import math
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1920, 1080, 30
FONT_DIR = "/usr/share/fonts/opentype/inter/"

C = dict(
    bg1=(8, 20, 38), bg2=(14, 34, 62), panel=(18, 38, 68), panel2=(23, 48, 84),
    border=(44, 74, 118), text=(236, 242, 250), sub=(156, 176, 204), dim=(100, 122, 152),
    amber=(246, 185, 30), cyan=(64, 196, 236), red=(239, 88, 88), green=(72, 204, 140),
)


@lru_cache(None)
def F(size, weight="Regular"):
    return ImageFont.truetype(f"{FONT_DIR}Inter-{weight}.otf", size)


def ease(p):
    p = min(1.0, max(0.0, p))
    return 1 - (1 - p) ** 3


def ease_io(p):
    p = min(1.0, max(0.0, p))
    return 3 * p * p - 2 * p * p * p


def rgba(c, a=255):
    return (c[0], c[1], c[2], int(a))


# ---------------------------------------------------------------- sprite builders
def wrap(text, font, maxw):
    lines = []
    for para in text.split("\n"):
        words, cur = para.split(" "), ""
        for w in words:
            t = (cur + " " + w).strip()
            if font.getlength(t) <= maxw or not cur:
                cur = t
            else:
                lines.append(cur); cur = w
        lines.append(cur)
    return lines


def text_img(text, size, weight="Regular", color=C["text"], maxw=None, lh=1.3, align="left"):
    f = F(size, weight)
    lines = wrap(text, f, maxw) if maxw else text.split("\n")
    asc, desc = f.getmetrics()
    lhp = int(size * lh)
    w = int(max(f.getlength(l) for l in lines)) + 4
    h = lhp * (len(lines) - 1) + asc + desc + 4
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        x = 0
        if align == "center":
            x = (w - f.getlength(l)) / 2
        d.text((x, i * lhp), l, font=f, fill=rgba(color))
    return im


def rounded(w, h, r=18, fill=C["panel"], border=C["border"], bw=2, shadow=True):
    pad = 24 if shadow else 0
    im = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle([pad, pad + 8, pad + w, pad + h + 8], r, fill=(0, 0, 0, 110))
        im = sh.filter(ImageFilter.GaussianBlur(12))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([pad, pad, pad + w - 1, pad + h - 1], r, fill=rgba(fill) if fill else None,
                        outline=rgba(border) if border else None, width=bw)
    return im, pad


def photo(path, maxw, maxh, r=14, crop=None):
    src = Image.open(path).convert("RGB")
    if crop:
        x0, y0, x1, y1 = crop
        src = src.crop((int(x0 * src.width), int(y0 * src.height), int(x1 * src.width), int(y1 * src.height)))
    s = min(maxw / src.width, maxh / src.height)
    src = src.resize((int(src.width * s), int(src.height * s)), Image.LANCZOS)
    w, h = src.size
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], r, fill=255)
    base, pad = rounded(w, h, r, fill=(0, 0, 0), border=None)
    base.paste(src, (pad, pad), mask)
    ImageDraw.Draw(base).rounded_rectangle([pad, pad, pad + w - 1, pad + h - 1], r, outline=rgba(C["border"]), width=2)
    return base, pad


def icon(name, size=96, color=C["amber"], width=6):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = rgba(color); s = size
    if name == "detect":
        d.ellipse([s * .12, s * .12, s * .64, s * .64], outline=c, width=width)
        d.line([s * .58, s * .58, s * .88, s * .88], fill=c, width=width + 4)
    elif name == "isolate":
        d.line([s * .05, s * .7, s * .3, s * .7], fill=c, width=width)
        d.line([s * .7, s * .7, s * .95, s * .7], fill=c, width=width)
        d.ellipse([s * .26, s * .65, s * .36, s * .75], fill=c)
        d.ellipse([s * .64, s * .65, s * .74, s * .75], outline=c, width=width - 2)
        d.line([s * .31, s * .7, s * .68, s * .3], fill=c, width=width)
    elif name == "restore":
        d.ellipse([s * .08, s * .08, s * .92, s * .92], outline=c, width=width)
        d.line([s * .28, s * .52, s * .44, s * .68, s * .74, s * .34], fill=c, width=width + 2, joint="curve")
    elif name == "shield":
        d.polygon([(s * .5, s * .06), (s * .88, s * .2), (s * .82, s * .6), (s * .5, s * .94), (s * .18, s * .6), (s * .12, s * .2)], outline=c, width=width)
        d.line([s * .32, s * .5, s * .46, s * .64, s * .7, s * .36], fill=c, width=width)
    elif name == "cost":
        d.ellipse([s * .08, s * .08, s * .92, s * .92], outline=c, width=width)
        f = F(int(s * .5), "Bold"); d.text((s * .5, s * .52), "$", font=f, fill=c, anchor="mm")
    elif name == "person":
        d.ellipse([s * .34, s * .08, s * .66, s * .4], outline=c, width=width)
        d.arc([s * .14, s * .48, s * .86, s * 1.2], 180, 360, fill=c, width=width)
        d.line([s * .14, s * .84, s * .86, s * .84], fill=c, width=width)
    elif name == "battery":
        d.rounded_rectangle([s * .1, s * .25, s * .82, s * .8], 8, outline=c, width=width)
        d.rectangle([s * .82, s * .42, s * .92, s * .63], fill=c)
        f = F(int(s * .22), "Bold"); d.text((s * .46, s * .53), "DC", font=f, fill=c, anchor="mm")
    elif name == "check":
        d.ellipse([0, 0, s - 1, s - 1], fill=c)
        d.line([s * .26, s * .52, s * .43, s * .69, s * .75, s * .33], fill=rgba(C["bg1"]), width=max(3, width - 1), joint="curve")
    elif name == "warn":
        d.polygon([(s * .5, s * .06), (s * .95, s * .9), (s * .05, s * .9)], outline=c, width=width)
        f = F(int(s * .45), "Bold"); d.text((s * .5, s * .6), "!", font=f, fill=c, anchor="mm")
    elif name == "laptop":
        d.rounded_rectangle([s * .16, s * .12, s * .84, s * .62], 6, fill=rgba(C["panel2"]), outline=c, width=width)
        for k in range(4):
            d.line([s * .24, s * (.22 + k * .09), s * (.24 + [.4, .3, .45, .22][k]), s * (.22 + k * .09)], fill=rgba(color, 150), width=max(2, width // 2))
        d.polygon([(s * .04, s * .72), (s * .96, s * .72), (s * .9, s * .84), (s * .1, s * .84)], fill=c)
    return im


def pill(text, size=24, fg=C["bg1"], bg=C["amber"], weight="Bold", padx=18, pady=8):
    t = text_img(text, size, weight, fg)
    w, h = t.width + padx * 2, size + pady * 2 + 4
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle([0, 0, w - 1, h - 1], h // 2, fill=rgba(bg))
    im.alpha_composite(t, (padx, (h - t.height) // 2 + 1))
    return im


# ---------------------------------------------------------------- elements
def comp(fr, img, xy):
    fr.paste(img, (int(xy[0]), int(xy[1])), img)


def faded(img, a):
    if a >= 0.999:
        return img
    im = img.copy()
    im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
    return im


class Sprite:
    """Static image that animates in at t0 (and optionally out at t1)."""

    def __init__(self, img, x, y, t0=0.0, anim="up", dur=0.55, t1=None, anchor="tl", pad=0):
        self.img, self.t0, self.anim, self.dur, self.t1 = img, t0, anim, dur, t1
        x -= pad; y -= pad
        if anchor == "c":
            x -= img.width / 2 - pad; y -= img.height / 2 - pad
        elif anchor == "tc":
            x -= img.width / 2 - pad
        self.x, self.y = x, y

    def draw(self, fr, t, ga):
        p = ease((t - self.t0) / self.dur) if self.dur > 0 else float(t >= self.t0)
        if p <= 0:
            return
        a = p
        if self.t1 is not None:
            a *= 1 - ease((t - self.t1) / 0.35)
            if a <= 0:
                return
        a *= ga
        img, x, y = self.img, self.x, self.y
        if self.anim == "up":
            y += (1 - p) * 36
        elif self.anim == "down":
            y -= (1 - p) * 36
        elif self.anim == "left":
            x -= (1 - p) * 70
        elif self.anim == "right":
            x += (1 - p) * 70
        elif self.anim == "pop" and p < 1:
            s = 0.82 + 0.18 * p
            img = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.BILINEAR)
            x += (self.img.width - img.width) / 2; y += (self.img.height - img.height) / 2
        comp(fr, faded(img, a), (x, y))


class Func:
    """Dynamic element drawn by a callback f(draw_layer, t, alpha)."""

    def __init__(self, f, t0=0.0):
        self.f, self.t0 = f, t0

    def draw(self, fr, t, ga):
        if t >= self.t0:
            self.f(fr, t, ga)


def poly_point(pts, p):
    segs = [(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    L = [math.dist(a, b) for a, b in segs]
    tot = sum(L); target = p * tot
    for (a, b), l in zip(segs, L):
        if target <= l or l == L[-1]:
            q = 0 if l == 0 else min(1, target / l)
            return (a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q), segs.index((a, b))
        target -= l
    return pts[-1], len(segs) - 1


def path_el(pts, t0, dur=0.6, color=C["sub"], width=4, arrow=True):
    def f(fr, t, ga):
        p = ease((t - t0) / dur)
        if p <= 0:
            return
        end, k = poly_point(pts, p)
        d = ImageDraw.Draw(fr, "RGBA")
        col = rgba(color, 255 * ga)
        d.line(pts[:k + 1] + [end], fill=col, width=width, joint="curve")
        if arrow and p > 0.98:
            a, b = pts[-2], pts[-1]
            ang = math.atan2(b[1] - a[1], b[0] - a[0]); L = 18
            d.polygon([b, (b[0] - L * math.cos(ang - 0.45), b[1] - L * math.sin(ang - 0.45)),
                       (b[0] - L * math.cos(ang + 0.45), b[1] - L * math.sin(ang + 0.45))], fill=col)
    return Func(f, t0)


def pulse_el(pts, t0, t1, color=C["amber"], period=1.2, r=11):
    glow = Image.new("RGBA", (r * 6, r * 6), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([r * 1.5, r * 1.5, r * 4.5, r * 4.5], fill=rgba(color, 150))
    glow = glow.filter(ImageFilter.GaussianBlur(r * .7))
    ImageDraw.Draw(glow).ellipse([r * 2.2, r * 2.2, r * 3.8, r * 3.8], fill=(255, 255, 255, 255))

    def f(fr, t, ga):
        if t > t1:
            return
        p = ((t - t0) % period) / period
        (x, y), _ = poly_point(pts, ease_io(p))
        comp(fr, faded(glow, ga), (x - r * 3, y - r * 3))
    return Func(f, t0)


def dashed_rect(d, box, color, width=2, dash=14, gap=9):
    x0, y0, x1, y1 = box
    for (ax, ay, bx, by) in [(x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)]:
        L = math.dist((ax, ay), (bx, by)); n = 0.0
        while n < L:
            e = min(L, n + dash)
            d.line([ax + (bx - ax) * n / L, ay + (by - ay) * n / L, ax + (bx - ax) * e / L, ay + (by - ay) * e / L], fill=color, width=width)
            n = e + gap


def highlight_el(box, t0, t1, color=C["amber"], r=18, width=4):
    """Glowing outline around box between t0 and t1."""
    x0, y0, x1, y1 = box

    def f(fr, t, ga):
        a = ease((t - t0) / 0.3) * (1 - ease((t - t1) / 0.3)) * ga
        if a <= 0:
            return
        d = ImageDraw.Draw(fr, "RGBA")
        d.rounded_rectangle([x0, y0, x1, y1], r, outline=rgba(color, 255 * a), width=width)
    return Func(f, t0)

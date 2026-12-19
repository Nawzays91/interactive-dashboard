import math, os
from PIL import Image, ImageDraw
from engine import *

IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "pdf", "img")
def P(n): return os.path.join(IMG, n)


def header(sc, S):
    """Section tag + title + growing underline."""
    els = []
    tag = pill(sc["tag"].upper(), 22, bg=C["amber"]) if sc.get("tag") else None
    x = 120
    if tag:
        els.append(Sprite(tag, x, 128, 0.05, "left", 0.5)); x += tag.width + 22
    els.append(Sprite(text_img(sc["title"], 50, "Bold"), x, 118, 0.12, "left", 0.55))

    def line(fr, t, ga):
        p = ease((t - 0.3) / 0.8)
        ImageDraw.Draw(fr, "RGBA").rectangle([120, 196, 120 + 160 * p, 200], fill=rgba(C["amber"], 255 * ga))
    els.append(Func(line))
    return els


def card(w, h, ic=None, label=None, title=None, body=None, accent=C["amber"], center=True, tsize=34, bsize=26):
    im, pad = rounded(w, h, 22, fill=C["panel"], border=C["border"])
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([pad, pad, pad + w - 1, pad + 8], 4, fill=rgba(accent))
    y = pad + 40
    def put(img, yy):
        x = pad + (w - img.width) // 2 if center else pad + 36
        im.alpha_composite(img, (int(x), int(yy)))
    if ic:
        ii = icon(ic, 104, accent); put(ii, y); y += 104 + 26
    if label:
        t = text_img(label, 24, "Bold", accent); put(t, y); y += t.height + 8
    if title:
        t = text_img(title, tsize, "Bold", C["text"], maxw=w - 70, align="center" if center else "left", lh=1.2); put(t, y); y += t.height + 14
    if body:
        t = text_img(body, bsize, "Regular", C["sub"], maxw=w - 70, align="center" if center else "left"); put(t, y)
    return im, pad


def box(w, h, label, size=30, fill=C["panel2"], border=C["border"], color=C["text"]):
    im, pad = rounded(w, h, 14, fill=fill, border=border, shadow=True)
    t = text_img(label, size, "SemiBold", color, maxw=w - 30, align="center", lh=1.15)
    im.alpha_composite(t, (pad + (w - t.width) // 2, pad + (h - t.height) // 2))
    return im, pad


def bullet_row(text, size=34, maxw=1000, ic="check", color=C["green"], tcol=C["text"], isz=40):
    t = text_img(text, size, "Medium", tcol, maxw=maxw)
    h = max(isz, t.height)
    im = Image.new("RGBA", (isz + 26 + t.width, h), (0, 0, 0, 0))
    im.alpha_composite(icon(ic, isz, color, 5), (0, 2))
    im.alpha_composite(t, (isz + 26, 0))
    return im


def stagger_sfx(times, name="tick"):
    return [(t, name) for t in times]


# =================================================================== scenes
def s_title(sc, S, D, T):
    els, sfx = [], [(0.2, "chime")]

    def wave(fr, t, ga):
        d = ImageDraw.Draw(fr, "RGBA")
        for k, (amp, col, ph) in enumerate([(60, C["cyan"], 0), (40, C["amber"], 1.7)]):
            pts = [(x, 820 + amp * math.sin(x / 140 + t * 1.4 + ph) * math.sin(x / 900 + 0.3)) for x in range(0, W + 20, 20)]
            d.line(pts, fill=rgba(col, 70 * ga * ease(t / 1.5)), width=3, joint="curve")
    els.append(Func(wave))
    els.append(Sprite(pill("VIDEO SERIES", 22), W / 2, 290, 0.2, "up", anchor="tc"))
    els.append(Sprite(text_img("Distribution Protection Guidebook", 86, "Bold"), W / 2, 350, 0.35, "up", 0.7, anchor="tc"))

    def ul(fr, t, ga):
        p = ease((t - 0.8) / 0.9); w = 260 * p
        ImageDraw.Draw(fr, "RGBA").rectangle([W / 2 - w, 480, W / 2 + w, 484], fill=rgba(C["amber"], 255 * ga))
    els.append(Func(ul))
    for i, (n, name) in enumerate([("Chapter 2", "Principles of Protection System"), ("Chapter 3", "Protection Relays")]):
        a = text_img(n + "  ·  ", 44, "SemiBold", C["amber"]); b = text_img(name, 44, "SemiBold")
        im = Image.new("RGBA", (a.width + b.width, max(a.height, b.height)), (0, 0, 0, 0))
        im.alpha_composite(a, (0, 0)); im.alpha_composite(b, (a.width, 0))
        els.append(Sprite(im, W / 2, 560 + i * 80, S[i + 1], "up", anchor="tc")); sfx.append((S[i + 1], "tick"))
    return els, sfx


def s_chapter(sc, S, D, T):
    els = []
    els.append(Sprite(text_img("CHAPTER", 34, "Bold", C["sub"]), 128, 300, 0.1, "left"))
    els.append(Sprite(text_img(sc["num"], 300, "Black", C["amber"], lh=1.0), 110, 330, 0.2, "left", 0.7))
    els.append(Sprite(text_img(sc["title"], 84, "Bold", maxw=1600, lh=1.15), 120, 690, 0.45, "up", 0.7))

    def ln(fr, t, ga):
        p = ease((t - 0.6) / 1.0)
        ImageDraw.Draw(fr, "RGBA").rectangle([120, 660, 120 + 900 * p, 664], fill=rgba(C["amber"], 255 * ga))
    els.append(Func(ln))
    return els, [(0.15, "chime")]


def s_flow(sc, S, D, T):
    els = header(sc, S); sfx = []
    q, pad = rounded(1680, 130, 18, fill=C["panel"], border=None)
    ImageDraw.Draw(q).rectangle([pad, pad, pad + 8, pad + 129], fill=rgba(C["cyan"]))
    t = text_img("A branch of electrical power engineering concerned with the design and operation of primary equipment.", 34, "Medium", maxw=1560)
    q.alpha_composite(t, (pad + 50, pad + (130 - t.height) // 2))
    els.append(Sprite(q, 120, 250, S[0] + 0.2, "up", pad=pad))
    steps = [("detect", "01  DETECT", "Abnormal conditions", "Senses abnormal power system conditions"),
             ("isolate", "02  ISOLATE", "Remove & isolate", "Rapidly removes and selectively isolates them from service"),
             ("restore", "03  RESTORE", "Return to normal", "Returns the affected system to its normal state")]
    xs = [120, 730, 1340]
    for i, (ic, lab, ti, bo) in enumerate(steps):
        im, pad = card(460, 470, ic, lab, ti, bo, accent=[C["cyan"], C["amber"], C["green"]][i])
        els.append(Sprite(im, xs[i], 460, S[i + 1], "up", pad=pad)); sfx.append((S[i + 1], "tick"))
        if i < 2:
            els.append(path_el([(xs[i] + 475, 695), (xs[i + 1] - 15, 695)], S[i + 2] - 0.3, 0.4, C["sub"], 5))
    return els, sfx


def s_functions(sc, S, D, T):
    els = header(sc, S); sfx = []
    items = [("shield", "FUNCTION 1", "Safeguard the system", "Safeguard the entire system to maintain continuity of supply"),
             ("cost", "FUNCTION 2", "Minimize damage", "Minimize damage and repair costs where it senses a fault"),
             ("person", "FUNCTION 3", "Ensure safety", "Ensure the safety of personnel")]
    for i, (ic, lab, ti, bo) in enumerate(items):
        im, pad = card(520, 560, ic, lab, ti, bo, tsize=40, bsize=28)
        els.append(Sprite(im, 120 + i * 580, 300, S[i + 1], "up", pad=pad)); sfx.append((S[i + 1], "tick"))
    return els, sfx


def s_requirements(sc, S, D, T):
    els = header(sc, S); sfx = []
    items = [("Selective", "Disconnection restricted to the minimum necessary to isolate the fault"),
             ("Sensitive", "Operates even under minimum fault conditions"),
             ("Stable", "Remains inoperative under specified conditions, e.g. system disturbance, through fault"),
             ("Speed", "Fast operation to clear the fault and minimise damage to components"),
             ("Simple", "Minimal hardware and software logic to perform its function"),
             ("Economical", "Cost matches the intended function and power system risk assessment")]
    w, h = 530, 330
    for i, (ti, bo) in enumerate(items):
        x, y = 120 + (i % 3) * 575, 260 + (i // 3) * 370
        im, pad = rounded(w, h, 20, fill=C["panel"], border=C["border"])
        d = ImageDraw.Draw(im)
        d.ellipse([pad + 34, pad + 34, pad + 98, pad + 98], fill=rgba(C["amber"]))
        d.text((pad + 66, pad + 66), "abcdef"[i], font=F(36, "Bold"), fill=rgba(C["bg1"]), anchor="mm")
        im.alpha_composite(text_img(ti, 42, "Bold"), (pad + 120, pad + 42))
        im.alpha_composite(text_img(bo, 28, "Regular", C["sub"], maxw=w - 70), (pad + 34, pad + 130))
        t0 = S[i + 1]
        els.append(Sprite(im, x, y, t0, "pop", 0.45, pad=pad)); sfx.append((t0, "tick"))
        els.append(highlight_el((x - 4, y - 4, x + w + 4, y + h + 4), t0 + 0.2, t0 + D[i + 1] + 0.25, r=22))
    return els, sfx


def s_fig21(sc, S, D, T):
    els = header(sc, S); sfx = []
    cap = text_img("Based on Figure 2.1 — Fault Isolation System", 24, "Regular", C["dim"])
    els.append(Sprite(cap, 1800 - cap.width, 140, 0.4, "up"))
    G = lambda box, label, t0: els.append(group_el(box, label, t0))

    def group_el(bx, label, t0):
        lab = text_img(label, 26, "SemiBold", C["sub"])
        def f(fr, t, ga):
            a = ease((t - t0) / 0.5) * ga
            if a <= 0: return
            d = ImageDraw.Draw(fr, "RGBA"); dashed_rect(d, bx, rgba(C["sub"], 200 * a), 3)
            comp(fr, faded(lab, a), (bx[0] + 16, bx[1] - 40))
        return Func(f, t0)

    def B(x, y, w, h, label, t0, **kw):
        im, pad = box(w, h, label, **kw)
        els.append(Sprite(im, x, y, t0, "pop", 0.45, pad=pad))

    t1, t2, t3, t4, t5, t6 = S[1], S[2], S[3], S[4], S[5], S[6]
    # CT / VT
    B(220, 400, 160, 110, "CT", t1); B(220, 640, 160, 110, "VT", t1 + 0.25)
    sfx += [(t1, "tick"), (t1 + 0.25, "tick")]
    els.append(path_el([(110, 455), (218, 455)], t1, 0.4)); els.append(path_el([(110, 695), (218, 695)], t1 + 0.25, 0.4))
    els.append(path_el([(382, 455), (528, 455)], t1 + 0.6, 0.4)); els.append(path_el([(382, 695), (528, 695)], t1 + 0.8, 0.4))
    # Protection system
    G((460, 330, 870, 810), "Protection System", t2)
    B(530, 400, 270, 340, "Protection Relay", t2, size=34); sfx.append((t2, "tick"))
    # Circuit breaker
    G((990, 330, 1720, 640), "Circuit Breaker", t3)
    B(1050, 400, 250, 180, "Trip Coil", t3); B(1410, 400, 270, 180, "CB Mechanism", t3 + 0.3)
    sfx += [(t3, "tick"), (t3 + 0.3, "tick")]
    els.append(path_el([(802, 490), (1048, 490)], t3 + 0.2, 0.5))
    els.append(path_el([(1302, 490), (1408, 490)], t3 + 0.5, 0.4))
    # DC system
    B(560, 880, 720, 90, "DC System", t4, size=32, border=C["cyan"]); sfx.append((t4, "tick"))
    els.append(path_el([(665, 878), (665, 742)], t4 + 0.2, 0.4, C["cyan"]))
    els.append(path_el([(1175, 878), (1175, 582)], t4 + 0.2, 0.5, C["cyan"]))
    leg = text_img("CT – Current Transformer\nVT – Voltage / Potential Transformer\nCB – Circuit Breaker", 24, "Regular", C["sub"], lh=1.45)
    els.append(Sprite(leg, 1360, 820, t4 + 0.4, "up"))
    # Operation
    els.append(Sprite(pill("FAULT", 24, fg=C["text"], bg=C["red"]), 60, 560, t5, "pop")); sfx.append((t5, "alert"))
    els.append(pulse_el([(110, 455), (530, 455)], t5 + 0.3, t6, C["red"], 1.1))
    els.append(pulse_el([(110, 695), (530, 695)], t5 + 0.5, t6, C["red"], 1.1))
    els.append(highlight_el((526, 396, 804, 744), t5 + 0.8, T, C["amber"], 16, 5))
    els.append(Sprite(pill("CONTACTS CLOSE", 22), 925, 515, t5 + D[5] * 0.75, "pop", anchor="tc"))
    els.append(pulse_el([(800, 490), (1050, 490), (1300, 490), (1410, 490)], t6 + 0.3, t6 + D[6] * 0.62, C["amber"], 1.3))
    els.append(highlight_el((1046, 396, 1304, 584), t6 + 1.0, T, C["amber"], 16, 5))
    topen = t6 + D[6] * 0.62
    im, pad = box(270, 180, "CB OPEN", 36, fill=(120, 30, 34), border=C["red"])
    els.append(Sprite(im, 1410, 400, topen, "pop", 0.3, pad=pad)); sfx.append((topen, "clunk"))
    els.append(Sprite(pill("FAULT ISOLATED", 24, bg=C["green"]), 1545, 660, topen + 0.5, "pop", anchor="tc"))
    return els, sfx


def keynote_panel(x, y, w, h, label="KEY NOTE"):
    im, pad = rounded(w, h, 24, fill=(36, 34, 30), border=C["amber"], bw=3)
    p = pill(label, 22)
    im.alpha_composite(p, (pad + 40, pad + 36))
    return im, pad


def s_keynote_dc(sc, S, D, T):
    els = header(sc, S); sfx = []
    im, pad = keynote_panel(120, 260, 1160, 700, "IMPORTANT")
    els.append(Sprite(im, 120, 260, S[0], "up", pad=pad))
    rows = ["Protection needs an uninterrupted and independent power source",
            "DC is preferred over AC — more reliable and immune to disturbances and surges",
            "DC powers up the protection relays and the CB auxiliaries"]
    for i, r in enumerate(rows):
        els.append(Sprite(bullet_row(r, 36, 960, "check", C["amber"]), 170, 400 + i * 180, S[i + 1], "left"))
        sfx.append((S[i + 1], "tick"))
    els.append(Sprite(icon("battery", 340, C["cyan"], 10), 1400, 380, S[0] + 0.2, "pop"))
    for i, (tx, t0) in enumerate([("Uninterrupted", S[1]), ("Independent", S[1] + 0.4)]):
        els.append(Sprite(pill(tx, 26, fg=C["text"], bg=C["panel2"]), 1570, 760 + i * 70, t0 + 1.0, "up", anchor="tc"))
    return els, sfx


def s_relay_def(sc, S, D, T):
    els = header(sc, S); sfx = []
    st = text_img("Detect and respond to faults, and initiate control action — minimal interruption, minimal damage to primary equipment.", 32, "Medium", C["sub"], maxw=1680)
    els.append(Sprite(st, 120, 240, S[0] + 0.2, "up"))
    t1, t2, t3 = S[1], S[2], S[3]
    for i, (n, sym) in enumerate([("Current", "I"), ("Voltage", "V"), ("Frequency", "f")]):
        p = pill(f"{n}   {sym}", 28, fg=C["text"], bg=C["panel2"], padx=24, pady=12)
        y = 420 + i * 110
        els.append(Sprite(p, 120, y, t1 + 0.9 * i, "left")); sfx.append((t1 + 0.9 * i, "tick"))
        els.append(path_el([(120 + p.width + 10, y + p.height / 2), (518, y + p.height / 2)], t1 + 0.9 * i + 0.2, 0.4))
    im, pad = box(280, 360, "Protection Relay", 34)
    els.append(Sprite(im, 520, 380, S[0] + 0.5, "pop", pad=pad))
    els.append(path_el([(802, 560), (930, 560)], t2, 0.4))
    cx, cy, R = 1170, 640, 210
    tout = t2 + 2.0

    def gauge(fr, t, ga):
        a = ease((t - t2) / 0.5) * ga
        if a <= 0: return
        d = ImageDraw.Draw(fr, "RGBA")
        bb = [cx - R, cy - R, cx + R, cy + R]
        d.arc(bb, 180, 360, fill=rgba(C["border"], 255 * a), width=26)
        d.arc(bb, 205, 300, fill=rgba(C["green"], 255 * a), width=26)
        d.arc(bb, 302, 360, fill=rgba(C["red"], 200 * a), width=26)
        if t < tout:
            ang = 250 + 14 * math.sin(t * 2.6)
        else:
            ang = 250 + 14 * math.sin(tout * 2.6) + (338 - 250 - 14 * math.sin(tout * 2.6)) * ease((t - tout) / 0.7) + 1.5 * math.sin(t * 20) * ease((t - tout) / 0.7)
        r = math.radians(ang)
        d.line([cx, cy, cx + (R - 40) * math.cos(r), cy + (R - 40) * math.sin(r)], fill=rgba(C["text"], 255 * a), width=7)
        d.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill=rgba(C["text"], 255 * a))
    els.append(Func(gauge, t2))
    els.append(Sprite(text_img("Preset range", 26, "SemiBold", C["green"]), cx, cy + 30, t2 + 0.5, "up", anchor="tc"))
    els.append(path_el([(cx + R + 30, 560), (1470, 560)], tout + 0.6, 0.4, C["red"]))
    im, pad = box(320, 160, "Alarm  /  Trip signal to CB", 30, fill=(110, 30, 34), border=C["red"])
    els.append(Sprite(im, 1480, 480, tout + 0.9, "pop", pad=pad)); sfx.append((tout + 0.9, "alert"))
    chips = ["Short circuit", "Open circuit", "Overloading", "Reverse power flow"]
    x = 120
    for i, c in enumerate(chips):
        p = pill(c, 28, fg=C["text"], bg=(90, 36, 40), padx=26, pady=12)
        tt = t3 + 1.6 + i * 0.75
        els.append(Sprite(p, x, 880, tt, "up")); sfx.append((tt, "tick")); x += p.width + 24
    els.append(Sprite(text_img("Responds to:", 26, "SemiBold", C["sub"]), 120, 836, t3 + 0.6, "up"))
    return els, sfx


def s_scheme(sc, S, D, T):
    els = header(sc, S); sfx = []
    cx, cy = 960, 600
    c = Image.new("RGBA", (300, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.ellipse([4, 4, 296, 296], fill=rgba(C["amber"]))
    t = text_img("Protection\nRelay", 40, "Bold", C["bg1"], align="center", lh=1.15)
    c.alpha_composite(t, ((300 - t.width) // 2, (300 - t.height) // 2))
    chips = ["CT", "VT", "Time-delay relays", "Auxiliary relays", "DC secondary circuits", "Trip circuits", "Auxiliary wiring", "Fascia", "Tripping relays"]
    t0, span = S[0] + 2.6, D[0] - 7.5
    for i, ch in enumerate(chips):
        ang = -math.pi / 2 + 2 * math.pi * i / len(chips)
        x, y = cx + 640 * math.cos(ang), cy + 300 * math.sin(ang)
        tt = t0 + span * i / (len(chips) - 1)
        els.append(path_el([(cx + 150 * math.cos(ang), cy + 150 * math.sin(ang)), (x - 60 * math.cos(ang), y - 30 * math.sin(ang))], tt - 0.2, 0.4, C["border"], 3, arrow=False))
        els.append(Sprite(pill(ch, 28, fg=C["text"], bg=C["panel2"], padx=24, pady=12), x, y, tt, "pop", anchor="c")); sfx.append((tt, "tick"))
    els.append(Sprite(c, cx, cy, S[0] + 0.3, "pop", 0.6, anchor="c"))
    tf = S[0] + D[0] - 3.2
    els.append(Sprite(pill("=  PROTECTION SCHEME", 30, padx=28, pady=12), cx, 975, tf, "up", anchor="tc")); sfx.append((tf, "chime_soft"))
    return els, sfx


def s_types(sc, S, D, T):
    els = header(sc, S); sfx = []
    xs = [300, 740, 1180, 1620]; y = 560
    names = ["Electromechanical", "Electronic / Static", "Numerical", "IED"]
    desc = ["Coil, disk & contacts", "Transistor based", "Microprocessor based", "Protection + control"]
    cols = [C["sub"], C["cyan"], C["green"], C["amber"]]

    def line(fr, t, ga):
        d = ImageDraw.Draw(fr, "RGBA")
        x_end = 200
        for i in range(4):
            x_end = max(x_end, 200 + (xs[i] - 200) * ease((t - S[i + 1] + 0.4) / 0.5) if t > S[i + 1] - 0.4 else x_end)
        if t > S[4] + 0.5:
            x_end = xs[3] + (1760 - xs[3]) * ease((t - S[4] - 0.5) / 0.6)
        d.rectangle([200, y - 3, x_end, y + 3], fill=rgba(C["border"], 255 * ga))
    els.append(Func(line, 0))
    for i in range(4):
        n = Image.new("RGBA", (110, 110), (0, 0, 0, 0)); d = ImageDraw.Draw(n)
        d.ellipse([4, 4, 106, 106], fill=rgba(C["panel2"]), outline=rgba(cols[i]), width=6)
        d.text((55, 56), str(i + 1), font=F(44, "Bold"), fill=rgba(cols[i]), anchor="mm")
        t0 = S[i + 1]
        els.append(Sprite(n, xs[i], y, t0, "pop", 0.4, anchor="c")); sfx.append((t0, "tick"))
        els.append(Sprite(text_img(names[i], 36, "Bold", maxw=400, align="center"), xs[i], y + 80, t0 + 0.1, "up", anchor="tc"))
        els.append(Sprite(text_img(desc[i], 28, "Medium", cols[i]), xs[i], y - 130, t0 + 0.2, "down", anchor="tc"))
    els.append(Sprite(text_img("Combines protection & control functions", 26, "Regular", C["sub"], maxw=360, align="center"), xs[3], y + 135, S[4] + 2.0, "up", anchor="tc"))
    els.append(Sprite(text_img("OLDER", 22, "Bold", C["dim"]), 200, y + 260, S[1], "up"))
    o = text_img("NEWER  →", 22, "Bold", C["dim"]); els.append(Sprite(o, 1760 - o.width, y + 260, S[4], "up"))
    return els, sfx


def s_burden(sc, S, D, T):
    els = header(sc, S); sfx = []
    rows = [("Electromechanical", 5, C["amber"], "5 VA"), ("Static", 2, C["cyan"], "2 VA"), ("Numerical", 0.5, C["green"], "0.5 VA")]
    x0, L = 600, 1080
    for i, (n, v, col, lab) in enumerate(rows):
        y = 300 + i * 200; t0 = S[i + 1]
        els.append(Sprite(text_img(n, 38, "Bold"), 120, y + 28, t0, "left"))

        def bar(fr, t, ga, y=y, v=v, col=col, t0=t0):
            p = ease((t - t0) / 0.9)
            if p <= 0: return
            ImageDraw.Draw(fr, "RGBA").rounded_rectangle([x0, y, x0 + max(24, L * v / 5 * p), y + 110], 14, fill=rgba(col, 255 * ga))
        els.append(Func(bar, t0))
        lt = text_img(lab, 44, "Bold", col)
        els.append(Sprite(lt, x0 + max(24, L * v / 5) + 30, y + 26, t0 + 0.7, "left")); sfx.append((t0, "tick"))
    els.append(Sprite(text_img("Typical burden (VA) by relay technology", 26, "Regular", C["dim"]), 120, 920, S[0] + 0.5, "up"))
    return els, sfx


def s_burden_note(sc, S, D, T):
    els = header(sc, S); sfx = []
    els.append(Sprite(text_img("The effect of burden on settings depends on relay technology", 30, "Medium", C["sub"]), 120, 232, S[0] + 0.2, "left"))
    panels = [("Electromechanical relays", "warn", C["amber"],
               "Earth-fault element is generally similar to the phase elements, with similar VA consumption at setting.\n\nBut due to its lower setting, it imposes a far HIGHER burden at nominal / rated current."),
              ("Static, digital & numerical relays", "check", C["cyan"],
               "Check that the variation of input burden with current is sufficiently small.\n\nOtherwise substantial errors may occur — and the setting procedure must follow that of electromechanical relays.")]
    for i, (ti, ic, col, body) in enumerate(panels):
        x = 120 + i * 860
        im, pad = rounded(820, 540, 22, fill=C["panel"], border=col, bw=3)
        im.alpha_composite(icon(ic, 64, col, 6), (pad + 40, pad + 40))
        im.alpha_composite(text_img(ti, 36, "Bold", maxw=640), (pad + 130, pad + 50))
        im.alpha_composite(text_img(body, 31, "Regular", C["text"], maxw=740, lh=1.38), (pad + 40, pad + 170))
        els.append(Sprite(im, x, 310, S[i + 1], "up", pad=pad)); sfx.append((S[i + 1], "tick"))
    return els, sfx


def s_em(sc, S, D, T):
    els = header(sc, S); sfx = []
    rows = [("Electrical, magnetic & mechanical components", S[0] + 0.3), ("Operating coil and various contacts", S[0] + 3.0)]
    for i, (r, t0) in enumerate(rows):
        els.append(Sprite(bullet_row(r, 30, 720, "check", C["cyan"], isz=34), 120, 270 + i * 90, t0, "left")); sfx.append((t0, "tick"))
    els.append(Sprite(bullet_row("Very robust and reliable", 30, 720, "check", C["green"], isz=34), 120, 450, S[1], "left")); sfx.append((S[1], "tick"))
    im, pad = rounded(800, 330, 20, fill=(48, 26, 32), border=C["red"], bw=2)
    im.alpha_composite(text_img("LIMITATIONS", 24, "Bold", C["red"]), (pad + 36, pad + 30))
    els.append(Sprite(im, 120, 590, S[2], "up", pad=pad))
    for i, (r, t0) in enumerate([("Demagnetizing problem due to aging", S[2] + 1.6), ("Limited functionality compared to numerical relays", S[3])]):
        els.append(Sprite(bullet_row(r, 32, 640, "warn", C["red"], isz=40), 156, 680 + i * 110, t0, "left")); sfx.append((t0, "tick"))
    p1, pa = photo(P("im-022-003.png"), 420, 600); p2, pb = photo(P("im-022-002.png"), 400, 600)
    for (ph, pd, x, txt, ti, tt) in [(p1, pa, 960, "Overcurrent & Earth Fault", S[0] + 0.6, S[4] + 1.5),
                                    (p2, pb, 1420, "Standby Earth Fault (SBEF)", S[0] + 1.2, S[4] + 3.8)]:
        w, h = ph.width - 2 * pd, ph.height - 2 * pd
        els.append(Sprite(ph, x, 260, ti, "right", 0.7, pad=pd))
        els.append(Sprite(text_img(txt, 26, "SemiBold", C["amber"], maxw=w + 40, align="center"), x + w / 2, 260 + h + 24, tt, "up", anchor="tc"))
        els.append(highlight_el((x - 7, 253, x + w + 7, 267 + h), tt, tt + 2.4, C["amber"], 16, 5))
        sfx.append((tt, "tick"))
    return els, sfx


def s_fig31(sc, S, D, T):
    els = header(sc, S); sfx = []
    src = Image.open(P("im-021-001.png")).convert("RGB")
    src = src.resize((src.width * 2, src.height * 2), Image.LANCZOS)
    VX, VY, VW, VH = 120, 250, 1100, 740
    regions = [(0.0, 0.0, 0.70, 0.97), (0.03, 0.15, 0.68, 0.72), (0.2, 0.55, 0.68, 0.86), (0.0, 0.6, 0.42, 0.96), (0.12, 0.0, 0.70, 0.46)]
    asp = VW / VH

    def fit(r):
        x0, y0, x1, y1 = r[0] * src.width, r[1] * src.height, r[2] * src.width, r[3] * src.height
        w, h = x1 - x0, y1 - y0; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        if w / h < asp: w = h * asp
        else: h = w / asp
        w, h = min(w, src.width), min(h, src.height)
        cx = min(max(cx, w / 2), src.width - w / 2); cy = min(max(cy, h / 2), src.height - h / 2)
        return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    R = [fit(r) for r in regions]
    keys = [S[0]] + [S[i] for i in range(1, 5)]
    frame_im, fpad = rounded(VW, VH, 18, fill=(255, 255, 255), border=C["border"])
    els.append(Sprite(frame_im, VX, VY, 0.2, "up", pad=fpad))
    mask = Image.new("L", (VW, VH), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, VW - 1, VH - 1], 18, fill=255)

    def zoom(fr, t, ga):
        a = ease((t - 0.2) / 0.55) * ga
        if a <= 0: return
        cur = R[0]
        for i in range(1, len(R)):
            if t >= keys[i] - 0.3:
                p = ease_io((t - keys[i] + 0.3) / 1.1)
                cur = tuple(c0 + (c1 - c0) * p for c0, c1 in zip(cur, R[i]))
        view = src.crop(tuple(int(v) for v in cur)).resize((VW, VH), Image.BILINEAR).convert("RGBA")
        m = mask if a >= 0.999 else mask.point(lambda v: int(v * a))
        fr.paste(view, (VX, VY + int((1 - ease((t - 0.2) / 0.55)) * 36)), m)
    els.append(Func(zoom, 0.2))
    items = [("Coils on poles", "Current produces torque on the metal disk"),
             ("Spring", "Restraining force holds disk at rest against a stop"),
             ("Current tap", "Selects the pickup point"),
             ("Time dial", "Sets disk stop position → contact travel distance")]
    for i, (ti, bo) in enumerate(items):
        y = 260 + i * 180; t0 = S[i + 1]
        im, pad = rounded(540, 156, 16, fill=C["panel"], border=None)
        d = ImageDraw.Draw(im)
        d.ellipse([pad + 24, pad + 26, pad + 72, pad + 74], fill=rgba(C["amber"]))
        d.text((pad + 48, pad + 51), str(i + 1), font=F(28, "Bold"), fill=rgba(C["bg1"]), anchor="mm")
        im.alpha_composite(text_img(ti, 32, "Bold"), (pad + 92, pad + 26))
        im.alpha_composite(text_img(bo, 24, "Regular", C["sub"], maxw=420), (pad + 92, pad + 72))
        els.append(Sprite(im, 1262, y, t0, "left", pad=pad)); sfx.append((t0, "tick"))
        els.append(highlight_el((1258, y - 4, 1806, y + 160), t0 + 0.2, (S[i + 2] if i < 3 else T) - 0.1, C["amber"], 18, 4))
    return els, sfx


def s_static(sc, S, D, T):
    els = header(sc, S); sfx = []
    ph, pa = photo(P("im-023-004.png"), 700, 640)
    els.append(Sprite(ph, 120, 270, 0.3, "left", 0.7, pad=pa))
    els.append(Sprite(text_img("Figure 3.3 — Static relay, Overcurrent & Earth-fault", 24, "Regular", C["dim"]), 120, 270 + ph.height - 2 * pa + 20, 0.6, "up"))
    for i, tx in enumerate(["No, or few, moving parts", "Made practical by the transistor"]):
        els.append(Sprite(pill(tx, 26, fg=C["text"], bg=C["panel2"]), 920 + i * 400, 260, S[0] + 0.4 + i * 2.2, "up")); sfx.append((S[0] + 0.4 + i * 2.2, "tick"))
    els.append(Sprite(text_img("ADVANTAGES", 26, "Bold", C["amber"]), 920, 370, S[1], "up"))
    rows = ["Higher sensitivity — output contacts powered from a separate supply, not the signal circuits",
            "Eliminates or reduces contact bounce", "Fast operation & low maintenance", "Multifunctional protection characteristics"]
    ys = [430, 600, 700, 800]
    for i, r in enumerate(rows):
        els.append(Sprite(bullet_row(r, 32, 780, "check", C["green"], isz=38), 920, ys[i], S[i + 1] + 0.2, "left")); sfx.append((S[i + 1] + 0.2, "tick"))
    return els, sfx


def s_numerical(sc, S, D, T):
    els = header(sc, S); sfx = []
    els.append(Sprite(text_img("Microprocessor based  ·  the latest relays on the market", 30, "Medium", C["sub"]), 120, 225, S[0] + 0.3, "up"))
    items = [("Multi-protection functions", "OCEF, SBEF, Auto Reclose"), ("Local & remote setting", "Relay setting / configuration"),
             ("Event recording", "Stored in non-volatile memory"), ("Protection group settings", "Password protected access"),
             ("Disturbance waveform", "Oscillograph for easier fault analysis"), ("Trip Circuit Supervision (TCS)", "Early detection of faulty trip circuit"),
             ("Self-supervision (IRF)", "Early detection of relay failure"), ("CB Failure (CBF)", "Alarm, or trip upstream breaker"),
             ("Auto reclose", "For overhead line feeders")]
    w, h = 540, 200
    for i, (ti, bo) in enumerate(items):
        x, y = 120 + (i % 3) * 570, 300 + (i // 3) * 230; t0 = S[i + 1]
        im, pad = rounded(w, h, 18, fill=C["panel"], border=C["border"])
        d = ImageDraw.Draw(im)
        d.ellipse([pad + 26, pad + 30, pad + 74, pad + 78], fill=rgba(C["green"]))
        d.text((pad + 50, pad + 55), str(i + 1), font=F(26, "Bold"), fill=rgba(C["bg1"]), anchor="mm")
        im.alpha_composite(text_img(ti, 30, "Bold", maxw=w - 120, lh=1.15), (pad + 96, pad + 32))
        tb = text_img(bo, 25, "Regular", C["sub"], maxw=w - 120)
        im.alpha_composite(tb, (pad + 96, pad + h - tb.height - 30))
        els.append(Sprite(im, x, y, t0, "pop", 0.4, pad=pad)); sfx.append((t0, "tick"))
        els.append(highlight_el((x - 4, y - 4, x + w + 4, y + h + 4), t0 + 0.15, t0 + D[i + 1] + 0.25, C["green"], 20, 4))
    return els, sfx


def s_num_examples(sc, S, D, T):
    els = header(sc, S); sfx = []
    for (fn, x, mw, mh, cap, t0) in [("im-025-005.png", 120, 860, 560, "Transformer Bias Differential Relay", S[0] + 2.5),
                                    ("im-025-007.png", 1100, 700, 560, "Overcurrent Earth-fault Relay", S[1])]:
        ph, pa = photo(P(fn), mw, mh)
        pw, phh = ph.width - 2 * pa, ph.height - 2 * pa
        y = 280 + (560 - phh) / 2
        els.append(Sprite(ph, x, y, t0 - 0.4, "up", 0.7, pad=pa)); sfx.append((t0 - 0.4, "tick"))
        els.append(Sprite(text_img(cap, 32, "SemiBold", C["amber"]), x + pw / 2, 880, t0, "up", anchor="tc"))
    return els, sfx


def s_tool(sc, S, D, T):
    els = header(sc, S); sfx = []
    els.append(Sprite(icon("laptop", 300, C["cyan"], 9), 170, 300, S[0] + 0.3, "pop"))
    ph, pa = photo(P("im-025-007.png"), 300, 300)
    els.append(Sprite(ph, 1420, 290, S[0] + 0.6, "pop", pad=pa))
    for i, tx in enumerate(["Configure numerical relays", "Extract data for analysis"]):
        els.append(Sprite(pill(tx, 28, padx=24, pady=12), 960, 300 + i * 80, S[0] + 2.0 + i * 1.6, "up", anchor="tc")); sfx.append((S[0] + 2.0 + i * 1.6, "tick"))
    els.append(Sprite(text_img("Software", 30, "Bold", C["cyan"]), 320, 610, S[1] + 0.2, "up", anchor="tc"))
    cable = [(450, 520), (700, 520), (760, 560), (1160, 560), (1220, 520), (1418, 520)]
    els.append(path_el(cable, S[1] + 1.0, 1.0, C["amber"], 7, arrow=False))
    els.append(Sprite(text_img("Communication cable", 30, "Bold", C["amber"]), 960, 590, S[1] + 1.6, "up", anchor="tc"))
    sfx += [(S[1] + 0.2, "tick"), (S[1] + 1.6, "tick")]
    els.append(pulse_el(cable, S[1] + 2.0, T, C["cyan"], 1.6, 9))
    sw = [("DIGSI", "Siemens"), ("Studio", "Schneider"), ("ReyDisp", "Reyrolle"), ("AcSELerator", "SEL")]
    for i, (n, v) in enumerate(sw):
        x = 120 + i * 430; t0 = S[2] + 1.6 + i * 1.3
        im, pad = rounded(400, 170, 18, fill=C["panel"], border=C["border"])
        im.alpha_composite(text_img(n, 40, "Bold"), (pad + 34, pad + 34))
        im.alpha_composite(text_img("for " + v + " relays", 26, "Regular", C["sub"]), (pad + 34, pad + 100))
        els.append(Sprite(im, x, 760, t0, "up", pad=pad)); sfx.append((t0, "tick"))
    els.append(Sprite(text_img("EXAMPLES OF RELAY SOFTWARE", 24, "Bold", C["dim"]), 120, 712, S[2] + 0.5, "up"))
    return els, sfx


def s_recap(sc, S, D, T):
    els = header(sc, S); sfx = []
    rows = ["Protection safeguards supply, minimises damage & keeps personnel safe",
            "Six requirements: Selective · Sensitive · Stable · Speed · Simple · Economical",
            "Fault isolation system = Relay + CT/VT + Circuit Breaker + DC System",
            "Relays evolved: Electromechanical → Static → Numerical → IED — lower burden, more features"]
    for i, r in enumerate(rows):
        im, pad = rounded(1680, 140, 18, fill=C["panel"], border=None)
        d = ImageDraw.Draw(im); d.rectangle([pad, pad, pad + 8, pad + 139], fill=rgba(C["amber"]))
        im.alpha_composite(icon("check", 46, C["green"]), (pad + 40, pad + 47))
        t = text_img(r, 34, "SemiBold", maxw=1500); im.alpha_composite(t, (pad + 116, pad + (140 - t.height) // 2))
        els.append(Sprite(im, 120, 260 + i * 175, S[i + 1], "left", pad=pad)); sfx.append((S[i + 1], "tick"))
    return els, sfx


def s_end(sc, S, D, T):
    els = []
    els.append(Sprite(pill("UP NEXT", 24), W / 2, 330, 0.2, "up", anchor="tc"))
    els.append(Sprite(text_img("Chapter 4  ·  Instrument Transformers", 72, "Bold"), W / 2, 400, 0.4, "up", 0.7, anchor="tc"))
    els.append(Sprite(text_img("Thank you for watching", 40, "Medium", C["sub"]), W / 2, 560, S[0] + 3.4, "up", anchor="tc"))
    els.append(Sprite(text_img("Distribution Protection Guidebook", 28, "SemiBold", C["dim"]), W / 2, 900, 0.8, "up", anchor="tc"))
    return els, [(0.2, "chime")]


BUILD = dict(title=s_title, chapter=s_chapter, flow=s_flow, functions=s_functions, requirements=s_requirements,
             fig21=s_fig21, keynote_dc=s_keynote_dc, relay_def=s_relay_def, scheme=s_scheme, types=s_types,
             burden=s_burden, burden_note=s_burden_note, em=s_em, fig31=s_fig31, static=s_static,
             numerical=s_numerical, num_examples=s_num_examples, tool=s_tool, recap=s_recap, end=s_end)

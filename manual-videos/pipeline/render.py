import json, os, sys, subprocess
from multiprocessing import Pool
from PIL import Image, ImageDraw
from engine import *
import importlib
_S = os.environ.get("SCRIPT", "script")
MOD = importlib.import_module(_S); SCENES = MOD.SCENES
SC = importlib.import_module("scenes" if _S == "script" else "scenes" + _S[6:])

HERE = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(HERE, "build" if _S == "script" else "build_" + _S)
LEAD, GAP, TAIL = 0.4, 0.25, 0.8
CH_NAMES = {2: "PRINCIPLES OF PROTECTION SYSTEM", 3: "PROTECTION RELAYS", **getattr(MOD, "CHAPTERS", {})}


def timeline():
    v = json.load(open(os.path.join(B, "voice.json")))
    tl, t = [], 0.0
    for si, sc in enumerate(SCENES):
        d = v["durs"][si]
        lead = 1.2 if sc["type"].startswith("title") else (0.9 if sc["type"] == "chapter" else LEAD)
        tail = 3.5 if sc["type"].startswith("end") else (1.3 if sc["type"].startswith("title") or sc["type"] == "chapter" else TAIL)
        S, x = [], lead
        for dd in d:
            S.append(x); x += dd + GAP
        T = x - GAP + tail
        tl.append(dict(i=si, start=t, dur=T, S=S, D=d))
        t += T
    return tl, t


def background(ch):
    im = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        k = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(C["bg1"][j] * (1 - k) + C["bg2"][j] * k) for j in range(3)) + (255,))
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    for x in range(0, W, 80):
        gd.line([(x, 0), (x, H)], fill=(120, 170, 255, 9))
    for y in range(0, H, 80):
        gd.line([(0, y), (W, y)], fill=(120, 170, 255, 9))
    im.alpha_composite(grid)
    if ch:
        d = ImageDraw.Draw(im)
        d.line([(120, 84), (W - 120, 84)], fill=(54, 76, 108), width=1)
        d.text((120, 46), "DISTRIBUTION PROTECTION GUIDEBOOK", font=F(20, "SemiBold"), fill=rgba(C["dim"]))
        lab = f"CHAPTER {ch}  ·  {CH_NAMES[ch]}"
        d.text((W - 120, 46), lab, font=F(20, "SemiBold"), fill=rgba(C["amber"]), anchor="ra")
    return im.convert("RGB")


def build_all():
    tl, total = timeline()
    out = []
    for seg in tl:
        sc = SCENES[seg["i"]]
        els, sfx = SC.BUILD[sc["type"]](sc, seg["S"], seg["D"], seg["dur"])
        out.append((seg, els, sfx))
    return out, total


def render_frame(scenes, bgs, total, n):
    t = n / FPS
    for seg, els, _ in scenes:
        if seg["start"] <= t < seg["start"] + seg["dur"] or seg is scenes[-1][0]:
            break
    lt = t - seg["start"]
    sc = SCENES[seg["i"]]
    fr = bgs[sc["ch"]].copy()
    ga = 1 - ease((lt - (seg["dur"] - 0.4)) / 0.4)
    if sc["type"].startswith("end"):
        ga = 1.0
    for e in els:
        e.draw(fr, lt, ga)
    d = ImageDraw.Draw(fr, "RGBA")
    d.rectangle([0, H - 6, W, H], fill=(255, 255, 255, 18))
    d.rectangle([0, H - 6, W * t / total, H], fill=rgba(C["amber"], 220))
    if t < 0.6:  # fade from black
        fr = Image.blend(fr, Image.new("RGB", (W, H)), 1 - t / 0.6)
    if t > total - 1.5:
        fr = Image.blend(fr, Image.new("RGB", (W, H)), ease((t - total + 1.5) / 1.5))
    return fr


def worker(args):
    k, a, b = args
    scenes, total = build_all()
    bgs = {c: background(c) for c in [None] + list(CH_NAMES)}
    path = os.path.join(B, f"part{k:02d}.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                          "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for n in range(a, b):
        p.stdin.write(render_frame(scenes, bgs, total, n).tobytes())
    p.stdin.close(); p.wait()
    return path


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":  # preview frames: list of global seconds
        scenes, total = build_all()
        bgs = {c: background(c) for c in [None] + list(CH_NAMES)}
        os.makedirs(os.path.join(B, "stills"), exist_ok=True)
        for ts in sys.argv[2:]:
            render_frame(scenes, bgs, total, int(float(ts) * FPS)).save(os.path.join(B, "stills", f"t{float(ts):06.1f}.png"))
        print("total", round(total, 1))
    elif mode == "scene_ends":  # print a time near the end of each scene
        tl, total = timeline()
        print(" ".join(f"{s['start'] + s['dur'] - 0.6:.1f}" for s in tl)); print("total", total)
    elif mode == "video":
        _, total = timeline()
        N = int(total * FPS); K = int(sys.argv[2]) if len(sys.argv) > 2 else 4
        chunks = [(k, N * k // K, N * (k + 1) // K) for k in range(K)]
        with Pool(K) as pool:
            parts = pool.map(worker, chunks)
        with open(os.path.join(B, "parts.txt"), "w") as f:
            f.writelines(f"file '{p}'\n" for p in parts)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", os.path.join(B, "parts.txt"),
                        "-c", "copy", os.path.join(B, "video.mp4")], check=True)
        print("video done", total)

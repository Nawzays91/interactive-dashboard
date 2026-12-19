"""Mix narration + subtle SFX + quiet music bed; write subtitles."""
import json, os, re
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from script import SCENES
import render, scenes as SC

HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, "build")
SR = 48000
rng = np.random.default_rng(7)


def env(n, a, d):  # attack (s), exp decay tau (s)
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)


def st(x, pan=0.0):
    return np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)


def sfx_tick():
    n = int(0.09 * SR); t = np.arange(n) / SR
    f = 1100 + 700 * np.exp(-t / 0.012)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return st(x * env(n, 0.002, 0.018) * 0.10)


def sfx_whoosh():
    n = int(0.75 * SR); t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    lo = sosfilt(butter(2, [250, 1200], "band", fs=SR, output="sos"), noise)
    hi = sosfilt(butter(2, [1200, 5000], "band", fs=SR, output="sos"), noise)
    w = t ** 1.5
    x = (lo * (1 - w) + hi * w * 0.7) * np.sin(np.pi * t) ** 2.5
    x /= np.abs(x).max()
    pan = np.linspace(-0.5, 0.5, n)
    return np.stack([x * (1 - np.maximum(0, pan)), x * (1 + np.minimum(0, pan))], 1) * 0.07


def sfx_chime(amp=0.06):
    n = int(2.2 * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in
            [(1046.5, 1, 0.9), (1568, 0.6, 0.7), (2093, 0.35, 0.5), (523.25, 0.4, 1.2)])
    x *= np.minimum(1, t / 0.006)
    return st(x / np.abs(x).max() * amp)


def sfx_clunk():
    n = int(0.45 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (60 + 40 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.09)
    click = sosfilt(butter(2, 2500, "low", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.012)
    x = body + 0.6 * click / np.abs(click).max()
    return st(x / np.abs(x).max() * 0.22)


def sfx_alert():
    out = []
    for f in (880, 660):
        n = int(0.11 * SR); t = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / t[-1]) ** 2)
        out.append(np.zeros(int(0.03 * SR)))
    return st(np.concatenate(out) * 0.05)


SFX = dict(tick=sfx_tick(), whoosh=sfx_whoosh(), chime=sfx_chime(), chime_soft=sfx_chime(0.035), clunk=sfx_clunk(), alert=sfx_alert())


def music(total):
    n = int(total * SR); t = np.arange(n) / SR
    out = np.zeros((n, 2))
    # A minor-ish calm progression: Am9 - Fmaj7 - Cmaj7 - G6
    chords = [[220, 261.63, 329.63, 392, 493.88], [174.61, 220, 261.63, 329.63, 440],
              [130.81, 196, 246.94, 329.63, 392], [196, 246.94, 293.66, 329.63, 392]]
    L = 8.0; xf = 2.5
    k = 0
    while k * L < total + L:
        a = int(max(0, (k * L - xf)) * SR); b = min(n, int((k * L + L + xf) * SR))
        if a >= n: break
        tt = t[a:b]; seg = np.zeros((b - a, 2))
        rel = (tt - (k * L - xf)) / (L + 2 * xf)
        e = np.sin(np.pi * np.clip(rel, 0, 1)) ** 2
        for j, f in enumerate(chords[k % 4]):
            for ch, det in enumerate((0.9985, 1.0015)):
                ph = rng.uniform(0, 6.28)
                seg[:, ch] += (np.sin(2 * np.pi * f * det * tt + ph) + 0.18 * np.sin(4 * np.pi * f * det * tt + ph)) / (1 + j * 0.25)
        root = chords[k % 4][0] / 2
        seg += 0.6 * np.sin(2 * np.pi * root * tt)[:, None]
        out[a:b] += seg * e[:, None]
        k += 1
    out = sosfilt(butter(2, 1800, "low", fs=SR, output="sos"), out, axis=0)
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * t / 11)[:, None]
    out *= lfo
    return out / np.sqrt(np.mean(out ** 2)) * 10 ** (-31 / 20)


def srt_time(x):
    h, m = divmod(int(x), 3600); m, s = divmod(m, 60)
    return f"{h:02d}:{m:02d}:{s:02d},{int((x - int(x)) * 1000):03d}"


def chunks(text, maxc=84):
    parts = re.split(r"(?<=[.,;:?!])\s+", text)
    out, cur = [], ""
    for p in parts:
        if cur and len(cur) + len(p) + 1 > maxc:
            out.append(cur); cur = p
        else:
            cur = (cur + " " + p).strip()
    if cur: out.append(cur)
    return out


if __name__ == "__main__":
    tl, total = render.timeline()
    v = json.load(open(os.path.join(B, "voice.json")))
    n = int((total + 0.5) * SR)
    voice = np.zeros(n); fx = np.zeros((n, 2))
    subs = []
    for seg in tl:
        si = seg["i"]; sc = SCENES[si]
        for gi, s0 in enumerate(seg["S"]):
            x, sr = sf.read(os.path.join(B, "voice", f"s{si:02d}_{gi:02d}.wav"))
            x = resample_poly(x, SR, sr)
            a = int((seg["start"] + s0) * SR); voice[a:a + len(x)] += x[: n - a]
            cs = chunks(sc["segs"][gi]); tot = sum(len(c) for c in cs); t0 = seg["start"] + s0
            for c in cs:
                d = seg["D"][gi] * len(c) / tot
                subs.append((t0, t0 + d, c)); t0 += d
        _, sfx = SC.BUILD[sc["type"]](sc, seg["S"], seg["D"], seg["dur"])
        if si > 0:
            sfx = sfx + [(-0.25, "whoosh")]
        for (t, name) in sfx:
            a = int((seg["start"] + t) * SR)
            if a < 0: continue
            s = SFX[name]; m = min(len(s), n - a)
            fx[a:a + m] += s[:m]
    voice = voice / np.abs(voice).max() * 0.7
    mus = music(n / SR)
    # duck music under speech
    envv = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
    duck = 1 - 0.45 * np.clip(envv / 0.05, 0, 1)
    duck = np.convolve(duck, np.ones(int(0.3 * SR)) / int(0.3 * SR), "same")
    fade = np.minimum(1, np.arange(n) / (1.5 * SR)) * np.minimum(1, (n - np.arange(n)) / (3 * SR))
    mix = voice[:, None] + fx + mus * (duck * fade)[:, None]
    mix /= max(1.0, np.abs(mix).max() / 0.95)
    sf.write(os.path.join(B, "mix.wav"), mix.astype(np.float32), SR)
    with open(os.path.join(B, "subs.srt"), "w") as f:
        for i, (a, b, c) in enumerate(subs, 1):
            f.write(f"{i}\n{srt_time(a)} --> {srt_time(b)}\n{c}\n\n")
    print("audio done", round(n / SR, 1), "s; subs", len(subs))

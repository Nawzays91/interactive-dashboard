import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import importlib
MOD = importlib.import_module(os.environ.get("SCRIPT", "script")); SCENES, say = MOD.SCENES, MOD.say

HERE = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(HERE, "..", "tts")
BD = os.path.join(HERE, "build" if os.environ.get("SCRIPT", "script") == "script" else "build_" + os.environ["SCRIPT"])
OUT = os.path.join(BD, "voice"); os.makedirs(OUT, exist_ok=True)
VOICE = sys.argv[1] if len(sys.argv) > 1 else "af_heart"
SPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0

k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
durs = []
for si, sc in enumerate(SCENES):
    d = []
    for gi, text in enumerate(sc["segs"]):
        path = os.path.join(OUT, f"s{si:02d}_{gi:02d}.wav")
        s, sr = k.create(say(text), voice=VOICE, speed=SPEED, lang="en-us")
        # trim leading/trailing silence
        a = np.abs(s); idx = np.where(a > 0.01)[0]
        if len(idx): s = s[max(0, idx[0] - 600): idx[-1] + 2400]
        sf.write(path, s, sr)
        d.append(len(s) / sr)
    durs.append(d)
    print(si, sc["type"], [round(x, 1) for x in d], flush=True)
json.dump(dict(sr=sr, durs=durs), open(os.path.join(BD, "voice.json"), "w"))
print("total speech", round(sum(map(sum, durs)), 1))

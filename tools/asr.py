# usage: asr.py model_dir wav16k ; prints time-stamped tokens per 15s chunk
import sys, glob, numpy as np, soundfile as sf, sherpa_onnx as so
d, wav = sys.argv[1], sys.argv[2]
g = lambda p: glob.glob(f"{d}/{p}")[0]
rec = so.OfflineRecognizer.from_transducer(encoder=g("encoder*.onnx"), decoder=g("decoder*.onnx"),
    joiner=g("joiner*.onnx"), tokens=g("tokens.txt"), num_threads=4, decoding_method="modified_beam_search")
y, sr = sf.read(wav, dtype="float32")
step = 15 * sr
for s in range(0, len(y), step):
    st = rec.create_stream(); st.accept_waveform(sr, y[s:s + step + sr]); rec.decode_stream(st)
    r = st.result; base = s / sr
    words, cur, t0 = [], "", None
    for tok, t in zip(r.tokens, r.timestamps):
        if tok.startswith("▁") and cur:
            words.append(f"{base+t0:.1f}:{cur}"); cur = ""
        if not cur: t0 = t
        cur += tok.replace("▁", "")
    if cur: words.append(f"{base+t0:.1f}:{cur}")
    print(" ".join(words))

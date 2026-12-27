# usage: tok.py model_dir wav16k start end ; prints word start times in [start,end]
import sys, glob, soundfile as sf, sherpa_onnx as so
d, wav, a, b = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
g = lambda p: glob.glob(f"{d}/{p}")[0]
rec = so.OfflineRecognizer.from_transducer(encoder=g("encoder*.onnx"), decoder=g("decoder*.onnx"),
    joiner=g("joiner*.onnx"), tokens=g("tokens.txt"), num_threads=4, decoding_method="modified_beam_search")
y, sr = sf.read(wav, dtype="float32")
for s in range(int(a), int(b), 12):
    st = rec.create_stream(); st.accept_waveform(sr, y[s * sr:(s + 13) * sr]); rec.decode_stream(st)
    r = st.result
    print(" ".join(f"{s+t:.2f}:{tok}" for tok, t in zip(r.tokens, r.timestamps) if t < 12.05))

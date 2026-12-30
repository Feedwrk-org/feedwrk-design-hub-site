#!/usr/bin/env python3
"""After mix.py: does each caption word light up when its word is heard? Re-times the placed voice (voice.wav)
and compares it with vo/cuts.json. Passes at a median under 30 ms with 95% of words within 60 ms (the aligner itself misses a word by up to 0.2 s now and then)."""
import json,re,os,subprocess,numpy as np
from pocketsphinx import Decoder
from align import EXTRA,norm,P
raw=subprocess.run(["ffmpeg","-v","error","-i","voice.wav","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
d=Decoder(lm=None,loglevel="FATAL",beam=1e-80,wbeam=1e-60,pbeam=1e-80)
for w,p in EXTRA.items():d.add_word(w,p,True)
words=[w for p in open(P("vo","tts.txt")).read().strip().split("\n\n") for w in norm(p)]
d.set_align_text(" ".join(words));d.start_utt();d.process_raw(raw,full_utt=True);d.end_utt()
heard=np.array([s.start_frame/100 for s in d.seg() if not s.word.startswith(("<","["))])
W=json.load(open(P("vo","words.json")));C=json.load(open(P("vo","cuts.json")))["cuts"]
want=np.array([next(c[2]+w[1]-c[0] for c in C if c[0]-.001<=w[1]<=c[1]) for w in W]);e=np.abs(heard-want)*1000;q=np.percentile(e,95)
print(f"caption vs heard word: median {np.median(e):.0f} ms, 95% {q:.0f} ms, max {e.max():.0f} ms");raise SystemExit(0 if np.median(e)<30 and q<60 else 1)

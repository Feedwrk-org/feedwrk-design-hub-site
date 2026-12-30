#!/usr/bin/env python3
"""Time every word of the voice take (vo/take.wav) against vo/tts.txt, with pocketsphinx (pip install pocketsphinx).
writes vo/words.json and prints each line's start, end and words a second. Add names the model does not know to EXTRA."""
import json,re,os,subprocess
from pocketsphinx import Decoder
H=os.path.dirname(os.path.abspath(__file__));P=lambda *p:os.path.join(H,*p)
EXTRA={"feedwork":"F IY D W ER K","nordhem":"N AO R D HH EH M","nordhem's":"N AO R D HH EH M Z","barcode":"B AA R K OW D"}
norm=lambda s:re.sub(r"[^a-z' ]"," ",s.lower().replace("-"," ")).split()
def main():
    raw=subprocess.run(["ffmpeg","-v","error","-i",P("vo","take.wav"),"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True).stdout
    d=Decoder(lm=None,loglevel="FATAL",beam=1e-80,wbeam=1e-60,pbeam=1e-80)
    for w,p in EXTRA.items():d.add_word(w,p,True)
    paras=open(P("vo","tts.txt")).read().strip().split("\n\n");words=[w for p in paras for w in norm(p)]
    miss=sorted({w for w in words if d.lookup_word(w) is None})
    if miss:raise SystemExit(f"add to EXTRA: {miss}")
    d.set_align_text(" ".join(words));d.start_utt();d.process_raw(raw,full_utt=True);d.end_utt()
    seg=[(re.sub(r"\(\d+\)","",s.word),s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if not s.word.startswith(("<","["))]
    assert len(seg)==len(words),"the take does not match the text: render it again"
    json.dump(seg,open(P("vo","words.json"),"w"));i=0
    for p in paras:
        n=len(norm(p));a=seg[i:i+n];i+=n;print(f"{a[0][1]:6.2f}-{a[-1][2]:6.2f} {n/(a[-1][2]-a[0][1]):.1f} w/s  {p}")
if __name__=="__main__":main()

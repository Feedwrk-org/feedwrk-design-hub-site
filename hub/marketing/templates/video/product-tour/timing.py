#!/usr/bin/env python3
"""Time a product tour to its voice. Reads scenes.json, vo/lines.json and vo/words.json (from align.py),
writes vo/cuts.json (where each line of the take plays) and the K, CAP and scene lengths in film.js.
usage: timing.py   (then rec.py, then mix.py)"""
import json,re,os
H=os.path.dirname(os.path.abspath(__file__));P=lambda *p:os.path.join(H,*p)
S=json.load(open(P("scenes.json")));K=S["stretch"];W=json.load(open(P("vo","words.json")));L=json.load(open(P("vo","lines.json")))
D={k:round(v["d"]*K,3) for k,v in S["scenes"].items()};ST={k:[round(x*K,3) for x in v["starts"]] for k,v in S["scenes"].items()}
SPOKEN={"65%":3,"10%":2,"feedwrk.com.":3}          # caption words the voice says as several words
i=0;caps={};cuts=[];t=0
for k,ls in L.items():
    caps[k]=[]
    assert len(ls)==len(ST[k]),f"{k}: {len(ls)} lines, {len(ST[k])} starts"
    for x,s in zip(ls,ST[k]):
        ws=[];a=W[i][1]
        for w in x.split():
            n=SPOKEN.get(w,1);ws.append([w,round(s+W[i][1]-a,2),round(s+W[i+n-1][2]-a,2)]);i+=n
        caps[k].append([s,s+W[i-1][2]-a,ws]);cuts.append([a,W[i-1][2],round(t+s,3)])
        if s+W[i-1][2]-a>D[k]-.3: print(f"warning: {k}: “{x}” runs past its scene")
    t+=D[k]
assert i==len(W),f"{i} caption words for {len(W)} spoken words"
o=caps["open"];o[0]=[o[0][0],o[1][1],o[0][2]+o[1][2]];del o[1]   # the two opening lines share one caption
for k,c in caps.items():
    for n,q in enumerate(c):
        end=min(D[k]-.25,q[1]+1.3)
        if n+1<len(c):end=min(end,c[n+1][0]-.15)
        q[0]=0 if (k,n)==("open",0) else round(q[0]-.15,2);q[1]=round(end,2)
json.dump(dict(dur=t,cuts=cuts),open(P("vo","cuts.json"),"w"))
j=open(P("film.js")).read()
j=re.sub(r"const K=[\d.]+;const CAP=.*?;\n",lambda m:f"const K={K};const CAP={json.dumps(caps,ensure_ascii=False)};\n",j,flags=re.S)
j=re.sub(r'\{id:"(\w+)",d:[\d.]+',lambda m:f'{{id:"{m.group(1)}",d:{D[m.group(1)]}',j)
open(P("film.js"),"w").write(j);print(f"length {t:.1f} s, {len(cuts)} lines")

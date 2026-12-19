#!/usr/bin/env python3
"""Mix a product tour's sound: the one voice take placed line by line, the music ducked under it.
usage: mix.py SILENT.mp4 OUT.mp4 [--music ../../../assets/Music/feedwrk-music-felt-piano.mp3]
Needs vo/take.wav and vo/cuts.json (from timing.py). Levels: Sound and Product tours."""
import json,re,subprocess as s,argparse,os
here=os.path.dirname(os.path.abspath(__file__));J=lambda *p:os.path.join(here,*p)
ap=argparse.ArgumentParser();ap.add_argument("video");ap.add_argument("out");ap.add_argument("--music",default=J("..","..","..","assets","Music","feedwrk-music-felt-piano.mp3"));a=ap.parse_args()
C=json.load(open(J("vo","cuts.json")));T=round(C["dur"],3);n=len(C["cuts"]);p=[]
for i,(x,e,t) in enumerate(C["cuts"]):
    x0=max(0,x-.06);d=e+.12-x0;ms=int((t-(x-x0))*1000)
    p.append(f"[0:a]atrim={x0:.3f}:{x0+d:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d-.05:.3f}:d=0.05,aresample=48000,adelay={ms}[v{i}]")
# async/first_pts keeps the silence before the first line: without it amix starts at the first word and every line plays early
fc=";".join(p)+";"+"".join(f"[v{i}]" for i in range(n))+f"amix=inputs={n}:normalize=0,aresample=async=1:first_pts=0,apad,atrim=0:{T}[o]"
run=lambda *c:s.run(["ffmpeg","-v","error","-y",*c],check=True)
def lufs(f):
    o=s.run(["ffmpeg","-hide_banner","-i",f,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS",o)[-1])
run("-i",J("vo","take.wav"),"-filter_complex",fc,"-map","[o]","-ac","1","voice_raw.wav")
g=-19.6-lufs("voice_raw.wav")   # lands near -16.6 LUFS after the limiter
run("-i","voice_raw.wav","-af",f"volume={g:.2f}dB,alimiter=limit=0.8:level=0:attack=3:release=60,pan=stereo|c0=c0|c1=c0","voice.wav")
# a track shorter than the film continues from 20 s with a 5 s crossfade
run("-i",a.music,"-ss","20","-i",a.music,"-filter_complex","[0:a]atrim=0:110[x];[1:a]asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=5:c1=qsin:c2=qsin","-ar","48000","music.wav")
run("-i","voice.wav","-i","music.wav","-filter_complex",f"[1:a]atrim=0:{T},aresample=48000,volume=-2dB,afade=t=in:d=1.5,afade=t=out:st={T-2.5}:d=2.5[m];[0:a]asplit[v][k];[m][k]sidechaincompress=threshold=0.03:ratio=3:attack=80:release=600[md];[v][md]amix=inputs=2:normalize=0,alimiter=limit=0.75:level=0[x]","-map","[x]","mix.wav")
run("-i",a.video,"-i","mix.wav","-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",str(T),a.out)
print(a.out,"LUFS",lufs(a.out))

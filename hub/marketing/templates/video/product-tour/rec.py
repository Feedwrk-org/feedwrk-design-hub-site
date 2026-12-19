# rec.py A B out : frames A..B piped to one encoded file
import sys,subprocess,os,base64
from playwright.sync_api import sync_playwright
PAGE="file://"+os.path.join(os.path.dirname(os.path.abspath(__file__)),"film.html")
a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
ff=subprocess.Popen(["ffmpeg","-y","-v","error","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264","-preset","medium","-crf","17","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","tmp_"+out],stdin=subprocess.PIPE)
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport=dict(width=1920,height=1080));g.on("pageerror",lambda e:(print("ERR",e),os._exit(1)));g.goto(PAGE);g.wait_for_timeout(800);g.evaluate("document.fonts.ready")
    c=g.context.new_cdp_session(g)
    for i in range(a,b):
        g.evaluate("t=>__render(t)",i/30);ff.stdin.write(base64.b64decode(c.send("Page.captureScreenshot",dict(format="jpeg",quality=92,optimizeForSpeed=True))["data"]))
ff.stdin.close()
if ff.wait()==0: os.rename("tmp_"+out,out);print(out,"ok",b-a)

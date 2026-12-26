"""Go through every frame of a film and report what looks like a glitch.
usage: python check-motion.py FILM_DIR [slug ...]
  - inside a scene nothing jumps more than 34 px, or appears in one frame
  - the blue outline (FW.ring, or the ring of app-rec.js) always moves in the same time, and arrives within .16 s of a spoken word
  - the heading keeps 18 px or more of air above the figure
  - no text runs over other text, or comes within 20 px of the frame
  - no paragraph, heading or caption ends on a row with one word
  - the Feedwrk symbol and the wordmark are never on screen together
  - captions, text and logos say "your store", not the platform's name. It cannot read the app recordings: look at those
  - the end card keeps its own look: no boxes from another scene's styles
Put data-scroll on a list that scrolls on purpose, and data-still on a part that blinks on purpose.
Prints one line per film and format, and exits 1 on a problem.
Needs: pip install playwright; playwright install chromium (or set CHROME to a Chrome binary)."""
import os, sys
from playwright.sync_api import sync_playwright
SIZE = {"9x16": (1080, 1920), "4x5": (1080, 1350), "16x9": (1920, 1080)}
LOOK = r"""async ([slug]) => { const f=FW.films.find(x=>x.slug===slug), T=window.__T, out=[], words=f.caps.flatMap(c=>c[2].map(w=>w[1])), names=f.caps.flatMap(c=>c[2].map(w=>w[0]));
 const vis=e=>{let o=1;while(e&&e.id!=='stage'){o*=+getComputedStyle(e).opacity;e=e.parentElement}return o};
 let prev=null, ringPrev=null, moving=null, moves=[]; const say=(t,m)=>{ if(out.length<40) out.push(t.toFixed(2)+' '+m) };
 for(let n=0;n<T*30;n++){ const t=n/30; window.__render(t);
  const sc=[...document.querySelectorAll('.sc')].filter(s=>+s.style.opacity>.98); const cur={id:sc.length===1?sc[0].id:'',m:new Map()};
  if(cur.id){ const fig=sc[0].querySelector('.fig'); if(fig){ const es=[...fig.querySelectorAll('*')].filter(e=>!e.closest('svg')&&!e.closest('.app')&&!e.classList.contains('cr')&&!e.classList.contains('cur')&&!e.classList.contains('sp')&&!e.matches('[data-still]')&&!(e.tagName==='SPAN'&&e.textContent.length<2));
    for(const e of es){ const r=e.getBoundingClientRect(); cur.m.set(e,[r.left,r.top,+e.style.opacity||(e.style.opacity===''?1:0),r.width]); }
    if(prev&&prev.id===cur.id) for(const [e,b] of cur.m){ const a=prev.m.get(e); if(!a) continue; const d=Math.hypot(Math.min(Math.abs(a[0]-b[0]),Math.abs(a[0]+a[3]-b[0]-b[3])),a[1]-b[1]), ring=e.classList.contains('fw-ring'); if(b[2]>.3&&a[2]>.3&&!ring&&d>34&&vis(e)>.3&&!e.closest('[data-scroll]')) say(t,'jump '+Math.round(d)+'px '+(e.className||e.tagName)+' '+e.textContent.slice(0,24)); if(Math.abs(a[2]-b[2])>.5&&!ring&&a[3]>1&&e.textContent.trim()) say(t,'flash '+(e.className||e.tagName)+' '+a[2]+'>'+b[2]); }
    /* outline */
    const rg=sc[0].querySelector('.fw-ring')||[...sc[0].querySelectorAll('.app .ring')].find(e=>e.offsetWidth&&e.closest('.app').offsetWidth); if(rg){ const r=[parseFloat(rg.style.left)||0,parseFloat(rg.style.top)||0,parseFloat(rg.style.width)||0,parseFloat(rg.style.height)||0,+rg.style.opacity||0]; const same=ringPrev&&ringPrev.id===cur.id; const ch=same&&(Math.abs(r[4]-ringPrev.r[4])>.0005||(r[4]>.01&&r.slice(0,4).some((v,i)=>Math.abs(v-ringPrev.r[i])>.06)));
      if(ch&&moving===null) moving=t; if(!ch&&moving!==null){ moves.push([moving-1/30,t-1/30,r[4]]); moving=null } ringPrev={id:cur.id,r}; } else { ringPrev=null; moving=null } } } else { moving=null; ringPrev=null }
  prev=cur; }
 /* text cut off or overlapping, at the end of each caption and scene */
 const at=[...f.caps.map(c=>c[1]-.3),...window.__times.slice(1)].filter(t=>t>0&&t<T);
 for(const t of at){ window.__render(t); const s=[...document.querySelectorAll('.sc')].find(s=>+s.style.opacity>.98); if(!s) continue; const fig=s.querySelector('.fig'); if(!fig) continue; const fr=document.querySelector('#stage').getBoundingClientRect();
  const hd=s.querySelector('.head'); if(hd&&hd.textContent.trim()){ const hb=hd.getBoundingClientRect().bottom, ft=Math.min(...[...fig.children].filter(e=>e.offsetWidth&&vis(e)>.5&&!e.matches('.fw-ring,svg')).map(e=>e.getBoundingClientRect().top)); if(ft-hb<18) say(t,'heading gap '+Math.round(ft-hb)) } const tx=[]; const w=document.createTreeWalker(fig,NodeFilter.SHOW_TEXT); while(w.nextNode()){ const n=w.currentNode; if(!n.textContent.trim()||n.parentElement.closest('.app')||n.parentElement.closest('[data-scroll]')) continue; if(vis(n.parentElement)<.5) continue; const g=document.createRange(); g.selectNodeContents(n); for(const r of g.getClientRects()) if(r.width>1) tx.push([r.left,r.top,r.right,r.bottom,n.textContent.trim().slice(0,24),n]); }
  for(let i=0;i<tx.length;i++){ const a=tx[i]; if(a[0]<fr.left+20||a[2]>fr.right-20) say(t,'edge '+a[4]); for(let j=i+1;j<tx.length;j++){ const b=tx[j], x=Math.min(a[2],b[2])-Math.max(a[0],b[0]), y=Math.min(a[3],b[3])-Math.max(a[1],b[1]); if(a[5]!==b[5]&&x>1&&y>.45*Math.min(a[3]-a[1],b[3]-b[1])) say(t,'overlap '+a[4]+' / '+b[4]); } } }
 /* one word alone on the last row, and an end card whose lines have boxes or are out of place */
 const rows=(root,t)=>{ const bl=new Map(), w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); while(w.nextNode()){ const n=w.currentNode; let e=n.parentElement; if(e.closest('svg,.app')||getComputedStyle(e).whiteSpace.startsWith('pre')) continue; while(e!==root&&getComputedStyle(e).display.startsWith('inline')) e=e.parentElement; bl.set(e,[...(bl.get(e)||[]),n]) }
  bl.forEach((ns,e)=>{ if(vis(e)<.3||getComputedStyle(e).display.includes('flex')&&ns.filter(n=>n.data.trim()).length>1) return; const ws=[]; let glue=false; for(const n of ns){ const re=/\S+/g; let m; if(/^\s/.test(n.data)) glue=false; while(m=re.exec(n.data.replace(/\u00a0/g,' '))){ const g=document.createRange(); g.setStart(n,m.index); g.setEnd(n,m.index+m[0].length); const r=g.getBoundingClientRect(); if(glue&&m.index===0&&Math.abs(ws[ws.length-1][1]-(r.top+r.bottom)/2)<r.height*.6) ws[ws.length-1][0]+=m[0]; else ws.push([m[0],(r.top+r.bottom)/2,r.height]); glue=true } if(/\s$/.test(n.data)) glue=false }
   if(ws.length<2) return; const z=ws[ws.length-1], same=ws.filter(x=>Math.abs(x[1]-z[1])<z[2]*.6).length; if(same===1&&ws.some(x=>x[1]<z[1]-z[2]*.6)) say(t,'one word alone: '+ws.map(x=>x[0]).join(' ').slice(-50)) }) };
 for(const t of [.1,...f.caps.map(c=>c[1]-.3),...window.__times,T-.1]){ window.__render(t); const st=document.querySelector('#stage'); st.querySelectorAll('.sc').forEach(s=>{ if(+s.style.opacity>.5) rows(s,t) }); const c=document.querySelector('#cap'); if(+c.style.opacity>.3) rows(c,t) }
 for(let t=0;t<T;t+=.25){ window.__render(t); const on=n=>[...document.querySelectorAll('#stage img[src*="'+n+'"]')].some(e=>!e.closest('.app')&&vis(e)>.3); if(on('feedwrk-mark')&&on('feedwrk-wordmark')){ say(t,'the symbol and the wordmark together'); break } }
 const shop=/shopify|woocommerce|prestashop|shopware|magento|bigcommerce/i, said=f.caps.find(c=>c[2].some(w=>shop.test(w[0]))); if(said) say(said[0],'names the store platform: '+said[2].map(w=>w[0]).join(' '));
 for(let t=0;t<T;t+=.25){ window.__render(t); const e=[...document.querySelectorAll('#stage *')].find(e=>!e.closest('#cap')&&vis(e)>.3&&([...e.childNodes].some(n=>n.nodeType===3&&shop.test(n.data))||e.tagName==='IMG'&&shop.test(e.getAttribute('src').slice(0,200)))); if(e){ say(t,'names the store platform: '+(e.textContent.trim()||e.getAttribute('src')).slice(0,60)); break } }
 const end=document.querySelector('#s-end'); if(end) for(const e of end.querySelectorAll('.lock,.tag,.web')){ const c=getComputedStyle(e); if(c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.boxShadow!=='none'||(!e.matches('.lock')&&c.display!=='block')) say(T,'end card: a style of another scene reaches .'+e.className) }
 const rings=moves.map(([a,b,o])=>{ const mid=a+(b-a)*.7; let k=0; words.forEach((w,i)=>{ if(Math.abs(w-mid)<Math.abs(words[k]-mid)) k=i }); return [a,b-a,o>.5?names[k]:'leaves',mid-words[k]] });
 return {out,rings}; }"""
film_dir = os.path.abspath(sys.argv[1]); only = sys.argv[2:]; bad = 0
with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
    b = p.chromium.launch(args=["--allow-file-access-from-files"], **kw); pg = b.new_page(); pg.set_default_timeout(300000)
    pg.goto(f"file://{film_dir}/index.html"); slugs = only or pg.evaluate("FW.films.map(f => f.slug)"); pg.close()
    for fmt, (w, h) in SIZE.items():
        for slug in slugs:
            pg = b.new_page(viewport={"width": w, "height": h}); pg.set_default_timeout(300000)
            pg.goto(f"file://{film_dir}/index.html#rec-{slug}-{fmt}"); pg.wait_for_function("window.__ready === true"); r = pg.evaluate(LOOK, [slug]); pg.close()
            late = [f"{a:.2f} the outline is {off:+.2f} s from \"{word}\"" for a, d, word, off in r["rings"] if word != "leaves" and abs(off) > .16]
            odd = [f"{a:.2f} the outline moves in {d:.2f} s" for a, d, word, off in r["rings"] if not .2 <= d <= .36]
            lines = r["out"] + late + odd; bad += len(lines); print(f"{fmt:5} {slug}: {len(r['rings'])} outline moves, {len(lines) or 'no'} problems"); [print("    ", x) for x in lines]
    b.close()
sys.exit(1 if bad else 0)

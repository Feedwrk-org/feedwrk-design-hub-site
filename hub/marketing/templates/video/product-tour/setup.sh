#!/usr/bin/env bash
# Lay out the product tour's pictures and app clips next to film.html. Run once from this folder.
# The clips are cut from the sample films in assets/Films, which passed the walkthrough checks (16 Dec 2026).
set -euo pipefail
cd "$(dirname "$0")"; M=../../..; F=$M/assets/Films; mkdir -p img clips
cp $M/assets/Products/{lounge-chair,floor-lamp,table-lamp,throw,rug,basket,cushions,mirror,side-table,vase}.webp img/
cp ../logos/feedwrk-wordmark.svg ../social-film/i/{google,meta,store}.svg img/
cp ../social-film/img/openings/{chair,lamp}-op-16x9.jpg img/; cp $M/assets/Functions/04b-duplicates-tablets-merge-light.jpg img/
cut(){ mkdir -p clips/$1; ffmpeg -v error -y -ss $3 -t $4 -i $F/$2-16x9.mp4 -vf "fps=30,crop=$5,scale=1500:760:flags=lanczos" -q:v 2 -start_number 0 clips/$1/%04d.jpg; }
cut rule    tutorial-ten-percent-off   10.5 16.5 1580:800:340:88
cut send    tutorial-ten-percent-off   29.5 7.5  1580:800:340:88
cut connect walkthrough-two-suppliers  14.5 9    "1480:750:370:'if(lt(n,83),152,143)'"
cut cheap   topic-price-change         36.5 1.4  1396:707:262:172
cut upd     topic-price-change         4.5  13   1396:707:262:172
cut pub     explain-one-lamp           29.6 4    1396:707:262:172
cut goog    explain-one-lamp           37.2 5    1396:707:262:172
echo "ready: open film.html, or record with rec.py"

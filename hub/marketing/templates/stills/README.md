# Still images template

One HTML page that draws every Feedwrk still image type on the 90 px grid (see **Grid** and **Still images**).

| File | What |
| --- | --- |
| `stills.html` | All types. Each image is one `<section class="p" id="…">`, 1080 x 1350, built in the `P.<id>=` lines |
| `stills.html#grid` | The same page with the 12 x 15 squares and the 8 to 5 line drawn over every image |
| `export.py` | Saves each image as a JPEG at 2x: `python3 export.py out advert sheet` |
| `a/` | Product photos, the four product crops (`g-*-4x5.jpg`, made with `video/social-film/tools/fit_product.py`), wordmarks, channel marks, IBM Plex Mono |
| `samples/` | The approved samples, one per type, plus the 7 carousel cards |

**Make a new image:** copy the closest `P.<id>=` block, change the words and data, export, and check it with the grid on. Keep the helpers at the top (`ti`, `bx`, `num`, `ean`, `ph`): they hold the grid, the sizes and a real EAN-13 barcode.

All brands, prices and stock in the samples are made up. Only the Akeneo and Google facts are real.

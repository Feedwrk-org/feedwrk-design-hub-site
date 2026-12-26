# Tables

Before and after pictures of every product table in the app, for the cleaner tables (11.0.0). Each picture shows the table's name, its route and what stays its own, then **Today** on the left and **Clean** on the right. Clean is the approved clickable version of the cleaner table, drawn with the same sample products.

The rules the Clean side follows are in Tables (normal-letter column names, marks on pointing or focus, the variant count line, whole SKUs, catalogue product status, one control style with Filter, Display and Views at the right, pale photo tiles) and PhoneRow.

Some tables have no picture of today: the test data did not reach them, so their Today side says so and their Clean side was drawn from the code.

| Table | Route | File | What changes or stays |
|---|---|---|---|
| Products | `/products` | `products.webp` | Status: a dash when nothing is wrong, an amber warning naming what is missing, Unusable with its reason. |
| Catalogue › [catalogue] › Products | `/catalogue/$id` | `catalogue-catalogue-products.webp` | Status: a dash when nothing is wrong, an amber warning naming what is missing, Unusable with its reason. |
| Sources › [source] › Products | `/sources/$id` | `sources-source-products.webp` | Status: a dash when nothing is wrong, an amber warning naming what is missing, Unusable with its reason. Usable and Unusable become counts. |
| New catalogue / Edit catalogue rule › Products to pick | `/catalogue/new, /catalogue/$id/rule` | `new-catalogue-edit-catalogue-rule-products-to-pick.webp` | Same columns as today: no Status column. |
| Enrich › Create template › Pick a product to learn from | `/enrich/settings/create` | `enrich-create-template-pick-a-product-to-learn-from.webp` | Status: a dash when nothing is wrong, an amber warning naming what is missing, Unusable with its reason. |
| Products › Full screen grid | `/products, /catalogue/$id, /catalogue/new, /catalogue/$id/rule, /enrich/settings/create, /sources/$id` | `products-full-screen-grid.webp` | Status: a dash when nothing is wrong, an amber warning naming what is missing, Unusable with its reason. Source removed stays as it is. |
| Sources › [feed] › Products (mapped) | `/sources/$id` | `sources-feed-products-mapped.webp` | Its own states stay: Ready, Waiting, Blocked. No picture of today. |
| Map walk › Check products | `/sources/$id/map/walk/$step` | `map-walk-check-products.webp` | Its own states stay: Ready, Waiting. No picture of today. |
| Catalogue › Export › Preview | `/catalogue/export` | `catalogue-export-preview.webp` | No status column. |
| Catalogue › [catalogue] › Updates | `/catalogue/$id` | `catalogue-catalogue-updates.webp` | Its own states stay: Waiting for you. |
| Duplicates › Combined products | `/duplicates` | `duplicates-combined-products.webp` | Its own chips become counts in the same style. No picture of today. |
| Duplicates setup › First feed › Products also in other feeds | `/duplicates` | `duplicates-setup-first-feed-products-also-in-other-feeds.webp` | No status column. |
| Duplicates setup › New sizes › What gets added | `/duplicates` | `duplicates-setup-new-sizes-what-gets-added.webp` | Its own pager moves into the table foot. No picture of today. |
| Enrich › [catalogue] › Products | `/enrich/catalogues/$id` | `enrich-catalogue-products.webp` | Its own states stay: Enriched, Accepted, Live, Rejected. |
| Publish › [publish] › Products | `/destinations/$id/runs/$runId` | `publish-publish-products.webp` | Its own states stay: Live, Changed in Shopify, Refused. |
| Publish › [publish] › Problems › Products | `/destinations/$id/runs/$runId` | `publish-publish-problems-products.webp` | Its own states stay: Live, Changed in Shopify, Refused. No picture of today. |
| Sales channels › [store channel] › Blocked products | `/destinations/$id/products` | `sales-channels-store-channel-blocked-products.webp` | Grouped by reason, with a Fix link per group. No picture of today. |
| Sales channels › [file channel] › Products | `/destinations/$id/products` | `sales-channels-file-channel-products.webp` | Its own states stay: Live, Left out. |
| Sales channels › [channel] › Prices | `/destinations/$id/prices` | `sales-channels-channel-prices.webp` | Prices are edited in the row, as today. |
| CSV format › File preview | `/destinations/$id/csv` | `csv-format-file-preview.webp` | The file's own column names stay in code type. No picture of today. |
| Translate › [language] › Products and Store content | `/translate/languages/$code` | `translate-language-products-and-store-content.webp` | Its own states stay: Live, To review, Outdated, Not started. |
| Settings › Brands › [brand] › Matched products | `/settings/brands/$id` | `settings-brands-brand-matched-products.webp` | No status column. |
| Settings › Brands › New brand › Preview | `/settings/brands/new` | `settings-brands-new-brand-preview.webp` | No status column. No picture of today. |

## Rules for these pictures

- They record a decision; they are not a spec to measure. Where a picture and a rule disagree, the rule wins.
- When a table changes, add its new picture beside the old one rather than replacing it, and raise the version.

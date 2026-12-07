# Prasanna Builders: hand-over

Open `index.html` (English, primary) or `ta.html` (Tamil) through any web server (modules do not load from file://).
Edit copy in `content.mjs`, run `node build.mjs` to regenerate both pages.

## Replace before launch (all marked [[...]] and shaded on the page)
- Business name and surname; WhatsApp number (`cfg.waNumber`, format 91XXXXXXXXXX), phone, email
- Contract rates (per sq ft, full and labour-only) and payment stage percentages: SAMPLE values, not real
- Years in practice, homes built, qualification, registration number
- Owner quotes and review links, towns served, portrait photo, project photos
- Next start month, approval fees, defect warranty months, build duration

## Confirm with Prasanna (the site promises these)
Written estimate; stage-wise payment; house visits; brand names in the contract; photos of each pour the same day and a weekly update; both contract types; two-week curing; slab poured in one day; approval help.

## Notes
- Stand-in photos could not be downloaded (sandbox blocked the image sites), so engineer's drawings and a 3D model are used. Swap in real photos of his sites.
- Have a native Tamil speaker review the Tamil copy.
- Quality gate: 53 layout-density findings left open (short sections, one mobile hero 2px past the fold). The 3D hero on a non-tech page was requested.
- Weight: about 2 MB of vendored libraries; three.js loads lazily.

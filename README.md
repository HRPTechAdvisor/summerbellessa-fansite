# Summer Smith — Independent Career Archive

An original static editorial site by HRPTechAdvisor documenting public work in film, fashion, publishing and digital media. The site is not a talent agency, official representative or booking service.

- Twenty responsive pages, including a print-ready career dossier.
- 78 source-linked entries, searchable by keyword, category and year, with shareable filters and sortable with progressive enhancement.
- Five detailed project profiles, viewing guide, festival recognition, career timeline and a six-photo gallery using original repository files. No new publisher photographs or film posters are copied. The photo/video archive links to original collections and uses public YouTube video previews.
- Public profile and festival program support the display name. Historic credits are explained once on the biography page; source URLs retain their original publisher paths.
- No account creation, site analytics, external scripts or paid services. YouTube thumbnail requests are the only new third-party media requests. Rights to the existing photographs remain unverified.

## Development

Serve the repository from its root with `python -m http.server 8000`. Run `python tests/check_site.py` to validate HTML links, names and citation data; run `node --check js/main.js` for JavaScript syntax. The gallery, search and navigation use progressively enhanced native HTML and JavaScript. Source summaries are rendered into HTML so readers can access them even without JavaScript.

Research reviewed December 2026. Update archive-sources.json and corresponding HTML entries together.

## Discovery and data

Every page includes canonical and social metadata, WebPage structured data, and membership in the XML sitemap. Download the source collection as JSON or CSV, and use a permalink to share filtered archive results. No external trackers or analytics are loaded.

## Fan experience and professional inquiries

The fan hub provides curated public career updates, photographs and links to original social channels. The independent industry-inquiries page helps producers, casting teams and brands draft a paid-project brief locally. It does not submit or store form data, guarantee availability, represent the subject, negotiate terms or process payments. The public professional profile and social channels are primary contact routes. The website maintainer is an authorized backup routing contact only.


## Modeling & media archive

The modeling page distinguishes documented historical Ford representation from unconfirmed modern agency and campaign listings. It includes the earliest approximate career dates, runway, print and TV credits, and a research contribution guide. The visual archive includes 14 source collections and 10 original video links with media/decade filters, preserving publisher control of all media.

## Optional sequential browsing

Every existing page now includes a persistent Previous / Next page bar. The sequence starts at Home, includes all 21 pages exactly once, and ends with an option to start again. Direct links, the original navigation, galleries, filters, and professional inquiry tools remain available. The page-turn controls are ordinary HTML links and do not require JavaScript; print views omit the bar.

Maintain the chapter order in `page-flow.json` and run `python scripts/build_page_flow.py` to regenerate the controls after changing it. The site checks validate the entire forward and backward chain.

## Final tribute

The final chapter collects six unique existing portraits, 14 original photo collections, 31 distinct media records, and 15 source-linked career credit blocks. The visual reels offer previous/next and optional timed preview rotation. Playback takes place on original publisher pages. Credits can be played, paused, restarted, speed-adjusted or manually scrolled. No media plays automatically. The tribute does not assert individual festival awards, new modeling assignments or unverified recognition. No new third-party media has been copied.

Regenerate tribute content with `python scripts/build_tribute.py`, followed by `python scripts/build_page_flow.py`. Check JavaScript with `node --check js/tribute.js`.

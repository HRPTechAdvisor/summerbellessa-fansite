# Summer Smith — Independent Career Archive

An original static editorial site by HRPTechAdvisor documenting public work in film, fashion, publishing and digital media. The site is not a talent agency, official representative or booking service.

- Nine responsive pages, including a print-ready career dossier.
- 40 source-linked entries, searchable and sortable with progressive enhancement.
- Selected screen credits, career timeline and a six-photo gallery using original repository files. No new photos or film posters are copied.
- Public profile and festival program support the display name. Historic credits are explained once on the biography page; source URLs retain their original publisher paths.
- No account creation, tracking, external scripts or paid services. Rights to the existing photographs remain unverified.

## Development

Serve the repository from its root with `python -m http.server 8000`. Run `python tests/check_site.py` to validate HTML links, names and citation data; run `node --check js/main.js` for JavaScript syntax. The gallery, search and navigation use progressively enhanced native HTML and JavaScript. Source summaries are rendered into HTML so readers can access them even without JavaScript.

Research reviewed December 2026. Update archive-sources.json and corresponding HTML entries together.

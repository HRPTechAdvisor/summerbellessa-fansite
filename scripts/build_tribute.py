"""Build the final tribute from the existing verified photo and media archive."""
from pathlib import Path
import html, json, re
from urllib.parse import urlsplit, parse_qs
ROOT = Path(__file__).resolve().parents[1]
e = html.escape
gallery = (ROOT / "gallery.html").read_text()
library = (ROOT / "media-library.html").read_text()
sources = json.loads((ROOT / "archive-sources.json").read_text())
head = gallery.split('<main id="content">', 1)[0]
head = head.replace("Photography | Summer Smith", "A tribute | Summer Smith").replace("A curated collection of photographs from the existing Summer Smith career archive.", "A cinematic tribute to Summer Smith’s work in fashion, film, television and creative media, with a photo reel, viewing roll and career credits.").replace("/gallery.html", "/tribute.html")
head = re.sub(r'<!-- page-flow-head:start -->.*?<!-- page-flow-head:end -->', '', head, flags=re.S)
head = head.replace(' aria-current="page"', '').replace('</head>', '<link rel="stylesheet" href="css/tribute.css?v=20261229-6"><script defer src="js/tribute.js?v=20261229-6"></script></head>')
footer = gallery.split('</main>', 1)[1].split('<!-- page-flow:start -->',1)[0]
if 'href="tribute.html"' not in footer: footer = footer.replace('<div class="footer-links">','<div class="footer-links"><a href="tribute.html">Tribute</a>',1)

# The source URLs and captions are already curated by the gallery.
portraits = re.findall(r'<a id="photo-\d+" class="photo" href="([^"]+)"[^>]*data-alt="([^"]+)"', gallery)
assert len(portraits) == 6 and len({path for path, _ in portraits}) == 6
photo_cards = re.findall(r'<article[^>]+data-kind="photo".*?</article>',library,re.S)
assert len(photo_cards) == 14
photo_html = []
photo_urls = set()
for card in photo_cards:
    meta = re.search(r'<div class="meta">(.*?)</div>',card).group(1)
    title = re.search(r'<h3>(.*?)</h3>',card).group(1)
    url = re.search(r'href="([^"]+)"',card).group(1)
    assert url not in photo_urls
    photo_urls.add(url)
    photo_html.append(f'<a class="tribute-source" href="{url}" target="_blank" rel="noopener noreferrer"><small>{meta}</small><strong>{title}</strong><span aria-hidden="true">↗</span></a>')

# Keep video, TV, audio interview, digital and viewing records distinctly labeled.
media = [s for s in sources if s["category"] in {"Video","Interview","Television","Viewing","Digital media"}]
media.sort(key=lambda s: (s["category"] != "Video", s["year"] == "Career", s["year"], s["title"]))
assert len(media) == 31 and len({s['url'] for s in media}) == len(media)
reel_cards, reel_index = [], []
for i,s in enumerate(media):
    title, url, year, cat, publisher, summary = (e(s[k]) for k in ("title","url","year","category","publisher","summary"))
    u = urlsplit(s['url']); vid = parse_qs(u.query).get('v',[''])[0] if u.hostname in ('www.youtube.com','youtube.com') else ''
    # Use existing publisher thumbnails, never duplicate or manufacture photos.
    thumb = f'<img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' if re.fullmatch(r'[\w-]{11}',vid) else ''
    preview = f'<a class="tribute-frame" href="{url}" target="_blank" rel="noopener noreferrer" aria-label="Open {title} at original publisher">{thumb}<span class="tribute-frame-mark" aria-hidden="true">{"▶" if thumb else "↗"}</span>{"" if thumb else f"<span class=tribute-frame-type>{cat}</span>"}</a>'
    reel_cards.append(f'<article class="tribute-clip" data-slide>{preview}<div class="tribute-clip-copy"><p class="tribute-kicker">{year} · {cat} · {publisher}</p><h3>{title}</h3><p>{summary}</p><a class="tribute-button primary" href="{url}" target="_blank" rel="noopener noreferrer">Open original media ↗</a></div></article>')
    reel_index.append(f'<li><button type="button" data-select="{i}" hidden>View</button><a href="{url}" target="_blank" rel="noopener noreferrer"><strong>{title}</strong><small>{year} · {cat}</small></a></li>')

def controls(kind):
    return f'<div class="tribute-controls" data-controls hidden><button type="button" data-prev aria-label="Previous {kind}">← Previous</button><span data-position role="status"></span><button type="button" data-next aria-label="Next {kind}">Next →</button><button type="button" data-play>Play reel</button></div>'

credits = [
    ("Early years","Fashion & modeling","Modeling from childhood, with full-time work reported from approximately age sixteen. International runway, catalog, editorial and commercial assignments.","modeling.html"),
    ("2007–2009","Ford Models","Historical representation documented in contemporary 2007 and 2009 coverage. Work in international fashion markets.","modeling.html"),
    ("2007","ELIZA magazine","Founder and editor-in-chief · fashion, lifestyle and publishing.","modeling.html"),
    ("2009–2011","Professional model book","Historical client credits include Clairol, Secret, Vidal Sassoon, Shiseido, Abercrombie & Fitch, Sears, Target, Glamour and AT&T; self-reported at the time.","modeling.html"),
    ("2010 onward","The Girls with Glasses","Co-creator · lifestyle, style and original digital storytelling.","career.html"),
    ("2012","Amber Alert","Producer · Samantha Green.","amber-alert-2012.html"),
    ("2014–2017","Creative collaborations","Holiday Decorating · Toddler Stylist · Verily and AVE Styles editorial work · Transitions Optical influencer program.","modeling.html"),
    ("2018–2019","Deal or No Deal","Briefcase model 25 · 31 credited episodes.","modeling.html"),
    ("2021","Funny Thing About Love","Samantha Banks · director and co-writer of the companion music video.","funny-thing-about-love.html"),
    ("2022","Immanence","Producer · Naomi.","immanence.html"),
    ("2024","Amber Alert","Producer · Lionsgate release.","amber-alert-2024.html"),
    ("2026","Too Soon","Producer · Heartland Film Festival world premiere · Naples International Film Festival Florida premiere.","too-soon.html"),
    ("2026 · Film-level jury honor","Best Narrative Premiere","Too Soon · Heartland Film Festival.","recognition.html"),
    ("2026 · Film-level audience honor","Official Selection Narrative Audience Choice","Too Soon · Heartland Film Festival.","recognition.html"),
    ("Creative enterprise","Pink Ribbon Skies","Film and multimedia development, building on a career in publishing and digital media.","press-kit.html"),
]
credit_html = ''.join(f'<div class="credit-entry"><p class="tribute-kicker">{e(year)}</p><h3>{e(name)}</h3><p>{e(desc)}</p><a href="{path}">View documented credit ↗</a></div>' for year,name,desc,path in credits)
photos = ''.join(f'<figure data-slide><a href="{path}" target="_blank" rel="noopener noreferrer"><img src="{path}" alt="{caption}" loading="lazy" decoding="async"></a><figcaption>{caption}</figcaption></figure>' for path,caption in portraits)
main = f'''
<main id="content" class="tribute">
<section class="tribute-hero"><div class="tribute-shell"><p class="tribute-kicker">A career in creativity · Final chapter</p><h1>A tribute to<br><em>Summer Smith.</em></h1><p>From fashion and photography to film, television and stories shared with the world. A celebration of the work, the craft and the creative journey.</p><div class="tribute-actions"><a class="tribute-button primary" href="#portraits">Begin the tribute ↓</a><a class="tribute-button" href="#screen-roll">Video roll</a><a class="tribute-button" href="#end-credits">End credits</a></div></div></section>
<section id="portraits" class="tribute-shell tribute-section"><header class="tribute-heading"><p class="tribute-kicker">Photography</p><h2>Through the lens.</h2><p>Six distinct portraits, followed by every original photo collection already in the archive.</p></header>
<div class="tribute-reel tribute-portraits" data-reel>{photos}{controls("portrait")}</div>
<details class="tribute-details"><summary>All {len(photo_html)} original photo collections &amp; editorials</summary><div class="tribute-source-grid">{"".join(photo_html)}</div></details>
<div class="tribute-actions"><a class="tribute-button primary" href="#screen-roll">Continue to the video roll ↓</a><a class="tribute-button" href="modeling.html">Modeling timeline</a></div></section>
<section id="screen-roll" class="tribute-shell tribute-section"><header class="tribute-heading"><p class="tribute-kicker">Screen &amp; creative media</p><h2>The video roll.</h2><p>Explore previews, trailers, interviews, TV credits, digital projects and viewing links. Play the preview reel to advance automatically, or step through each item. Original media opens at its publisher.</p></header>
<div class="tribute-reel tribute-clips" data-reel>{"".join(reel_cards)}{controls("media item")}</div>
<details class="tribute-details"><summary>Browse all {len(media)} media entries</summary><ol class="tribute-playlist">{"".join(reel_index)}</ol></details>
<div class="tribute-actions"><a class="tribute-button primary" href="#end-credits">Continue to the end credits ↓</a><a class="tribute-button" href="archive.html">All {len(sources)} research sources</a></div></section>
<section id="end-credits" class="tribute-shell tribute-section"><header class="tribute-heading"><p class="tribute-kicker">End credits</p><h2>A career worth celebrating.</h2><p>Documented credits, milestones and festival recognition. The two festival awards recognize the film and its creative team, not individual awards bestowed on Smith.</p></header>
<div class="tribute-credit-stage" id="credit-stage" tabindex="0" aria-label="Scrollable career end credits">
<div class="tribute-credits"><div class="credit-opening"><p class="tribute-kicker">Celebrating the work of</p><h3>Summer Smith</h3><p>Model · Actor · Producer · Director · Creator</p></div>{credit_html}<div class="credit-closing"><p class="tribute-kicker">With appreciation</p><h3>Thank you, Summer.</h3><p>For the creativity, the stories, and the work still to come.</p><p>Independent fan tribute · Created by HRPTechAdvisor</p></div></div></div>
<div class="tribute-controls" id="credit-controls" hidden><button type="button" id="credit-play">Play credits</button><button type="button" id="credit-reset">Restart credits</button><label>Scroll speed <select id="credit-speed"><option value="22">Slow</option><option value="42" selected>Normal</option><option value="85">Fast</option></select></label><span id="credit-status" role="status"></span></div>
<p class="tribute-note">Read using the scrollbar or play the cinematic credit scroll. Source-linked career records reviewed December 2026; this is a selection of documented achievements, not a definitive lifetime awards list.</p>
</section>
<section class="tribute-end"><div class="tribute-shell"><p class="tribute-kicker">The story continues</p><h2>More chapters to come.</h2><div class="tribute-actions"><a class="tribute-button primary" href="opportunities.html">Professional inquiries ↗</a><a class="tribute-button" href="index.html">Return to the beginning ↻</a></div></div></section>
</main>'''
(ROOT / "tribute.html").write_text((head+main+footer+'</body></html>').rstrip()+'\n')
print(f"Built tribute: {len(portraits)} unique portraits, {len(photo_html)} photo collections, {len(media)} media links, {len(credits)} credit blocks.")

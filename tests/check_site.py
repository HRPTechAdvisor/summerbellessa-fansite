"""Validate static site links, references and public display names."""
import json, csv, re
import xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.refs=[];self.ids=[];self.copy=[];self.h1=0;self.in_script=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if "id" in a:self.ids.append(a["id"])
        if tag=="h1":self.h1+=1
        if tag in ("script","style"):self.in_script=True
        for key in ("href","src"):
            if key in a and a[key]:self.refs.append(a[key])
        if tag=="img" and "alt" not in a:raise AssertionError("Image missing alt")
    def handle_endtag(self,tag):
        if tag in ("script","style"):self.in_script=False
    def handle_data(self,data):
        if not self.in_script:self.copy.append(data)
pages={}
for file in sorted(ROOT.glob("*.html")):
    page=Page();page.feed(file.read_text());pages[file.name]=page
    assert page.h1==1,file.name
    assert len(page.ids)==len(set(page.ids)),file.name
    assert "Summer Smith" in " ".join(page.copy),file.name
for name,p in pages.items():
    for link in p.refs:
        u=urlsplit(link)
        if u.scheme or u.netloc:continue
        target=ROOT/unquote(u.path or name)
        assert target.is_file(),(name,link)
        if u.fragment and target.suffix==".html":assert unquote(u.fragment) in pages[target.name].ids,(name,link)
data=json.loads((ROOT/"archive-sources.json").read_text())
assert len(data)==78
assert len(pages)==20
assert len({e["url"] for e in data})==len(data)
assert all(set(e)=={"year","category","title","summary","publisher","url"} and e["url"].startswith("https://") for e in data)
archive=(ROOT/"archive.html").read_text()
assert archive.count('class="source-card archive-entry"')==len(data)
alias="Summer "+"Bellessa"
assert sum(" ".join(p.copy).count(alias) for p in pages.values())==1
assert alias in " ".join(pages["about.html"].copy)
with (ROOT/"archive-sources.csv").open(newline="",encoding="utf-8") as handle:
    assert list(csv.DictReader(handle))==data
sitemap=ET.parse(ROOT/"sitemap.xml")
locations=[n.text for n in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
assert len(locations)==len(pages)
assert len(set(locations))==len(pages)
for path in pages:
    raw=(ROOT/path).read_text()
    canonical="https://hrptechadvisor.github.io/summerbellessa-fansite/"+("" if path=="index.html" else path)
    assert canonical in locations
    assert f'<link rel="canonical" href="{canonical}">' in raw
    assert 'application/ld+json' in raw
assert "proposal-form" in (ROOT/"opportunities.html").read_text()
assert "not a confirmed booking" in (ROOT/"opportunities.html").read_text()
assert "Fan hub" in (ROOT/"index.html").read_text()
assert "Best Narrative Premiere" in (ROOT/"recognition.html").read_text()
assert "Official Selection Narrative Audience Choice" in (ROOT/"recognition.html").read_text()
assert len(re.findall('data-kind="photo"', (ROOT/"media-library.html").read_text()))==14
assert len(re.findall('data-kind="video"', (ROOT/"media-library.html").read_text()))==10
assert "Ford Models" in (ROOT/"modeling.html").read_text()
assert "2018–2019" in (ROOT/"modeling.html").read_text()
assert "31 episodes" in (ROOT/"modeling.html").read_text()
print(f"Passed {len(pages)} HTML pages, local links and anchors, {len(data)} references and display name checks.")


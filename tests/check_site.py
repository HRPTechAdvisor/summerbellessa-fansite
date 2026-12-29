"""Validate static site links, references and public display names."""
import json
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
assert len(data)==40
assert len({e["url"] for e in data})==len(data)
assert all(set(e)=={"year","category","title","summary","publisher","url"} and e["url"].startswith("https://") for e in data)
archive=(ROOT/"archive.html").read_text()
assert archive.count('class="source-card archive-entry"')==len(data)
alias="Summer "+"Bellessa"
assert sum(" ".join(p.copy).count(alias) for p in pages.values())==1
assert alias in " ".join(pages["about.html"].copy)
print(f"Passed {len(pages)} HTML pages, local links and anchors, {len(data)} references and display name checks.")

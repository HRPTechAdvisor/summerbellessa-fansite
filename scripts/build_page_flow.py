"""Generate an optional linear page reader without changing existing page content."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
chapters = json.loads((ROOT / "page-flow.json").read_text())
paths = [item["path"] for item in chapters]
assert len(paths) == len(set(paths))
assert set(paths) == {page.name for page in ROOT.glob("*.html")}
assert paths[0] == "index.html"
total = len(chapters)
escape = html.escape
base = "https://hrptechadvisor.github.io/summerbellessa-fansite/"

def control(item, direction):
    title = escape(item["title"])
    path = escape(item["path"], quote=True)
    is_prev = direction == "prev"
    is_restart = direction == "restart"
    label = "Previous page" if is_prev else ("Start again" if is_restart else "Next page")
    icon = "←" if is_prev else ("↻" if is_restart else "→")
    rel = "" if is_restart else f' rel="{direction}"'
    copy = f'<span class="page-turn-copy"><strong>{label}</strong><small>{title}</small></span>'
    arrow = f'<span class="page-turn-arrow" aria-hidden="true">{icon}</span>'
    contents = arrow + copy if is_prev else copy + arrow
    return f'<a class="page-turn-link page-turn-{direction}" data-page-turn="{direction}" href="{path}"{rel} aria-label="{label}: {title}">{contents}</a>'

for index, page in enumerate(chapters):
    path = ROOT / page["path"]
    text = path.read_text()
    prev = chapters[index - 1] if index else None
    next_page = chapters[index + 1] if index < total - 1 else None
    page_num = index + 1
    prev_link = control(prev, "prev") if prev else '<span class="page-turn-start">Start of archive</span>'
    next_link = control(next_page, "next") if next_page else control(chapters[0], "restart")
    title = escape(page["title"])
    bar = (
        '<!-- page-flow:start -->\n'
        '<nav class="page-turner" aria-label="Page-by-page navigation" data-page-number="' + str(page_num) + '">'
        '<div class="page-turn-inner">'
        + prev_link +
        '<div class="page-turn-position">'
        f'<span class="page-turn-count">Page {page_num} of {total}</span>'
        f'<progress value="{page_num}" max="{total}" aria-label="Archive page position"></progress>'
        f'<span class="page-turn-current">{title}</span>'
        '</div>'
        + next_link +
        '</div></nav>\n'
        '<!-- page-flow:end -->\n'
    )
    text = re.sub(r'<!-- page-flow:start -->.*?<!-- page-flow:end -->\n?', '', text, flags=re.S)
    assert text.count("</body>") == 1, path
    text = text.replace("</body>", bar + "</body>")
    metadata = '<!-- page-flow-head:start -->'
    if prev:
        metadata += '<link rel="prev" href="' + base + ('' if prev['path'] == 'index.html' else prev['path']) + '">'
    if next_page:
        metadata += '<link rel="next" href="' + base + next_page['path'] + '">'
    metadata += '<!-- page-flow-head:end -->'
    text = re.sub(r'<!-- page-flow-head:start -->.*?<!-- page-flow-head:end -->', '', text, flags=re.S)
    text = text.replace("</head>", metadata + "</head>")
    # Refresh CSS cache; all previous JavaScript and page content remain unchanged.
    text = re.sub(r'css/style\.css\?v=[0-9-]+', 'css/style.css?v=20261229-6', text)
    path.write_text(text.rstrip() + "\n")

print(f"Generated previous/next navigation for {total} chapters.")

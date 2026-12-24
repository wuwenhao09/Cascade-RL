"""Pack this deck's local CSS, JS and images into a standalone preview. Python 3.8+."""
import base64
import re
from pathlib import Path

root = Path(__file__).resolve().parent
html = (root / 'index.html').read_text(encoding='utf-8')
for tag, name, wrapper in [
    ('<link rel="stylesheet" href="slides.css">', 'slides.css', 'style'),
    ('<script src="slides.js"></script>', 'slides.js', 'script')
]:
    if html.count(tag) != 1:
        raise SystemExit(f'请检查 index.html 中的 {name} 引用。')
    value = (root / name).read_text(encoding='utf-8')
    html = html.replace(tag, f'<{wrapper}>{value}</{wrapper}>')

def embed(m):
    file = (root / m[0]).resolve()
    if (root / 'media').resolve() not in file.parents:
        raise ValueError(m[0])
    kind = {'svg':'svg+xml','jpg':'jpeg'}.get(m[1].lower(),m[1].lower())
    return f'data:image/{kind};base64,' + base64.b64encode(file.read_bytes()).decode('ascii')

html = re.sub(r'media/[\w./-]+\.(png|jpe?g|webp|svg|gif)', embed, html, flags=re.I)
if re.search(r"""(?:src=["']|url\(["']?)media/""", html):
    raise SystemExit('请检查尚未内嵌的 media 资源。')
target = root.parent / 'Nemotron-Cascade.preview.html'
target.write_text(html, encoding='utf-8')
print(target)

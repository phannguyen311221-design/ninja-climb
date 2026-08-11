#!/usr/bin/env python3
"""Gộp toàn bộ game vào MỘT file HTML duy nhất, không phụ thuộc file ngoài.

    python3 build.py

Sinh ra 2 bản trong dist/:
  leo-nui-ninja.html        bản đầy đủ, mở trực tiếp bằng trình duyệt hoặc up lên host nào cũng được
  artifact-fragment.html    bản không có doctype/html/head/body, dùng cho Artifact trên claude.ai
"""
import hashlib
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')

CSS_RE = r'<link rel="stylesheet" href="css/style\.css(?:\?v=[a-f0-9]+)?">'
JS_RE = r'<script src="(js/[^"?]+)(?:\?v=[a-f0-9]+)?"></script>'


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding='utf-8') as f:
        return f.read()


def ver(path):
    """8 ký tự băm theo nội dung file — đổi nội dung là đổi URL."""
    with open(os.path.join(ROOT, path), 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()[:8]


def stamp(html):
    """Gắn ?v=<băm> vào link CSS/JS trong index.html.

    Không có bước này, GitHub Pages cache asset 10 phút: người đã ghé
    trang trước đó vẫn chạy CSS/JS cũ sau khi mình cập nhật.
    """
    html = re.sub(CSS_RE,
                  f'<link rel="stylesheet" href="css/style.css?v={ver("css/style.css")}">',
                  html)
    html = re.sub(JS_RE,
                  lambda m: f'<script src="{m.group(1)}?v={ver(m.group(1))}"></script>',
                  html)
    return html


def inline(html):
    """Thay <link rel=stylesheet> và <script src> bằng nội dung thật."""
    css = read('css', 'style.css')
    html = re.sub(CSS_RE, lambda _: '<style>\n' + css + '\n</style>', html)

    def sub_script(m):
        code = read(*m.group(1).split('/'))
        # </script> nằm trong chuỗi JS sẽ cắt đứt thẻ script khi nhúng thẳng
        code = code.replace('</script>', '<\\/script>')
        return '<script>\n' + code + '\n</script>'

    html = re.sub(JS_RE, sub_script, html)

    if 'href="css/' in html or 'script src="js/' in html:
        raise SystemExit('LỖI: còn tham chiếu file ngoài chưa được nhúng')
    return html


def main():
    src = read('index.html')

    # đóng dấu phiên bản vào chính index.html (bản nhiều file chạy trên Pages)
    stamped = stamp(src)
    if stamped != src:
        with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(stamped)
        print('index.html: đã cập nhật dấu phiên bản')

    full = inline(stamped)
    os.makedirs(DIST, exist_ok=True)

    with open(os.path.join(DIST, 'leo-nui-ninja.html'), 'w', encoding='utf-8') as f:
        f.write(full)

    # Bản cho Artifact: bỏ khung doctype/html/head/body, giữ lại <title> và phần thân
    frag = full
    frag = re.sub(r'(?is)^.*?<title>', '<title>', frag)          # cắt mọi thứ trước <title>
    frag = re.sub(r'(?is)</head>\s*<body>', '', frag)
    frag = re.sub(r'(?is)\s*</body>\s*</html>\s*$', '\n', frag)
    frag = frag.replace('<link rel="stylesheet"', '<!-- link -->', 1)

    with open(os.path.join(DIST, 'artifact-fragment.html'), 'w', encoding='utf-8') as f:
        f.write(frag)

    for name in ('leo-nui-ninja.html', 'artifact-fragment.html'):
        kb = os.path.getsize(os.path.join(DIST, name)) / 1024
        print(f'{name:26s} {kb:7.1f} KB')


if __name__ == '__main__':
    main()

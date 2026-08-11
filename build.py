#!/usr/bin/env python3
"""Gộp toàn bộ game vào MỘT file HTML duy nhất, không phụ thuộc file ngoài.

    python3 build.py

Sinh ra 2 bản trong dist/:
  leo-nui-ninja.html        bản đầy đủ, mở trực tiếp bằng trình duyệt hoặc up lên host nào cũng được
  artifact-fragment.html    bản không có doctype/html/head/body, dùng cho Artifact trên claude.ai
"""
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding='utf-8') as f:
        return f.read()


def inline(html):
    """Thay <link rel=stylesheet> và <script src> bằng nội dung thật."""
    css = read('css', 'style.css')
    html = re.sub(
        r'<link rel="stylesheet" href="css/style\.css">',
        lambda _: '<style>\n' + css + '\n</style>',
        html,
    )

    def sub_script(m):
        src = m.group(1)
        code = read(*src.split('/'))
        # </script> nằm trong chuỗi JS sẽ cắt đứt thẻ script khi nhúng thẳng
        code = code.replace('</script>', '<\\/script>')
        return '<script>\n' + code + '\n</script>'

    html = re.sub(r'<script src="([^"]+)"></script>', sub_script, html)

    if 'href="css/' in html or 'script src="js/' in html:
        raise SystemExit('LỖI: còn tham chiếu file ngoài chưa được nhúng')
    return html


def main():
    full = inline(read('index.html'))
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

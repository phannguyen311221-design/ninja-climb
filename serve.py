#!/usr/bin/env python3
"""Server tĩnh nhỏ để chạy thử game (python3 serve.py -> http://localhost:8777)."""
import functools
import http.server
import os
import socketserver

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = 8777

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    """Tắt cache — nếu không, sửa CSS/JS xong tải lại trang vẫn ra bản cũ."""

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()


Handler = functools.partial(NoCacheHandler, directory=ROOT)


class Server(socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == '__main__':
    with Server(('127.0.0.1', PORT), Handler) as httpd:
        print(f'Đang chạy tại http://localhost:{PORT}  (Ctrl+C để dừng)')
        httpd.serve_forever()

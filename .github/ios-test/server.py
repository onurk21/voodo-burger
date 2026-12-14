# Bir site klasörünü sunar; test sayfasının POST /sonuc isteğini dosyaya yazar.
import http.server, json, os, sys
root, port, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
harness = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'harness.html')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=root, **k)
    def do_GET(self):
        if self.path.startswith('/__harness.html'):
            body = open(harness, 'rb').read()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body); return
        return super().do_GET()
    def do_POST(self):
        data = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        with open(out, 'wb') as f: f.write(data)
        self.send_response(204); self.end_headers()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()

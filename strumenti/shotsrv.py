"""Riceve gli screenshot del gioco (POST con l'immagine) e li salva in strumenti/shots/. Solo per le prove."""
import http.server, os, urllib.parse
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
os.makedirs(D, exist_ok=True)
class H(http.server.BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()
    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = os.path.basename(q.get('n', ['shot.jpg'])[0])
        n = int(self.headers.get('Content-Length', 0))
        with open(os.path.join(D, name), 'wb') as f: f.write(self.rfile.read(n))
        self.send_response(200); self.cors(); self.end_headers(); self.wfile.write(b'ok')
    def log_message(self, *a): pass
http.server.HTTPServer(('127.0.0.1', 8779), H).serve_forever()

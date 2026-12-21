"""Local verification server for Part 3 browser checks."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json

class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path not in ("/__part3_results", "/__teach_results", "/__cdn_results"):
            self.send_error(404)
            return
        size = int(self.headers.get("Content-Length", "0"))
        if size > 200000:
            self.send_error(413)
            return
        data = json.loads(self.rfile.read(size))
        name = {"/__teach_results": "teach-browser-results.json", "/__cdn_results": "cdn-results.json",
                "/__part3_results": "part3-browser-results.json"}[self.path]
        Path(".runtime").mkdir(exist_ok=True)
        Path(".runtime", name).write_text(json.dumps(data, indent=2) + "\n")
        self.send_response(200)
        self.end_headers()

ThreadingHTTPServer(("127.0.0.1", 8767), Handler).serve_forever()


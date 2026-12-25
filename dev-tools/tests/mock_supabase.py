# Minimal PostgREST-like mock for testing cloud sync (table ss_kv). Usage: python3 mock_supabase.py 8801
import json,sys
from http.server import BaseHTTPRequestHandler,HTTPServer
from urllib.parse import urlparse,parse_qs
DB={}
class H(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def _c(self,code=200,body=None):
        self.send_response(code);self.send_header('Access-Control-Allow-Origin','*');self.send_header('Access-Control-Allow-Headers','*');self.send_header('Access-Control-Allow-Methods','GET,POST,OPTIONS')
        self.send_header('Content-Type','application/json');self.end_headers()
        if body is not None:self.wfile.write(json.dumps(body).encode())
    def do_OPTIONS(self):self._c(204)
    def _auth(self):return self.headers.get('apikey')=='anon-123' and bool(self.headers.get('x-shop-key'))
    def do_GET(self):
        if self.path.startswith('/_dump'):return self._c(200,DB)
        if not self._auth():return self._c(401,{'message':'bad key'})
        shop=self.headers.get('x-shop-key');q=parse_qs(urlparse(self.path).query)
        want=q.get('shop',[''])[0].replace('eq.','')
        if want!=shop:return self._c(200,[])
        self._c(200,[{'key':k,'value':v[0],'updated_at':v[1]} for (s,k),v in DB.items() if s==shop])
    def do_POST(self):
        if not self._auth():return self._c(401,{'message':'bad key'})
        shop=self.headers.get('x-shop-key');rows=json.loads(self.rfile.read(int(self.headers.get('Content-Length',0))) or '[]')
        for r in rows:
            if r['shop']!=shop:return self._c(403,{'message':'rls'})
            DB[(shop,r['key'])]=(r['value'],r['updated_at'])
        self._c(201)
HTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()

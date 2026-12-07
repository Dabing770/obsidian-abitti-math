import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json'};
http.createServer((req,res)=>{ const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
 if(!p.startsWith(root)) {res.writeHead(403);return res.end();}
 fs.readFile(p,(e,d)=>{ if(e){res.writeHead(404);return res.end('nf');} res.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'}); res.end(d);});
}).listen(5178,'127.0.0.1',()=>console.log('listening 5178'));

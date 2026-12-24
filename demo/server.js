import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const files = new Map([
  ['/', ['index.html','text/html; charset=utf-8']],
  ['/demo/index.html', ['index.html','text/html; charset=utf-8']],
  ['/demo/app.js', ['app.js','text/javascript; charset=utf-8']],
  ['/src/commerce.js', ['../src/commerce.js','text/javascript; charset=utf-8']],
  ['/src/commerce.css', ['../src/commerce.css','text/css; charset=utf-8']]
]);
createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.writeHead(302,{location:'/demo/index.html'}).end();return;}
  const file=files.get(path);
  if(!file){res.writeHead(404).end('Not found');return;}
  try{const body=await readFile(new URL(file[0],import.meta.url));res.writeHead(200,{'content-type':file[1],'x-content-type-options':'nosniff'}).end(body);}
  catch{res.writeHead(500).end('Demo asset unavailable');}
}).listen(4173,'127.0.0.1',()=>console.log('Demo: http://127.0.0.1:4173'));

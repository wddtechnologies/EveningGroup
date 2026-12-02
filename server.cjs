
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};

http.createServer((req,res)=>{
  let url; try { url = decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }

  const file = path.resolve(root,'.'+(url==='/'?'/index.html':url));

  if (!file.startsWith(root+path.sep) || !mime[path.extname(file)] || !(/^\/(index|browse|dashboard|postSkill|contact)\.html$/.test(url==='/'?'/index.html':url) || /^\/(dist|styles|data)\//.test(url))) {res.writeHead(404).end();return;}

  fs.readFile(file,(err,body)=>{if(err){res.writeHead(404).end('Not found');return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]+'; charset=utf-8'});res.end(body);});

}).listen(4200,'127.0.0.1',()=>console.log('Skillzville: http://localhost:4200'));

const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const root=__dirname+'/../site';
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.bin':'application/octet-stream','.jpg':'image/jpeg','.glb':'model/gltf-binary'}[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(0);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const phone=process.argv[2]==='phone';const p=await b.newPage(phone?{viewport:{width:400,height:820},hasTouch:true,isMobile:true}:{viewport:{width:960,height:600}});
p.on('console',m=>/error|warn/.test(m.type())&&console.log(m.type(),m.text().slice(0,300)));p.on('pageerror',e=>(console.log('ERR',e.message),process.exit(1)));
await p.route('**/three@0.170.0/**',r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(__dirname+'/../node_modules/three'+r.request().url().split('three@0.170.0')[1])}));
await p.route('**/fonts.g*/**',r=>r.abort());
await p.goto(`http://localhost:${srv.address().port}/#test`);await p.waitForFunction(()=>window.T,null,{timeout:120000});

const steps=JSON.parse(process.argv[3]||'[]');
for(const [n,js] of steps){const out=await p.evaluate(js);if(out!==undefined&&out!==null&&typeof out!=='object'||Array.isArray(out))console.log(n,JSON.stringify(out));if(n[0]!=='_'){await p.evaluate(async()=>{T.draw(window.SPP||20)});const t0=Date.now();await p.screenshot({path:__dirname+'/'+n+'.png',timeout:120000})}}
await b.close();srv.close()})();

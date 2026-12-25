// Operation Vanguard server: serves the game and relays co-op messages. No packages needed.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const DIR=path.join(__dirname,'public'),PORT=process.env.PORT||3000;
const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',mp3:'audio/mpeg',webmanifest:'application/manifest+json'};
const files=new Map();
for(const f of fs.readdirSync(DIR)){const ext=f.split('.').pop();if(!TYPES[ext]||f==='index.src.html')continue;const raw=fs.readFileSync(path.join(DIR,f));files.set('/'+f,{raw,gz:ext==='png'||ext==='mp3'?null:zlib.gzipSync(raw),type:TYPES[ext],tag:'"'+crypto.createHash('sha1').update(raw).digest('hex').slice(0,16)+'"'})}
files.set('/',files.get('/index.html'));
const server=http.createServer((q,s)=>{let p=q.url.split('?')[0];if(p==='/health'){s.end('ok');return}
const dl=p==='/download';/* a saved web page cannot run on an iPhone, so show the install steps instead */if(dl&&/iPhone|iPad|iPod/.test(q.headers['user-agent']||'')){s.writeHead(302,{Location:'/?install'});s.end();return}if(dl)p='/operation-vanguard.html';const f=files.get(p);if(!f||(q.method!=='GET'&&q.method!=='HEAD')){s.writeHead(404);s.end('Not found');return}
const h={'Content-Type':f.type,'Cache-Control':'no-cache',ETag:f.tag,'X-Content-Type-Options':'nosniff'};if(dl)h['Content-Disposition']='attachment; filename="operation-vanguard.html"';
if(q.headers['if-none-match']===f.tag&&!dl){s.writeHead(304,h);s.end();return}
const gz=f.gz&&/gzip/.test(q.headers['accept-encoding']||'');if(gz)h['Content-Encoding']='gzip';const b=gz?f.gz:f.raw;h['Content-Length']=b.length;s.writeHead(200,h);s.end(q.method==='HEAD'?undefined:b)});

/* ---- rooms ---- */
const rooms=new Map(),MAX=12,MAXMSG=64*1024;
const newCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let c;do c=Array.from({length:4},()=>A[crypto.randomInt(A.length)]).join('');while(rooms.has(c));return c};
const me=m=>{m=m&&typeof m==='object'?m:{};const o={n:String(m.n||'Soldier').slice(0,16)};for(const k of['h','a','c1','c2','s','l'])o[k]=m[k]|0;o.v=[0,1,2].map(i=>{const q=Array.isArray(m.v)&&Array.isArray(m.v[i])?m.v[i]:[0,2,0];return[q[0]|0,q[1]|0,q[2]|0]});return o};
const tell=(c,t,d)=>send(c,JSON.stringify([0,t,d]));
function join(c,r,m){if(r.p.size>=r.max)return tell(c,'err','That squad is full.');c.me=me(m);c.id=r.next++;c.room=r;tell(c,'room',{code:r.code,id:c.id,host:r.host||c.id,peers:[...r.p.values()].map(p=>({id:p.id,me:p.me}))});if(!r.host)r.host=c.id;for(const p of r.p.values())tell(p,'peer',{id:c.id,me:c.me});r.p.set(c.id,c)}
function leave(c){const r=c.room;if(!r)return;c.room=null;r.p.delete(c.id);if(!r.p.size){rooms.delete(r.code);return}for(const p of r.p.values())tell(p,'left',{id:c.id});if(r.host===c.id){r.host=r.p.keys().next().value;for(const p of r.p.values())tell(p,'host',r.host)}}
function onText(c,txt){let m;try{m=JSON.parse(txt)}catch(e){return}if(!Array.isArray(m)||typeof m[1]!=='string')return;const[to,t,d]=m;
if(!c.room){const mk=()=>{if(rooms.size>=200)return tell(c,'err','The server is full right now.');const r={code:newCode(),p:new Map,host:0,next:1,max:4};rooms.set(r.code,r);join(c,r,d.me)};if(!d||typeof d!=='object')return;
if(t==='create')mk();else if(t==='join'){const r=rooms.get(String(d.code||'').toUpperCase());r?join(c,r,d.me):tell(c,'err','No squad with that code. Check it and try again.')}else if(t==='quick'){let r;for(const x of rooms.values())if(x.open&&x.p.size<x.max){r=x;break}if(r)join(c,r,d.me);else{mk();if(c.room)c.room.open=true}}return}
if(['room','peer','left','host','err'].includes(t))return;if((t==='start'||t==='init')&&c.id!==c.room.host)return;if(t==='max'){if(c.id===c.room.host)c.room.max=d===48?48:d===12?MAX:4;return}if(t==='me')c.me=me(d);
const out=JSON.stringify([c.id,t,d]);for(const p of c.room.p.values())if(p!==c&&(!to||p.id===to))send(p,out)}

/* ---- WebSocket framing ---- */
function frame(op,buf){const n=buf.length,h=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):(()=>{const b=Buffer.alloc(10);b[0]=128|op;b[1]=127;b.writeBigUInt64BE(BigInt(n),2);return b})();return Buffer.concat([h,buf])}
function send(c,s){if(c.dead)return;if(c.sock.writableLength>1e6){c.sock.destroy();return}c.sock.write(frame(1,Buffer.from(s)))}
const conns=new Set;
server.on('upgrade',(q,sock)=>{const key=q.headers['sec-websocket-key'];if(q.url.split('?')[0]!=='/ws'||!key||conns.size>=600){sock.destroy();return}
const o=q.headers.origin;if(o){let h='';try{h=new URL(o).host}catch(e){}if(h!==q.headers.host){sock.destroy();return}}
sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');sock.setNoDelay(true);
const c={sock,room:null,id:0,alive:true,dead:false,n:0,win:Date.now()};conns.add(c);let buf=Buffer.alloc(0),parts=[],size=0;
const end=()=>{if(c.dead)return;c.dead=true;conns.delete(c);leave(c);sock.destroy()};sock.on('close',end);sock.on('error',end);sock.on('end',end);
sock.on('data',d=>{buf=buf.length?Buffer.concat([buf,d]):d;while(!c.dead&&buf.length>=2){const op=buf[0]&15,fin=buf[0]&128;let n=buf[1]&127,i=2;if(!(buf[1]&128))return end();if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);i=4}else if(n===127){if(buf.length<10)return;const b=buf.readBigUInt64BE(2);if(b>BigInt(MAXMSG))return end();n=Number(b);i=10}if(n>MAXMSG)return end();if(buf.length<i+4+n)return;
const k=buf.subarray(i,i+4),p=Buffer.from(buf.subarray(i+4,i+4+n));for(let j=0;j<n;j++)p[j]^=k[j&3];buf=buf.subarray(i+4+n);c.alive=true;
if(op===8)return end();if(op===9){sock.write(frame(10,p));continue}if(op===10)continue;if(op===1||op===0){size+=n;if(size>MAXMSG)return end();parts.push(p);if(!fin)continue;const t=Date.now();if(t-c.win>1000){c.win=t;c.n=0}const s=Buffer.concat(parts).toString();parts=[];size=0;if(++c.n<=60)onText(c,s)}}})});
setInterval(()=>{for(const c of conns){if(!c.alive){c.sock.destroy();continue}c.alive=false;c.sock.write(frame(9,Buffer.alloc(0)))}},25000).unref();
server.listen(PORT,'0.0.0.0',()=>console.log('Operation Vanguard on port '+PORT));

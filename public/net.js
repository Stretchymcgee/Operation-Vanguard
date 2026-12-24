/* ===== Co-op: a small relay server passes messages, the first player hosts the Vesk ===== */
let ws=null,room=null;const COOP=self.OV_COOP!==false&&location.protocol.startsWith('http');
const netSend=(t,d,to=0)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify([to,t,d]))};
function connect(first){if(ws)leaveRoom();lobbyMsg('Connecting. A sleeping server can take up to a minute to wake.');ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');const w=ws;w.onopen=()=>w.send(JSON.stringify([0,first.t,{...first,me:look_()}]));w.onerror=()=>lobbyMsg('Could not reach the server. Try again in a moment.');w.onclose=()=>{if(ws===w){const was=net.on;ws=null;room=null;net.on=0;net.host=1;rem.clear();if(was){if(mode==='play')feed('Connection lost. Carrying on solo');lobbyMsg('Disconnected from the squad.')}lobby()}};w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}try{onMsg(m[0],m[1],m[2])}catch(x){console.error(x)}}}
function leaveRoom(){const w=ws;ws=null;room=null;net.on=0;net.host=1;net.id=1;rem.clear();net.ev=[];if(w)try{w.close()}catch(e){}lobbyMsg('');lobby()}
const mkRem=(id,me)=>{const r={id,me:cleanMe(me),x:0,y:2,z:0,nx:0,ny:2,nz:0,yaw:0,nyaw:0,pitch:0,hp:100,sh:100,vx:0,vz:0,gait:0,gun:'ar0',veh:0,loud:0,cd:0,score:0,kills:0};rem.set(id,r);return r};
const int=(v,a,b)=>V.min(b,V.max(a,v|0)),cleanMe=m=>({n:String(m&&m.n||'Soldier').slice(0,16),h:int(m.h,0,24),a:int(m.a,0,14),c1:int(m.c1,0,11),c2:int(m.c2,0,11),s:int(m.s,0,19),l:int(m.l,1,50)});
function onMsg(from,t,d){
if(t==='room'){room=d.code;net.on=1;net.id=d.id;net.host=d.host===d.id?1:0;net.code=d.code;rem.clear();for(const p of d.peers)mkRem(p.id,p.me);lobbyMsg('');lobby();return}
if(t==='err'){lobbyMsg(d);const w=ws;ws=null;if(w)w.close();return}
if(t==='peer'){mkRem(d.id,d.me);lobby();if(net.host&&mode==='play'){netSend('init',{o:g.o,w:g.wave,ph:g.phase,pt:g.pt,l:g.lives,m:Object.keys(g.mods)},d.id);g.lives++}if(mode==='play')feed(rem.get(d.id).me.n+' joined');return}
if(t==='left'){const r=rem.get(d.id);rem.delete(d.id);if(r&&mode==='play')feed(r.me.n+' left');for(const v of vs){const i=v.seats.indexOf(d.id);if(i>=0)v.seats[i]=0}net.out.delete(d.id);net.rdy.delete(d.id);lobby();return}
if(t==='host'){const was=net.host;net.host=d===net.id?1:0;if(net.host&&!was&&mode==='play'){nid+=100000;for(const e of en)e.drop=0;for(const s of ships)s.load=[];feed('You are now the squad leader')}lobby();return}
const r=rem.get(from);if(t==='me'){if(r)r.me=cleanMe(d);lobby();return}
if(t==='start'){audio();newGame(d);return}
if(t==='init'){newGame(d.o);g.wave=d.w;g.phase=d.ph;g.pt=d.pt;g.lives=d.l;for(const m of d.m){const q=MODS.find(x=>x[0]===m);if(q){g.mods[m]=1;g.mul+=q[3];if(m==='dark'){TOD=2;atmosphere()}}}if(d.ph!=='setup')closeSetup();return}
if(t!=='s'||!r||mode!=='play'||!g)return;
const p=d.p;[r.nx,r.ny,r.nz]=p;r.nyaw=p[3];r.pitch=p[4];r.hp=p[5];r.sh=p[6];const f=p[7];r.dead=f&1;r.fire=f&2;r.run=f&4;r.loud=f&16?3:0;r.ml=f&32;r.gun=WPN[p[8]]?p[8]:'ar0';r.score=p[9];r.kills=p[10];if(!r.init){r.init=1;r.x=r.nx;r.y=r.ny;r.z=r.nz}
if(d.v){const v=vs.find(v=>v.id===d.v[0]);if(v&&v.seats[0]===from){[,v.nx,v.ny,v.nz,v.nyaw,v.npitch,v.sp,v.vx,v.vz]=d.v;v.air=d.v[9]}}
for(const e of d.e||[])onEv(from,r,e);if(d.h&&!net.host)onHost(d.h)}
function onEv(from,r,a){switch(a[0]){
case'b':bolts.push({x:a[1],y:a[2],z:a[3],vx:a[4],vy:a[5],vz:a[6],t:3.4,d:a[7],kd:a[8]});boltFx({x:a[1],y:a[2],z:a[3]},a[8]);break;
case'n':{const n={x:a[1],y:a[2],z:a[3],vx:a[4],vy:a[5],vz:a[6],t:a[7],r:a[8],d:0,src:'none'};if(a[9]==='foe'){n.src='foe';n.d=a[10]}else{n.kd=a[9]||undefined;n.big=a[10]}nades.push(n);break}
case'x':boom(a[1],a[2],a[3],a[4],a[5],a[6]);break;
case's':ships.push({pad:a[1],t:a[2],load:Array(a[3]).fill(0)});if(a[2]===0){if(g.phase!=='fight')g.wave++;g.phase='fight';closeSetup();banner()}break;
case'h':if(net.host){const e=en.find(e=>e.id===a[1]);if(e){const o={ion:a[4],dx:a[5],dz:a[6],w:a[7],gd:a[8],by:from};for(const k in FL)if(a[3]&FL[k])o[k]=1;hurtE(e,V.min(5000,+a[2]||0),o)}}break;
case'k':{const e=en.find(e=>e.id===a[1]);if(e){const o={dx:a[4],dz:a[5],w:a[6]};for(const k in FL)if(a[3]&FL[k])o[k]=1;onKill(e,a[2],o)}break}
case'd':if(a[1]===net.id){hurtPl(a[2],a[3],a[4]);pl.vx+=a[5];pl.vz+=a[6];if(a[7])pl.slow=1.6}break;
case'die':if(net.host)onDie(from);break;case'rv':if(a[1]===net.id)revive();break;case'tx':if(a[1]===net.id)big(a[2],a[3]);break;
case'in':if(net.host)seatReq(from,a[1],a[2]);break;case'vd':case'vk':{const v=vs.find(v=>v.id===a[1]);if(v){if(a[0]==='vk'&&net.host)emit('vd',v.id);killV(v)}break}
case'buy':if(net.host&&g.phase==='setup'&&(VT[a[1]]||a[1]==='life'||a[1]==='fix'))doBuy(a[1]);break;case'rd':if(net.host)ready(from);break;
case'su':g.phase='setup';g.pt=30;g.lives=a[1];g.choices=a[2];localSetup();break;case'md':pickMod(a[1]);break;case'wc':g.phase='wait';g.pt=6;waveClear();break;case'end':over();break}}
function onHost(h){[g.wave,g.phase,,g.lives,g.left]=h.g;if(V.abs(g.pt-h.g[2])>1)g.pt=h.g[2];
const seen=new Set;for(const a of h.en){seen.add(a[0]);let e=en.find(e=>e.id===a[0]);if(!e){if(!EKEY[a[1]])continue;e=mkEnemy(a[0],EKEY[a[1]],a[2],a[3],a[4])}e.nx=a[2];e.ny=a[3];e.nz=a[4];e.na=a[5];e.hp=a[6]*e.mh/100;e.s=a[7];const f=a[8];e.b=f&1;e.panic=f&2?.3:0;e.atk=f&4?.4:0;e.cl=f&8?1:0;if(f&16){if(!(e.tel>0))e.tel=1}else e.tel=0;e.und=f&32?1:0;if(f&64)e.sg=0;if(f&128)e.cold=.3;if(f&256)e.burn=.3;e.tid=a[9]}for(let i=en.length-1;i>=0;i--)if(!seen.has(en[i].id))en.splice(i,1);
const sv_=new Set;for(const a of h.vs){sv_.add(a[0]);let v=vs.find(v=>v.id===a[0]);if(!v)v=mkV(a[0],VK[a[1]],a[4],a[5],a[6]);v.hp=a[2];v.seats=a[3];if(!v.seats[0]){v.nx=a[4];v.ny=a[5];v.nz=a[6];v.nyaw=a[7];v.vx=v.vz=v.sp=0;v.air=v.ny>1&&v.ny>floorAt(v.nx,v.nz,v.ny)+.5?1:0}}for(let i=vs.length-1;i>=0;i--)if(!sv_.has(vs[i].id))vs.splice(i,1);syncSeat()}
const r2=v=>V.round(v*100)/100,r1=v=>V.round(v*10)/10;
function netTick(dt){if(!net.on||mode!=='play'||!g)return;net.t-=dt;if(net.t>0)return;net.t=.08;const f=(pl.dead?1:0)|(pl.fireN&&!pl.dead?2:0)|(pl.run?4:0)|(pl.aim>.5?8:0)|(pl.loud>0?16:0)|(pl.melee>0?32:0),d={p:[r2(pl.x),r2(pl.y),r2(pl.z),r2(pl.yaw),r2(pl.pitch),V.round(pl.hp),V.round(pl.sh),f,pl.guns[pl.gi].k,g.score,g.kills]};if(net.ev.length){d.e=net.ev;net.ev=[]}const v=vOf();if(v&&pl.seat===0)d.v=[v.id,r2(v.x),r2(v.y),r2(v.z),r2(v.yaw),r2(v.pitch),r1(v.sp),r1(v.vx),r1(v.vz),v.air?1:0];
if(net.host)g.left=en.length+ships.reduce((a,s)=>a+s.load.length,0);if(net.host)d.h={g:[g.wave,g.phase,r1(g.pt),g.lives,g.left],en:en.map(e=>[e.id,EKEY.indexOf(e.t),r2(e.x),r2(e.y),r2(e.z),r2(wrap(e.a)),V.ceil(e.hp/e.mh*100),V.round(e.s),(e.b>0?1:0)|(e.panic>0?2:0)|(e.atk>0?4:0)|(e.cl?8:0)|(e.tel>0?16:0)|(e.und?32:0)|(e.k.sg&&e.sg<=0?64:0)|(e.cold>0?128:0)|(e.burn>0?256:0),e.tid]),vs:vs.map(v=>[v.id,VK.indexOf(v.t),V.round(v.hp),v.seats,r2(v.x),r2(v.y),r2(v.z),r2(v.yaw)])};netSend('s',d)}
function remStep(dt){for(const r of rem.values()){const q=1-V.exp(-dt*12),ox=r.x,oz=r.z;r.x=lerp(r.x,r.nx,q);r.y=lerp(r.y,r.ny,q);r.z=lerp(r.z,r.nz,q);r.yaw+=wrap(r.nyaw-r.yaw)*q;r.vx=lerp(r.vx,(r.x-ox)/dt,.3);r.vz=lerp(r.vz,(r.z-oz)/dt,.3);r.gait+=hyp(r.vx,r.vz)*dt;r.cd-=dt;
if(r.fire&&!r.dead&&r.cd<=0){const v=r.veh&&vs.find(v=>v.id===r.veh),role=v&&v.k.seats[r.seat],k=v&&role!=='Passenger'?(v.t==='jackal'?VG.chain:v.t==='guardian'?VG.dual:r.seat?VG.coax:null):WPN[r.gun];if(!k){r.cd=.2;continue}r.cd=k.rate;const c=V.cos(r.pitch),F=[-V.sin(r.yaw)*c,V.sin(r.pitch),-V.cos(r.yaw)*c],o=v?[v.x+F[0]*2,v.y+2.5,v.z+F[2]*2]:[r.x+F[0]*.9,r.y+1.35,r.z+F[2]*.9];gunSound(k,{x:o[0],z:o[2]},1);flash(...o,k.quiet?3:7,k.col.map(q=>q*1.6),.06);if(!k.k||k.k==='fl'){const t=ray(o[0],o[1],o[2],...F,k.k==='fl'?12:120).t;if(k.k==='fl')puff(...o,F[0]*16,F[1]*16,F[2]*16,.6,.16,1.6,[1.8,.7,.15]);else tracers.push({a:o,b:o.map((q,i)=>q+F[i]*t),t:.06,l:.06,c:k.col,w:k.rail?.06:.022,z:k.arc})}}}}

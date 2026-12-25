/* ===== Battle royale: Vanguard Royale, Cash grab, Reload =====
   12 squads of 4. The host runs the rules and the bots; each player runs their own body. */
const BRM={br:1,brc:1,brr:1},isBR=()=>!!(g&&g.br),BRS=12,BR_R=[420,230,130,70,32,8,0],BR_PITZ=265,BR_PITY=60,pitX=k=>230-k*24;
/* player states */
const AL=0,WAIT=1,QUEUE=2,PIT=3,OUT=4;
const brSq=id=>g.tm[id],brMy=()=>g.br.p[net.id],brMates=s=>Object.keys(g.tm).map(Number).filter(i=>g.tm[i]===s);
const brCashFmt=n=>'$'+V.round(n).toLocaleString();
function brFoe(a,b){const p=g.br.p[a],q=g.br.p[b];if((p&&p.s===PIT)||(q&&q.s===PIT))return!!(p&&q&&p.s===PIT&&q.s===PIT&&p.vs===b);return g.tm[a]!==g.tm[b]}

/* ---- knocked down, revives and the throwing knife ---- */
const BR_BLEED=30,BR_REVIVE=5;
const brIsDown=id=>id===net.id?!!(pl&&pl.down):!!(rem.get(id)||{}).down;
/* a squadmate who is still on their feet */
const brUp=id=>brMates(brSq(id)).some(i=>{if(i===id||!g.br.p[i]||g.br.p[i].s!==AL||brIsDown(i))return false;const f=brBody(i);return !!(f&&!f.dead)});
const brHelped=(id,at)=>brMates(brSq(id)).some(i=>{if(i===id||brIsDown(i))return false;const f=brBody(i);return !!(f&&!f.dead&&hyp(f.x-at.x,f.z-at.z)<2.4)});
function brDown(by){if(pl.down||!g.br.p[net.id]||g.br.p[net.id].s!==AL||!brUp(net.id))return false;pl.down=1;pl.downBy=by;pl.hp=100;pl.sh=0;pl.ar=0;pl.aim=0;pl.slide=0;pl.crouch=1;pl.pc=0;pl.rvId=0;brClose();big('You are down','Crawl to a squadmate for a revive');man('die',.6);brNote(nameOf(net.id)+' is down');return true}
function brDownBot(r,by){if(r.down||!g.br.p[r.id]||g.br.p[r.id].s!==AL||!brUp(r.id))return false;r.down=1;r.downBy=by;r.hp=100;r.sh=0;r.crouch=1;r.fire=0;r.b=null;if(by===net.id){feed('Knocked down '+nameOf(r.id));mark(1)}else if(g.tm[r.id]===brSq(net.id))feed(nameOf(r.id)+' is down');return true}
function brBotDie(r,by,w,f){r.down=0;r.crouch=0;r.hp=0;r.dead=1;emit('pk',r.id,by||0,w||'',f||0);onPK(r.id,by||0,w||'',f||0)}
function brStand(id){if(id===net.id){if(pl.down&&!pl.dead){pl.down=0;pl.hp=50;pl.crouch=0;pl.lastHit=time;big('Revived');tone(.3,500,1000,.2,null,'triangle')}}else{const r=rem.get(id);if(r&&r.down){r.down=0;r.crouch=0;r.hp=50;r.b=null}}}
function brRevive(id){if(id===net.id||net.host&&rem.has(id)&&rem.get(id).bot)brStand(id);else emit('up',id)}
/* bleeding out, and the revive you are giving */
function brDownStep(dt){if(pl.down&&!pl.dead){if(!brUp(net.id))return die(pl.downBy||0,'',0);if(!brHelped(net.id,pl)){pl.hp-=dt*100/BR_BLEED;if(pl.hp<=0)die(pl.downBy||0,'',0)}}
if(pl.rvId){const f=brBody(pl.rvId);if(pl.dead||pl.down||!f||f.dead||!brIsDown(pl.rvId)||hyp(f.x-pl.x,f.z-pl.z)>2.8||pl.fireN){pl.rvId=0;pl.rvT=0}else if((pl.rvT+=dt)>=BR_REVIVE){brRevive(pl.rvId);brNote(nameOf(net.id)+' revived '+nameOf(pl.rvId));pl.rvId=0;pl.rvT=0}}}
function brKnife(){if(pl.down||pl.pod||pl.mcd>0||pl.swap>0)return;pl.mcd=4;pl.melee=.4;pl.rl=0;const F=fwd();addN({x:pl.x+F[0]*.4,y:pl.eye-.08,z:pl.z+F[2]*.4,vx:F[0]*38,vy:F[1]*38+.4,vz:F[2]*38,t:1.2,r:0,d:60,src:'me',kd:'kn',w:'kn'});sfx('swing',null,.8,1.4);man('effort',.4)}

/* ---- roster ---- */
function brRoster(o){o.tm={};o.bots=[];const ids=[net.id,...humans().map(r=>r.id)];ids.forEach((id,i)=>o.tm[id]=i/4|0);let n=0;for(let s=0;s<BRS;s++){let c=ids.filter(id=>o.tm[id]===s).length;while(c++<4){const id=1001+n++;o.bots.push(id);o.tm[id]=s}}}

/* ---- the map ---- */
function brMap(o){makeOrb(o.map%10,o.tod,o.seed,[]);const c=COL.steel,w=COL.wall;
for(let k=0;k<3;k++){const x=pitX(k),z=BR_PITZ,y=BR_PITY;Box(x,z,19,25,1,y-1,mixc(c,COL.ground,.4),-2,{roof:1});for(const s of[1,-1]){Box(x+s*9,z,1,24,5,y,w,-2);Box(x,z+s*12,19,1,5,y,w,-2);Box(x+s*3.5,z+s*3,3,1,1.3,y,c,-2);Box(x-s*4,z+s*6.5,1,3,2,y,c,-2);S.put(BOX,T(null,x,y+4.4,z+s*11.4,0,0,0,17,.2,.1),ORANGE,1)}Box(x,z,2,2,2.2,y,c,-2)}
indexMap();planetEnv();staticDirty=true}
const brClear=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(GH[cell(x+a,z+b)]>0)return false;return true};
/* the same seed gives every player the same boxes, stations and circles */
function brLayout(sd){seed(sd^0x51a7);const towns=[];for(const[k,t]of OM.Z)if(TOWN[t]&&t!=='mesa'&&t!=='grove'||t==='block'||t==='compound'){const i=V.floor(k/200)-50,j=k%200-50;if(V.abs(i*24)<250&&V.abs(j*24)<250)towns.push([i*24,j*24])}
const spot=town=>{for(let n=0;n<80;n++){let x,z;if(town&&towns.length){const p=Rp(towns);x=p[0]+Rr(-11,11);z=p[1]+Rr(-11,11)}else{x=Rr(-245,245);z=Rr(-245,245)}if(brClear(x,z))return{x,y:floorAt(x,z,.6),z}}return{x:Rr(-20,20),y:0,z:Rr(-20,20)}};
const boxes_=[];for(let i=0;i<260;i++)boxes_.push({...spot(i%4!==0),id:i});
const st=[];for(let n=0;n<400&&st.length<11;n++){const p=spot(n%2);if(st.every(q=>hyp(q.x-p.x,q.z-p.z)>(n<250?110:60)))st.push(p)}
const ring=[{x:0,z:0}];for(let i=1;i<BR_R.length;i++){const q=ring[i-1],d=V.min(120,(BR_R[i-1]-BR_R[i])*.6)*(i===1?.5:1),a=R()*2*PI,r=V.sqrt(R())*d;ring.push({x:clamp(q.x+V.cos(a)*r,-150,150),z:clamp(q.z+V.sin(a)*r,-150,150)})}
const off=R()*2*PI,drop=[];for(let s=0;s<BRS;s++){const a=off+s/BRS*2*PI,r=Rr(120,210);drop.push(openNear(V.cos(a)*r,V.sin(a)*r,0,14))}
return{boxes:boxes_,st,ring,drop,towns,spot}}
/* circle number i closes during the last minute of round i */
function brRing(t){const L=g.br.ring,n=BR_R.length-1;let i=1;while(i<n&&t>=(i<6?i*180:1080))i++;const end=i<6?i*180:1080,len=i<6?60:120,a=L[i-1],b=L[i],k=clamp((t-(end-len))/len,0,1);return{i,x:lerp(a.x,b.x,k),z:lerp(a.z,b.z,k),r:lerp(BR_R[i-1],BR_R[i],k),nx:b.x,nz:b.z,nr:BR_R[i],wait:end-len-t,closing:k>0&&k<1,end:end-t}}

/* ---- start ---- */
function brStart(o){g.tm={...o.tm};g.ts=[0,0];g.st={};g.flags=[];g.phase='live';g.time=3600;g.ex={s:-1,t:0};g.ocd={};g.sel=[];g.pn=o.map%10;calls=[];kits=[];sent=[];fires=[];folk=[];drops=[];cut=null;
const L=brLayout(o.seed),cash=o.md==='brc';g.br={...L,t:-12,p:{},money:Array(BRS).fill(500),earn:Array(BRS).fill(0),gone:Array(BRS).fill(0),open:new Set,crates:[],obj:[],fights:[null,null,null],roam:[],inv:[],evT:0,outT:0};
for(const id in g.tm){g.br.p[id]={s:AL,n:0,w:0,pit:0,vs:0,q:0};stat_(+id)}
for(const id of o.bots){const r=mkBot(id);brPlaceBot(r,true)}
if(cash&&net.host){for(let i=0;i<20;i++)g.br.obj.push(brNewObj(i<6?1:0,200))}
document.body.classList.add('orb');hudN={};brHuman(true);$('tmap').hidden=false;$('hud').style.visibility='';big(GMODES[o.md][0],'Tap the map to choose where your squad lands')}
const brGuns=()=>{const w=newGun('pi0',{});w.res=w.d.res;w.mag=w.d.mag;return[w]};
/* a fresh body: pistol only, dropping from the sky */
function brHuman(first){spawnPl();pl.guns=brGuns();pl.gi=0;pl.nades=0;pl.brn=brMy().n;pl.loadT=0;const s=brSq(net.id);let x,z;
if(first){const d=g.br.drop[s],k=brMates(s).indexOf(net.id);x=d.x+[-5,5,-5,5][k&3];z=d.z+[-5,-5,5,5][k&3]}else{const m=brMates(s).map(brBody).find(f=>f&&f.id!==net.id&&!f.dead&&f.y<30);const R_=brRing(g.br.t),a=rnd(2*PI),d=m?rnd(8,18):rnd(0,V.max(4,R_.r*.7));const q=openNear(clamp((m?m.x:R_.x)+V.cos(a)*d,-230,230),clamp((m?m.z:R_.z)+V.sin(a)*d,-230,230),0,8);x=q.x;z=q.z}
pl.x=x;pl.z=z;pl.y=first?140:95;pl.vy=first?0:-20;pl.eye=pl.y+1.62;pl.vx=pl.vz=0;pl.ground=false;pl.pod=1;pl.inv=first?9:4;pl.pitch=-1.1;pl.yaw=V.atan2(pl.x,pl.z)}
function brPitSpawn(){const p=brMy(),x=pitX(p.k),z=BR_PITZ+p.side*9;spawnPl();pl.guns=brGuns();pl.gi=0;pl.nades=1;pl.brn=p.n;pl.x=x+4*p.side;pl.z=z;pl.y=BR_PITY;pl.eye=pl.y+1.62;pl.yaw=p.side>0?0:PI;pl.pitch=0;pl.inv=2.5;pl.pod=0;big('The Pit','Win this 1 v 1 to get back in')}
const brBody=id=>id===net.id?(pl&&{id,x:pl.x,y:pl.y,z:pl.z,dead:pl.dead,o:pl}):rem.has(id)?(r=>({id,x:r.x,y:r.y,z:r.z,dead:r.dead,o:r}))(rem.get(id)):null;
function brPlaceBot(r,first){const s=brSq(r.id),p=g.br.p[r.id],k=brMates(s).indexOf(r.id)&3;let x,z;if(p&&p.s===PIT){x=pitX(p.k)+4*p.side;z=BR_PITZ+p.side*9;r.y=BR_PITY;r.air=0;r.yaw=p.side>0?0:PI}else{if(first){const d=g.br.drop[s];x=d.x+[-5,5,-5,5][k];z=d.z+[-5,-5,5,5][k];r.y=140}else{const m=brMates(s).map(brBody).find(f=>f&&f.id!==r.id&&!f.dead&&f.y<30),R_=brRing(g.br.t),a=rnd(2*PI),d=m?rnd(8,18):rnd(0,V.max(4,R_.r*.7)),q=openNear(clamp((m?m.x:R_.x)+V.cos(a)*d,-230,230),clamp((m?m.z:R_.z)+V.sin(a)*d,-230,230),0,8);x=q.x;z=q.z;r.y=95}r.air=1;r.yaw=rnd(6)}r.x=r.nx=x;r.z=r.nz=z;r.ny=r.y;r.vx=r.vz=0;r.pitch=0}

/* ---- rules (host) ---- */
function brRespawn(id){const p=g.br.p[id];if(!p)return;p.s=AL;p.n++;p.w=0;if(id>1000&&rem.has(id)){const r=rem.get(id);r.down=0;r.crouch=0;r.dead=0;r.hp=100;r.sh=100;r.inv=4;r.gun='pi0';r.b=null;brPlaceBot(r)}}
function brPitEnter(id,k,side,vs_){const p=g.br.p[id];p.s=PIT;p.k=k;p.side=side;p.vs=vs_;p.pit=1;p.n++;if(id>1000&&rem.has(id)){const r=rem.get(id);r.down=0;r.crouch=0;r.dead=0;r.hp=100;r.sh=100;r.inv=2.5;r.gun='pi0';r.b=null;brPlaceBot(r)}}
function brFightEnd(k,win){const f=g.br.fights[k];if(!f)return;g.br.fights[k]=null;const lose=win===f.a?f.b:f.a,p=g.br.p[lose];if(p){p.s=OUT;p.vs=0;if(lose>1000&&rem.has(lose))rem.get(lose).dead=1}if(g.br.p[win]){g.br.p[win].vs=0;brRespawn(win);brNote(nameOf(win)+' won the Pit and is back')}brNote(nameOf(lose)+' lost in the Pit');brCheck()}
/* everyone learns of a death through onPK; only the host decides what it means */
function brDeath(v,k){if(!net.host||!g.br.p[v])return;const p=g.br.p[v],md=g.o.md;if(k&&k!==v&&g.tm[k]!==undefined&&g.tm[k]!==g.tm[v])brEarn(g.tm[k],300);
if(p.s===PIT){const i=g.br.fights.findIndex(f=>f&&(f.a===v||f.b===v));if(i>=0)brFightEnd(i,g.br.fights[i].a===v?g.br.fights[i].b:g.br.fights[i].a);return}
if(p.s!==AL)return;if(md==='brc'){p.s=WAIT;p.w=6}else if(md==='brr'){if(g.br.t<540){p.s=WAIT;p.w=8}else p.s=OUT}else if(!p.pit&&g.br.t<540){p.s=QUEUE;p.w=0;p.q=g.br.t}else p.s=OUT;brCheck()}
/* a squad is finished when nobody in it can still fight */
const brAliveSq=s=>brMates(s).some(i=>{const t=g.br.p[i].s;return t===AL||(g.o.md==='br'&&(t===QUEUE||t===PIT))});
const brLeft=()=>g.br.gone.filter(x=>!x).length;
function brCheck(){if(!net.host||g.br.t<0||g.br.won!==undefined)return;for(let s=0;s<BRS;s++){if(g.br.gone[s]||brAliveSq(s))continue;g.br.gone[s]=brLeft();for(const i of brMates(s)){g.br.p[i].s=OUT;if(i>1000&&rem.has(i))rem.get(i).dead=1}brNote('Squad '+(s+1)+' is out. '+brLeft()+' left')}
if(brLeft()<=1){const s=g.br.gone.findIndex(x=>!x);brFinish(s)}}
function brFinish(s){if(g.br.won!==undefined)return;g.br.won=s;emit('end',s,g.br.earn,g.st);netFlush();brOver(s)}
function brNote(t){feed(t);emit('nt',t)}
function brEarn(s,n){g.br.money[s]+=n;g.br.earn[s]+=n}
function brPay(s,n){if(net.host){if(n>0)brEarn(s,n);else g.br.money[s]+=n}else{g.br.money[s]+=n;if(n>0)g.br.earn[s]+=n;emit('bm',s,n)}}
function brBuyBack(id,s){if(!net.host)return;const p=g.br.p[id];if(!p||g.tm[id]!==s||g.br.gone[s]||(p.s!==OUT&&p.s!==QUEUE)||g.br.money[s]<BR_BUYBACK)return;g.br.money[s]-=BR_BUYBACK;brRespawn(id);brNote(nameOf(id)+' was bought back')}
function brNewObj(vault,lim){for(let n=0;n<40;n++){const p=g.br.spot(n%3),R_=brRing(g.br.t);if(hyp(p.x-R_.x,p.z-R_.z)<V.min(lim,R_.nr+25))return{x:V.round(p.x),y:p.y,z:V.round(p.z),v:vault,p:0,by:-1}}const R_=brRing(g.br.t),q=openNear(R_.nx,R_.nz,0,V.max(6,R_.nr*.8));return{x:q.x,y:0,z:q.z,v:vault,p:0,by:-1}}

function brFlow(dt){const b=g.br;b.t+=dt;if(b.t<0){for(const r of rem.values())if(r.bot){const d=b.drop[brSq(r.id)],k=brMates(brSq(r.id)).indexOf(r.id)&3;r.x=r.nx=d.x+[-5,5,-5,5][k];r.z=r.nz=d.z+[-5,-5,5,5][k]}return}
const R_=brRing(b.t),F=fighters().filter(f=>!f.dead&&g.br.p[f.id]);
/* bots: the ones far from every player think less often */
const hs=F.filter(f=>f.id<1000);b.tick=(b.tick||0)+1;for(const r of rem.values())if(r.bot){const far=hs.length&&hs.every(h=>hyp(h.x-r.x,h.z-r.z)>150);r.acc=(r.acc||0)+dt;if(far&&!r.air&&(b.tick+r.id)%3)continue;brBot(r,V.min(.1,r.acc));r.acc=0}
/* ring burns, twice a second */
b.burn=(b.burn||0)-dt;if(b.burn<=0){b.burn=.5;for(const r of rem.values())if(r.bot&&!r.dead&&b.p[r.id].s===AL&&hyp(r.x-R_.x,r.z-R_.z)>R_.r)hurtBot(r,(4+R_.i*3)/2,0,'',0);for(const v of[...vs])if(hyp(v.x-R_.x,v.z-R_.z)>R_.r)vehHurt(v,v.mh*.02,0)}
for(const id in b.p){const p=b.p[id];if(p.s===WAIT&&(p.w-=dt)<=0)brRespawn(+id)}
/* the Pit: pair up the two who have waited longest */
if(g.o.md==='br'){const q=Object.keys(b.p).map(Number).filter(i=>b.p[i].s===QUEUE).sort((a,c)=>b.p[a].q-b.p[c].q);for(let k=0;k<3&&q.length>=2;k++)if(!b.fights[k]){const x=q.shift(),y=q.shift();b.fights[k]={a:x,b:y,t:45};brPitEnter(x,k,1,y);brPitEnter(y,k,-1,x)}
if(q.length===1&&b.t-b.p[q[0]].q>30){brNote(nameOf(q[0])+' got a free return, no one to fight');brRespawn(q[0])}
for(let k=0;k<3;k++){const f=b.fights[k];if(!f)continue;if(!g.tm.hasOwnProperty(f.a)){brFightEnd(k,f.b);continue}if(!g.tm.hasOwnProperty(f.b)){brFightEnd(k,f.a);continue}if((f.t-=dt)<=0){const h=i=>{const o=i===net.id?pl:rem.get(i);return o?o.hp+(o.sh||0):0};brFightEnd(k,h(f.a)>=h(f.b)?f.a:f.b)}}}
if(b.t>=150&&!b.crates.length){const L=[],add=(x,z)=>{const q=openNear(clamp(x,-235,235),clamp(z,-235,235),0,12);L.push([V.round(q.x),V.round(q.z)])};for(let i=0;i<9;i++){const a=i*.7+rnd(.4),r=rnd(20,V.max(40,R_.nr*.9));add(R_.nx+V.cos(a)*r,R_.nz+V.sin(a)*r)}for(const h of hs.slice(0,8))add(h.x+rnd(-20,20),h.z+rnd(-20,20));b.crates=L;b.ct=b.t;brNote('Loadout boxes are dropping. Look for the blue beams')}
if(g.o.md==='brc'){for(let i=0;i<b.obj.length;i++){const o=b.obj[i],near=F.filter(f=>hyp(f.x-o.x,f.z-o.z)<(o.v?4.5:1.8)&&V.abs(f.y-o.y)<3&&b.p[f.id].s===AL),s=[...new Set(near.map(f=>g.tm[f.id]))];
if(!o.v){if(near.length){brEarn(g.tm[near[0].id],600);if(near[0].id===net.id)brGot('Cash stack +$600');else emit('bg',near[0].id,'Cash stack +$600');b.obj[i]=brNewObj(0,200)}}else if(s.length===1){if(o.by!==s[0]){o.by=s[0];o.p=0}o.p+=dt/8;if(o.p>=1){brEarn(s[0],2500);brNote('Squad '+(s[0]+1)+' cracked a vault, $2,500');b.obj[i]=brNewObj(1,200)}}else if(!s.length)o.p=V.max(0,o.p-dt/6)
if(hyp(o.x-R_.x,o.z-R_.z)>R_.r)b.obj[i]=brNewObj(o.v,200)}
if(b.t>=900&&b.won===undefined){let w=-1;for(let s=0;s<BRS;s++)if(!b.gone[s]&&(w<0||b.earn[s]>b.earn[w]))w=s;brFinish(w)}}
b.ck=(b.ck||0)-dt;if(b.ck<=0){b.ck=1;brCheck()}}
function brGot(t){feed(t);sfx('pickup')}

/* ---- squad bots (host) ---- */
const BR_BUYBACK=2000,BR_GUNS=['sg0','sg3','smg2','smg5','ar0','ar3','ar5','ar7','mk0','mk2','hv0','en1','si1'].filter(i=>i);
function brBot(r,dt){const b=g.br,p=b.p[r.id];if(!p||(p.s!==AL&&p.s!==PIT)){r.dead=1;return}if(r.dead){r.fire=0;r.down=0;return}
if(r.down){r.fire=0;r.run=0;r.inv=V.max(0,(r.inv||0)-dt);if(!brUp(r.id))return brBotDie(r,r.downBy,'',0);if(!brHelped(r.id,r)){r.hp-=dt*100/BR_BLEED;if(r.hp<=0)return brBotDie(r,r.downBy,'',0)}
let m=null,d=1e9;for(const i of brMates(brSq(r.id))){const f=brBody(i);if(i!==r.id&&f&&!f.dead&&!brIsDown(i)){const e=hyp(f.x-r.x,f.z-r.z);if(e<d){d=e;m=f}}}if(m&&d>1.4&&!brHelped(r.id,r)){r.vx=(m.x-r.x)/d*1.3;r.vz=(m.z-r.z)/d*1.3;r.x+=r.vx*dt;r.z+=r.vz*dt;collide(r,.4,1.1);r.yaw=V.atan2(-r.vx,-r.vz)}else r.vx=r.vz=0;r.y=floorAt(r.x,r.z,r.y+.2,.25);return}
const B=BD[g.o.diff],st=r.b||(r.b={cd:0,mag:(WPN[r.gun]||WPN.pi0).mag,sd:1,st:0,see:null,seeT:0,re:0,ex:0,ey:0,vy:0,ft:0,rl:0,av:0,avT:0,sk:0,ox:r.x,oz:r.z,far:0});
r.inv=V.max(0,(r.inv||0)-dt);if(time-(r.hitT||-9)>4.5&&r.sh<100)r.sh=V.min(100,r.sh+40*dt);r.loud=V.max(0,r.loud-dt);const s=brSq(r.id),R_=brRing(b.t);
if(r.air){const f=floorAt(r.x,r.z,r.y,.25);r.y-=24*dt;r.fire=0;if(r.y<=f){r.y=f;r.air=0}return}
let k=WPN[r.gun];if(!k){r.gun='pi0';k=WPN.pi0}if(b.t>160&&!st.lo&&p.s===AL&&r.id%2===0&&b.crates.some(c=>hyp(c[0]-r.x,c[1]-r.z)<40)){st.lo=1;r.gun=pick(BR_GUNS)}
/* pick up a fallen squadmate */
let dm=null;for(const i of brMates(brSq(r.id)))if(i!==r.id&&brIsDown(i)){const f=brBody(i);if(f&&!f.dead&&hyp(f.x-r.x,f.z-r.z)<2.4&&!(st.see&&hyp(st.see.x-r.x,st.see.z-r.z)<12)){dm=i;break}}
if(dm!==null){if(st.rvId!==dm){st.rvId=dm;st.rv=0}if((st.rv+=dt)>=BR_REVIVE){brRevive(dm);st.rvId=0;st.rv=0}}else st.rvId=0;
st.kn=(st.kn===undefined?rnd(4,10):st.kn-dt);
st.ft-=dt;if(st.ft<=0){st.ft=.4+rnd(.2);r.foes=foesOf(r.id);st.goal=brGoal(r,s,R_,p)}
st.seeT-=dt;if(st.seeT<=0){st.seeT=.25+rnd(.1);let best=null,bd=k.c==='sg'||k.c==='smg'?36:k.c==='pi'?40:58;for(const f of r.foes||[]){const d=hyp(f.x-r.x,f.z-r.z)*(f.id===r.last?.6:1)*(f.down?1.8:1);if(d<bd&&los(r,f,1.55,f.k.b[1][0])){bd=d;best=f}}if(best&&(!st.see||st.see.id!==best.id))st.re=B[1]*rnd(1,2.2);st.see=best}
if(st.see)st.see=(r.foes||[]).find(f=>f.id===st.see.id)||null;const e=st.see,go=st.goal;let tx=0,tz=0;
if(go){const dx=go.x-r.x,dz=go.z-r.z,d=hyp(dx,dz);if(d>(go.n||1.2)){tx=dx/d;tz=dz/d}}
if(e){const dx=e.x-r.x,dz=e.z-r.z,d=hyp(dx,dz)||1,want=k.c==='sg'?6:k.c==='mk'?34:16;st.st-=dt;if(st.st<=0){st.st=rnd(.5,1.4);st.sd=pick([-1,1,-1,1,0])}const out=hyp(r.x-R_.x,r.z-R_.z)>R_.r*.95;if(!out){if(d<want){tx=dz/d*st.sd;tz=-dx/d*st.sd;if(d<want*.4){tx-=dx/d*.7;tz-=dz/d*.7}}else{tx=tx*.5+dz/d*st.sd*.6;tz=tz*.5-dx/d*st.sd*.6}}}
/* walk around whatever is in the way */
if(st.avT>0){st.avT-=dt;const c=V.cos(st.av),n=V.sin(st.av),X=tx*c-tz*n;tz=tx*n+tz*c;tx=X}
const want=hyp(tx,tz)>.05,sp=(b.t<20?5:6)*(p.s===PIT?.85:1),l=hyp(tx,tz)||1,q=1-V.exp(-dt*9);st.vx=lerp(st.vx||0,want?tx/l*sp:0,q);st.vz=lerp(st.vz||0,want?tz/l*sp:0,q);r.x+=st.vx*dt;r.z+=st.vz*dt;const hit=collide(r,.4,1.8);
st.sk+=dt;if(st.sk>.7){const moved=hyp(r.x-st.ox,r.z-st.oz);if(want&&moved<1.6&&!e){st.av=(st.av>0?-1:1)*(PI/2+rnd(.5));st.avT=rnd(.7,1.8);if(st.vy===0)st.vy=6.4;st.far++}else if(moved>2.5)st.far=0;st.sk=0;st.ox=r.x;st.oz=r.z;
if(st.far>12&&go&&p.s===AL&&!b.hn.some(h=>hyp(h.x-r.x,h.z-r.z)<90)){const a=V.atan2(go.z-r.z,go.x-r.x),m=openNear(clamp(r.x+V.cos(a)*14,-230,230),clamp(r.z+V.sin(a)*14,-230,230),0,6);r.x=m.x;r.z=m.z;r.y=floorAt(m.x,m.z,.6);st.far=0}}
const f=floorAt(r.x,r.z,r.y,.25);if(r.y>f+.01||st.vy>0){st.vy-=17*dt;r.y+=st.vy*dt;if(r.y<=f){r.y=f;st.vy=0}}else{r.y=lerp(r.y,f,V.min(1,dt*14));st.vy=0}
r.vx=st.vx;r.vz=st.vz;r.run=!e;r.fire=0;
if(e&&st.kn<=0&&!e.isV&&st.re<=0){const d=hyp(e.x-r.x,e.z-r.z);if(d<12&&(e.down||e.sh>0)){st.kn=rnd(9,15);const dx=(e.x-r.x)/d,dz=(e.z-r.z)/d;addN({x:r.x+dx*.5,y:r.y+1.4,z:r.z+dz*.5,vx:dx*38,vy:(e.y+e.k.b[0][0]-r.y-1.4)/d*38,vz:dz*38,t:d/38,r:0,d:0,src:'none',kd:'kn'});if(rnd()<.55)wound(e.id,60,r.id,'',FL.knife|FL.melee)}}
if(e){st.re-=dt;const lead=.06,dx=e.x+(e.vx||0)*lead-r.x,dz=e.z+(e.vz||0)*lead-r.z,dy=e.y+e.k.b[1][0]-r.y-1.55,d=hyp(dx,dz);st.et=(st.et||0)-dt;if(st.et<=0){st.et=rnd(.2,.5);const er=B[0]*(1+hyp(e.vx||0,e.vz||0)*.09);st.ex=rnd(-er,er);st.ey=rnd(-er,er)*.6}const wy=V.atan2(-dx,-dz)+st.ex,wp=V.atan2(dy,d)+st.ey,a=V.min(1,dt*(5+g.o.diff*2.5)),dw=wrap(wy-r.yaw);r.yaw=wrap(r.yaw+dw*a);r.pitch+=(wp-r.pitch)*a;st.cd-=dt;st.rl-=dt;if(st.re<=0&&V.abs(dw)<.25&&st.rl<=0){r.fire=1;if(st.cd<=0){st.cd=k.rate*(k.auto?1:1.5);if(!k.quiet)r.loud=2.5;if(--st.mag<=0){st.mag=k.mag;st.rl=k.rl}botShot(r,k)}}}
else{if(hyp(st.vx,st.vz)>1)r.yaw+=wrap(V.atan2(-st.vx,-st.vz)-r.yaw)*V.min(1,dt*6);r.pitch*=.9}}
function brGoal(r,s,R_,p){const b=g.br,st=r.b,k=brMates(s).indexOf(r.id)&3,off=[[3,3],[-3,3],[3,-3],[-3,-3]][k];
if(p.s===PIT){const o=brBody(p.vs);return o?{x:o.x,z:o.z,n:7}:null}
for(const i of brMates(s))if(i!==r.id&&brIsDown(i)){const f=brBody(i);if(f&&!f.dead&&hyp(f.x-r.x,f.z-r.z)<70)return{x:f.x,z:f.z,n:1.3}}
/* open the nearest box while there */
let near=null,nd=60;for(const c of b.boxes){if(b.open.has(c.id))continue;const d=hyp(c.x-r.x,c.z-r.z);if(d<nd){nd=d;near=c}}
if(near&&nd<2.4){brOpen(near.id);brEarn(s,200+near.id%4*100);if(r.gun==='pi0'||rnd()<.3)r.gun=pick(BR_GUNS);r.sh=100;st.mag=WPN[r.gun].mag}
if(hyp(r.x-R_.nx,r.z-R_.nz)>R_.nr*.85&&(R_.wait<25||hyp(r.x-R_.x,r.z-R_.z)>R_.r*.85))return{x:R_.nx+off[0],z:R_.nz+off[1],n:2};
const mates=brMates(s),lead=mates.filter(i=>i<1000&&b.p[i].s===AL&&!brIsDown(i)).map(brBody).find(f=>f&&!f.dead);
const out=mates.find(i=>b.p[i].s===OUT);if(out&&b.money[s]>=BR_BUYBACK){let q=null,d=1e9;for(const c of b.st){const e=hyp(c.x-r.x,c.z-r.z);if(e<d){d=e;q=c}}if(d<4){brBuyBack(out,s)}else if(q&&d<140)return q}
if(lead){const d=hyp(lead.x-r.x,lead.z-r.z);if(d>16||!near||nd>14)return{x:lead.x+off[0]*2,z:lead.z+off[1]*2,n:3}}
if(near&&r.gun==='pi0')return{x:near.x,z:near.z,n:1.5};
if(g.o.md==='brc'){let q=null,d=1e9;for(const o of b.obj){const e=hyp(o.x-r.x,o.z-r.z)*(o.v?.7:1);if(e<d){d=e;q=o}}if(q)return{x:q.x+(q.v?off[0]*.5:0),z:q.z+(q.v?off[1]*.5:0),n:.6}}
let m=b.roam[s];if(!m||b.t>m.u){const R2=V.max(6,R_.nr*.8),towns=b.towns.filter(t=>hyp(t[0]-R_.nx,t[1]-R_.nz)<R2);const t=towns.length?pick(towns):(a=>[R_.nx+V.cos(a)*rnd(R2),R_.nz+V.sin(a)*rnd(R2)])(rnd(2*PI));m=b.roam[s]={x:t[0],z:t[1],u:b.t+rnd(20,40)}}return{x:m.x+off[0],z:m.z+off[1],n:3}}
function brOpen(id){if(g.br.open.has(id))return;g.br.open.add(id);emit('bo',id)}

/* ---- every player ---- */
function brStep(dt){if(!isBR())return;const b=g.br;if(!net.host&&b.won===undefined)b.t+=dt;b.hn=fighters().filter(f=>f.id<1000);ordStep(dt);const p=brMy();if(!p)return;
if(p.n!==pl.brn){if(p.s===PIT){brPitSpawn();brClose()}else if(p.s===AL){brHuman(false);big('Back in the fight')}else pl.brn=p.n}
if(b.t<0){pl.y=140;pl.vy=0;pl.eye=pl.y+1.62;pl.pod=1;pl.inv=9;pl.pitch=-1.1;const d=b.drop[brSq(net.id)],k=brMates(brSq(net.id)).indexOf(net.id)&3;pl.x=d.x+[-5,5,-5,5][k];pl.z=d.z+[-5,-5,5,5][k];pl.vx=pl.vz=0;return}
if(!b.go){b.go=1;$('tmap').hidden=true;pl.inv=6;noise(3,400,2000,.7)}
if(pl.pod&&!pl.dead){pl.vy=V.max(pl.vy,-24);const f=floorAt(pl.x,pl.z,pl.y);if(pl.y<=f+.35){pl.pod=0;pl.y=f;pl.vy=0;pl.inv=1.5;noise(.3,500,120,.6)}}
if(!pl.dead&&p.s===AL){const R_=brRing(b.t);b.hurt=(b.hurt||0)-dt;if(hyp(pl.x-R_.x,pl.z-R_.z)>R_.r&&b.hurt<=0){b.hurt=.5;const d=(4+R_.i*3)/2;pl.inv=0;hurtPl(d,pl.x+(pl.x-R_.x),pl.z+(pl.z-R_.z));if(pl.veh&&net.host)vehHurt(vOf(),vOf().mh*.02,0)}}
brDownStep(dt);const sq=brSq(net.id);if(b.gone[sq]&&b.won===undefined){b.outT+=dt;if(b.outT>2.5&&(!net.host||!humans().some(r=>!b.gone[g.tm[r.id]])))brOver(null);else if(!b.told){b.told=1;big('Your squad is out','Watching the rest of the match')}}}
/* who to watch while down */
function brSpec(){const L=[...rem.values()].filter(r=>!r.dead&&g.br.p[r.id]&&g.br.p[r.id].s===AL);return L.find(r=>g.tm[r.id]===brSq(net.id))||L.find(r=>!r.bot)||L[0]}

/* ---- boxes, loadouts, buy stations ---- */
const hB=(a,c)=>{const v=V.sin(a*12.9898+c*78.233)*43758.5453;return v-V.floor(v)};
function brLoot(c){const sd=g.o.seed%9973+c.id,cls=['ar','ar','smg','smg','sg','mk','hv','en','si','la'][hB(sd,1)*10|0],id=cls+(hB(sd,2)*(cls==='la'?4:6)|0),m=300+(hB(sd,3)*5|0)*100;return{w:WPN[id]?id:'ar0',cash:m}}
function brUse(){const b=g.br,p=brMy();if(!p||b.t<0||pl.pod||pl.down)return null;const near=(x,y,z,r)=>hyp(x-pl.x,z-pl.z)<r&&V.abs(y-pl.y)<2.2;
if(pl.rvId)return{t:'Reviving '+nameOf(pl.rvId)+' '+V.floor(pl.rvT/BR_REVIVE*100)+'%',f(){}};
for(const i of brMates(brSq(net.id))){const f=i!==net.id&&brIsDown(i)&&brBody(i);if(f&&!f.dead&&near(f.x,f.y,f.z,2.4))return{t:'Revive '+nameOf(i),f(){pl.rvId=i;pl.rvT=0}}}
for(const c of b.boxes)if(!b.open.has(c.id)&&near(c.x,c.y,c.z,2.2))return{t:'Open loot box',f(){if(b.open.has(c.id))return;brOpen(c.id);const L=brLoot(c),s=brSq(net.id);brPay(s,L.cash);drops.push({w:newGun(L.w,{}),x:c.x,y:c.y,z:c.z,t:90});pl.guns.forEach(w=>w.res=V.min(w.d.res,w.res+w.d.mag*2));pl.nades=V.min(4,pl.nades+1);pl.ar=V.min(100,pl.ar+25);brGot(brCashFmt(L.cash)+', armor, grenade and a '+WPN[L.w].n)}};
if(b.crates.length&&!pl.loadT)for(const c of b.crates)if(near(c[0],floorAt(c[0],c[1],.6),c[1],2.6))return{t:'Take your loadout',f(){brLoadout();brGot('Loadout equipped')}};
for(const c of b.st)if(near(c.x,c.y,c.z,2.8))return{t:'Buy station',f:brShop};return null}
function brLoadout(){pl.guns=sv.load.map(k=>{const w=newGun(k);w.res=w.d.res;w.mag=w.d.mag;return w});pl.gi=0;pl.rl=0;pl.swap=.4;pl.nades=4;pl.loadT=1}
const BR_SHOP=[['supply','Supplies',600,'Ammo, grenades, health and armor'],['gun','Heavy weapon',1500,'A random heavy gun or launcher'],['load','Your loadout',3000,'Both of your custom guns'],['o:sentry','Sentry gun',2000,'Throw the marker to place it'],['o:cluster','Cluster run',1800,'A jet bombs the marker'],['o:missile','Missile strike',2500,'One huge blast'],['o:jet','Jetpack pod',1500,'Fly for a while'],['o:jackal','Jackal truck',2500,'4 seats and a turret'],['o:guardian','Guardian mech',4500,'Walks and jumps'],['o:behemoth','Behemoth tank',6000,'Cannon and turret']];
const brEl=(()=>{const st=document.createElement('style');st.textContent='#brshop{z-index:3;background:#1b0f18f6}#brshop .grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}#brcall{position:fixed;z-index:2;left:calc(12px + var(--l));bottom:calc(196px + var(--b));display:grid;gap:5px;width:180px}#brcall button{min-height:44px;background:#1b0f18e0;border:1px solid #ffd98a}@media(orientation:landscape){#brcall{left:50%;transform:translateX(-50%);bottom:calc(74px + var(--b))}}';document.head.append(st);const s=document.createElement('div');s.className='ov dark';s.id='brshop';s.hidden=true;const c=document.createElement('div');c.id='brcall';c.hidden=true;document.body.append(c,s);return{s,c}})();
function brShop(){if(document.pointerLockElement){hadLock=0;document.exitPointerLock()}keyClear();brEl.s.hidden=false;brShopDraw()}
function brShopDraw(){const b=g.br,s=brSq(net.id),m=b.money[s],out=brMates(s).filter(i=>i!==net.id&&(b.p[i].s===OUT||b.p[i].s===QUEUE));brEl.s.innerHTML=`<h2>Buy station</h2><p>Squad money: <b>${brCashFmt(m)}</b></p>${out.length?`<h4>Bring back</h4><div class="grid">${out.map(i=>`<button class="card" data-bb="${i}" ${m<BR_BUYBACK?'disabled':''}><b>${esc(nameOf(i))}</b><span>${brCashFmt(BR_BUYBACK)}</span></button>`).join('')}</div>`:''}<h4>Gear, weapons and vehicles</h4><div class="grid">${BR_SHOP.map((q,i)=>`<button class="card" data-i="${i}" ${m<q[2]?'disabled':''}><b>${q[1]}</b><span>${brCashFmt(q[2])}. ${q[3]}</span></button>`).join('')}</div><div class="row"><button class="go" data-x="1">Close</button></div>`}
function brClose(){brEl.s.hidden=true}
brEl.s.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!isBR()||!pl)return;const s=brSq(net.id),b=g.br;if(t.dataset.x||pl.dead)return brClose();if(t.dataset.bb){const id=+t.dataset.bb;if(b.money[s]<BR_BUYBACK)return;if(net.host)brBuyBack(id,s);else emit('bb',id,s);brClose();return}
const q=BR_SHOP[+t.dataset.i];if(!q||b.money[s]<q[2])return;brPay(s,-q[2]);if(q[0]==='supply'){pl.guns.forEach(w=>{w.res=w.d.res;w.mag=w.d.mag});pl.nades=4;pl.hp=100;pl.ar=100;brGot('Fully supplied')}else if(q[0]==='gun'){const L=WIDS.filter(i=>/^(hv|la)/.test(i)),w=newGun(pick(L),{});w.res=w.d.res;w.mag=w.d.mag;if(pl.guns.length<2){pl.guns.push(w);pl.gi=1}else pl.guns[pl.gi]=w;pl.swap=.4;brGot(w.d.n)}else if(q[0]==='load'){brLoadout();brGot('Loadout equipped')}else{b.inv.push(q[0].slice(2));feed(q[1]+' bought. Tap it to call it in')}brShopDraw()});
function brCall(){const b=g.br;if(!b.inv.length||pl.dead||pl.down||pl.pod||mode!=='play')return;const k=b.inv.shift(),F=fwd();addN({x:pl.x+F[0]*.5,y:pl.eye,z:pl.z+F[2]*.5,vx:F[0]*20+pl.vx*.4,vy:F[1]*20+4,vz:F[2]*20+pl.vz*.4,t:6,r:.1,d:0,src:'me',kd:'bc',ot:k,oa:pl.yaw});sfx('swing',null,.6,1.2);feed(ORD[k][0]+' called')}
brEl.c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(isBR())brCall()});
addEventListener('keydown',e=>{if(e.code==='Digit3'&&isBR()&&mode==='play'&&!paused)brCall()});
/* pick the landing spot on the map */
$('tmap').addEventListener('pointerdown',e=>{if(!isBR()||g.br.t>=0)return;e.stopPropagation();const q=$('tmap').firstElementChild.getBoundingClientRect(),S_=V.min(q.width,q.height),x=((e.clientX-q.left-(q.width-S_)/2)/S_)*600-300,z=((e.clientY-q.top-(q.height-S_)/2)/S_)*600-300;if(V.abs(x)>300||V.abs(z)>300)return;const s=brSq(net.id),m=openNear(clamp(x,-230,230),clamp(z,-230,230),0,8);brDrop(s,m.x,m.z);emit('bd',s,V.round(m.x),V.round(m.z));tone(.1,900,900,.2,null,'triangle')},true);
$('tmap').addEventListener('click',e=>{if(isBR()&&g.br.t<0)e.stopImmediatePropagation()},true);
function brDrop(s,x,z){if(g.br.t<0&&g.br.drop[s])g.br.drop[s]={x,z}}

/* ---- network ---- */
function brEv(a){if(!isBR())return;if(a[0]==='up'){if(a[1]===net.id||net.host&&rem.has(a[1])&&rem.get(a[1]).bot)brStand(a[1]);return}if(a[0]==='bo')g.br.open.add(a[1]);else if(a[0]==='bx')a[1].forEach(i=>g.br.open.add(i));else if(a[0]==='bm'){if(net.host){const s=a[1]|0,n=+a[2]||0;if(s>=0&&s<BRS){if(n>0)brEarn(s,n);else g.br.money[s]+=n}}}else if(a[0]==='bb'){if(net.host)brBuyBack(a[1],a[2])}else if(a[0]==='bd')brDrop(a[1],a[2],a[3]);else if(a[0]==='bg'){if(a[1]===net.id)brGot(a[2])}}
function brPack(){const b=g.br;return{t:V.round(b.t*10)/10,p:Object.entries(b.p).map(([i,p])=>[+i,p.s,p.n,p.k||0,p.side||0,p.vs]),m:b.money,e:b.earn,g:b.gone,c:b.crates,ct:b.ct,o:b.obj.map(o=>[o.x,V.round(o.y*10)/10,o.z,o.v,V.round(o.p*20)/20,o.by])}}
function brUnpack(h){const b=g.br;if(!b)return;if(V.abs(b.t-h.t)>.6)b.t=h.t;const q={};for(const[i,s,n,k,side,vs_]of h.p)q[i]={s,n,k,side,vs:vs_,w:0,pit:0};b.p=q;b.money=h.m;b.earn=h.e;b.gone=h.g;b.crates=h.c;b.ct=h.ct;b.obj=h.o.map(([x,y,z,v,p,by])=>({x,y,z,v,p,by}))}
/* someone arrives mid-match: they take a bot's place */
function brJoin(id){const b=g.br,n=s=>brMates(s).filter(i=>i<1000&&i!==id).length;let bots=[...rem.values()].filter(r=>r.bot&&!b.gone[g.tm[r.id]]);bots.sort((x,y)=>{const a=n(g.tm[x.id]),c=n(g.tm[y.id]);return(a<4?-a:9)-(c<4?-c:9)});const r=bots[0];if(!r){g.tm[id]=BRS-1;b.p[id]={s:OUT,n:0,pit:1,vs:0};stat_(id);return}const s=g.tm[r.id],old=b.p[r.id];rem.delete(r.id);delete g.tm[r.id];delete g.st[r.id];delete b.p[r.id];g.tm[id]=s;stat_(id);b.p[id]={s:old.s===AL||old.s===WAIT?WAIT:OUT,w:3,n:0,pit:old.pit,vs:0};g.o.tm=g.tm;g.o.bots=[...rem.values()].filter(x=>x.bot).map(x=>x.id);emit('bx',[...b.open])}
function brLeave(id){const b=g.br,i=b.fights.findIndex(f=>f&&(f.a===id||f.b===id));if(net.host&&i>=0)brFightEnd(i,b.fights[i].a===id?b.fights[i].b:b.fights[i].a);delete b.p[id];delete g.tm[id];delete g.st[id]}

/* ---- end ---- */
function brOver(w){if(mode!=='play')return;const b=g.br,s=brSq(net.id),won=w===s,place=won?1:b.gone[s]||brLeft(),dm=[.8,1,1.3,1.7][g.o.diff],me=stat_(net.id);mode='over';paused=false;sv.games++;dailyAdd('versus');brClose();$('tmap').hidden=true;brEl.c.hidden=true;
$('oh').textContent=won?'Victory':w===null&&!b.gone[s]?'Match left':'Defeat';const rows=[['Kills',V.round(g.kills*30*dm)],['Time played',V.round(V.min(900,g.t)*.6)],['Placing '+place+' of '+BRS,V.round((BRS+1-place)*60*dm)]];if(won)rows.push(['Victory',V.round(600*dm)]);
const sqs=[...Array(BRS).keys()].sort((x,y)=>g.o.md==='brc'?b.earn[y]-b.earn[x]:(x===w?0:b.gone[x]||1.5)-(y===w?0:b.gone[y]||1.5));
endScreen(w===null?'Your squad placed '+place+' of '+BRS:won?'Your squad won':'Squad '+(w+1)+' won',[['Mode',GMODES[g.o.md][0]+', '+TH.n],['Your kills and deaths',g.kills+' and '+g.deaths],['Squad money earned',brCashFmt(b.earn[s])]],rows,sqs.map(x=>['Squad '+(x+1)+(x===s?' (yours)':'')+': '+brMates(x).map(nameOf).join(', '),g.o.md==='brc'?brCashFmt(b.earn[x]):x===w?'Winner':b.gone[x]?'Placed '+b.gone[x]:'Still in']))}

/* ---- screen ---- */
const brTime=t=>{t=V.max(0,V.ceil(t));return V.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function brHud(){const b=g.br,s=brSq(net.id),p=brMy()||{s:OUT},R_=brRing(V.max(0,b.t)),alive=Object.values(b.p).filter(q=>q.s===AL).length,md=g.o.md;
txt('wv',brLeft()+' squads, '+alive+' alive');txt('left',b.t<0?'Dropping in '+V.ceil(-b.t):R_.r<=0?'The fire has closed':R_.closing?'Circle '+R_.i+' closing '+brTime(R_.end):'Circle '+R_.i+' closes in '+brTime(R_.wait));
const mb=BT.melee;if(!vOf()){if(!mb.b.querySelector('.kn')){mb.b.innerHTML='<svg class="kn" viewBox="0 0 24 24"><path d="M20 4l-9 6-2 3 2 2 3-2 6-9zM9 13l-5 5 2 2 5-5M7 12l5 5"/></svg>';mb.b.setAttribute('aria-label','Throwing knife')}mb.b.style.opacity=pl.mcd>0?.35:''}
txt('lives',pl.down?'Down: bleeding out, '+V.ceil(pl.hp/100*BR_BLEED)+'s':p.s===PIT?'In the Pit: beat '+nameOf(p.vs):p.s===QUEUE?'Down. Waiting for the Pit':p.s===WAIT?'Back in a moment':p.s===OUT?(b.gone[s]?'Squad out':'Out. A squadmate can buy you back'):md==='brr'?(b.t<540?'Respawns on':'No more respawns'):md==='br'?(!p.pit&&b.t<540?'Pit chance ready':'No second chance'):'Respawns on');
txt('cash',md==='brc'?brCashFmt(b.money[s])+' · earned '+brCashFmt(b.earn[s])+' · rank '+(1+b.earn.filter((v,i)=>i!==s&&!b.gone[i]&&v>b.earn[s]).length)+' · '+brTime(900-V.max(0,b.t)):brCashFmt(b.money[s])+' squad money');
txt('mis',brMates(s).filter(i=>i!==net.id).map(i=>nameOf(i)+': '+(brIsDown(i)&&b.p[i].s===AL?'DOWN':['up','returning','waiting','in the Pit','out'][b.p[i].s])).join('\n'));
const n=b.inv.length,show=n&&!pl.dead&&mode==='play';brEl.c.hidden=!show;if(show){const h=(touch.on?'':'3  ')+'Call '+ORD[b.inv[0]][0]+(n>1?' (+'+(n-1)+')':'');if(brEl.c.textContent!==h){brEl.c.innerHTML='<button></button>';brEl.c.firstChild.textContent=h}}
if(!brEl.s.hidden&&(pl.dead||!b.st.some(c=>hyp(c.x-pl.x,c.z-pl.z)<5)))brClose();
if(!$('tmap').hidden)brDrawMap()}
function brDrawMap(){const c=$('tmap').firstElementChild,x=c.getContext('2d'),N=c.width,k=N/600,X=v=>(v+300)*k,b=g.br,R_=brRing(V.max(0,b.t)),dot=(o,col,r)=>{x.fillStyle=col;x.beginPath();x.arc(X(o.x),X(o.z),r*N/900,0,7);x.fill()};
x.fillStyle='#1b0f18';x.fillRect(0,0,N,N);x.fillStyle=TH.ground+'55';x.fillRect(0,0,N,N);x.fillStyle='#fff4e655';for(const r of OM.road)x.fillRect(X(r[0]-(r[2]?12:3)),X(r[1]-(r[2]?3:12)),(r[2]?24:6)*k,(r[2]?6:24)*k);x.fillStyle='#fff4e6aa';for(const t of b.towns)x.fillRect(X(t[0]-6),X(t[1]-6),12*k,12*k);
x.lineWidth=N/180;x.strokeStyle='#ff6a3d';x.beginPath();x.arc(X(R_.x),X(R_.z),V.max(0,R_.r)*k,0,7);x.stroke();x.strokeStyle='#fff4e6';x.setLineDash([12,10]);x.beginPath();x.arc(X(R_.nx),X(R_.nz),V.max(0,R_.nr)*k,0,7);x.stroke();x.setLineDash([]);
for(const s of b.st)dot(s,'#6fe08a',11);for(const q of b.crates)dot({x:q[0],z:q[1]},'#5a9cff',10);for(const o of b.obj)dot(o,'#ffd98a',o.v?12:6);
const s=brSq(net.id);for(const i of brMates(s)){const f=brBody(i);if(f&&!f.dead&&i!==net.id&&f.z<250)dot(f,'#8fe3f2',9)}dot(b.t<0?b.drop[s]:pl,'#ff6a3d',14);
x.fillStyle='#fff4e6';x.font='700 '+N/28+'px "Saira Condensed",sans-serif';x.textAlign='center';x.fillText(b.t<0?'Tap to choose your landing spot: '+V.ceil(-b.t):'Green: buy stations. Tap to close',N/2,N*.05)}
function brDots(dot){const b=g.br;for(const c of b.st)dot(c.x,c.z,'#6fe08a',6,1);for(const q of b.crates)dot(q[0],q[1],'#5a9cff',6,1);for(const o of b.obj)if(o.v||hyp(o.x-pl.x,o.z-pl.z)<40)dot(o.x,o.z,'#ffd98a',o.v?7:4,1);for(const c of b.boxes)if(!b.open.has(c.id)&&hyp(c.x-pl.x,c.z-pl.z)<28)dot(c.x,c.z,'#ffd98a',2.5);const R_=brRing(V.max(0,b.t));if(hyp(pl.x-R_.x,pl.z-R_.z)>R_.r*.8){const a=V.atan2(pl.z-R_.nz,pl.x-R_.nx);dot(R_.nx+V.cos(a)*R_.nr*.8,R_.nz+V.sin(a)*R_.nr*.8,'#fff4e6',7,1)}}
function brDraw(){const b=g.br;drawOrb();
for(const c of b.boxes){if(!inView(c.x,c.z)||hyp(c.x-cam.x,c.z-cam.z)>90)continue;const o=b.open.has(c.id),m=T(null,c.x,c.y,c.z,0,c.id,0);P(BEV,m,0,.3,0,1,.6,.7,o?DARK:C('#6b5a3a'));if(!o){P(BOX,m,0,.63,0,.9,.08,.6,ORANGE,.8);P(BOX,m,0,.3,.37,.2,.2,.04,[2,1.5,.4],1.6)}else P(BOX,m,0,.68,-.42,1,.08,.6,DARK,0,-1.1)}
for(const c of b.st){if(hyp(c.x-cam.x,c.z-cam.z)>200)continue;const m=T(null,c.x,c.y,c.z);P(BEV,m,0,1.1,0,1.4,2.2,1,C('#2f4a3a'));P(BOX,m,0,1.5,.53,1,.7,.05,[.3,1.8,.8],1.4);P(BOX,m,0,1.5,-.53,1,.7,.05,[.3,1.8,.8],1.4);P(BOX,m,0,2.3,0,1.6,.14,1.2,ORANGE,.5);G.put(CYL,T(null,c.x,c.y+9,c.z,0,0,0,.5,14,.5),[.2,1.4,.6],.3)}
for(const q of b.crates){const y=floorAt(q[0],q[1],.6),h=V.max(0,60-(b.t-(b.ct||0))*12);if(hyp(q[0]-cam.x,q[1]-cam.z)>210)continue;const m=T(null,q[0],y+h,q[1]);P(BEV,m,0,.55,0,1.8,1.1,1.2,C('#3a4658'));P(BOX,m,0,1.14,0,1.5,.08,.9,[.4,1,2],1.6);if(h>0)P(SPH,m,0,4,0,4,2,4,ORANGE);G.put(CYL,T(null,q[0],y+12,q[1],0,0,0,.6,22,.6),[.3,.8,2],.45)}
for(const o of b.obj){if(hyp(o.x-cam.x,o.z-cam.z)>180)continue;if(o.v){P(CYL,null,o.x,o.y+.06,o.z,9,.06,9,[1.6,1.1,.2],.3);P(BEV,null,o.x,o.y+.7,o.z,1.3,1.4,1.3,C('#4b535c'));P(CYL,null,o.x,o.y+.8,o.z+.68,.6,.1,.6,GOLDC,.8,PI/2);if(o.p>0)P(CYL,null,o.x,o.y+.1,o.z,8.8*o.p,.05,8.8*o.p,[.3,1.6,.6],.9);G.put(CYL,T(null,o.x,o.y+8,o.z,0,0,0,.8,16,.8),[1.6,1.1,.2],.35)}else{const m=T(null,o.x,o.y+.5+V.sin(time*3+o.x)*.08,o.z,0,time,0);for(let i=0;i<3;i++)P(BOX,m,0,i*.17,0,.6,.14,.34,C('#4a9a5a'),.7,0,i*.4);G.put(CYL,T(null,o.x,o.y+3,o.z,0,0,0,.4,6,.4),[.3,1.6,.4],.35)}}
/* the wall of fire */
const R_=brRing(V.max(0,b.t));if(b.t>=0&&R_.r>0&&pl.y<40){const n=V.max(24,V.ceil(2*PI*R_.r/7)),w=2*PI*R_.r/n;for(let i=0;i<n;i++){const a=i/n*2*PI,x=R_.x+V.cos(a)*R_.r,z=R_.z+V.sin(a)*R_.r,d=hyp(x-cam.x,z-cam.z);if(d>190||V.abs(x)>299||V.abs(z)>299||!inView(x,z,9))continue;const h=7+V.sin(time*5+i*1.7)*2;G.put(BOX,T(null,x,h/2,z,0,-a,0,.25,h,w),[2.2,.6,.1],.28);G.put(BOX,T(null,x,h*.9,z,0,-a,0,.2,h*1.6,w*.5),[2,.35,.05],.13);if(d<60&&rnd()<.04)puff(x,rnd(3),z,rnd(-1,1),rnd(2,6),rnd(-1,1),.8,rnd(.5,1),-.3,[2.2,.7,.12])}}}

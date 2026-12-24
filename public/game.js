/* ===== State ===== */
const mem={get(k,d){try{const v=localStorage.getItem('ov_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('ov_'+k,JSON.stringify(v))}catch(e){}}};
const set={sens:1,vol:.7,assist:true,auto:false,inv:false,hq:true,diff:1,map:-1,...mem.get('set',{})};
const sv={xp:0,lvl:1,name:'Recruit '+(100+V.random()*900|0),head:0,armor:0,c1:0,c2:2,skin:0,load:['ar0','pi0'],mods:{},wk:{},games:0,...mem.get('save',{})};
const persist=()=>{mem.set('save',sv);mem.set('set',set)};
let mode='menu',time=0,g=null,pl=null,en=[],bolts=[],nades=[],drops=[],ships=[],tracers=[],corpses=[],vs=[],flowT=0,nid=1,ents=[],paused=false;
const net={on:0,id:1,host:1,code:'',ev:[],t:0,out:new Set,rdy:new Set},rem=new Map;
const emit=(...a)=>{if(net.on)net.ev.push(a)};
const key={},inp={mx:0,mz:0,fire:0,aim:0},touch={on:matchMedia('(pointer:coarse)').matches,mx:0,mz:0};
const look_=()=>({n:sv.name,h:sv.head,a:sv.armor,c1:sv.c1,c2:sv.c2,s:sv.skin,l:sv.lvl});
const wrap=a=>V.atan2(V.sin(a),V.cos(a));

/* a gun with its owner's mods baked in */
function newGun(id,mods=sv.mods[id]){const d={...WPN[id]},m={o:0,a:0,t:0,...mods};const O=PARTS.o[m.o][3],A=PARTS.a[m.a][3],X=PARTS.t[m.t][3];
if(O.zoom&&!(d.scope&&d.zoom>O.zoom)){d.zoom=O.zoom;d.scope=O.scope||(d.scope&&m.o===0)}if(m.o)d.opt=m.o;d.spr*=(O.spr||1)*(X.spr2||1);if(O.thermal)d.thermal=1;d.flesh=A.flesh||1;d.ap=A.ap;d.ion=(d.ion||1)*(A.ionx||1);d.burn=d.burn||A.burn;d.cold=A.cold;d.boomy=A.boomy;if(X.mag){d.mag=V.ceil(d.mag*X.mag);d.res=V.ceil(d.res*1.2)}d.rl*=X.rl||1;d.kick*=X.kick||1;d.dmg*=X.dmg||1;d.fall*=X.fall||1;d.light=X.light;return{k:id,d,m,mag:d.mag,res:d.res}}
function spawnPl(first){const a=net.id*1.7;pl={x:V.cos(a)*1.6,y:2,z:2.6+V.sin(a)*.6,vx:0,vy:0,vz:0,yaw:rnd(-.3,.3)+(net.id%2?0:PI),pitch:0,hp:100,sh:g.shMax(),lastHit:-9,guns:first?sv.load.map(k=>newGun(k)):pl.guns,gi:0,cd:0,rl:0,nades:2,mcd:0,ncd:0,aim:0,bob:0,kick:0,swX:0,swY:0,swap:0,land:0,ground:true,shake:0,melee:0,eye:3.6,spree:0,dead:0,inv:2,loud:0,slow:0,veh:0,seat:0,gait:0};pl.guns.forEach(w=>{w.res=w.d.res;w.mag=w.d.mag})}
const nPl=()=>1+rem.size,round=()=>V.floor((V.max(1,g.wave)-1)/5)+1,inRound=()=>(V.max(1,g.wave)-1)%5+1;
function newGame(o){const d=DIFF[o.diff];buildMap(o.map,o.tod,o.seed);staticDirty=true;g={o,score:0,wave:0,lives:3,kills:0,heads:0,shots:0,hits:0,mods:{},mul:1+(d[3]-1)*.5,d,t:0,phase:'setup',pt:30,multi:0,multiT:0,deaths:0,cash:1500,vk:0,choices:null,xp0:sv.xp,lvl0:sv.lvl,news:[],left:0,shMax(){return this.mods.thin?66:100}};
en=[];bolts=[];nades=[];drops=[];ships=[];corpses=[];vs=[];tracers=[];parts.length=0;net.out.clear();net.rdy.clear();CRATE.cd=0;spawnPl(1);for(const r of rem.values()){r.dead=0;r.veh=0;r.score=r.kills=0}g.lives=2+nPl();mode='play';paused=false;show();big(TH.n,'Set up. First dropships in 30 seconds');setupUI()}
/* host only: builds the match and tells everyone */
function hostStart(){const o={map:set.map<0?V.random()*10|0:set.map,tod:V.random()*3|0,seed:V.random()*1e9|0,diff:set.diff};if(net.on)netSend('start',o);newGame(o)}

function waveList(w){const r=V.floor((w-1)/5)+1,k=(w-1)%5+1,L=[],E_=TH.en,m=1.55*(1+.42*(nPl()-1)),add=(t,n)=>{for(let i=0,c=V.round(n*(t==='boss'?1:m));i<c;i++)L.push(t)},[sw,gn,gd,fl,el,hv,u1,u2]=E_,e=r*1.4;
if(k===1){add(gn,3+e);add(sw,2+e);add(u1,r>1?1:.7)}if(k===2){add(gn,2+e);add(gd,1+r);add(sw,2+r);add(u1,1+r*.4)}if(k===3){add(fl,2+e);add(gn,3+r);add(u2,1+r*.4);add(el,V.min(3,r-1))}if(k===4){add(el,.7+r*.7);add(gd,1+r);add(gn,2+e);add(u1,1+r*.5)}
if(k===5){add(gn,3+r);if(r%2===0){add('boss',V.ceil(r/4)*(nPl()>2?2:1));add(fl,2+r);add(u2,1)}else{add(hv,.7*V.ceil(r/2)+(r>1?.6:0));add(el,r*.7);add(u2,1)}add(sw,2+r)}if(r>2&&k%2===0)add(hv,r/3);if(g.mods.swarm)add(sw,3+r);if(g.mods.heavy)add(hv,.7);return L}
function startWave(){g.wave++;g.phase='fight';const L=waveList(g.wave).sort(()=>rnd()-.5);const n=clamp(V.ceil(L.length/7),1,5),p=[...PADS.keys()].sort(()=>rnd()-.5);for(let i=0;i<n;i++){const s={pad:p[i],t:-i*3,load:L.filter((_,k)=>k%n===i),n:0};ships.push(s);emit('s',s.pad,s.t,s.load.length)}banner()}
function banner(){big('Wave '+inRound(),'Round '+round()+(inRound()===5?', heavy contact':''));tone(.5,196,196,.16,null,'sawtooth');tone(.7,294,294,.14,null,'sawtooth',.28)}
function mkEnemy(id,t,x,y,z){const k=EN[t],hm=(1+(round()-1)*.09)*g.d[2]*(g.mods.thick?1.3:1)*(t==='boss'||k.pts>=400?1+.45*(nPl()-1):1+.1*(nPl()-1));const e={id,t,k,x,y,z,nx:x,ny:y,nz:z,na:0,vx:0,vy:0,vz:0,a:V.atan2(-x,-z),hp:k.hp*hm,mh:k.hp*hm,s:(k.sh||0)*hm,ms:(k.sh||0)*hm,sg:k.sg||0,cd:rnd(1,2.5),b:0,bt:0,st:0,sd:pick([-1,1]),see:0,seeT:rnd(.3),ph:rnd(9),fl:0,sf:0,panic:0,mc:0,sl:9,still:0,lx:x,lz:z,drop:1,alt:rnd(3.5,7),atk:0,tel:0,gait:0,tid:0,burn:0,cold:0,und:0,sp1:rnd(2,5),dash:0};if(k.burrow)e.ut=0;en.push(e);return e}
const spawn=(t,x,y,z)=>mkEnemy(nid++,t,x,y,z);

/* ===== Feedback ===== */
let bigT=0;function big(a,b=''){$('bt').textContent=a;$('bs').textContent=b;bigT=2.8}
function feed(t){const d=document.createElement('div');d.textContent=t;$('feed').append(d);while($('feed').children.length>4)$('feed').firstChild.remove();setTimeout(()=>d.remove(),1900)}
let hitT=0;function mark(k){hitT=.18;$('hit').classList.toggle('k',!!k)}
const dirs=[];
/* src: me = my blast, foe = theirs, all = hurts everyone, none = show only */
function boom(x,y,z,r,dmg,src,w){boomS({x,z});flash(x,y+.5,z,r*3,[7,3.6,1.4],.35);const q=r/5;for(let i=0;i<14;i++)puff(x,y+.3,z,rnd(-4,4)*q,rnd(0,5)*q,rnd(-4,4)*q,rnd(.25,.5),rnd(.5,1.1)*q,2,[2,.9,.25]);for(let i=0;i<8;i++)puff(x+rnd(-.5,.5),y+.4,z+rnd(-.5,.5),rnd(-1.5,1.5),rnd(.8,2.5),rnd(-1.5,1.5),rnd(.8,1.7),rnd(.6,1)*q,1.3,[.11,.075,.07],.5);burst(x,y+.3,z,16,12,[2,1.1,.4],.7);
if(!g||!pl)return;if(src==='me'||(src==='all'&&net.host))for(const e of[...en]){const yy=e.k.b[0][0],d=V.max(0,hyp(e.x-x,e.y+yy-y,e.z-z)-(e.t==='boss'?2:0));if(d<r+.5&&!e.und&&los({x,y,z},e,.3,yy))dealt(e,dmg*(1-.6*d/(r+.5)),{blast:1,w,none:src==='all'})}
if(src!=='none'&&!pl.dead&&!pl.veh){const d=hyp(pl.x-x,pl.y+.9-y,pl.z-z);if(d<r&&los({x,y,z},pl,.3,.9))hurtPl(dmg*(src==='me'?.2:.45)*(1-.7*d/r),x,z)}
if(net.host&&(src==='foe'||src==='all'))for(const v of vs){const d=hyp(v.x-x,v.y+1-y,v.z-z)-v.k.r;if(d<r)vehHurt(v,dmg*.8*(1-.6*V.max(0,d)/r))}
if(!pl.dead)pl.shake=V.max(pl.shake,1.2-hyp(pl.x-x,pl.z-z)/18)}
function hurtPl(d,x,z){if(pl.dead||pl.veh||pl.inv>0||mode!=='play')return;d*=g.d[1];pl.lastHit=time;dirs.push({x,z,t:1});if(dirs.length>5)dirs.shift();pl.shake=V.max(pl.shake,.25);if(pl.sh>0){pl.sh-=d;noise(.12,2400,900,.3,null,3,'bandpass');if(pl.sh<=0){d=-pl.sh*.5;pl.sh=0;tone(.35,900,140,.25,null,'sawtooth')}else d=0}if(d>0){pl.hp-=d;noise(.15,500,120,.5);$('dmg').style.opacity=.28;if(pl.hp<=0)die()}}
function die(){pl.hp=0;pl.dead=1;pl.resp=0;pl.spree=0;g.deaths++;boomS();keyClear();if(net.host)onDie(net.id);else emit('die')}
function onDie(id){/* host */if(g.lives>0){g.lives--;grant(id)}else{net.out.add(id);if(id===net.id)big('You are out','Your squad can bring you back by holding the round');else emit('tx',id,'You are out','Hold on. You return when the round is held');if(net.out.size>=nPl()){emit('end');over()}}}
function grant(id){net.out.delete(id);if(id===net.id)revive();else emit('rv',id)}
function revive(){if(pl.dead&&!pl.resp){pl.resp=3.4;big('You went down',g.lives+(g.lives===1?' life left':' lives left'))}}
const MULTI=['','','Double kill','Triple kill','Quad kill','Rampage','Massacre'];

/* ===== Damage: hosts resolve it, clients send claims ===== */
const FL={head:1,melee:2,blast:4,burn:8,cold:16,ap:32,ram:64,none:128};
function dealt(e,d,o){if(e.dead)return;e.fl=.1;if(net.host)hurtE(e,d,{...o,by:o.none?0:net.id});else{let f=0;for(const k in FL)if(o[k])f|=FL[k];emit('h',e.id,V.round(d*10)/10,f,o.ion||1,V.round((o.dx||0)*10)/10,V.round((o.dz||0)*10)/10,o.w||'',o.gd?1:0)}}
function hurtE(e,d,o){if(e.dead||e.und)return;e.sl=0;e.fl=.1;if(o.gd){e.sg-=d*(o.ion||1);e.sf=.2;if(e.sg<=0){tone(.4,1200,150,.3,e,'sawtooth');burst(e.x,e.y+1,e.z,24,8,VENT.map(v=>v+.4))}return}
if(o.burn){e.burn=2.5;e.bby=o.by;e.bw=o.w}if(o.cold)e.cold=2.5;if(e.s>0){const q=d*(o.ion||1);e.s-=q;e.sf=.25;if(e.s<=0){d=-e.s/(o.ion||1);e.s=0;burst(e.x,e.y+1.2,e.z,18,7,[.5,1.2,1.8],.5);tone(.3,1400,200,.3,e,'sawtooth')}else d=0}else if((o.ion||1)>2)d*=.85;
if(o.melee&&e.t!=='boss'&&e.k.pts<400){e.vx+=(o.dx||0)*7;e.vz+=(o.dz||0)*7}
if(d>0){e.hp-=d;if(e.hp<=0){let f=0;for(const k in FL)if(o[k])f|=FL[k];emit('k',e.id,o.by||0,f,V.round((o.dx||0)*10)/10,V.round((o.dz||0)*10)/10,o.w||'');onKill(e,o.by||0,o)}}}
function onKill(e,by,o){e.dead=1;const ix=en.indexOf(e);if(ix>=0)en.splice(ix,1);const B_=e.t==='boss'||e.k.pts>=400,yy=e.y+e.k.b[0][0];burst(e.x,yy,e.z,B_?46:14,B_?11:6,VENT,.6,.09);for(let i=0;i<(B_?12:4);i++)puff(e.x,yy,e.z,rnd(-1,1),rnd(.5,2),rnd(-1,1),1,rnd(.3,.7)*(B_?2:1),.8,[.09,.11,.1],.4);corpses.push({e,t:2.2,vx:rnd(-1,1)+(o.dx||0)*2.5,vz:rnd(-1,1)+(o.dz||0)*2.5,sp:rnd(-1,1)});if(corpses.length>12)corpses.shift();tone(.28,rnd(300,420)/V.min(2,e.k.sc),70,.22,e,'sawtooth');noise(.25,900,150,.4,e);
if(e.t==='boss'){boom(e.x,e.y+3,e.z,7,120,net.host?'all':'none')}if(e.k.fuse&&o.w!=='fz')boom(e.x,e.y+.5,e.z,3.2,60,'all');if(g.mods.pop)nades.push({x:e.x,y:e.y+.4,z:e.z,vx:0,vy:2,vz:0,t:.7,r:3.2,d:70,src:'all'});
if(net.host&&(e.t==='stalk'||e.k.pts>=400))for(const q of en)if((q.t==='raider'||q.t==='bul'||q.t==='spit')&&hyp(q.x-e.x,q.z-e.z)<14)q.panic=rnd(2,3.5);
const share=V.round(e.k.pts*.25*(nPl()>1?1:0));if(by!==net.id){g.cash+=share;const r=rem.get(by);if(r)r.kills=(r.kills||0)+1}else{g.kills++;pl.spree++;g.multi=g.multiT>0?g.multi+1:1;g.multiT=4;let p=e.k.pts,nm=e.t==='boss'?TH.boss:e.k.n,tag=nm+' down';if(o.head){g.heads++;p*=1.5;tag='Headshot, '+nm}if(o.ram)tag='Roadkill, '+nm;else if(o.melee){p*=1.3;tag='Beatdown, '+nm}else if(o.blast)tag=nm+' blown up';p=V.round(p*g.mul);g.score+=p;g.cash+=V.round(e.k.pts*.7);feed(tag+' +'+p);mark(1);
if(WPN[o.w]){const n=sv.wk[o.w]=(sv.wk[o.w]||0)+1;for(const s in PARTS)for(const q of PARTS[s])if(q[1]===n){feed('Unlocked for '+WPN[o.w].n+': '+q[0]);g.news.push(q[0]+' for the '+WPN[o.w].n);tone(.3,700,1400,.15,null,'triangle')}}
if(g.multi>1){const q=V.round(g.multi*40*g.mul);g.score+=q;feed(MULTI[V.min(6,g.multi)]+' +'+q);tone(.12,660,660,.13,null,'triangle');tone(.2,880+g.multi*60,880+g.multi*60,.13,null,'triangle',.1)}if(pl.spree%10===0)feed(pl.spree+' kills without dying')}
const q=rnd(),sc=g.mods.scarce;if(hyp(e.x-pl.x,e.z-pl.z)>60&&by!==net.id)return;if(q<(sc?.14:.3))drops.push({am:1,x:e.x,y:yy,z:e.z,t:25});else if(q<(sc?.18:.36))drops.push({gn:1,x:e.x,y:yy,z:e.z,t:25});else if(!sc&&q<.42)drops.push({md:1,x:e.x,y:yy,z:e.z,t:25})}

/* ===== Shooting ===== */
function hitEnemy(ox,oy,oz,dx,dy,dz,max,fat=1,skip){let best=null,bt=max;for(const e of en){if(e.und||skip&&skip.has(e))continue;const ex=e.x-ox,ez=e.z-oz,al=ex*dx+ez*dz;if(al<-3)continue;const fx=V.sin(e.a),fz=V.cos(e.a);const T_=(y,r,f)=>{const cx=ex+fx*f,cy=e.y+y-oy,cz=ez+fz*f,b=cx*dx+cy*dy+cz*dz,q=cx*cx+cy*cy+cz*cz-b*b;if(b<0||q>r*r)return 1e9;return b-V.sqrt(r*r-q)};let head=0,t=T_(e.k.h[0],e.k.h[1]*fat*1.1,e.k.h[2]);if(t<1e9)head=1;for(const b of e.k.b){const u=T_(b[0],b[1]*fat,0);if(u<t-.35||!head&&u<t){t=u;head=0}}
if(e.sg>0&&dx*fx+dz*fz<-.45){const den=dx*fx+dz*fz,u=((ex+fx*.55)*fx+(ez+fz*.55)*fz)/den,px=ox+dx*u-e.x,py=oy+dy*u-e.y,pz=oz+dz*u-e.z,side=px*fz-pz*fx;if(u>0&&u<t&&V.abs(side)<.55&&py>.15&&py<1.75){t=u;head=2}}if(t<bt){bt=t;best={e,t,head}}}return best}
function fwd(){const c=V.cos(pl.pitch);return[-V.sin(pl.yaw)*c,V.sin(pl.pitch),-V.cos(pl.yaw)*c]}
function gunSound(k,pos,q=1){const c=k.c,s=k.quiet?.25:1;q*=s;if(k.arc){noise(.07,5200,1800,.28*q,pos,4,'bandpass');tone(.06,rnd(900,1300),300,.08*q,pos)}else if(c==='en'){tone(.12,k.k?500:rnd(1100,1400),k.k?120:380,.14*q,pos,'sawtooth');noise(.08,4200,900,.25*q,pos)}else if(k.rail){tone(.5,2200,90,.3*q,pos,'sawtooth');noise(.6,4000,120,.8*q,pos)}else if(k.k==='rk'){noise(.6,700,200,.9*q,pos);tone(.3,160,60,.4*q,pos)}else if(k.k==='fl')noise(.12,900,400,.3*q,pos);else if(k.k==='bo'){tone(.12,220,90,.8,pos,'triangle')}else{noise(c==='sg'?.34:c==='mk'?.3:.13,c==='smg'?4200:3000,200,(c==='sg'?1:c==='smg'?.42:.58)*q,pos);tone(.08,c==='mk'?260:c==='pi'?210:170,50,.4*q,pos,'triangle')}}
/* one shot. o: ray origin, F: aim, m: muzzle */
function fireGun(k,o,F,m,sprM=1){const Rx=cam.m;gunSound(k,k.veh?{x:m[0],z:m[2]}:null);flash(m[0],m[1],m[2],k.quiet?4:9,k.col.map(v=>v*(k.quiet?.8:2.2)),.07);const own={w:k.id,ion:k.ion,burn:k.burn,cold:k.cold};
if(k.k==='rk'||k.k==='gl'||k.k==='pl'||k.k==='bo'){const sp=k.k==='gl'?24:k.k==='bo'?70:k.k==='pl'?(k.big?20:42):k.id==='vk'?70:38;const sx=k.spr||0,D_=F.map(v=>v+rnd(-sx,sx));const n={x:m[0],y:m[1],z:m[2],vx:D_[0]*sp,vy:D_[1]*sp+(k.k==='gl'?2.5:0),vz:D_[2]*sp,t:k.k==='gl'?2.4:4,r:k.r||.1,d:k.dmg,src:'me',kd:k.k,w:k.id,big:k.big,own};nades.push(n);emit('n',...[n.x,n.y,n.z,n.vx,n.vy,n.vz,n.t,n.r].map(v=>V.round(v*100)/100),k.k,k.big?1:0);return 1}
let any=0;for(let i=0;i<(k.pel||1);i++){const a=rnd(2*PI),q=V.sqrt(rnd())*k.spr*sprM,c=V.cos(a)*q,s=V.sin(a)*q,dx=F[0]+Rx[0]*c+Rx[3]*s,dy=F[1]+Rx[1]*c+Rx[4]*s,dz=F[2]+Rx[2]*c+Rx[5]*s,l=hyp(dx,dy,dz),X=dx/l,Y=dy/l,Z=dz/l;const rng=k.k==='fl'?k.fall*1.4:150,r=ray(o[0],o[1],o[2],X,Y,Z,rng),skip=new Set;let end=r.t,h;const fat=(set.assist&&touch.on?1.3:1.06)*(k.k==='fl'?1.8:1);
do{h=hitEnemy(o[0],o[1],o[2],X,Y,Z,r.t,fat,skip);if(!h)break;any=1;const e=h.e;skip.add(e);const hx=o[0]+X*h.t,hy=o[1]+Y*h.t,hz=o[2]+Z*h.t,fall=clamp(1.55-h.t/k.fall*.55,.25,1);mark();
if(h.head===2&&!k.pierce&&!k.ap){burst(hx,hy,hz,3,4,VENT.map(v=>v+.3),.25);dealt(e,k.dmg*fall,{...own,gd:1})}else{const hd=h.head===1;burst(hx,hy,hz,3,4,e.s>0?[.5,1.1,1.8]:VENT,.3);const un=k.quiet&&e.tid!==net.id?1.5:1;dealt(e,k.dmg*fall*(e.s>0?1:(k.flesh||1)*(hd?k.head:1))*un,{...own,head:hd,dx:X,dz:Z});if(k.chain){let n=0;for(const q of en)if(n<k.chain&&q!==e&&hyp(q.x-e.x,q.z-e.z)<7&&!q.und){n++;dealt(q,k.dmg*.6,own);tracers.push({a:[hx,hy,hz],b:[q.x,q.y+1,q.z],t:.07,l:.07,c:k.col,w:.022,z:1})}}}
end=k.pierce?r.t:h.t}while(k.pierce);
const E=[o[0]+X*end,o[1]+Y*end,o[2]+Z*end];if(k.boomy&&end<rng&&(i===0||rnd()<.2)&&time-(pl.bmT||0)>.12){pl.bmT=time;for(const e of[...en])if(hyp(e.x-E[0],e.y+1-E[1],e.z-E[2])<2.4)dealt(e,k.dmg*.5,{...own,blast:1});flash(...E,6,[4,2,.8],.12);burst(...E,8,6,[2,1,.3],.3,.1)}
if(end===r.t&&r.hit){puff(...E,r.n[0],r.n[1]+.5,r.n[2],.6,.12,.6,[.3,.2,.15],.5);burst(...E,3,4,k.col,.25,.04)}
if(k.k==='fl'){puff(m[0],m[1],m[2],X*16+rnd(-1,1),Y*16+rnd(0,1.5),Z*16+rnd(-1,1),.6,.16,1.6,[1.8,.7,.15])}else tracers.push({a:m,b:E,t:k.rail?.35:.06,l:k.rail?.35:.06,c:k.col,w:k.rail?.06:k.veh?.035:k.quiet?.01:.022,z:k.arc})}
return any}
function shoot(){const w=pl.guns[pl.gi],k=w.d;if(pl.cd>0||pl.rl>0||pl.swap>0||pl.melee>0)return;if(w.mag<=0){if(w.res>0)reload();else{pl.cd=.3;noise(.04,3000,1500,.2);feed('Out of ammo')}return}
w.mag--;pl.cd=k.rate;g.shots++;pl.kick=V.min(1.6,pl.kick+k.kick*.5);if(!k.quiet)pl.loud=3;const F=fwd(),m=cam.m,o=[pl.x,pl.eye,pl.z],mz=o.map((v,i)=>v+m[i]*.17-m[3+i]*.12+F[i]*.9);
pl.pitch=clamp(pl.pitch+k.kick*.0055*(pl.aim>.5?.6:1),-1.5,1.5);pl.yaw+=rnd(-1,1)*k.kick*.002;pl.mf=.05;
if(fireGun(k,o,F,mz,(pl.aim>.5?.45:1)*(hyp(pl.vx,pl.vz)>4?1.3:1)*(pl.ground?1:1.6))){if(!k.k||k.k==='fl')g.hits++;tone(.04,1500,1200,.07,null,'sine')}if(w.mag<=0&&w.res>0)pl.auto=.25}
function reload(){if(pl.veh&&VT[vOf().t].seats[pl.seat]!=='Passenger')return;const w=pl.guns[pl.gi],k=w.d;if(pl.rl>0||w.mag>=k.mag||w.res<=0||pl.swap>0)return;pl.rl=k.rl;noise(.06,1800,800,.3);noise(.08,2500,900,.35,null,1,'lowpass',k.rl*.45);noise(.06,3200,900,.4,null,1,'lowpass',k.rl*.85)}
function swapGun(){if(pl.veh&&vOf().k.seats[pl.seat]!=='Passenger')return switchSeat();if(pl.guns.length<2||pl.swap>0)return;pl.gi^=1;pl.rl=0;pl.swap=.38;pl.auto=0;inp.aim=0;noise(.1,1600,500,.25)}
function melee(){const v=vOf();if(v){if(v.t==='guardian'&&pl.mcd<=0){pl.mcd=.9;v.punch=.5;boom_stomp(v)}return}if(pl.mcd>0||pl.swap>0)return;pl.mcd=.85;pl.melee=.4;pl.rl=0;noise(.2,900,300,.4);const F=fwd();let b=null,bd=3.1;for(const e of en){if(e.und)continue;const dx=e.x-pl.x,dz=e.z-pl.z,dy=e.y+e.k.b[0][0]-pl.y-1.2,d=hyp(dx,dz)-(e.t==='boss'?1.6:e.k.pts>=400?.6:0);if(d<bd&&V.abs(dy)<2.6&&(dx*F[0]+dz*F[2])/(hyp(dx,dz)||1)>.55){b=e;bd=d}}
if(b){const l=hyp(b.x-pl.x,b.z-pl.z)||1,X=(b.x-pl.x)/l,Z=(b.z-pl.z)/l;if(l>1.4){pl.vx+=X*8;pl.vz+=Z*8}const back=V.sin(b.a)*X+V.cos(b.a)*Z>.5;noise(.18,1200,90,.9);pl.shake=.35;dealt(b,back?260:85,{melee:1,dx:X,dz:Z,gd:b.sg>0&&!back});mark()}}
function boom_stomp(v){noise(.4,300,60,1);pl.shake=.6;for(let i=0;i<14;i++)puff(v.x,v.y+.2,v.z,rnd(-7,7),rnd(.6),rnd(-7,7),.8,.5,1.2,mul(ENV.dust,.8),.4);for(const e of[...en]){const dx=e.x-v.x,dz=e.z-v.z,d=hyp(dx,dz);if(d<5&&V.abs(e.y-v.y)<3&&!e.und)dealt(e,240*(1-.4*d/5),{melee:1,dx:dx/d,dz:dz/d,w:'vm'})}}
function throwN(){if(pl.veh&&vOf().k.seats[pl.seat]!=='Passenger')return;if(pl.nades<=0||pl.ncd>0)return;pl.nades--;pl.ncd=.7;const F=fwd(),n={x:pl.x+F[0]*.5,y:pl.eye-.1,z:pl.z+F[2]*.5,vx:F[0]*17+pl.vx*.4,vy:F[1]*17+3.6,vz:F[2]*17+pl.vz*.4,t:1.7,r:5,d:180,src:'me'};nades.push(n);emit('n',...[n.x,n.y,n.z,n.vx,n.vy,n.vz,n.t,n.r].map(v=>V.round(v*100)/100),'',0);noise(.15,1200,400,.3)}
function jump(){const v=vOf();if(v){if(v.t==='guardian'&&v.air<=0){v.vy=11;v.air=1;noise(.3,500,200,.6)}return}if(pl.ground&&!pl.dead){pl.vy=g.mods.light||TH.light?7.6:6.9;pl.ground=false;noise(.1,600,250,.2)}}

/* ===== Vehicles ===== */
const vOf=()=>pl&&pl.veh?vs.find(v=>v.id===pl.veh):null;
function spawnV(t){let b=BAYS.find(b=>!vs.some(v=>hyp(v.x-b[0],v.z-b[1])<5))||[rnd(-20,20),13];const k=VT[t],v=mkV(nid++,t,b[0],38,b[1]);v.vy=-4;v.yaw=V.atan2(-b[0],-b[1])+PI;return v}
function mkV(id,t,x,y,z){const k=VT[t],v={id,t,k,x,y,z,nx:x,ny:y,nz:z,yaw:0,nyaw:0,pitch:0,roll:0,sp:0,vx:0,vy:0,vz:0,hp:k.hp,mh:k.hp,seats:k.seats.map(()=>0),ay:0,ap:0,gy:0,gp:0,cd:{},air:1,gait:0,punch:0,spin:0,hurtT:0,whl:0};vs.push(v);return v}
function vehHurt(v,d){d*=g.d[1];v.hp-=d;v.fl=.1;if(v.hp<=0&&!v.dead){emit('vd',v.id);killV(v)}}
function killV(v){v.dead=1;vs.splice(vs.indexOf(v),1);boom(v.x,v.y+1,v.z,6,150,'none');if(pl.veh===v.id){leaveV(v);pl.inv=0;hurtPl(55/g.d[1],v.x,v.z);pl.vy=6;pl.ground=false;feed(v.k.n+' destroyed')}for(const r of rem.values())if(r.veh===v.id)r.veh=0}
function seatReq(pid,vid,seat=-1){/* host */for(const v of vs){const i=v.seats.indexOf(pid);if(i>=0)v.seats[i]=0}const v=vs.find(v=>v.id===vid);if(v){let s=seat;if(s<0||v.seats[s])s=v.seats.indexOf(0);if(s>=0)v.seats[s]=pid}syncSeat()}
function syncSeat(){let f=0;for(const v of vs){const i=v.seats.indexOf(net.id);if(i>=0){f=1;if(pl.veh!==v.id||pl.seat!==i){if(!pl.veh){pl.aim=0;pl.rl=0;tone(.2,240,480,.2,null,'triangle')}pl.veh=v.id;pl.seat=i;inp.aim=0;hudN.vh=null}}for(const r of rem.values()){const j=v.seats.indexOf(r.id);if(j>=0){r.veh=v.id;r.seat=j}}}for(const r of rem.values())if(r.veh&&!vs.some(v=>v.id===r.veh&&v.seats.includes(r.id)))r.veh=0;if(!f&&pl.veh){const v=vOf();if(v)leaveV(v);else pl.veh=0}}
function askSeat(vid,seat=-1){if(net.host)seatReq(net.id,vid,seat);else emit('in',vid,seat)}
function switchSeat(){const v=vOf();if(!v)return;for(let i=1;i<v.seats.length;i++){const s=(pl.seat+i)%v.seats.length;if(!v.seats[s])return askSeat(v.id,s)}}
function leaveV(v){pl.veh=0;pl.sd=0;hudN.vh=null;const c=V.cos(v.yaw),s=V.sin(v.yaw);for(const[a,b]of[[1,0],[-1,0],[0,-1],[0,1]]){const q=v.k.r+1+(b?v.k.len:0),o={x:v.x+c*a*q+s*b*q,z:v.z-s*a*q+c*b*q,y:v.y+.4};const x=o.x,z=o.z;collide(o,.4,1.8);if(hyp(o.x-x,o.z-z)<.3){pl.x=x;pl.z=z;break}}pl.y=v.y+.5;pl.vx=pl.vz=pl.vy=0;pl.eye=pl.y+1.6;pl.ground=false}
function moveIn(){const gp=pl.gp||{x:0,z:0};let x=(key.KeyD?1:0)-(key.KeyA?1:0)+(key.ArrowRight?1:0)-(key.ArrowLeft?1:0)+touch.mx+gp.x,z=(key.KeyS?1:0)-(key.KeyW?1:0)+(key.ArrowDown?1:0)-(key.ArrowUp?1:0)+touch.mz+gp.z,l=hyp(x,z);if(l>1){x/=l;z/=l;l=1}return[x,z,l]}
function driveV(v,dt,I){const k=v.k,[x,z,l]=I,c=V.cos(pl?pl.yaw:0),s=V.sin(pl?pl.yaw:0),tx=x*c+z*s,tz=-x*s+z*c,mech=v.t==='guardian',light=g.mods.light||TH.light;
if(mech){const ac=1-V.exp(-dt*k.ac),sp=k.sp*(key.ShiftLeft||touch.full?1.35:1);v.vx+=(tx*sp-v.vx)*ac;v.vz+=(tz*sp-v.vz)*ac;if(v.seats[0])v.yaw+=wrap(pl.yaw+PI-v.yaw)*V.min(1,dt*k.turn);v.sp=hyp(v.vx,v.vz)}
else{let th=0;if(l>.15){let d=wrap(V.atan2(tx,tz)-v.yaw),r=1;if(V.abs(d)>2.1){r=-1;d=wrap(d+PI)}th=r*l*V.max(.3,V.cos(d));const tr=k.turn*(v.t==='jackal'?.25+.75*V.min(1,V.abs(v.sp)/7):1);v.yaw+=clamp(d*3,-1,1)*tr*dt}const max=k.sp*(th<0?.55:1);v.sp+=(th*max-v.sp)*(1-V.exp(-dt*(l>.15?k.ac:1.8)));v.vx=V.sin(v.yaw)*v.sp;v.vz=V.cos(v.yaw)*v.sp}
const ox=v.x,oz=v.z;v.x+=v.vx*dt;v.z+=v.vz*dt;const S1=V.sin(v.yaw),C1=V.cos(v.yaw);let hit=0;for(const e of k.len?[k.len,-k.len]:[0]){const o={x:v.x+S1*e,z:v.z+C1*e,y:v.y};const a=o.x,b=o.z;if(collide(o,k.r,2.4,k.st)){hit=1;v.x+=o.x-a;v.z+=o.z-b}}
for(const q of vs)if(q!==v){const dx=v.x-q.x,dz=v.z-q.z,d=hyp(dx,dz)||1,m=v.k.r+q.k.r+.8;if(d<m&&V.abs(v.y-q.y)<2.5){v.x+=dx/d*(m-d);v.z+=dz/d*(m-d);hit=1}}
if(hit&&!mech){const real=hyp(v.x-ox,v.z-oz)/dt;if(real<V.abs(v.sp)*.7)v.sp*=1-V.min(1,dt*6)}
const L=k.len||.01,ff=floorAt(v.x+S1*L,v.z+C1*L,v.y,.7,k.st),fb=floorAt(v.x-S1*L,v.z-C1*L,v.y,.7,k.st),f=mech?floorAt(v.x,v.z,v.y,.7,k.st):(ff+fb)/2;if(v.y>f+.08||v.vy>0){v.vy-=(light?11:20)*dt;v.y+=v.vy*dt;v.air=1;if(v.y<=f){if(v.vy<-9){noise(.4,260,50,1,v);for(let i=0;i<12;i++)puff(v.x,v.y+.2,v.z,rnd(-6,6),rnd(.8),rnd(-6,6),1,.5,1.4,mul(ENV.dust,.8),.4);if(pl.veh===v.id)pl.shake=.5}v.y=f;v.vy=0;v.air=0}}else{v.y=lerp(v.y,f,V.min(1,dt*12));v.vy=0;v.air=0}
if(!mech)v.pitch=lerp(v.pitch,v.air?v.pitch:V.atan2(fb-ff,2*L),V.min(1,dt*9));
/* ramming */if(v.seats[0]===net.id)for(const e of[...en]){const dx=e.x-v.x,dz=e.z-v.z,d=hyp(dx,dz),m=k.r+k.len*.6+e.k.r+(e.t==='boss'?1:0);if(d<m&&!e.und&&V.abs(e.y-v.y)<2.2&&(!e.k.fly||e.y<v.y+2)){const sp=hyp(v.vx,v.vz);if(sp>4&&time-(e.rt||0)>.45){e.rt=time;dealt(e,sp*(v.t==='behemoth'?46:v.t==='jackal'?17:13),{melee:1,ram:1,dx:dx/d,dz:dz/d,w:'vr'});noise(.2,500,80,.9);if(e.k.pts>=400)v.sp*=.4}}}
v.gait+=hyp(v.vx,v.vz)*dt}
function camAim(){/* where the middle of the screen points, for third-person guns */const m=cam.m,D3=pl.cd3||6,F=[-m[6],-m[7],-m[8]],o=[cam.x+F[0]*D3,cam.y+F[1]*D3,cam.z+F[2]*D3];const r=ray(o[0],o[1],o[2],...F,150),h=hitEnemy(o[0],o[1],o[2],...F,r.t,1.15),t=h?h.t+.3:r.t;return o.map((v,i)=>v+F[i]*t)}
function vMuz(v,which,p){const c=V.cos(v.yaw),s=V.sin(v.yaw),L=(x,y,z)=>[v.x+c*x+s*z,v.y+y,v.z-s*x+c*z];const o=which==='chain'?L(0,2.55,-.75):which==='cannon'?L(0,2.25,-.2):which==='coax'?L(.75,3.15,-.5):L((v.alt=-(v.alt||1))*1.05,2.75,.2);const d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]],l=hyp(...d)||1,F=d.map(q=>q/l),e=which==='cannon'?3.9:which==='dual'?1.5:1.5;return{F,m:o.map((q,i)=>q+F[i]*e),o:o.map((q,i)=>q+F[i]*.6)}}
function vFire(v,which,dt){const k=VG[which];if((v.cd[which]||0)>0)return;v.cd[which]=k.rate;const q=vMuz(v,which,camAim());g.shots++;pl.loud=3;if(fireGun(k,q.o,q.F,q.m))g.hits++;if(which==='cannon'){pl.shake=.7;v.rec=.35;for(let i=0;i<8;i++)puff(...q.m,q.F[0]*6+rnd(-2,2),q.F[1]*6+rnd(-1,2),q.F[2]*6+rnd(-2,2),.8,.4,1.4,[.3,.25,.2],.4)}}
function updMyV(v,dt){const role=v.k.seats[pl.seat],I=moveIn();for(const q in v.cd)v.cd[q]-=dt;v.rec=V.max(0,(v.rec||0)-dt);const fire=inp.fire||inp.pf||(set.auto&&onT&&onT.an<.05),alt=inp.aim||inp.pa;pl.fireN=fire;if(key.Space)jump();if(pl.seat===0)driveV(v,dt,I);
const alone=i=>!v.seats[i];if(v.t==='jackal'){if(fire&&(pl.seat===1||(pl.seat===0&&alone(1))))vFire(v,'chain')}else if(v.t==='behemoth'){if(pl.seat===0){if(fire)vFire(v,'cannon');if(alt&&alone(1))vFire(v,'coax')}else if(fire)vFire(v,'coax')}else if(fire)vFire(v,'dual');
const c=V.cos(v.yaw),s=V.sin(v.yaw),P_=role==='Passenger'?pl.seat===2?[-.42,1.05,.42]:[.42,1.05,-.38]:[0,1,0];pl.x=v.x+c*P_[0]+s*P_[2];pl.y=v.y+P_[1]-.55;pl.z=v.z-s*P_[0]+c*P_[2];pl.vx=v.vx;pl.vz=v.vz;pl.vy=0;pl.eye=role==='Passenger'?v.y+2.15:pl.y+1.6;pl.ground=true;
if(pl.sd>0){pl.sd-=dt;if(V.floor(pl.sd*5)!==V.floor((pl.sd+dt)*5))tone(.08,900,900,.2);if(pl.sd<=0){pl.sd=0;const x=v.x,y=v.y,z=v.z;if(net.host){emit('vd',v.id);v.dead=1;vs.splice(vs.indexOf(v),1)}else{emit('vk',v.id);v.dead=1;vs.splice(vs.indexOf(v),1)}leaveV(v);pl.inv=2.5;pl.vy=13;pl.y=y+3;pl.ground=false;emit('x',x,y+1,z,15,0,'none');boom(x,y+1,z,15,2200,'me','vs');for(let i=0;i<30;i++)puff(x,y+1,z,rnd(-16,16),rnd(0,9),rnd(-16,16),rnd(.4,.9),rnd(1,2.4),3,[2.2,1,.3])}}return role==='Passenger'}
function selfDestruct(){const v=vOf();if(!v||v.t!=='guardian'||pl.sd>0)return;if(time-(pl.sdA||-9)<2.5){pl.sd=2;big('Self-destruct armed','')}else{pl.sdA=time;feed('Press self-destruct again to confirm')}}

/* ===== Player ===== */
let usable=null;
function findUse(){usable=null;if(pl.dead||pl.veh)return;const near=(o,r=2)=>hyp(o.x-pl.x,o.z-pl.z)<r&&V.abs((o.y||0)-pl.y)<1.6;
for(const v of vs)if(v.seats.includes(0)&&hyp(v.x-pl.x,v.z-pl.z)<v.k.r+v.k.len*.6+1.7&&V.abs(v.y-pl.y)<2.5&&v.y<20){const s=v.seats.indexOf(0);usable={t:v.k.seats[s]+', '+v.k.n,f(){askSeat(v.id)}};return}
if(hyp(CRATE.x-pl.x,CRATE.z-pl.z)<2.7&&pl.y>1.5&&CRATE.cd<=0&&(pl.guns.some(w=>w.res<w.d.res)||pl.nades<4)){usable={t:'Restock ammo',f(){pl.guns.forEach(w=>w.res=w.d.res);pl.nades=4;CRATE.cd=40;tone(.1,520,700,.2,null,'triangle');noise(.2,1500,500,.4)}};return}
const take=(w,o)=>({t:'Take '+w.d.n,f(){const old=pl.guns[pl.gi];pl.guns[pl.gi]=w;pl.swap=.4;pl.rl=0;drops.push({w:old,x:pl.x,y:pl.y,z:pl.z,t:40});o();noise(.15,1800,500,.4)}});
for(const r of RACKS)if(r.on&&near(r)){const own=pl.guns.find(w=>w.k===r.w);if(own){if(own.res<own.d.res)usable={t:'Take ammo',f(){own.res=own.d.res;r.on=0;r.cd=35;noise(.2,1500,500,.4)}}}else usable=take(newGun(r.w),()=>{r.on=0;r.cd=60})}
if(!usable)for(const d of drops)if(d.w&&near(d,1.7)&&!pl.guns.some(w=>w.k===d.w.k)){usable=take(d.w,()=>drops.splice(drops.indexOf(d),1));break}}
let padB={},gpT=0;
function gamepad(dt){const p=navigator.getGamepads?[...navigator.getGamepads()].find(p=>p&&p.connected):null;if(!p)return{x:0,z:0};const dz=v=>V.abs(v)<.16?0:v,b=i=>p.buttons[i]&&p.buttons[i].value>.4,e=(i,f)=>{if(b(i)&&!padB[i])f();padB[i]=b(i)};
const lx=dz(p.axes[2]||0),ly=dz(p.axes[3]||0);if(mode==='play'&&!paused){look(-lx*V.abs(lx)*3.1*dt,-ly*V.abs(ly)*2.1*dt,1);if(lx||ly)gpT=1;inp.pf=b(7);inp.pa=b(6);e(0,jump);e(2,()=>pl.veh?(vOf().t==='guardian'?selfDestruct():reload()):usable?usable.f():reload());e(3,swapGun);e(5,melee);e(4,throwN);e(1,()=>pl.veh?askSeat(0):melee());e(9,()=>pause());e(12,toggleSetup)}else{e(9,()=>paused&&resume())}return{x:dz(p.axes[0]),z:dz(p.axes[1])}}
function look(dy,dp,as){if(!pl||pl.dead)return;const z=pl.veh&&pl.seat<2?1:1/lerp(1,pl.guns[pl.gi].d.zoom,pl.aim);let k=set.sens*z;if(as&&set.assist&&onT)k*=.55;pl.yaw+=dy*k;pl.pitch=clamp(pl.pitch+dp*k*(set.inv?-1:1),-1.5,1.5)}
let onT=null;
function assist(dt,active){onT=null;let best=.12;const F=fwd(),o=pl.veh&&third()?{x:cam.x,y:cam.y,z:cam.z}:{x:pl.x,y:pl.eye,z:pl.z};for(const e of en){if(e.und||(e.k.cloak&&e.cl))continue;const f=e.k.h[2],tx=e.x+V.sin(e.a)*f*.5-o.x,ty=e.y+lerp(e.k.b[e.k.b.length-1][0],e.k.h[0],.5)-o.y,tz=e.z+V.cos(e.a)*f*.5-o.z,d=hyp(tx,ty,tz);if(d>70)continue;const an=V.acos(clamp((tx*F[0]+ty*F[1]+tz*F[2])/d,-1,1)),lim=V.min(.14,.05+.9/d);if(an<lim&&an<best&&los(o,e,0,e.k.h[0]*.8)){best=an;onT={e,yaw:V.atan2(-tx,-tz),p:V.asin(ty/d),an,d}}}
if(onT&&active&&set.assist&&(touch.on||gpT)){const k=1-V.exp(-dt*3.2);pl.yaw+=wrap(onT.yaw-pl.yaw)*k;pl.pitch+=(onT.p-pl.pitch)*k*.7}}
const third=()=>{const v=vOf();return v&&v.k.seats[pl.seat]!=='Passenger'};
function updPl(dt){if(pl.dead){if(pl.resp>0){pl.resp-=dt;if(pl.resp<=0){spawnPl();big('Back in the fight')}}return}
pl.gp=gamepad(dt);const[x,z,l]=moveIn(),v=vOf();if(pl.veh&&!v)pl.veh=0;assist(dt,l>.2||inp.fire);
for(const q of['cd','swap','melee','mcd','ncd','inv','mf','loud','slow'])pl[q]=V.max(0,(pl[q]||0)-dt);pl.kick*=V.exp(-dt*11);pl.shake*=V.exp(-dt*5);
if(time-pl.lastHit>4.2&&pl.sh<g.shMax()){if(!pl.rc){pl.rc=1;tone(1.2,300,900,.1,null,'sine')}pl.sh=V.min(g.shMax(),pl.sh+45*dt)}else pl.rc=0;
if(v&&!updMyV(v,dt)){pl.aim=0;pl.run=0;usable=null;return}
const w=pl.guns[pl.gi],k=w.d,fire=inp.fire||inp.pf||(set.auto&&onT&&onT.an<.02+.4/onT.d&&onT.d<60);pl.fireN=fire&&w.mag>0&&pl.rl<=0;
const aimW=(inp.aim||inp.pa)&&pl.rl<=0&&pl.swap<=0&&pl.melee<=0;pl.aim=clamp(pl.aim+(aimW?dt:-dt)*(k.light?10:7),0,1);
if(!v){const run=(key.ShiftLeft||key.ShiftRight||(touch.on&&touch.full))&&z<-.6&&!fire&&pl.aim<.2&&pl.rl<=0;pl.run=run;const sp=(run?9:6.2)*(pl.aim>.5?.62:1)*(k.slow||1)*(k.light?1.08:1)*(pl.slow>0?.6:1)*l,c=V.cos(pl.yaw),s=V.sin(pl.yaw),n=l||1,tx=(x*c+z*s)/n*sp,tz=(-x*s+z*c)/n*sp,ac=1-V.exp(-dt*(pl.ground?12:3));pl.vx+=(tx-pl.vx)*ac;pl.vz+=(tz-pl.vz)*ac;
if(key.Space)jump();const G_=g.mods.light||TH.light?10:17;pl.x+=pl.vx*dt;pl.z+=pl.vz*dt;collide(pl,.38,1.8);for(const q of vs){const dx=pl.x-q.x,dz=pl.z-q.z,d=hyp(dx,dz)||1,m=q.k.r+.45;if(d<m&&V.abs(pl.y-q.y)<2){pl.x+=dx/d*(m-d);pl.z+=dz/d*(m-d)}}
pl.vy-=G_*dt;pl.y+=pl.vy*dt;const ce=pl.vy>0&&ceilAt(pl.x,pl.z,pl.y,1.85);if(ce){pl.y=ce-1.85;pl.vy=0}const f=floorAt(pl.x,pl.z,V.max(pl.y,pl.y-pl.vy*dt));if(pl.y<=f){if(!pl.ground&&pl.vy<-5){pl.land=.16;noise(.12,400,100,.3)}pl.y=f;pl.vy=0;pl.ground=true}else if(pl.y>f+.6||pl.vy>0)pl.ground=false;else if(pl.ground)pl.y=f;
for(const h of hazards)if(pl.x>h.x0&&pl.x<h.x1&&pl.z>h.z0&&pl.z<h.z1&&pl.y<h.y&&time-(pl.hz||0)>.4){pl.hz=time;hurtPl(18,pl.x,pl.z+1)}
const vv=hyp(pl.vx,pl.vz);pl.gait+=vv*dt;if(pl.ground){const o=pl.bob;pl.bob+=vv*dt*1.55;if(V.floor(o/PI)!==V.floor(pl.bob/PI)&&vv>2)noise(.07,rnd(380,600),120,.16)}pl.land=V.max(0,pl.land-dt*.6);pl.eye=lerp(pl.eye,pl.y+1.62-pl.land,1-V.exp(-dt*(pl.ground?16:60)))}
if(pl.rl>0){pl.rl-=dt;if(pl.rl<=0){const q=V.min(k.mag-w.mag,w.res);w.mag+=q;w.res-=q}}if(pl.auto>0){pl.auto-=dt;if(pl.auto<=0)reload()}
if(fire&&(k.auto||!pl.held||set.auto&&!inp.fire)){const n0=g.shots;shoot();if(!k.auto&&g.shots>n0)pl.held=1}if(!fire)pl.held=0;if(pl.held&&touch.on&&pl.cd<=0)pl.held=0;
if(pl.sh<=0&&time-(pl.al||0)>.55){pl.al=time;tone(.12,780,780,.07)}
for(const m of MEDS)if(m.on&&pl.hp<100&&hyp(m.x-pl.x,m.z-pl.z)<1.3){m.on=0;m.cd=60;pl.hp=100;feed('Medkit');tone(.3,500,900,.2,null,'sine')}
if(!v)findUse();else usable=null}

/* ===== Match flow (host decides, everyone sees) ===== */
function enterSetup(){g.phase='setup';g.pt=30;net.rdy.clear();for(const id of[...net.out])grant(id);g.lives++;const have=MODS.filter(m=>!g.mods[m[0]]&&!(m[0]==='dark'&&TOD===2)&&!(m[0]==='light'&&TH.light)).sort(()=>rnd()-.5).slice(0,3);g.choices=have.map(m=>m[0]);emit('su',g.lives,g.choices);localSetup()}
function localSetup(){pl.guns.forEach(w=>{w.res=w.d.res;w.mag=w.d.mag});pl.nades=4;pl.hp=100;RACKS.forEach(r=>r.on=1);MEDS.forEach(m=>m.on=1);CRATE.cd=0;const b=V.round(250*round()*g.mul);g.score+=b;g.cash+=600+200*round();big('Round '+round()+' held','30 seconds to set up');tone(.15,523,523,.15,null,'triangle');tone(.15,659,659,.15,null,'triangle',.13);tone(.4,784,784,.15,null,'triangle',.26);setupUI()}
function pickMod(k){const m=MODS.find(m=>m[0]===k);if(!m||g.mods[k])return;g.mods[k]=1;g.mul+=m[3];g.choices=null;pl.sh=V.min(pl.sh,g.shMax());if(k==='dark'){TOD=2;atmosphere()}big(m[1],m[2]);if(net.host)emit('md',k);setupUI(1)}
function endSetup(){if(g.choices&&g.choices.length)pickMod(pick(g.choices));g.choices=null;startWave();closeSetup()}
function buy(t){if(g.phase!=='setup')return;const c=t==='life'?2000:t==='fix'?500:VT[t].cost;if(g.cash<c)return;if(VT[t]&&vs.length>=6)return feed('Vehicle limit reached');g.cash-=c;tone(.1,700,1000,.2,null,'triangle');if(net.host)doBuy(t);else emit('buy',t);if(VT[t])feed(VT[t].n+' inbound to a landing bay');setupUI(1)}
function doBuy(t){if(t==='life'){g.lives++;return}if(t==='fix'){vs.forEach(v=>v.hp=v.mh);return}spawnV(t)}
function ready(id){net.rdy.add(id);if(net.rdy.size>=nPl()&&g.phase==='setup'&&g.pt>1.5)g.pt=1.5}
function matchFlow(dt){if(g.phase==='fight'){if(!en.length&&!ships.some(s=>s.load.length)){if(!pl.dead&&pl.hp<100)pl.hp=V.min(100,pl.hp+25);if(inRound()===5)return enterSetup();g.phase='wait';g.pt=6;emit('wc');waveClear()}}else{g.pt-=dt;if(g.pt<=0){if(g.phase==='setup')endSetup();else startWave()}}
if(net.on&&net.out.size>=nPl()&&mode==='play'){emit('end');over()}}
function waveClear(){const b=V.round(120*round()*g.mul);g.score+=b;g.cash+=150;tone(.15,523,523,.15,null,'triangle');tone(.3,659,659,.15,null,'triangle',.13);big('Wave cleared','+'+b)}

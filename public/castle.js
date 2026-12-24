/* ===== Castle wars arena: two matching fortresses floating in the sky or in space ===== */
const CH=30;
function makeCastle(ti,tod,sd){TI=ti;TH=THEMES[ti];TOD=tod;MAPSEED=sd;VOIDM=true;BY=CH+1;seed(sd);S.clear();boxes=[];hazards=[];lamps.length=0;PADS=[[0,-71],[0,71]];RACKS=[];MEDS=[];POW=[];SPOTS=[];
COL={ground:C(TH.ground),rock:C(TH.rock),wall:C(TH.wall),steel:C(TH.steel),trim:C(TH.trim),pan:C(TH.pan)};[IND,CRIM,GOLD]=TH.vesk.map(C);IND2=mixc(IND,WHITE,.25);VENT=TH.vent;BOLT=VENT.map(v=>v*1.1);atmosphere();const sp=TH.space||tod===2;ENV.sky[2]=4;ENV.fog=.45;
if(sp){ENV.hz=[.05,.05,.1];ENV.hs=[.12,.1,.2];ENV.mid=[.035,.03,.09];ENV.zen=[.006,.006,.02];ENV.sky=[1.3,0,4,1];ENV.torch=0;ENV.ambS=ENV.ambS.map(v=>v*1.7+.04);ENV.ambG=ENV.ambG.map(v=>v*1.7+.04)}else S.put(BOX,T(null,0,2,0,0,0,0,1100,2,1100),[.95,.95,1],-4);
const H=CH,w=COL.wall,cover=[];for(const x of[-9,-5,5,9])for(const q of[49,54])if(R()<.55)cover.push([x,q,Ri(3)]);const bar=[[R()<.5?-2:2,18],[R()<.5?-2:2,25],[R()<.5?-2:2,33]],mid=Ri(3),tall=6+Ri(3);
for(const[k,tc]of[[0,C(TEAMC[1])],[2,C(TEAMC[0])]]){const z=zone(0,0,k),b=(x,q,W_,D_,h,y=0,c=w,mt=-2,o)=>z.b(x,q,W_,D_,h,H+y,c,mt,o),d=(p,x,y,q,...r)=>z.d(p,x,H+y,q,...r),L=(x,y,q,r,c)=>z.l(x,H+y,q,r,c);
/* island and floor */
b(0,60,46,40,2,-2,mixc(w,COL.ground,.5));for(let i=0;i<7;i++)d(ROCK,Rr(-14,14),-7-R()*4,60+Rr(-11,11),Rr(14,24),Rr(12,20),Rr(14,22),COL.rock,-3,0,R()*6);d(CONE,0,-17,60,34,30,30,COL.rock,-3,PI);
/* front wall with the main gate and two side gates */
for(const s of[1,-1]){b(s*8.5,41,9,2,tall);b(s*18.5,41,3,2,tall);b(s*20,43,6,6,tall+4);b(s*20,77,6,6,tall+4);b(s*22,60,2,28,tall-1);
for(const q of[43,77]){d(TAP,s*20,tall+4.5,q,7,1,7,COL.steel,-2,PI);d(CONE,s*20,tall+7.4,q,7,5,7,tc,0);d(CYL,s*20,tall+11,q,.12,3,.12,DARK);d(BOX,s*20+.8,tall+11.8,q,1.5,.9,.06,tc,.5);for(const e of[-1,1])d(BOX,s*20,tall,q+e*3.03,.7,2,.08,LAMP,1.3)}
for(let i=0;i<4;i++){d(BOX,s*(5+i*2.3),tall+.45,40.4,1.2,.9,.8,w,-2);d(BOX,s*22,tall-.55,47+i*8,2,.9,2,w,-2)}
/* banners in team colour */d(BOX,s*8.5,tall*.55,39.94,2.4,tall*.7,.1,tc,.25);d(BOX,s*8.5,tall*.62,39.88,1,1,.06,GOLDC,.3);L(s*8.5,3,38,13,tc.map(v=>v*3+.3));
/* wall walk and stairs */b(s*8.5,43.5,9,3,4);for(let i=0;i<7;i++)b(s*11.5,45.5+i,3,1,3.5-i*.5);
/* keep */b(s*6.5,60,7,1,6.5);b(s*9.5,62.5,1,4,6.5);b(s*9.5,72.5,1,8,6.5);b(s*6,65,1,1,6.4);b(s*6,75,1,1,6.4);d(BOX,s*6,3.6,64.46,.3,1.2,.06,LAMP,1.5);L(s*6,4,63,14)}
b(0,41,8,2,1.4,tall-1.4,w,-2,{roof:1});b(0,76.5,20,1,6.5);b(0,68.5,20,17,.5,6.5,COL.steel,-2,{roof:1});for(let i=-4;i<5;i++)d(BOX,i*2.2,7.4,60.2,1.1,.9,.8,w,-2);d(BOX,0,5.4,59.42,5.8,1.1,.1,tc,.5);
/* throne for the crown */b(0,71,9,8,.5,0,COL.pan);b(0,71,6,5,.5,.5,w);d(BOX,0,2.6,75.7,2.6,5,.4,tc,.2);d(BOX,0,.08,64,2.6,.06,9,tc,0);L(0,4,69,16,tc.map(v=>v*2.4+.7));
for(const[x,q,t]of cover){if(t===0)b(x,q,2,2,1.3,0,COL.steel);else if(t===1)b(x,q,3,1,1.2);else b(x,q,1,3,1.2,0,COL.pan)}
/* main bridge */b(0,24.5,8,31,1,-1,mixc(w,COL.steel,.3));for(const s of[1,-1]){for(const[q,l]of[[13,7],[23,7],[33,9]])b(s*3.75,q,.5,l,1,0,COL.steel);for(const q of[12,24,36]){d(CYL,s*4.4,-2.2,q,.8,5,.8,COL.steel,-2);d(BOX,s*4.3,1.7,q,.14,2.4,.14,DARK);d(SPH,s*4.3,3,q,.36,.36,.36,LAMP,1.8)}L(s*4.3,3,24,15)}for(const[x,q]of bar)b(x,q,3,1,1.2,0,COL.pan);
/* flank paths and side islands */for(const s of[1,-1]){b(s*15,23,3,34,.8,-.8,COL.steel);for(let q=10;q<38;q+=7)d(BOX,s*15,.03,q,.2,.06,2,LAMP,1)}
b(18,0,14,12,1.4,-1.4,mixc(w,COL.ground,.5));d(ROCK,18,-5.5,0,15,9,13,COL.rock,-3,0,1);b(20,-3,3,1,1.3,0,COL.pan);b(16,3,2,2,1.3,0,COL.steel);b(23,2,1,4,1.2)}
/* centre island */
const z=zone(0,0,0),b=(x,q,W_,D_,h,y=0,c=w)=>z.b(x,q,W_,D_,h,H+y,c);b(0,0,22,18,1.6,-1.6,mixc(w,COL.ground,.4));z.d(ROCK,0,H-8,0,24,13,20,COL.rock,-3,0,2);z.d(CONE,0,H-15,0,14,14,12,COL.rock,-3,PI);
if(mid===0){b(0,0,4,4,3);z.d(CONE,0,H+5,0,2.4,4,2.4,COL.trim,1)}else if(mid===1){b(0,0,6,2,2.6);b(0,0,2,6,2.6)}else{for(const s of[1,-1]){b(s*3,s*3,2,2,4.5);b(s*3,-s*3,2,2,1.3,0,COL.steel)}b(0,0,2,2,1.3,0,COL.pan)}
for(const s of[1,-1]){b(s*8,s*5,3,1,1.2,0,COL.pan);b(s*8,-s*5,1,3,1.2,0,COL.steel);b(s*3,s*8.6,2,.8,1.1)}z.l(0,H+6,0,22);
/* far scenery */for(let i=0;i<26;i++){const a=R()*6.28,l=Rr(120,230),y=Rr(8,75),q=Rr(8,30),x=V.cos(a)*l,v=V.sin(a)*l;deco(ROCK,x,y,v,q*1.5,q,q*1.5,COL.rock,-3,R()*(sp?3:.2),R()*6);if(!sp){deco(CYL,x,y+q*.36,v,q*1.3,q*.2,q*1.3,COL.ground,-1);if(R()<.4)deco(CONE,x,y+q*.8,v,q*.3,q*.7,q*.3,w,-2)}}
indexMap();
const at=(x,q,o={})=>({x,z:q,y:H,on:1,...o});for(const s of[1,-1]){for(const[x,q]of[[17,55],[-17,55],[6,67],[-18,3]])MEDS.push(at(x*s,q*s));RACKS.push(at(-17*s,51*s,{w:Rp(['sg','smg'])+(1+Ri(6))}),at(17*s,65*s,{w:Rp(['mk','ar'])+(1+Ri(6))}),at(22*s,-4.4*s,{w:Rp(['la','hv'])+(1+Ri(6))}));
POW.push(at(14*s,56*s,{ty:'armor'}),at(-14*s,56*s,{ty:'portal'}),at(13.5*s,-2*s,{ty:'jet'}),at(15*s,30*s,{ty:'speed'}),at(-15*s,30*s,{ty:'armor'}),at(8.5*s,43.5*s,{ty:'ammo',y:H+4}))}SPOTS=[at(0,20),at(0,-20)]}
const GOLDC=C('#e0b040');

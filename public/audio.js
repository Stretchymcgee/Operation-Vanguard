/* ===== Sound, all synthesised. Effects are rendered once into short clips, then replayed ===== */
let AC,master,sfxBus,musBus,nb,volume=.7,SR=44100;
const TAU=Math.PI*2,mclamp=(v,a,b)=>v<a?a:v>b?b:v,mtof=m=>440*Math.pow(2,(m-69)/12);
let RS=1;const rn=()=>{RS=(Math.imul(RS,48271)>>>0)%2147483647||7;return RS/2147483647},rr=(a,b)=>a+rn()*(b-a),hsh=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>1)%2147483646+1};
/* --- building blocks, all on plain arrays --- */
const buf=d=>new Float32Array(Math.max(1,d*SR|0));
function filt(a,type,f,q=.8){const fn=typeof f==='function';let b0,b1,b2,a1,a2,x1=0,x2=0,y1=0,y2=0;const set=F=>{const w=TAU*mclamp(F,20,SR*.45)/SR,c=Math.cos(w),al=Math.sin(w)/(2*q),n=1+al;a1=-2*c/n;a2=(1-al)/n;if(type==='lp'){b0=b2=(1-c)/2/n;b1=(1-c)/n}else if(type==='hp'){b0=b2=(1+c)/2/n;b1=-(1+c)/n}else{b0=al/n;b1=0;b2=-al/n}};if(!fn)set(f);const o=new Float32Array(a.length);for(let i=0;i<a.length;i++){if(fn&&!(i&31))set(f(i/SR));const x=a[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;o[i]=y}return o}
const noiz=d=>{const a=buf(d);for(let i=0;i<a.length;i++)a[i]=rn()*2-1;return a};
const env=(a,atk,tau)=>{for(let i=0;i<a.length;i++){const t=i/SR;a[i]*=(t<atk?t/atk:Math.exp(-(t-atk)/tau))}return a};
const swp=(d,f0,f1,tau,type=0)=>{const a=buf(d);let p=0;for(let i=0;i<a.length;i++){const f=f1+(f0-f1)*Math.exp(-i/SR/tau);p+=f/SR;const q=p%1;a[i]=type===1?q*2-1:type===2?(q<.5?1:-1):type===3?1-4*Math.abs(q-.5):Math.sin(TAU*p)}return a};
const drive=(a,k)=>{const n=Math.tanh(k);for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*k)/n;return a};
function mix(o,a,g=1,at=0){const s=at*SR|0;for(let i=0;i<a.length&&s+i<o.length;i++)o[s+i]+=a[i]*g;return o}
/* a small room: a few feedback delays, darker on each pass */
function verb(a,size=1,wet=.25,extra=.4){const o=new Float32Array(a.length+(extra*SR|0));o.set(a);for(const[d,g]of[[.0297,.72],[.0411,.68],[.0533,.63],[.0727,.58]]){const n=d*size*SR|0,l=new Float32Array(o.length);let z=0;for(let i=n;i<o.length;i++){const x=(i-n<a.length?a[i-n]:0)+l[i-n]*g;z+=(x-z)*.45;l[i]=z;o[i]+=z*wet*.5}}return o}
function norm(a,p=.95){let m=0;for(const v of a)m=Math.max(m,Math.abs(v));if(m>0)for(let i=0;i<a.length;i++)a[i]*=p/m;const f=Math.min(a.length,SR*.008|0);for(let i=0;i<f;i++)a[a.length-1-i]*=i/f;return a}
const click=(f,d=.03,q=3)=>env(filt(noiz(d),'bp',f,q),.0005,d*.22);
const clank=(f,d=.25,tau=.05)=>{const o=buf(d);for(const[m,g]of[[1,1],[2.76,.6],[5.4,.35],[8.9,.2]])mix(o,env(swp(d,f*m,f*m,1),.001,tau/Math.sqrt(m)),g);return mix(o,click(f*4,.02),1.5)};

/* --- guns --- */
/* [crack level, body Hz, body decay, thump from, thump to, thump level, tail decay, length] */
const GUNP={ar:[1,1100,.045,170,52,.9,.11,.5],smg:[.9,1800,.03,210,80,.6,.07,.32],pi:[1,1400,.04,240,70,.75,.09,.42],sg:[1,620,.11,120,36,1.3,.2,.9],mk:[1.4,900,.06,190,45,1,.28,1.1],hv:[1,720,.07,135,40,1.25,.14,.6]};
function gunShot(o){const P=GUNP[o.c]||GUNP.ar,v=.86+((o.i*37)%29)/100,dm=mclamp(o.dmg/P_DMG(o.c),.7,1.6),d=P[7]*(.85+.3*dm),a=buf(d);
mix(a,env(filt(noiz(.02),'hp',2500*v),.0002,.0035),P[0]*1.3);
mix(a,drive(env(filt(noiz(d),'bp',t=>P[1]*v*(1+1.6*Math.exp(-t/.012)),.7),.001,P[2]*dm),3),1.1);
mix(a,drive(env(swp(d,P[3]*v,P[4]/dm,.035),.0015,.05*dm),2.2),P[5]*dm*.9);
mix(a,env(filt(noiz(d),'lp',t=>2600*Math.exp(-t/.12)+180),.004,P[6]),.55);
if(o.c!=='pi'&&o.c!=='sg')mix(a,click(3200*v,.012),.25,.045);if(o.c==='sg'){mix(a,clank(520*v,.1,.02),.18,.42);mix(a,clank(380*v,.12,.025),.2,.55)}if(o.c==='mk')mix(a,env(filt(noiz(.4),'bp',700,1),.02,.12),.18,.16);
return norm(verb(a,o.c==='mk'||o.c==='sg'?1.5:1,.18,o.c==='mk'?.5:.25),.92)}
const P_DMG=c=>({ar:24,smg:17,pi:36,sg:12,mk:75,hv:28})[c]||25;
const quietShot=o=>{const v=.9+((o.i*31)%23)/100,a=buf(.22);mix(a,env(filt(noiz(.2),'bp',1900*v,1.1),.002,.028),1);mix(a,env(swp(.15,150*v,60,.03),.002,.03),.5);mix(a,click(2600*v,.015),.6,.028);return norm(a,.6)};
const zapShot=o=>{const v=.8+((o.i*41)%47)/100,d=o.heavy?.55:.3,a=buf(d);let p=0,m=0;for(let i=0;i<a.length;i++){const t=i/SR,f=(o.heavy?520:1350)*v*Math.exp(-t/(o.heavy?.16:.07))+90;m+=f*(1.5+(o.i%3)*.5)/SR;p+=f/SR;a[i]=Math.sin(TAU*p+Math.sin(TAU*m)*2.6*Math.exp(-t/.09))*Math.exp(-t/(d*.3))}mix(a,env(filt(noiz(d),'hp',3500),.001,.03),.5);mix(a,env(swp(d,200*v,50,.04),.001,.05),o.heavy?1.1:.6);return norm(verb(drive(a,1.6),1.2,.2,.2),.85)};
const railShot=o=>{const a=buf(1);mix(a,env(filt(noiz(.03),'hp',3000),.0002,.006),1.4);mix(a,drive(env(swp(1,3400,70,.09,1),.001,.12),2.5),.6);mix(a,env(swp(1,110,28,.1),.002,.22),1.2);for(const f of[1870,2510,3305])mix(a,env(swp(1,f,f*.985,.3),.01,.2),.09);mix(a,env(filt(noiz(1),'lp',t=>5000*Math.exp(-t/.15)+200),.003,.2),.6);return norm(verb(a,1.7,.3,.6),.95)};
const arcShot=o=>{const a=buf(.16),s=swp(.16,110+o.i*9,90,.1,2),n=noiz(.16);let g=0;for(let i=0;i<a.length;i++){if(!(i%90))g=rn()<.5?1:.1;a[i]=(n[i]*.8+s[i]*.45)*g}return norm(env(filt(a,'hp',900),.001,.06),.65)};
const launchShot=o=>{const v=.85+((o.i*29)%31)/100,a=buf(1);mix(a,drive(env(swp(.4,130*v,40,.06),.002,.09),2),1.1);mix(a,env(filt(noiz(.05),'bp',1200,1),.001,.012),1);mix(a,env(filt(noiz(1),'bp',t=>300*v+2600*v*Math.min(1,t*3)*Math.exp(-t/.6),.9),.04,.25),1.1);return norm(verb(a,1.2,.2,.3),.95)};
const flameShot=()=>{const a=buf(.22);mix(a,env(filt(noiz(.22),'lp',1100),.03,.08),1);mix(a,env(filt(noiz(.22),'bp',2800,1.5),.02,.05),.3);for(let i=0;i<8;i++)mix(a,click(rr(900,4000),.008),.3,rr(0,.18));return norm(a,.55)};
function pluck(f,d,damp=.996,bright=.5){const a=buf(d),n=Math.max(2,Math.round(SR/f)),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=rn()*2-1;let p=0,z=0;for(let i=0;i<a.length;i++){const x=r[p],y=r[(p+1)%n];z=(x*bright+y*(1-bright));r[p]=z*damp;a[i]=x;p=(p+1)%n}return a}
const bowShot=()=>{const a=buf(.45);mix(a,pluck(98,.4,.995),1);mix(a,env(filt(noiz(.2),'bp',t=>3000*Math.exp(-t/.08)+500,1.2),.004,.05),.7);mix(a,click(1800,.02),.8);return norm(a,.8)};
const cannonShot=()=>{const a=buf(1.8);mix(a,env(filt(noiz(.04),'hp',1500),.0002,.01),1.5);mix(a,drive(env(swp(1.6,95,24,.13),.002,.4),3),1.5);mix(a,drive(env(filt(noiz(1.8),'lp',t=>3200*Math.exp(-t/.1)+160),.002,.34),2.4),1.2);mix(a,clank(240,.5,.12),.4,.34);mix(a,env(filt(noiz(.4),'hp',3000),.05,.1),.12,.5);return norm(verb(a,2,.3,.7),1)};
const chainShot=(f,thump)=>()=>{const a=buf(.3);mix(a,env(filt(noiz(.02),'hp',2200),.0002,.004),1.2);mix(a,drive(env(filt(noiz(.3),'bp',f,.8),.001,.03),3.5),1.1);mix(a,drive(env(swp(.25,thump,45,.025),.001,.045),2),1);mix(a,clank(f*1.7,.07,.012),.22,.02);mix(a,env(filt(noiz(.3),'lp',900),.01,.08),.45);return norm(a,.92)};

/* --- explosions and impacts --- */
function blast(size,o={}){const d=.7+size*1.5,a=buf(d);mix(a,env(filt(noiz(.05),'hp',1200),.0002,.012),1.3);
mix(a,drive(env(swp(d,70+60/(size+.5),18+10/(size+.5),.09+size*.08),.003,.14+size*.28),3),1.4);
mix(a,drive(env(filt(noiz(d),'lp',t=>(o.bright||3600)*Math.exp(-t/(.07+size*.08))+110),.004,.16+size*.3),2.6),1.15);
mix(a,env(filt(noiz(d),'bp',320,.6),.05,.2+size*.4),.55);
for(let i=0,n=8+size*18|0;i<n;i++)mix(a,click(rr(500,3600),rr(.01,.035)),rr(.05,.28),rr(.08,d*.7));
if(o.metal)for(let i=0;i<7;i++)mix(a,clank(rr(180,900),.3,rr(.03,.09)),rr(.15,.4),rr(.03,.8));
if(o.fire){mix(a,env(filt(noiz(d),'bp',t=>500+400*Math.sin(t*13),.8),.15,d*.4),.8);for(let i=0;i<40;i++)mix(a,click(rr(1200,6000),.006),rr(.1,.4),rr(.1,d*.9))}
if(o.energy){mix(a,env(swp(d,1900,60,.16,1),.002,.2),.35);mix(a,env(swp(d,60,520,.3),.05,.3),.3)}
return norm(verb(a,1.4+size*.6,.28,.4+size*.6),1)}
const FX={
frag:()=>blast(.6),small:()=>blast(.15,{bright:5000}),rocket:()=>blast(1),shell:()=>blast(1.15,{bright:2600}),huge:()=>blast(2),nuke:()=>{const a=blast(3.2,{bright:2200,fire:1});mix(a,env(swp(a.length/SR,38,17,1),.2,1.6),.9);mix(a,blast(1),.6,.5);return norm(a,1)},
fire:()=>blast(.8,{fire:1,bright:1800}),plasma:()=>blast(.7,{energy:1}),wreck:()=>blast(1.3,{metal:1,fire:1}),
emp:()=>{const a=buf(1.2);mix(a,env(swp(1.2,90,2400,.35,1),.02,.3),.4);mix(a,env(swp(1.2,2600,40,.18),.001,.3),.8);mix(a,env(swp(1.2,70,25,.2),.002,.4),1.2);mix(a,arcShot({i:3}),.8);return norm(verb(a,2,.35,.5),.9)},
pod:()=>{const a=buf(1.1);mix(a,drive(env(swp(.8,110,30,.06),.002,.18),3),1.4);mix(a,clank(170,.8,.16),.8);mix(a,env(filt(noiz(1),'lp',700),.005,.2),.9);mix(a,env(filt(noiz(.7),'hp',2500),.05,.18),.25,.35);return norm(verb(a,1.5,.25,.3),.95)},
laser:()=>{const a=buf(.35);mix(a,env(swp(.35,90,86,1,1),.02,.14),.7);mix(a,env(swp(.35,1460,1430,1),.02,.12),.18);mix(a,env(filt(noiz(.35),'bp',900,1),.01,.1),.8);return norm(drive(a,2),.8)},
incoming:()=>{const a=buf(1.1);mix(a,env(swp(1.1,2100,500,.6,3),.7,.12),.5);mix(a,env(filt(noiz(1.1),'bp',t=>500+t*1700,2),.8,.1),.7);return norm(a,.6)},
beacon:()=>{const a=buf(.5);for(let i=0;i<3;i++)mix(a,env(swp(.11,1180+i*160,1180+i*160,1,3),.004,.05),.8,i*.12);return norm(verb(a,1.2,.2,.2),.6)},
/* player gear and body */
magout:()=>norm(mix(mix(buf(.25),click(1500,.04),1),clank(620,.18,.02),.5,.07),.55),magin:()=>norm(mix(mix(buf(.25),click(900,.05,2),1),clank(430,.2,.03),.8,.04),.65),rack:()=>norm(mix(mix(mix(buf(.3),click(2200,.06,1.5),.9),clank(760,.15,.025),.6,.1),click(1300,.06,1.5),1,.13),.7),
empty:()=>norm(mix(buf(.08),click(2900,.04,5),1),.4),swap:()=>{const a=buf(.35);mix(a,env(filt(noiz(.3),'bp',t=>600+t*3000,.8),.08,.07),.6);mix(a,clank(540,.16,.022),.5,.18);return norm(a,.5)},
swing:()=>norm(env(filt(noiz(.3),'bp',t=>400+2200*Math.sin(Math.min(1,t/.22)*Math.PI),1.2),.09,.06),.6),
thwack:()=>{const a=buf(.35);mix(a,drive(env(swp(.3,150,48,.03),.001,.07),3),1.2);mix(a,env(filt(noiz(.2),'lp',1400),.001,.035),1);mix(a,clank(310,.2,.03),.3);return norm(a,.9)},
stepdirt:()=>{const a=buf(.17);mix(a,env(filt(noiz(.16),'lp',rr(500,900)),.006,.03),1);mix(a,env(swp(.1,rr(90,120),55,.02),.002,.025),.8);for(let i=0;i<5;i++)mix(a,click(rr(1500,4200),.008),rr(.05,.2),rr(0,.08));return norm(a,.5)},
stepmetal:()=>{const a=buf(.22);mix(a,env(swp(.1,140,70,.02),.001,.025),1);mix(a,clank(rr(320,460),.2,.025),.45);mix(a,env(filt(noiz(.1),'lp',1800),.002,.02),.5);return norm(a,.45)},
land:()=>{const a=buf(.35);mix(a,drive(env(swp(.3,120,38,.04),.002,.08),2),1);mix(a,env(filt(noiz(.3),'lp',600),.004,.07),.9);mix(a,clank(380,.15,.02),.2,.02);return norm(a,.75)},
slide:()=>{const a=buf(1.1);mix(a,env(filt(noiz(1.1),'bp',t=>1500-t*900+200*Math.sin(t*60),.7),.05,.4),1);for(let i=0;i<30;i++)mix(a,click(rr(1200,4000),.01),rr(.05,.25),rr(0,.8));return norm(a,.6)},
cloth:()=>norm(env(filt(noiz(.16),'bp',900,.7),.04,.04),.35),
shieldhit:()=>{const a=buf(.28);mix(a,env(swp(.28,1500,900,.05),.001,.06),.6);mix(a,env(swp(.28,2250,1400,.05),.001,.04),.35);mix(a,arcShot({i:5}),.7);return norm(a,.7)},
shieldbreak:()=>{const a=buf(.9);mix(a,env(swp(.9,1900,110,.14,1),.001,.2),.5);for(let i=0;i<24;i++)mix(a,clank(rr(1400,4200),.2,.03),rr(.05,.25),rr(0,.3));mix(a,env(filt(noiz(.4),'hp',2000),.001,.08),.6);return norm(verb(a,1.4,.3,.3),.85)},
shieldup:()=>{const a=buf(1.2);for(const[f,g]of[[220,1],[330,.6],[550,.4]])mix(a,env(swp(1.2,f,f*3,.7),.5,.25),g*.35);return norm(a,.35)},
armorhit:()=>norm(mix(mix(buf(.25),clank(rr(600,900),.2,.035),1),env(filt(noiz(.1),'lp',1500),.001,.025),.8),.7),
fleshhit:()=>norm(mix(mix(buf(.2),env(filt(noiz(.2),'lp',800),.001,.03),1),env(swp(.15,130,60,.02),.001,.03),.8),.75),
heart:()=>{const a=buf(.55),t=()=>env(swp(.18,70,42,.03),.004,.045);mix(a,t(),1);mix(a,t(),.7,.2);return norm(a,.8)},
pickup:()=>norm(mix(mix(buf(.3),click(1100,.05,1.5),.8),clank(880,.2,.03),.4,.08),.55),
/* machines */
stomp:()=>{const a=buf(.7);mix(a,drive(env(swp(.6,90,26,.05),.002,.16),3),1.4);mix(a,env(filt(noiz(.5),'lp',500),.004,.1),1);mix(a,clank(150,.4,.07),.45);return norm(a,.95)},
servo:()=>{const a=buf(.3);mix(a,env(filt(swp(.3,190,340,.12,1),'bp',900,2),.08,.07),1);mix(a,env(filt(noiz(.2),'hp',3000),.01,.05),.2,.14);return norm(a,.4)},
crunch:()=>{const a=buf(.6);mix(a,drive(env(filt(noiz(.5),'lp',1600),.002,.08),3),1);for(let i=0;i<8;i++)mix(a,clank(rr(200,1100),.25,.04),rr(.2,.5),rr(0,.2));return norm(a,.9)},
clunk:()=>norm(mix(mix(buf(.5),clank(190,.45,.1),1),env(filt(noiz(.2),'lp',900),.002,.04),.8),.7)};

/* --- engines: clips that loop, pitched by speed --- */
function looped(d,fn){const x=fn(d+.1),n=d*SR|0,f=SR*.1|0,o=x.slice(0,n);for(let i=0;i<f;i++){const k=i/f;o[i]=x[i]*k+x[n+i]*(1-k)}return norm2(o,.9)}
const norm2=(a,p)=>{let m=0;for(const v of a)m=Math.max(m,Math.abs(v));for(let i=0;i<a.length;i++)a[i]*=p/(m||1);return a};
const pulses=(d,hz,tau,lp,rough=.2)=>{const a=buf(d),n=noiz(d);let t0=0,next=0,amp=1;for(let i=0;i<a.length;i++){const t=i/SR;if(t>=next){t0=t;next=t+(1/hz)*(1+(rn()-.5)*rough);amp=.7+rn()*.3}const u=t-t0;a[i]=(Math.sin(TAU*hz*2.02*u)+n[i]*.9)*Math.exp(-u/tau)*amp}return filt(a,'lp',lp)};
const LOOPS={
jackal:()=>looped(1.6,d=>{const a=pulses(d,46,.009,1500,.12);mix(a,filt(swp(d,92,92,1,1),'lp',700),.35);mix(a,filt(noiz(d),'bp',2400,1),.06);return drive(a,2.2)}),
behemoth:()=>looped(2,d=>{const a=pulses(d,23,.022,600,.2);mix(a,swp(d,46,46,1),.6);for(let t=0;t<d;t+=.125)mix(a,clank(rr(260,420),.09,.015),.16,t+rr(0,.03));return drive(a,2.6)}),
guardian:()=>looped(1.5,d=>{const a=filt(swp(d,74,74,1,1),'lp',520);mix(a,swp(d,148,148,1),.35);mix(a,filt(swp(d,612,612,1,1),'bp',1300,3),.18);mix(a,filt(noiz(d),'lp',300),.6);return a}),
turbine:()=>looped(2,d=>{const a=filt(noiz(d),'bp',520,.6);mix(a,filt(noiz(d),'lp',140),1.4);mix(a,swp(d,1180,1180,1),.06);mix(a,swp(d,1771,1771,1),.035);mix(a,filt(swp(d,86,86,1,1),'lp',400),.4);return a}),
jet:()=>looped(1.2,d=>{const a=filt(noiz(d),'bp',900,.5);mix(a,filt(noiz(d),'lp',220),1.6);for(let i=0;i<30;i++)mix(a,click(rr(2000,5000),.006),.15,rr(0,d-.02));return a})};

/* --- voices: a buzzing throat through two or three resonances --- */
const VOW={a:[730,1090,2440],e:[530,1840,2480],i:[300,2250,2900],o:[570,840,2410],u:[320,870,2240],ae:[660,1720,2410],uh:[520,1190,2390]};
/* o: len, f0 [start,mid,end], vow 'a-o', size (formant scale), rough, breath, sub, trill */
function voice(o){const d=o.len,n=d*SR|0,src=new Float32Array(n),V_=o.vow.split('-').map(k=>VOW[k]),F=o.f0;let p=0,jit=1,cyc=0;for(let i=0;i<n;i++){const t=i/n,f=(t<.3?F[0]+(F[1]-F[0])*t/.3:F[1]+(F[2]-F[1])*(t-.3)/.7)*jit;p+=f/SR;if(p>=1){p-=1;cyc++;jit=1+(rn()-.5)*(o.rough||0)}let s=p<.6?Math.sin(Math.PI*p/.6)**2*2-.8:-.8;s+=(rn()*2-1)*(o.breath||.08);if(o.sub&&cyc&1)s*=1-o.sub;if(o.trill)s*=.55+.45*Math.sin(TAU*o.trill*i/SR);src[i]=s}
const out=new Float32Array(n),sz=o.size||1;for(let k=0;k<3;k++){const fk=t=>{const x=Math.min(.999,t/d)*(V_.length-1),j=x|0,u=x-j,A=V_[j],B=V_[Math.min(V_.length-1,j+1)];return(A[k]+(B[k]-A[k])*u)*sz};mix(out,filt(src,'bp',fk,k?9:6),[1,.65,.3][k])}
mix(out,filt(src,'lp',F[1]*2.5),.12);if(o.drive)drive(norm2(out,1),o.drive);for(let i=0;i<n;i++){const t=i/SR;out[i]*=Math.min(1,t/(o.atk||.015))*Math.min(1,(d-t)/(o.rel||.08))}return out}
/* each Vesk kind has its own throat: [pitch, size, roughness, vowel for alert, attack, death, trill] */
const ALIEN={nip:[520,1.5,.14,'i-e-i','e-i','i-ae-u',0],raider:[190,1.05,.1,'a-o','o-a','a-uh-u',24],bul:[120,.85,.12,'o-u','uh-o','o-u',0],wasp:[700,1.6,.05,'i-i','i-e','i-u',70],stalk:[240,1,.22,'ae-a','a-ae','ae-o',0],howl:[170,.9,.2,'u-a','a-u','a-o-u',7],maul:[85,.68,.2,'o-a','a-o','a-o-u',0],maw:[70,.6,.28,'u-o','o-a','o-u',0],shard:[610,1.45,.03,'i-u','i-i','i-e-u',45],prism:[430,1.3,.02,'e-i','i-e','e-u',60],hop:[360,1.35,.1,'u-a','a-u','a-u',14],spit:[260,1.2,.3,'uh-ae','ae-uh','ae-u',33],wraith:[310,1.1,.06,'u-i-u','i-u','i-u',9],brood:[140,.8,.25,'e-o','o-e','e-o-u',18],cinder:[330,1.15,.35,'a-e','e-a','a-uh',0],crush:[78,.64,.24,'uh-o','o-uh','o-uh',0],boss:[52,.5,.26,'o-a-o','a-o','a-o-u',0]};
function alienVoice(t,kind,v){const A=ALIEN[t]||ALIEN.raider,[f,sz,r]=A,big=t==='boss',q=1+(v-1)*.09,L=sz<.75?1.45:sz>1.3?.7:1;let o;
if(kind==='die')o={len:(big?2.4:.6)*L,f0:[f*1.5*q,f*1.1,f*.42],vow:A[5],rough:r+.14,sub:.4,breath:.18};else if(kind==='attack')o={len:(big?.9:.32)*L,f0:[f*.9*q,f*1.45,f*1.05],vow:A[4],rough:r+.08,sub:.25,breath:.14,atk:.03};else if(kind==='alert')o={len:(big?2:.65)*L,f0:[f*q,f*1.3,f*.9],vow:A[3],rough:r,sub:.2};else o={len:.34*L,f0:[f*.85*q,f*q,f*.8],vow:A[3],rough:r,breath:.2,atk:.08,rel:.14};
o.size=sz;o.trill=A[6];o.drive=big||sz<.8?2.6:1.4;let a=voice(o);if(big||sz<.8){a=mix(a.slice(),env(filt(noiz(o.len),'lp',500),.05,o.len*.4),.5)}if(t==='cinder')for(let i=0;i<20;i++)mix(a,click(rr(1500,5000),.008),.2,rr(0,o.len*.9));return norm(big?verb(a,2.4,.4,.8):verb(a,.8,.15,.15),kind==='idle'?.5:.9)}
const MAN={hurt:v=>({len:.2,f0:[150+v*14,135+v*12,95],vow:['uh','a-uh','e-uh'][v],size:1,rough:.1,breath:.2}),die:v=>({len:.85,f0:[210,150,70],vow:'a-o-uh',size:1,rough:.14,breath:.3,sub:.2}),jump:v=>({len:.13,f0:[118+v*8,140+v*8,125],vow:'uh',size:1,breath:.45,rough:.05}),effort:v=>({len:.22,f0:[135,185+v*10,120],vow:'uh-a',size:1,breath:.3,rough:.12}),breath:v=>({len:.6,f0:[95,92,88],vow:'o-uh',size:1,breath:2.4,atk:.18,rel:.3}),cheer:v=>({len:.45,f0:[160,230+v*20,190],vow:'u-a',size:1,breath:.15,rough:.04})};

/* --- playing clips --- */
const CLIP=new Map,lastAt={};
function clip(key,make){let b=CLIP.get(key);if(!b){RS=hsh(key);const a=make();b=AC.createBuffer(1,a.length,SR);b.getChannelData(0).set(a);CLIP.set(key,b)}return b}
function audio(){if(AC){if(AC.state==='suspended')AC.resume();return}try{if(navigator.audioSession)navigator.audioSession.type='playback';AC=new(window.AudioContext||webkitAudioContext)();SR=AC.sampleRate;master=AC.createGain();master.gain.value=1;sfxBus=AC.createGain();sfxBus.gain.value=volume;musBus=AC.createGain();const c=AC.createDynamicsCompressor();c.threshold.value=-10;c.knee.value=8;c.ratio.value=6;c.attack.value=.003;c.release.value=.18;sfxBus.connect(master);musBus.connect(master);master.connect(c).connect(AC.destination);nb=AC.createBuffer(1,SR,SR);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=V.random()*2-1;
const w=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain();w.buffer=nb;w.loop=true;f.type='lowpass';f.frequency.value=260;g.gain.value=.045;lf.frequency.value=.13;lg.gain.value=.028;lf.connect(lg).connect(g.gain);w.connect(f).connect(g).connect(sfxBus);w.start();lf.start();radioSet()}catch(e){AC=null}}
/* volume, left-right and how muffled, from where it happened */
function place3(pos){if(!pos)return[1,0,0];const dx=pos.x-cam.x,dz=pos.z-cam.z,d=hyp(dx,dz)+.01;return[1/(1+d*.07),clamp((dx*V.cos(cam.yaw)-dz*V.sin(cam.yaw))/d,-1,1)*.75,d]}
function out(pos,gain){const[k,pan,d]=place3(pos),a=AC.createGain();a.gain.value=gain*k;let n=a;if(d>14){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=clamp(16000*14/d,500,16000);a.connect(f);n=f}if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;n.connect(p).connect(sfxBus)}else n.connect(sfxBus);return a}
let voices=0;
function playB(b,pos,g,rate=1,dl=0){if(voices>56&&g<.7)return;const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(out(pos,g));voices++;s.onended=()=>voices--;s.start(AC.currentTime+dl)}
/* the same clip fired many times a second is thinned out */
const gate=(k,gap)=>{const t=AC.currentTime;if(t-(lastAt[k]||0)<gap)return false;lastAt[k]=t;return true};
function sfx(name,pos,g=1,rate=1,dl=0){if(!AC||!FX[name])return;if(!gate(name+(pos?'@':''),dl?0:.028))return;const v=/^step|^arm|^flesh|^shieldhit/.test(name)?V.random()*3|0:0;playB(clip(name+v,FX[name]),pos,g,rate*(.95+V.random()*.1),dl)}
function noise(d,f0,f1,g,pos,q=.8,type='lowpass',dl=0){if(!AC)return;const t=AC.currentTime+dl,s=AC.createBufferSource(),f=AC.createBiquadFilter(),e=AC.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);e.gain.setValueAtTime(1,t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(e).connect(out(pos,g));s.start(t,rnd(.9));s.stop(t+d)}
function tone(d,f0,f1,g,pos,type='square',dl=0){if(!AC)return;const t=AC.currentTime+dl,o=AC.createOscillator(),e=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);e.gain.setValueAtTime(1,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e).connect(out(pos,g));o.start(t);o.stop(t+d)}
function gunClip(k){const id=k.id||k.c,o={c:k.c,i:k.i||hsh(id)%8,dmg:k.dmg};const make=id==='vk'?cannonShot:id==='vc'?chainShot(760,150):id==='vx'?chainShot(1250,180):id==='vd'?chainShot(560,120):k.arc?()=>arcShot(o):k.rail?()=>railShot(o):k.k==='fl'?flameShot:k.k==='bo'&&k.c!=='en'?bowShot:k.k==='rk'||k.c==='la'?()=>launchShot(o):k.c==='en'?()=>zapShot({...o,heavy:!!k.k||k.dmg>60}):k.quiet?()=>quietShot(o):()=>gunShot(o);return clip('g'+id+(k.quiet?'q':''),make)}
function gunSound(k,pos,q=1){if(!AC||!gate('g'+(k.id||k.c)+(pos?(pos.x|0)+','+(pos.z|0):''),.03))return;const g=(k.quiet?.45:k.id==='vk'?1.3:k.c==='sg'||k.c==='mk'?.85:k.c==='smg'||k.arc?.5:.65)*q;playB(gunClip(k),pos,g,.96+V.random()*.08)}
function boomS(pos,r=5,w=''){if(!AC)return;const e=/^en|^vp|plasma/.test(w),n=r>=20?'nuke':r>=10?'huge':r<=3.4?'small':e?'plasma':r>=6.5?'rocket':'frag';sfx(n,pos,n==='nuke'?1.8:n==='huge'?1.5:n==='small'?.8:1.15)}
function vox(e,kind,g=1){if(!AC||!e)return;const t=typeof e==='string'?e:e.t;if(!ALIEN[t])return;const pos=typeof e==='string'?null:e;if(pos&&kind!=='die'&&hyp(e.x-cam.x,e.z-cam.z)>70&&t!=='boss')return;if(!gate('v'+kind+t,kind==='die'?.07:.25))return;const v=V.random()*3|0;playB(clip(t+kind+v,()=>alienVoice(t,kind,v)),pos,(t==='boss'?1.6:ALIEN[t][1]<.8?1.1:.8)*g,.94+V.random()*.12)}
function man(kind,g=.6,pos){if(!AC||!gate('m'+kind,kind==='breath'?1.4:.18))return;const v=V.random()*3|0;playB(clip(kind+v,()=>norm(voice(MAN[kind](v)),.8)),pos,g,.96+V.random()*.08)}

/* --- things that keep making noise: engines, ships, the jetpack, Vesk muttering --- */
const EL=new Map;let chat=2,heart=0;
function loopSet(key,name,pos,g,rate){let L=EL.get(key);if(!L){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain();s.buffer=clip('L'+name,LOOPS[name]);s.loop=true;f.type='lowpass';a.gain.value=0;const p=AC.createStereoPanner?AC.createStereoPanner():null;if(p)s.connect(f).connect(a).connect(p).connect(sfxBus);else s.connect(f).connect(a).connect(sfxBus);s.start(0,rnd(1));L={s,f,a,p};EL.set(key,L)}
const[k,pan,d]=place3(pos),t=AC.currentTime;L.a.gain.setTargetAtTime(g*k,t,.08);L.s.playbackRate.setTargetAtTime(rate,t,.12);L.f.frequency.setTargetAtTime(clamp(12000*12/(d+1),400,14000),t,.1);if(L.p)L.p.pan.setTargetAtTime(pan,t,.1);L.live=1}
function audioFrame(dt){if(!AC)return;radioTick();for(const L of EL.values())L.live=0;
if(mode==='play'&&g&&pl&&!paused){
for(const v of vs){const sp=hyp(v.vx||0,v.vz||0),mine=pl.veh===v.id,used=v.seats.some(s=>s),u=clamp(sp/v.k.sp,0,1.3),pos=mine?null:v;if(used||sp>.5){if(v.t==='jackal')loopSet('v'+v.id,'jackal',pos,(mine?.3:.55)+u*.2,.75+u*1.05);else if(v.t==='behemoth')loopSet('v'+v.id,'behemoth',pos,(mine?.45:.8)+u*.25,.85+u*.5);else loopSet('v'+v.id,'guardian',pos,(mine?.2:.4)+u*.2,.8+u*.7)}
if(v.t==='guardian'&&sp>1.5&&!v.air){v.sg=(v.sg||0)+sp*dt;if(v.sg>3.1){v.sg=0;sfx('stomp',pos,mine?.55:.9);sfx('servo',pos,.6,1,.1)}}}
for(let i=0;i<ships.length;i++){const s=ships[i];if(s.t>0&&s.px!==undefined)loopSet('s'+i,'turbine',{x:s.px,z:s.pz},1.2,1+V.sin(time*.7+i)*.04)}
if(orb()&&OM&&g.ex&&(g.ex.s===2||g.ex.s===1&&g.ex.t<14))loopSet('ex','turbine',{x:OM.ex.cx,z:OM.ex.cz},1.6,g.ex.s===2?.8:1.15);if(orb()&&cut&&cut.k==='out')loopSet('ex','turbine',null,1,1+cut.t*.12);if(inShip())loopSet('hum','turbine',null,.07,.45);
if(pl.jet>0&&!pl.ground&&!pl.dead&&(inp.jump||key.Space))loopSet('jet','jet',null,.45,1);
chat-=dt;if(chat<=0){chat=rnd(.9,2.4);const near=en.filter(e=>!e.k.stat&&!e.und&&hyp(e.x-cam.x,e.z-cam.z)<45);if(near.length)vox(pick(near),V.random()<.8?'idle':'alert',.8)}
heart-=dt;if(!pl.dead&&!inShip()&&pl.hp<35&&heart<=0){heart=.95;sfx('heart',null,.8);man('breath',.3)}}
for(const[k,L]of EL)if(!L.live){const t=AC.currentTime;L.a.gain.setTargetAtTime(0,t,.1);L.s.stop(t+.5);EL.delete(k)}}

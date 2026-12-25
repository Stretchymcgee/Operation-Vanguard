'use strict';
/* ===== Renderer: WebGL2, everything is an instanced primitive ===== */
const $=i=>document.getElementById(i);
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
if(!gl){$('menu').innerHTML='<h1>Operation Vanguard</h1><p>This browser has 3D graphics (WebGL 2) switched off, so the game cannot run here. Try an up-to-date Chrome, Safari, Edge or Firefox.</p>';throw Error('no webgl2')}
const V=Math,PI=V.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?V.random()*a:a+V.random()*(b-a),pick=a=>a[V.random()*a.length|0],hyp=V.hypot;
const C=h=>[1,3,5].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2);
/* seeded generator: every player in a match builds the same map */
let _s=1;const seed=n=>{_s=n>>>0||1},R=()=>{_s=(_s+0x6D2B79F5)|0;let t=V.imul(_s^_s>>>15,1|_s);t=t+V.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},Rr=(a,b)=>a+R()*(b-a),Ri=n=>R()*n|0,Rp=a=>a[Ri(a.length)];
const SUN=[0,1,0];
/* atmosphere, set by the map and the time of day */
const ENV={sunC:[2.5,1.62,.98],ambS:[.3,.33,.48],ambG:[.3,.15,.13],hz:[.5,.26,.27],hs:[1.05,.56,.28],mid:[.33,.17,.28],zen:[.035,.075,.14],mtn:[.2,.09,.12],moon:[1,.82,.66],sky:[.6,1,0,1],dust:[.42,.2,.1],fog:1,rip:1,torch:0};
function setSun(v){const l=hyp(...v);for(let i=0;i<3;i++)SUN[i]=v[i]/l}setSun([-.62,.5,-.6]);
const U_ENV=['sunC','ambS','ambG','hz','hs','mid','zen','mtn','moon','dust'],setEnv=u=>{for(const k of U_ENV)if(u['e_'+k])gl.uniform3fv(u['e_'+k],ENV[k]);if(u.e_sky)gl.uniform4fv(u.e_sky,ENV.sky)};

const GLSL_SKY=`
uniform vec3 uSun,e_sunC,e_ambS,e_ambG,e_hz,e_hs,e_mid,e_zen,e_mtn,e_moon,e_dust;uniform vec4 e_sky;uniform float uTime;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15;}
vec3 haze(vec3 d){float s=max(dot(normalize(vec3(d.x,.12,d.z)),uSun),0.);return mix(e_hz,e_hs,pow(s,2.5));}
`;
const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,HEAD+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const VS_IN=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 i0;layout(location=3)in vec4 i1;layout(location=4)in vec4 i2;layout(location=5)in vec4 i3;`;
const pMain=prog(VS_IN+`uniform mat4 uVP,uSM;out vec3 vW,vN,vC,vL;out float vE;out vec4 vS;
void main(){vec3 w=i0.xyz*aP.x+i1.xyz*aP.y+i2.xyz*aP.z+vec3(i0.w,i1.w,i2.w);
vN=i0.xyz*aN.x/dot(i0.xyz,i0.xyz)+i1.xyz*aN.y/dot(i1.xyz,i1.xyz)+i2.xyz*aN.z/dot(i2.xyz,i2.xyz);
vL=aP*vec3(length(i0.xyz),length(i1.xyz),length(i2.xyz));vW=w;vC=i3.rgb;vE=i3.a;vS=uSM*vec4(w,1.);gl_Position=uVP*vec4(w,1.);}`,
GLSL_SKY+`in vec3 vW,vN,vC,vL;in float vE;in vec4 vS;out vec4 o;uniform vec3 uEye;uniform sampler2DShadow uShadow;uniform float uGlow;uniform vec4 uLP[8];uniform vec3 uLC[8];uniform vec4 uTorch;uniform float uFog,uRip;
void main(){vec3 n=normalize(vN),v=uEye-vW;float dist=length(v);v/=dist;
if(uGlow>.5){float f=pow(1.-abs(dot(n,v)),1.6);o=vec4(vC*vE*(.25+f*1.4),0.);return;}
vec3 a=vC;float em=max(vE,0.),rim=0.,spec=.12;
vec3 an=abs(n);vec2 uv=an.y>.6?vW.xz:an.x>an.z?vW.zy:vW.xy;
int m=vE<0.?int(-vE+.5):0;int pt=vE>=9.5?int(vE):0;vec3 glow=vec3(0.);
if(pt>0){em=0.;rim=.7;spec=.5;vec3 q=vL*(fract(vE)>.25?4.:26.);vec2 pq=vec2(q.x+q.y*.6,q.z+q.y*.35);
if(pt==10){float k=fbm(pq*.55);a*=k>.55?.45:k>.4?.8:1.25;}
else if(pt==11){a*=step(.5,fract((pq.x+pq.y)*.28))>.5?1.3:.4;}
else if(pt==12){vec2 h=fract(pq*.9)-.5;a*=.55+.7*step(.3,max(abs(h.x),abs(h.y)));}
else if(pt==13){a*=.5+.9*h21(floor(pq*1.1));}
else if(pt==14){float k=abs(vn(pq*.6)-.5);float c2=smoothstep(.07,.0,k);glow=a*c2*(1.6+.8*sin(uTime*3.+pq.y*.3));a*=.12;}
else if(pt==15){spec=1.6;a*=.8+.5*pow(1.-abs(dot(n,v)),2.);}
else if(pt==16){float k=fbm(pq*.25+uTime*.12);glow=a*pow(k,2.)*2.6+vec3(1.)*step(.985,h21(floor(pq*3.)))*.9;a*=.1;}
else if(pt==17){float w=sin(pq.y*.45+uTime*1.6+vn(pq*.4)*4.);glow=mix(a,a.brg,w*.5+.5)*.5;spec=1.;}
else if(pt==18){float k=smoothstep(.35,.7,vn(pq*.35));a=mix(a,vec3(.86,.9,.95),k*.85);}
else if(pt==19){a*=.7+.6*step(.0,sin(pq.x*1.1+sin(pq.y*.9)*2.2));}}
else if(m==3){float r=fbm(uv*.35)+.35*vn(uv*2.5);a*=.62+r*.75;float st=smoothstep(.45,.55,vn(vec2(uv.x*.12,vW.y*1.3)));a*=mix(1.,.82,st*step(an.y,.6));a=mix(a,e_dust*1.3,smoothstep(.55,.9,n.y)*.5);spec=.02;}
else if(m==2){vec2 g=abs(fract(uv*.5+.001)-.5);float ln=smoothstep(.485,.497,max(g.x,g.y));vec2 c=floor(uv*.5+.001);a*=.86+.22*h21(c)+.22*(fbm(uv*1.7)-.45);a*=1.-.55*ln;float dust=an.y>.6?smoothstep(.42,.7,fbm(uv*.45)):smoothstep(.9,0.,vW.y)*.6;a=mix(a,e_dust,dust*.65);spec=.2;}
else if(m==1){float r=fbm(uv*.22);float rip=sin(uv.x*3.+uv.y*1.3+fbm(uv*.5)*9.)*.5+.5;a*=.7+r*.6+rip*.1*uRip;a*=.88+.24*vn(uv*14.);a=mix(a,e_dust,smoothstep(.45,.72,fbm(uv*.09+4.))*.6);spec=.02;}
else if(m==4){float k=fbm(uv*.018+uTime*.006)+.45*vn(uv*.07-uTime*.01);a=mix(e_hz*.75,a,smoothstep(.4,.95,k));glow=a*mix(e_hz,vec3(1.),.4)*.28;spec=0.;}
else if(m==5){float k=fbm(uv*.5+vec2(uTime*.06,uTime*.03)),q=fbm(uv*1.3-uTime*.05);float hot=smoothstep(.32,.62,k*.6+q*.5);glow=mix(vec3(.5,.05,.01),vec3(2.6,1.,.18),hot);a=vec3(.05);}
else if(m==6){float w=vn(uv*1.4+uTime*.5)+vn(uv*2.3-uTime*.4);n=normalize(n+vec3(w-1.,0.,vn(uv*1.9+uTime*.3)-.5)*.16);a*=.5;glow=haze(reflect(-v,n))*(.25+.5*pow(1.-max(dot(n,v),0.),3.));spec=2.;}
else if(m==7){rim=1.6;spec=1.4;glow=a*(.18+.35*pow(1.-abs(dot(n,v)),2.));a*=.7+.5*vn(uv*1.5);}
else if(m==8){a*=.55+.8*vn(uv*2.2+vW.y)+.25*vn(uv*7.);a*=.8+.3*n.y;spec=.03;}
else if(m==9){vec2 w=vec2(uv.x*.8,uv.y*.55),f=fract(w);vec2 c=floor(w);if(an.y<.6&&f.x>.18&&f.x<.82&&f.y>.22&&f.y<.8){float h=h21(c+floor(vW.xz*.05));a=vec3(.05,.06,.09);spec=1.2;if(h>.62)glow=mix(vec3(1.2,.75,.35),vec3(.35,.8,1.2),step(.86,h))*(.5+e_sky.x);}else a*=.8+.3*fbm(uv);}
else if(m==0)rim=1.;
float nl=max(dot(n,uSun),0.);float sh=1.;vec3 sp=vS.xyz*.5+.5;
if(sp.x>0.&&sp.x<1.&&sp.y>0.&&sp.y<1.&&sp.z<1.){float t=1./float(textureSize(uShadow,0).x),z=sp.z-.0012-.002*(1.-nl);sh=0.;for(int i=0;i<4;i++)sh+=texture(uShadow,vec3(sp.xy+vec2(float(i&1)-.5,float(i>>1)-.5)*1.4*t,z));sh*=.25;}
vec3 amb=mix(e_ambG,e_ambS,n.y*.5+.5);
vec3 c=a*(amb+e_sunC*nl*sh);
vec3 hv=normalize(v+uSun);c+=e_sunC*.55*spec*pow(max(dot(n,hv),0.),28.)*sh*4.*nl;
for(int i=0;i<8;i++){vec3 L=uLP[i].xyz-vW;float d=length(L);float k=max(0.,1.-d/uLP[i].w);c+=a*uLC[i]*k*k*(.35+.65*max(dot(n,L/max(d,.01)),0.));}
c+=rim*pow(1.-max(dot(n,v),0.),3.)*haze(-v)*.55*(1.-em*.3);
c+=vC*em*1.5+glow;if(uTorch.w>0.){float k=dot(-v,uTorch.xyz);c+=a*vec3(1.5,1.35,1.1)*uTorch.w*smoothstep(.86,.97,k)*max(dot(n,v),0.)/(1.+dist*dist*.004);}
float fg=1.-exp(-(dist*.004+max(0.,dist-55.)*.005)*uFog);c=mix(c,haze(-v),fg*.92);
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`);
const pShadow=prog(VS_IN+`uniform mat4 uSM;void main(){vec3 w=i0.xyz*aP.x+i1.xyz*aP.y+i2.xyz*aP.z+vec3(i0.w,i1.w,i2.w);gl_Position=uSM*vec4(w,1.);}`,'void main(){}');
const pSky=prog(`out vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p;gl_Position=vec4(p,1.,1.);}`,
GLSL_SKY+`in vec2 q;out vec4 o;uniform vec3 uR,uU,uF;uniform vec2 uT;uniform vec2 uLs;
void main(){vec3 d=normalize(uF+uR*(q.x-uLs.x)*uT.x+uU*(q.y-uLs.y)*uT.y);float y=e_sky.z>3.5?abs(d.y):d.y;
vec3 hz=haze(d);vec3 c=mix(hz,e_mid,smoothstep(0.,.28,y));c=mix(c,e_zen,smoothstep(.2,.85,y));
float s=max(dot(d,uSun),0.);c+=e_hs*pow(s,14.)*.35+e_sunC*.7*pow(s,900.)*4.;
vec2 sp=d.xz/(abs(y)+.2);float st=step(.9965,h21(floor(d.xy*vec2(170.,170.)+d.z*90.)));c+=st*smoothstep(.05,.5,y)*e_sky.x*1.3;
/* shattered moon */
vec3 mc=normalize(vec3(.72,.42,.38));vec3 mx=normalize(cross(vec3(0,1,0),mc)),my=cross(mc,mx);vec2 mp=vec2(dot(d,mx),dot(d,my))/.26;
if(e_sky.w>0.&&dot(d,mc)>0.&&length(mp)<2.4){float r=length(mp);float cut=mp.x*.8+mp.y*.6+.25*(vn(mp*5.)-.5);float body=smoothstep(1.,.985,r)*smoothstep(.62,.6,cut);
vec3 nn=vec3(mp,sqrt(max(0.,1.-r*r)));float lit=max(dot(nn,normalize(vec3(-.5,.35,.55))),0.);float cr=fbm(mp*4.);vec3 m=mix(e_moon*.4,e_moon,lit)*(.55+cr*.8);
c=mix(c,mix(c,m,.72+.2*lit),body);vec2 g=(mp-vec2(1.15,.9))*vec2(7.,7.);vec2 id=floor(g);vec2 f=fract(g)-.5;float hs=h21(id+3.);float chunk=step(.55,hs)*step(length(f+vec2(hs-.7)*.5),.12+.3*(hs-.55))*smoothstep(1.25,.3,length(mp-vec2(.95,.75)))*step(.72,cut);c=mix(c,e_moon*.8*(.6+hs*.5),chunk*.85);}
float cl=fbm(vec2(sp.x*1.1+uTime*.004,sp.y*3.2));cl=smoothstep(.5,.85,cl)*smoothstep(.03,.18,y)*smoothstep(.75,.3,y);c=mix(c,mix(e_hz,e_hs*1.1+.05,pow(s,1.5)*.7+.3),cl*.65*e_sky.y);
/* mesas */
float az=atan(d.z,d.x);for(int i=0;i<3;i++){float k=float(i);vec2 a2=vec2(cos(az),sin(az))*(3.+k*2.3)+k*11.;float hgt;
if(e_sky.z<.5){float m=smoothstep(.42,.6,vn(a2*1.1));hgt=.015+(.15-.035*k)*m*(.8+.3*vn(a2*3.))+.012*vn(a2*9.);}
else if(e_sky.z<1.5)hgt=(.22-.05*k)*pow(vn(a2*1.3),1.4)+.05*vn(a2*4.)+.02*vn(a2*11.);
else if(e_sky.z<2.5){float b=floor(az*(16.+k*9.));hgt=.02+(.24-.05*k)*pow(h21(vec2(b,k)),2.);}
else if(e_sky.z<3.5)hgt=.03+.05*vn(a2*1.2);else hgt=-1.;
if(y<hgt){c=mix(hz,e_mtn,.3+.24*k-.1*smoothstep(hgt,0.,y));if(e_sky.z>1.5&&e_sky.z<2.5){vec2 w=vec2(az*150.,y*220.);c+=step(.72,h21(floor(w)))*step(.3,fract(w.x))*step(.35,fract(w.y))*vec3(.5,.35,.2)*(.15+e_sky.x*.7);}}}
if(y<-.005)c=hz*.8;
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`);
const pPart=prog(`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;uniform mat4 uVP;uniform vec3 uR,uU;out vec2 q;out vec4 c;void main(){q=aQ;c=iC;gl_Position=uVP*vec4(iP.xyz+(uR*aQ.x+uU*aQ.y)*iP.w,1.);}`,
`in vec2 q;in vec4 c;out vec4 o;void main(){float r=1.-dot(q,q);if(r<0.)discard;if(c.a>0.){float a=r*c.a;o=vec4(c.rgb*a,a);}else o=vec4(c.rgb*r*r,0.);}`);

/* primitives */
function mesh(tris){const d=new Float32Array(tris.length*6);tris.forEach((v,i)=>d.set(v,i*6));return d}
function flat(polys){const o=[];for(const p of polys)for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[0],p[i],p[i+1]],u=b.map((v,k)=>v-a[k]),w=c.map((v,k)=>v-a[k]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=hyp(...n)||1;n=n.map(v=>v/l);const m=[a,b,c].reduce((s,q)=>s+q[0]*n[0]+q[1]*n[1]+q[2]*n[2],0);const t=m<0?[a,c,b]:[a,b,c];if(m<0)n=n.map(v=>-v);t.forEach(q=>o.push([...q,...n]))}return mesh(o)}
function taper(t,b=0){/* box, top scaled by t, with chamfer b on vertical edges */const ring=(y,s)=>{const h=.5*s,k=(.5-b)*s;return b?[[k,y,h],[h,y,k],[h,y,-k],[k,y,-h],[-k,y,-h],[-h,y,-k],[-h,y,k],[-k,y,h]]:[[h,y,h],[h,y,-h],[-h,y,-h],[-h,y,h]]};
const R=b?[ring(-.5,.8),ring(-.5+b,1),ring(.5-b,t),ring(.5,t*.8)]:[ring(-.5,1),ring(.5,t)],P=[R[0],R[R.length-1]];for(let i=0;i<R.length-1;i++)for(let j=0,n=R[i].length;j<n;j++)P.push([R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]]);return flat(P)}
function lathe(top,n=12){const o=[],r=(i,s,y)=>[V.cos(i/n*2*PI)*.5*s,y,V.sin(i/n*2*PI)*.5*s];for(let i=0;i<n;i++){const a=r(i,1,-.5),b=r(i+1,1,-.5),c=r(i+1,top,.5),d=r(i,top,.5),N=k=>{const x=V.cos(k/n*2*PI),z=V.sin(k/n*2*PI),y=(1-top)*.5,l=hyp(1,y);return[x/l,y/l,z/l]};const na=N(i),nb=N(i+1);o.push([...a,...na],[...c,...nb],[...b,...nb],[...a,...na],[...d,...na],[...c,...nb]);o.push([0,-.5,0,0,-1,0],[...a,0,-1,0],[...b,0,-1,0]);if(top)o.push([0,.5,0,0,1,0],[...c,0,1,0],[...d,0,1,0])}return mesh(o)}
function ball(n=14,m=9){const o=[],p=(i,j)=>{const a=i/n*2*PI,b=j/m*PI,v=[V.sin(b)*V.cos(a),V.cos(b),V.sin(b)*V.sin(a)];return[...v.map(x=>x*.5),...v]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);o.push(a,b,c,a,c,d)}return mesh(o)}
const BOX=0,BEV=1,CYL=2,SPH=3,CONE=4,TAP=5,ROCK=6;
const rockM=(()=>{const f=ball(7,5),s=new Map,T=[];for(let i=0;i<f.length;i+=18){const p=[0,1,2].map(k=>{const v=[...f.slice(i+k*6,i+k*6+3)],key=v.map(x=>x.toFixed(2)+'').join().replace(/-0\.00/g,'0.00');if(!s.has(key))s.set(key,.78+V.random()*.4);return v.map(x=>x*s.get(key))});T.push(p)}return flat(T)})();
const PR=[taper(1),taper(1,.14),lathe(1),ball(),lathe(0),taper(.62),rockM].map(d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return{b,n:d.length/6}});
class Batch{constructor(cap){this.a=PR.map(()=>new Float32Array(16*cap));this.n=PR.map(()=>0);this.cap=cap;this.vao=PR.map((p,i)=>{const v=gl.createVertexArray(),ib=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,p.b);for(let k=0;k<2;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,k*12)}gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,cap*64,gl.DYNAMIC_DRAW);for(let k=0;k<4;k++){gl.enableVertexAttribArray(2+k);gl.vertexAttribPointer(2+k,4,gl.FLOAT,false,64,k*16);gl.vertexAttribDivisor(2+k,1)}gl.bindVertexArray(null);return{v,ib}})}
clear(){this.n.fill(0)}
put(pr,m,c,e){const n=this.n[pr];if(n>=this.cap)return;this.n[pr]++;const a=this.a[pr];let o=n*16;a[o]=m[0];a[o+1]=m[1];a[o+2]=m[2];a[o+3]=m[9];a[o+4]=m[3];a[o+5]=m[4];a[o+6]=m[5];a[o+7]=m[10];a[o+8]=m[6];a[o+9]=m[7];a[o+10]=m[8];a[o+11]=m[11];a[o+12]=c[0];a[o+13]=c[1];a[o+14]=c[2];a[o+15]=e}
up(){for(let i=0;i<PR.length;i++)if(this.n[i]){gl.bindBuffer(gl.ARRAY_BUFFER,this.vao[i].ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.a[i],0,this.n[i]*16)}}
draw(){for(let i=0;i<PR.length;i++)if(this.n[i]){gl.bindVertexArray(this.vao[i].v);gl.drawArraysInstanced(gl.TRIANGLES,0,PR[i].n,this.n[i])}}}
/* static scenery, split into map chunks so only what is near or in view gets drawn */
let SC=6,SCW=30;
class SBatch extends Batch{put(pr,m,c,e){if((this.n[pr]+1)*16>this.a[pr].length){const b=new Float32Array(this.a[pr].length*2);b.set(this.a[pr]);this.a[pr]=b}this.cap=1e9;super.put(pr,m,c,e)}
up(){SC=HALF>100?10:6;SCW=HALF>100?62:30;for(const l of this.ch||[])for(const c of l)gl.deleteVertexArray(c.v);this.ch=this.a.map((a,i)=>{const n=this.n[i],id=new Uint8Array(n),cnt=new Array(SC*SC+1).fill(0);for(let k=0;k<n;k++){const o=k*16,x=a[o+3],z=a[o+11],q=V.max(hyp(a[o],a[o+4],a[o+8]),hyp(a[o+2],a[o+6],a[o+10])),u=V.floor(x/SCW+SC/2),w=V.floor(z/SCW+SC/2);cnt[id[k]=q>30||u<0||w<0||u>=SC||w>=SC?0:1+w*SC+u]++}
const st=[];let s=0;for(const c of cnt){st.push(s);s+=c}const at=[...st],b=new Float32Array(n*16);for(let k=0;k<n;k++)b.set(a.subarray(k*16,k*16+16),at[id[k]]++*16);const ib=this.vao[i].ib;gl.bindBuffer(gl.ARRAY_BUFFER,ib);if(n)gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);
const L=[];cnt.forEach((c,q)=>{if(!c)return;const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,PR[i].b);for(let k=0;k<2;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,k*12)}gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(let k=0;k<4;k++){gl.enableVertexAttribArray(2+k);gl.vertexAttribPointer(2+k,4,gl.FLOAT,false,64,st[q]*64+k*16);gl.vertexAttribDivisor(2+k,1)}L.push({v,q,c})});gl.bindVertexArray(null);return L})}
draw(shadow){if(this.hide)return;const fx=-V.sin(cam.yaw),fz=-V.cos(cam.yaw),th=V.tan(cam.fov/2)*DW/DH*(1.25+V.abs(cam.lx)),m=this.m||(this.m=[]);m[0]=1;for(let q=0;q<SC*SC;q++){const dx=(q%SC-SC/2+.5)*SCW-cam.x,dz=((q/SC|0)-SC/2+.5)*SCW-cam.z,f=dx*fx+dz*fz,s=V.abs(dx*fz-dz*fx);m[q+1]=shadow?hyp(dx-fx*20,dz-fz*20)<58+SCW:this.all||(V.abs(cam.pitch)>.75?hyp(dx,dz)<45+SCW||f>-20:f>-SCW&&s<V.max(0,f)*th+SCW*1.4&&hyp(dx,dz)<(HQ?330:230))}
for(let i=0;i<this.ch.length;i++)for(const c of this.ch[i])if(m[c.q]){gl.bindVertexArray(c.v);gl.drawArraysInstanced(gl.TRIANGLES,0,PR[i].n,c.c)}}}
const S=new SBatch(6500),D=new Batch(2600),G=new Batch(400),W=new Batch(120);

/* 3x4 matrices from a ring pool: [cx,cy,cz,t], rotation order Y*X*Z */
const pool=Array.from({length:8192},()=>new Float32Array(12));let pi=0;
function T(p,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const m=pool[pi=(pi+1)&8191],a=V.cos(ry),b=V.sin(ry),c=V.cos(rx),d=V.sin(rx),e=V.cos(rz),f=V.sin(rz);
const q0=(a*e+b*d*f)*sx,q1=c*f*sx,q2=(-b*e+a*d*f)*sx,q3=(-a*f+b*d*e)*sy,q4=c*e*sy,q5=(b*f+a*d*e)*sy,q6=b*c*sz,q7=-d*sz,q8=a*c*sz;
if(!p){m[0]=q0;m[1]=q1;m[2]=q2;m[3]=q3;m[4]=q4;m[5]=q5;m[6]=q6;m[7]=q7;m[8]=q8;m[9]=x;m[10]=y;m[11]=z;return m}
for(let i=0;i<3;i++){const u=p[i],v=p[3+i],w=p[6+i];m[i]=u*q0+v*q1+w*q2;m[3+i]=u*q3+v*q4+w*q5;m[6+i]=u*q6+v*q7+w*q8;m[9+i]=u*x+v*y+w*z+p[9+i]}return m}
let tgt=D;
const P=(pr,p,x,y,z,sx,sy,sz,c,e=0,rx=0,ry=0,rz=0)=>tgt.put(pr,T(p,x,y,z,rx,ry,rz,sx,sy,sz),c,e);
/* thin box between two points */
function beam(b,ax,ay,az,bx,by,bz,w,c,e){const dx=bx-ax,dy=by-ay,dz=bz-az,l=hyp(dx,dy,dz)||.01;b.put(BOX,T(null,(ax+bx)/2,(ay+by)/2,(az+bz)/2,-V.asin(clamp(dy/l,-1,1)),V.atan2(dx,dz),0,w,w,l),c,e)}

/* particles */
const MP=1100,pd=new Float32Array(MP*8),parts=[];
const pv=gl.createVertexArray(),pq=gl.createBuffer(),pb=gl.createBuffer();gl.bindVertexArray(pv);gl.bindBuffer(gl.ARRAY_BUFFER,pq);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,pd.byteLength,gl.DYNAMIC_DRAW);for(let k=0;k<2;k++){gl.enableVertexAttribArray(1+k);gl.vertexAttribPointer(1+k,4,gl.FLOAT,false,32,k*16);gl.vertexAttribDivisor(1+k,1)}gl.bindVertexArray(null);
/* a: 0 = additive light, >0 = smoke opacity */
function puff(x,y,z,vx,vy,vz,life,s,gr,c,a=0,g=0){if(parts.length<MP)parts.push({x,y,z,vx,vy,vz,life,t:life,s,gr,c,a,g})}
function burst(x,y,z,n,sp,c,life=.5,s=.07,g=9){for(let i=0;i<n;i++){const a=rnd(2*PI),b=rnd(-1,1),r=V.sqrt(1-b*b),v=sp*rnd(.3,1);puff(x,y,z,V.cos(a)*r*v,b*v+sp*.2,V.sin(a)*r*v,life*rnd(.5,1),s,-s*.8,c,0,g)}}
const lights=[],lamps=[];function flash(x,y,z,r,c,t){lights.push({x,y,z,r,c,t,l:t});if(lights.length>5)lights.shift()}

/* shadow map */
let smT,smF,SMS=0;
function setShadow(n){if(SMS===n)return;SMS=n;if(smT)gl.deleteTexture(smT);smT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,smT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
smF=smF||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
const SM=new Float32Array(16);function sunMat(){const cy=VOIDM?CH:cam.y>40?cam.y-20:0;const f=SUN.map(v=>-v),r=(()=>{const v=[-f[2],0,f[0]],l=hyp(...v)||1;return v.map(a=>a/l)})(),u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],H=HQ?46:36,s=1/H,z=1/130,tx=2*H/SMS,cx=cam.x-V.sin(cam.yaw)*H*.45,cz=cam.z-V.cos(cam.yaw)*H*.45,sn=v=>V.round(v/tx)*tx;SM.set([r[0]*s,u[0]*s,f[0]*z,0,r[1]*s,u[1]*s,f[1]*z,0,r[2]*s,u[2]*s,f[2]*z,0,-sn(r[0]*cx+r[1]*cy+r[2]*cz)*s,-sn(u[0]*cx+u[1]*cy+u[2]*cz)*s,-(f[0]*cx+f[1]*cy+f[2]*cz)*z,1])}
const cam={x:0,y:5,z:20,yaw:0,pitch:0,roll:0,fov:1.1,lx:0,ly:0,m:new Float32Array(12)};
const VP=new Float32Array(16);
let HQ=true,DW=0,DH=0,scale=1;
function resize(){const r=V.min(devicePixelRatio||1,HQ?2:1.25)*scale,w=V.max(1,innerWidth*r|0),h=V.max(1,innerHeight*r|0);if(w!==DW||h!==DH){cv.width=DW=w;cv.height=DH=h}}
function viewProj(){const m=T(null,cam.x,cam.y,cam.z,cam.pitch,cam.yaw,cam.roll);cam.m.set(m);const f=1/V.tan(cam.fov/2),as=DW/DH,n=.04,F=900,A=-(F+n)/(F-n),B=-2*F*n/(F-n);const e=[cam.x,cam.y,cam.z],R=[0,3,6].map(k=>[m[k],m[k+1],m[k+2]]),t=R.map(v=>-(v[0]*e[0]+v[1]*e[1]+v[2]*e[2]));
for(let i=0;i<3;i++){VP[i*4]=R[0][i]*f/as;VP[i*4+1]=R[1][i]*f;VP[i*4+2]=R[2][i]*A;VP[i*4+3]=-R[2][i]}VP[12]=t[0]*f/as;VP[13]=t[1]*f;VP[14]=t[2]*A+B;VP[15]=-t[2];if(cam.lx||cam.ly)for(let i=0;i<4;i++){VP[i*4]+=cam.lx*VP[i*4+3];VP[i*4+1]+=cam.ly*VP[i*4+3]}}
let staticDirty=true;const LP=new Float32Array(32),LC=new Float32Array(24);
function render(time){resize();viewProj();const m=cam.m;
if(staticDirty){S.up();staticDirty=false}D.up();G.up();W.up();
setShadow(HQ?2048:1024);sunMat();gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.viewport(0,0,SMS,SMS);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pShadow.p);gl.uniformMatrix4fv(pShadow.u.uSM,false,SM);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);S.draw(1);D.draw();gl.disable(gl.POLYGON_OFFSET_FILL);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,DW,DH);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
const u=pMain.u;gl.useProgram(pMain.p);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform3fv(u.uSun,SUN);setEnv(u);gl.uniform1f(u.uTime,time);gl.uniform1f(u.uFog,ENV.fog);gl.uniform1f(u.uRip,ENV.rip);gl.uniform4f(u.uTorch,-m[6],-m[7],-m[8],ENV.torch);gl.uniform3f(u.uEye,cam.x,cam.y,cam.z);gl.uniform1f(u.uGlow,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,smT);gl.uniform1i(u.uShadow,0);
LP.fill(0);LC.fill(0);let li=0;const pl_=(x,y,z,r,c,k)=>{if(li<8){LP[li*4]=x;LP[li*4+1]=y;LP[li*4+2]=z;LP[li*4+3]=r;for(let i=0;i<3;i++)LC[li*3+i]=c[i]*k;li++}};
for(const l of lights)pl_(l.x,l.y,l.z,l.r,l.c,l.t/l.l);if(ENV.sky[0]>.3){const fx=-V.sin(cam.yaw),fz=-V.cos(cam.yaw);const L=[];for(const l of lamps){const dx=l.x-cam.x,dz=l.z-cam.z;const d=dx*dx+dz*dz;if(d<3600&&(d<200||dx*fx+dz*fz>0)){l.q=d;L.push(l)}}L.sort((a,b)=>a.q-b.q);for(const l of L){if(li>=8)break;pl_(l.x,l.y,l.z,l.r,l.c,clamp(2-V.sqrt(l.q)/30,0,1)*ENV.sky[0])}}for(let i=li;i<8;i++)LP[i*4+3]=1;gl.uniform4fv(u.uLP,LP);gl.uniform3fv(u.uLC,LC);
gl.depthRange(0,.08);W.draw();gl.depthRange(.08,1);D.draw();S.draw();
gl.depthFunc(gl.LEQUAL);gl.useProgram(pSky.p);gl.uniform3fv(pSky.u.uSun,SUN);gl.uniform3f(pSky.u.uR,m[0],m[1],m[2]);gl.uniform3f(pSky.u.uU,m[3],m[4],m[5]);gl.uniform3f(pSky.u.uF,-m[6],-m[7],-m[8]);const th=V.tan(cam.fov/2);gl.uniform2f(pSky.u.uT,th*DW/DH,th);gl.uniform1f(pSky.u.uTime,time);gl.uniform2f(pSky.u.uLs,cam.lx,cam.ly);setEnv(pSky.u);gl.bindVertexArray(pv);gl.drawArrays(gl.TRIANGLES,0,3);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(pMain.p);gl.uniform1f(u.uGlow,1);G.draw();
let n=0;for(const p of parts){const k=p.t/p.life,o=n*8;pd[o]=p.x;pd[o+1]=p.y;pd[o+2]=p.z;pd[o+3]=V.max(.005,p.s);const f=p.a?1:V.min(1,k*1.6);pd[o+4]=p.c[0]*f;pd[o+5]=p.c[1]*f;pd[o+6]=p.c[2]*f;pd[o+7]=p.a*k;n++}
if(n){gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,pd,0,n*8);gl.useProgram(pPart.p);gl.uniformMatrix4fv(pPart.u.uVP,false,VP);gl.uniform3f(pPart.u.uR,m[0],m[1],m[2]);gl.uniform3f(pPart.u.uU,m[3],m[4],m[5]);gl.bindVertexArray(pv);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n)}
gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.depthRange(0,1)}

/* ===== Sound, all synthesised ===== */
let AC,master,nb,volume=.7;
function audio(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=volume;const c=AC.createDynamicsCompressor();master.connect(c).connect(AC.destination);nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=V.random()*2-1;
const w=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain();w.buffer=nb;w.loop=true;f.type='lowpass';f.frequency.value=260;g.gain.value=.05;lf.frequency.value=.13;lg.gain.value=.03;lf.connect(lg).connect(g.gain);w.connect(f).connect(g).connect(master);w.start();lf.start()}catch(e){AC=null}}
function out(pos,gain){let g=gain,pan=0;if(pos){const dx=pos.x-cam.x,dz=pos.z-cam.z,d=hyp(dx,dz)+.01;g*=1/(1+d*.07);pan=clamp((dx*V.cos(cam.yaw)-dz*V.sin(cam.yaw))/d,-1,1)*.7}const a=AC.createGain();a.gain.value=g;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;a.connect(p).connect(master)}else a.connect(master);return a}
function noise(d,f0,f1,g,pos,q=.8,type='lowpass',dl=0){if(!AC)return;const t=AC.currentTime+dl,s=AC.createBufferSource(),f=AC.createBiquadFilter(),e=AC.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);e.gain.setValueAtTime(1,t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(e).connect(out(pos,g));s.start(t,rnd(.9));s.stop(t+d)}
function tone(d,f0,f1,g,pos,type='square',dl=0){if(!AC)return;const t=AC.currentTime+dl,o=AC.createOscillator(),e=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);e.gain.setValueAtTime(1,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e).connect(out(pos,g));o.start(t);o.stop(t+d)}
const boomS=p=>{noise(.9,900,60,1.1,p);tone(.5,110,30,.8,p,'sine')};

/* ===== Vanguard Radio: original songs, played live by the game. Words come from the device's own voice ===== */
const STATIONS={off:'Off',mix:'Shuffle all',jazz:'Jazz',rap:'Rap',rock:'Rock',metal:'Death metal'};
/* form: i intro, v verse, c chorus. Each lyric line takes one bar in rap, two elsewhere */
const SONGS={
jazz:[{n:'Blue Planet Serenade',bpm:112,root:50,prog:[[0,'m9'],[5,'13'],[10,'M9'],[10,'M9'],[7,'m7'],[0,'7'],[5,'M9'],[9,'7']],
v:['Somewhere past the seventh moon','a little blue world hums a tune','I polished up my rifle bright','to keep her spinning through the night'],c:['So here is to the planet that we saved','the tired, the sleepy and the brave','the sun comes up, the sky stays blue','I saved the world, my dear, for you']},
{n:'Midnight Snack in Orbit',bpm:96,root:48,prog:[[0,'M9'],[9,'7'],[2,'m9'],[7,'13'],[4,'m7'],[9,'7'],[2,'m9'],[7,'13']],
v:['The galley light is soft and low','there is one dumpling left, you know','the aliens can wait till three','that dumpling has been calling me'],c:['Oh, pancakes floating in the air','there is syrup, syrup everywhere','a midnight snack above the stars','the finest kitchen near to Mars']},
{n:'Bossa on the Moons of Kharos',beat:'bossa',bpm:126,root:45,prog:[[0,'m9'],[0,'m9'],[5,'m7'],[5,'m7'],[10,'13'],[10,'13'],[3,'M9'],[8,'M9']],
v:['Two red moons above the sand','a mango slice is in my hand','the aliens have packed and fled','so I am napping here instead'],c:['Dance with me on a world we saved','where the warm winds misbehaved','papaya, lime and starlight too','the whole wide galaxy and you']}],
rap:[{n:'Kitten Commander',bpm:90,root:45,prog:[[0,'m7'],[0,'m7'],[8,'M7'],[7,'7']],
v:['Yo, I got a kitten riding shotgun in my pack','tiny little helmet and she never looking back','aliens be hissing but my kitten hisses louder','swat a drone down like a jar of protein powder','nine lives deep and she only used a couple','purring on the dropship while we headed into trouble','little pink paws on the orbital command','best commanding officer anywhere across the land'],c:['Kitten Commander, she the boss of the ship','meow on the mic, watch the aliens trip','Kitten Commander, got the galaxy on lock','nap time at noon, then we back around the clock']},
{n:'Galaxy Takeout',bpm:96,root:43,prog:[[0,'m7'],[3,'M7'],[5,'m7'],[7,'7']],
v:['Dropped from the sky with a burrito in my hand','extra hot sauce on an alien land','nachos in the left, got the blaster in the right','saving the whole galaxy and still home by tonight','noodles in the pod and a taco for the road','Vesk tried to take it so I had to unload','you can take a planet, you can maybe take a moon','but you never ever take a hungry soldier\u2019s spoon'],c:['Galaxy takeout, delivered by force','saving every planet, and the second course','Galaxy takeout, hot from the sky','touch my fries, alien, say goodbye']},
{n:'Zero Gravity Hot Sauce',beat:'trap',bpm:72,root:41,prog:[[0,'m7'],[0,'m7'],[1,'M7'],[0,'m7']],
v:['Hot sauce floating, gotta catch it with my tongue','drop on the planet with a wing in my lung','aliens want it but the bottle stay with me','ghost pepper heat at a thousand degrees','scope on the swarm while I sip on a shake','one for the squad and a slice of the cake','Vesk on the radar, they interrupting lunch','now the whole hive getting folded in a crunch'],c:['Hot sauce, zero G, watch it go','splash on the aliens, now they know','hot sauce, zero G, pass it round','we dont ever let the galaxy down']},
{n:'Meow Meow Orbital',beat:'bounce',bpm:100,root:48,prog:[[0,'m7'],[5,'7'],[0,'m7'],[5,'7'],[8,'M7'],[7,'7'],[0,'m7'],[7,'7']],
v:['Got a fluffy little gunner and his name is Sir Beans','fattest orange kitten that the galaxy has seen','knocked a mug off the console and it launched the whole strike','twenty alien nests went up, now that is what I like','he be kneading on the keys while I am setting the course','one tiny sneeze and he called down the air force','give the boy tuna, give the boy a parade','every single planet owes that kitten getting paid'],c:['Meow meow, orbital, coming from above','all the little paws that we really love','meow meow, orbital, look up in the sky','Sir Beans saved us and he did not even try']}],
rock:[{n:'Save the Galaxy Tonight',bpm:138,root:40,prog:[[0,'5'],[0,'5'],[8,'5'],[10,'5'],[0,'5'],[3,'5'],[8,'5'],[10,'5']],
v:['Sirens screaming on the flight deck floor','nobody is backing down no more','lock the harness, hear the engines roar','we were born for something more'],c:['Save the galaxy tonight','hold the line until the light','every world is worth the fight','we will save the galaxy tonight']},
{n:'Drop Pod Heart',bpm:150,root:45,prog:[[0,'5'],[5,'5'],[8,'5'],[7,'5'],[0,'5'],[5,'5'],[10,'5'],[7,'5']],
v:['Falling like a comet through the flame','a thousand aliens who know my name','my boots are heavy and my aim is true','I dropped out of the sky for you'],c:['Drop pod heart, burning bright','crashing down into the night','nothing here can tear apart','this iron drop pod heart']},
{n:'Aliens Ate My Sandwich',beat:'punk',bpm:176,root:43,prog:[[0,'5'],[5,'5'],[7,'5'],[5,'5'],[0,'5'],[5,'5'],[10,'5'],[7,'5']],
v:['I made it with the pickles on','I turned around and it was gone','a purple guy with seven eyes','is chewing on my lunch supplies'],c:['Hey, they ate my sandwich','now they have to pay','hey, they ate my sandwich','I will blow their ship away']},
{n:'Raise the Planet',beat:'stomp',bpm:84,root:40,prog:[[0,'5'],[0,'5'],[10,'5'],[10,'5'],[8,'5'],[8,'5'],[10,'5'],[7,'5']],
v:['Every soldier, stomp the ground','let them hear that human sound','from the stations to the sea','this old planet will be free'],c:['Raise it up, raise it high','one blue world in a burning sky','raise it up, take a stand','we hold the galaxy in our hands']}],
metal:[{n:'Obliterate the Swarm',bpm:170,root:38,prog:[[0,'5'],[0,'5'],[1,'5'],[0,'5'],[0,'5'],[6,'5'],[5,'5'],[1,'5']],
v:['From the void they crawl','we obliterate them all','burn the nest of the swarm','we are thunder we are storm'],c:['Obliterate','obliterate the swarm','annihilate','till the galaxy is warm']},
{n:'Feast of the Hungry God',bpm:185,root:36,prog:[[0,'5'],[3,'5'],[1,'5'],[0,'5'],[0,'5'],[8,'5'],[7,'5'],[1,'5']],
v:['Cheese that boils in the deep','pizza rising from its sleep','sauce as red as dying suns','garlic bread for everyone'],c:['Feast','devour the lasagna','feast','no leftovers remain']},
{n:'Claws of the War Kitten',beat:'gallop',bpm:132,root:40,prog:[[0,'5'],[0,'5'],[3,'5'],[5,'5'],[0,'5'],[0,'5'],[6,'5'],[5,'5']],
v:['Born beneath a dying star','she has followed us this far','tiny fangs that end the night','no alien survives her bite'],c:['War kitten','claws of endless doom','war kitten','purring in the gloom']}]};
const LEVEL={jazz:.6,rap:.45,rock:.34,metal:.25};
const CHORD={m9:[0,3,7,10,14],'13':[0,4,10,14,21],M9:[0,4,7,11,14],m7:[0,3,7,10],'7':[0,4,7,10],M7:[0,4,7,11],5:[0,7,12]};
/* --- instruments --- */
/* a plucked string */
function pluck(f,d,damp=.996,bright=.5){const a=buf(d),n=Math.max(2,Math.round(SR/f)),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=rn()*2-1;let p=0,z=0;for(let i=0;i<a.length;i++){const x=r[p],y=r[(p+1)%n];z=(x*bright+y*(1-bright));r[p]=z*damp;a[i]=x;p=(p+1)%n}return a}
const DRUM={kick:()=>norm(mix(drive(env(swp(.32,160,45,.03),.001,.11),1.8),click(1800,.012),.5),.95),k808:m=>norm(drive(env(swp(.9,mtof(m)*2.4,mtof(m),.025),.002,.32),2),.9),
snare:()=>{const a=buf(.3);mix(a,env(swp(.2,240,170,.02),.001,.045),.8);mix(a,env(filt(noiz(.3),'hp',1400),.001,.075),1);return norm(verb(a,.7,.2,.15),.8)},clap:()=>{const a=buf(.3);for(const t of[0,.012,.026])mix(a,env(filt(noiz(.2),'bp',1500,1),.001,.02),1,t);mix(a,env(filt(noiz(.2),'bp',1300,.8),.001,.09),.7,.03);return norm(a,.75)},
hat:()=>norm(env(filt(noiz(.07),'hp',7500),.001,.016),.4),ohat:()=>norm(env(filt(noiz(.3),'hp',7000),.001,.09),.35),
ride:()=>{const a=buf(.7);for(const f of[3150,4420,5870,7340])mix(a,env(swp(.7,f,f,1),.001,.2),.16);mix(a,env(filt(noiz(.7),'hp',8000),.001,.14),.5);return norm(a,.3)},
crash:()=>{const a=env(filt(noiz(1.6),'hp',3800),.002,.5);for(const f of[2630,3970,5210])mix(a,env(swp(1.6,f,f,1),.002,.4),.08);return norm(a,.45)},
tom:m=>norm(mix(env(swp(.35,mtof(m)*1.6,mtof(m),.04),.001,.1),env(filt(noiz(.2),'lp',2000),.001,.02),.4),.8),
brush:()=>norm(env(filt(noiz(.22),'bp',3000,.6),.05,.05),.3)};
const INST={
/* electric piano */
ep:m=>{const f=mtof(m),a=buf(1.5);let p=0,q=0;for(let i=0;i<a.length;i++){const t=i/SR;p+=f/SR;q+=f/SR;a[i]=Math.sin(TAU*p+Math.sin(TAU*q)*1.6*Math.exp(-t/.35))*Math.exp(-t/.6)*Math.min(1,t/.004)*(1+.12*Math.sin(TAU*4.6*t))}return norm(a,.5)},
upright:m=>{const a=filt(pluck(mtof(m),.7,.996,.55),'lp',900);mix(a,env(swp(.7,mtof(m),mtof(m),1),.006,.22),.7);return norm(a,.85)},
bass:m=>norm(drive(env(filt(swp(.5,mtof(m),mtof(m),1,1),'lp',t=>260+1500*Math.exp(-t/.06),1),.003,.25),1.8),.8),
sub:m=>norm(env(swp(.5,mtof(m),mtof(m),1,3),.004,.28),.8),
sax:(m,d)=>{const f=mtof(m),a=buf(d),n=noiz(d);let p=0;for(let i=0;i<a.length;i++){const t=i/SR,v=1+.011*Math.sin(TAU*5.2*t)*Math.min(1,t*2.5),sc=t<.07?.965+.035*t/.07:1;p+=f*v*sc/SR;a[i]=((p%1)*2-1)*.8+n[i]*.09}const o=filt(a,'lp',t=>700+1900*Math.min(1,t*9),1.3);mix(o,filt(a,'bp',1350,4),.8);for(let i=0;i<o.length;i++){const t=i/SR;o[i]*=Math.min(1,t/.035)*Math.min(1,(d-t)/.08)}return norm(o,.55)},
lead:(m,d)=>{const f=mtof(m),a=buf(d);let p=0;for(let i=0;i<a.length;i++){const t=i/SR;p+=f*(1+.014*Math.sin(TAU*5.6*t)*Math.min(1,t*3))/SR;a[i]=((p%1)*2-1)*Math.min(1,t/.008)*Math.min(1,(d-t)/.06)}return norm(filt(drive(a,4),'lp',3200),.4)},
bell:m=>{const f=mtof(m),a=buf(.8);mix(a,env(swp(.8,f,f,1),.002,.25),1);mix(a,env(swp(.8,f*2.76,f*2.76,1),.002,.1),.4);return norm(a,.3)},
/* distorted power chords: strings first, then the amp */
gtr:m=>amp([m,m+7,m+12],1.3,.9975),mute:m=>amp([m,m+7],.2,.975),
oh:(m,d)=>norm(voice({len:d,f0:[mtof(m)*.97,mtof(m),mtof(m)],vow:'o-a',size:1,breath:.06,rough:.015,atk:.06,rel:.12}),.5),
growl:(m,d,v)=>norm(verb(voice({len:d,f0:[mtof(m)*1.15,mtof(m),mtof(m)*.85],vow:['a-o','o-u','uh-a','e-o','ae-uh'][v],size:.78,rough:.45,sub:.7,breath:.55,drive:4,atk:.02,rel:.05}),1,.2,.15),.75)};
function amp(notes,d,damp){const a=buf(d);for(const m of notes){mix(a,pluck(mtof(m),d,damp,.5),.6);mix(a,pluck(mtof(m)*1.004,d,damp,.5),.4)}let o=filt(a,'hp',90);o=drive(norm2(o,1),9);o=filt(o,'lp',3600);mix(o,filt(o,'bp',720,1),.5);o=drive(norm2(o,1),2);for(let i=0;i<o.length;i++){const t=i/SR;o[i]*=Math.min(1,(d-t)/.05)*(damp<.99?Math.exp(-t/.09):1)}return norm(o,.55)}
/* --- the band --- */
const ALL=()=>Object.keys(SONGS).flatMap(st=>SONGS[st].map(song=>({st,song})));
const RD={on:'',st:'',bag:[],list:[],k:0,step:0,t:0,song:null,line:'',ex:null};
function hit(key,make,t,g=1,rate=1){const b=clip('r'+key,make),s=AC.createBufferSource(),a=AC.createGain();s.buffer=b;s.playbackRate.value=rate;a.gain.value=g;s.connect(a).connect(RD.ex);s.start(t)}
const drum=(n,t,g,m)=>hit(n+(m||''),()=>DRUM[n](m),t,g),inote=(n,m,t,g,d,v=0)=>{const q=d?Math.round(d*20)/20:0;hit(n+m+'_'+q+'_'+v,()=>INST[n](m,q,v),t,g)};
/* 4 bars of intro, then verse, chorus, verse, chorus, and a solo */
function form(s,st){const per=st==='rap'?1:2,vn=s.v.length*per,cn=s.c.length*per,F=[['i',4],['v',vn],['c',cn],['v',vn],['c',cn],['s',8],['c',cn]];return{F,per,bars:F.reduce((a,x)=>a+x[1],0)}}
function where(f,bar){let b=bar;for(const[k,n]of f.F){if(b<n)return[k,b,n];b-=n}return['i',0,4]}
const SCALE={jazz:[0,2,3,5,7,9,10],rap:[0,3,5,7,10],rock:[0,3,5,7,10],metal:[0,1,3,5,6,8,10]};
const deg=(st,root,i)=>{const s=SCALE[st],n=s.length;return root+s[((i%n)+n)%n]+12*Math.floor(i/n)};
function playStep(st,song,f,n,t,sl){const bar=n/16|0,s=n%16,[sec,b,len]=where(f,bar),[off,q]=song.prog[b%song.prog.length],root=song.root+off,ch=CHORD[q],full=sec!=='i',rs=hsh(song.n+bar+':'+s),p=(rs%1000)/1000,beat=s/4;
if(song.beat){BEATS[song.beat]({s,b,len,t,sl,sec,root,ch,p,rs,song});return}
if(st==='jazz'){const sw=s%4===2?sl*.66:0,T_=t+sw;if(s===0||s===4||s===8||s===12){drum('ride',t,.8);const walk=[0,ch[1],ch[2],b%2?11:9][beat];inote('upright',root-12+walk,t,.95)}if(s===6||s===14)drum('ride',T_,.5);if(s===4||s===12){drum('brush',t,.9);drum('hat',t,.5)}if(s===0&&full)drum('kick',t,.3);
if(s===0||(s===6&&p<.7)||(s===10&&b%2))for(const x of ch.slice(1))inote('ep',root+12+x%24-(x>12?12:0),T_,s?.3:.42);
if((sec==='s'||sec==='i'||sec==='c'&&b%4===3)&&s%2===0&&p<(sec==='s'?.6:.3))inote('sax',deg(st,song.root+12,(rs>>4)%9),T_,.55,sl*(p<.2?6:2.6))}
else if(st==='rap'){const sw=s%2?sl*.12:0,T_=t+sw,K=[0,7,10].includes(s)||(s===3&&b%2);if(full||b>1){if(K){drum('kick',T_,.9);drum('k808',T_,s?.5:.8,root-12)}if(s===4||s===12){drum('snare',t,.65);drum('clap',t,.6)}}if(s%2===0)drum('hat',T_,s%4?.55:.8);if(sec==='c'&&s%2===1&&p<.5)drum('hat',T_,.4);if(s===15&&b%4===3)drum('ohat',t,.8);
if(s===0||s===8&&b%2)for(const x of ch)inote('ep',root+12+x,t,.26);const riff=[0,null,null,2,null,null,4,null,3,null,null,2,null,null,1,null][s];if(riff!==null&&(sec==='c'||sec==='i'))inote('bell',deg(st,song.root+24,riff+(b%4===3?2:0)),T_,.55)}
else if(st==='rock'){const chor=sec==='c';if(s%4===0||(s===10))if(s===0||s===8||s===10)drum('kick',t,.95);if(s===4||s===12)drum('snare',t,.8);if(s%2===0)drum(chor?'ohat':'hat',t,chor?.55:.7);if(s===0&&b%4===0&&chor||s===0&&b===0)drum('crash',t,.8);if(b===len-1&&s>=12)drum('tom',t,.8,[52,48,45,41][s-12]);
if(s%2===0){inote('bass',root-12,t,.6);if(chor){if(s===0||s===6||s===12)inote('gtr',root,t,.62)}else if(sec==='v')inote('mute',root,t,s%4?.5:.7);else if(s===0||s===8)inote('gtr',root,t,.6)}
if(chor&&s===0&&b%2===0){const m=deg(st,song.root+24,[4,3,2,4][(b/2|0)%4]);inote('oh',m,t+sl*24,.55,sl*7)}
if(sec==='s'&&s%2===0&&p<.85)inote('lead',deg(st,song.root+24,((rs>>5)%7)+(b%4)),t,.55,sl*(p<.25?3.6:1.8))}
else{const blastB=sec==='c'||sec==='s';if(full||b>=2){if(blastB){if(s%2===0)drum('kick',t,.8);if(s%2===1)drum('snare',t,.55);if(s%4===0)drum('ride',t,.9)}else{drum('kick',t,s%2?.55:.8);if(s===4||s===12)drum('snare',t,.85);if(s%4===0)drum('hat',t,.8)}}if(s===0&&b%4===0)drum('crash',t,.9);if(b===len-1&&s>=8)drum('tom',t,.75,[50,50,47,47,43,43,40,40][s-8]);
const chug=sec==='c'?s%8===0:[0,1,2,4,5,6,8,9,10,12,14].includes(s);if(chug){inote(sec==='c'?'gtr':'mute',root,t,.66);if(s%2===0)inote('bass',root-12,t,.6)}
if(sec==='s'&&p<.9)inote('lead',deg(st,song.root+24,(s+(b%2?2:0))%8+(b/2|0)),t,.45,sl*1.2)}}
/* extra grooves, one per newer song. h carries the bar, step, section and chord */
const BEATS={
bossa(h){const{s,b,t,sl,sec,root,ch,p,rs,song}=h;if(s%2===0)drum('hat',t,s%4?.4:.6);if([0,3,4,7,8,11,12,15].includes(s))drum('kick',t,s%8===0?.55:.3);if((b%2?[2,5,10]:[0,3,6,10,13]).includes(s))drum('brush',t,.9);
if(s===0||s===8)inote('upright',root-12,t,.9);if(s===6||s===14)inote('upright',root-12+7,t,.8);if([0,3,6,10,13].includes(s))for(const x of ch.slice(1,4))inote('ep',root+12+x,t,.26);if((sec==='s'||sec==='i')&&s%2===0&&p<.5)inote('sax',deg('jazz',song.root+12,(rs>>4)%9),t,.5,sl*(p<.15?6:3))},
trap(h){const{s,b,t,sl,sec,root,ch,p,song}=h,full=sec!=='i'||b>1;if(full){if(s===0||s===7||s===10&&b%2){drum('kick',t,.9);drum('k808',t,.85,root-12+(s===10?3:0))}if(s===8){drum('clap',t,.85);drum('snare',t,.45)}}
drum('hat',t,s%2?.35:.6);if(s===14&&b%2||s===6&&p<.4)for(let i=1;i<3;i++)drum('hat',t+sl*i/3,.45);if(s===0)for(const x of ch)inote('ep',root+12+x,t,.2);const m={0:4,3:3,6:2,11:0}[s];if(m!==undefined)inote('bell',deg('rap',song.root+24,m+(b%4===3?2:0)),t,.5)},
bounce(h){const{s,b,t,sl,sec,root,ch,song}=h,T_=t+(s%2?sl*.28:0);if([0,6,8,11].includes(s)){drum('kick',t,.85);}if(s===4||s===12){drum('clap',t,.75);drum('snare',t,.35)}if(s%2===0||s%4===3)drum('hat',T_,s%4===2?.75:.4);
const w={0:0,3:12,6:0,8:7,10:10,14:12}[s];if(w!==undefined)inote('sub',root-12+w,T_,.75);if(s===2||s===10)for(const x of ch.slice(1))inote('ep',root+12+x,T_,.24);if(sec==='c'||sec==='s'||sec==='i'){const m={0:7,4:6,6:4,12:5}[s];if(m!==undefined)inote('lead',deg('rap',song.root+24,m+(b%2)),T_,.22,sl*2.5)}},
punk(h){const{s,b,len,t,sl,sec,root,song}=h;if(s%4===0||s===10&&b%2)drum('kick',t,.9);if(s%4===2)drum('snare',t,.85);if(s%2===0)drum(sec==='c'?'ride':'hat',t,.55);if(s===0&&b%4===0)drum('crash',t,.75);if(b===len-1&&s>=8&&s%2===0)drum('snare',t,.7);
if(s%2===0){inote('bass',root-12,t,.65);inote(sec==='v'?'mute':'gtr',root,t,sec==='v'?.6:s%8===0?.55:.3)}if(sec==='c'&&s===0&&b%2===0)inote('oh',deg('rock',song.root+24,[4,4,3,2][(b/2|0)%4]),t,.5,sl*6);if(sec==='s'&&s%2===0)inote('lead',deg('rock',song.root+24,[0,2,3,4,5,4,3,2][s/2]+(b%4)),t,.5,sl*1.7)},
stomp(h){const{s,b,t,sl,sec,root,song,p,rs}=h;if(s===0||s===2||s===8||s===10){drum('kick',t,.95);drum('tom',t,.55,38)}if(s===4||s===12){drum('clap',t,.95);drum('snare',t,.4)}if(sec==='c'&&s%4===0)drum('ohat',t,.45);if(s===0&&b%4===0&&sec==='c')drum('crash',t,.8);
if(s===0||s===8||sec==='c'&&s===14)inote('bass',root-12,t,.7);if(sec==='c'?s===0||s===8:s===0&&b%2===0)inote('gtr',root,t,.65);if(sec==='c'&&(s===0||s===8))inote('oh',deg('rock',song.root+24,[2,3,4,3][b%4]),t,.6,sl*6);if(sec==='s'&&s%4===0&&p<.9)inote('lead',deg('rock',song.root+24,((rs>>5)%7)),t,.55,sl*3.5)},
gallop(h){const{s,b,len,t,sl,sec,root,song}=h,g=s%4!==1;if(g){inote('mute',root,t,s%4?.5:.72);drum('kick',t,s%4?.5:.8);if(s%4===0)inote('bass',root-12,t,.6)}if(s===4||s===12)drum('snare',t,.85);if(s%4===0)drum(sec==='c'?'ride':'hat',t,.75);if(s===0&&b%4===0)drum('crash',t,.85);if(b===len-1&&s>=12)drum('tom',t,.8,[50,47,43,40][s-12]);
if(sec==='c'&&s===0)inote('gtr',root,t,.55);if((sec==='s'||sec==='i')&&s%2===0)inote('lead',deg('metal',song.root+24,[0,2,4,2,5,4,2,1][s/2]+(b/2|0)%3),t,.45,sl*1.7)}};
/* --- words --- */
const VOICE={jazz:[.95,.88,1],rap:[1,1.08,1],rock:[1,1,1],metal:[.6,.92,.55]};/* pitch, speed, loudness. Far from 1 sounds robotic */
/* most natural first. Joke voices and the thinnest ones are left out or last */
const JOKE=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|kathy|fred|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
function voiceList(){if(!self.speechSynthesis)return[];const sc=v=>(/premium/i.test(v.name+v.voiceURI)?9:/enhanced|natural|neural/i.test(v.name+v.voiceURI)?8:/siri/i.test(v.name+v.voiceURI)?6:/^google/i.test(v.name)?5:/samantha|daniel|karen|moira|aaron|nicky|arthur|martha|tessa|rishi/i.test(v.name)?3:0)+(/^en[-_]US/i.test(v.lang)?1:0)-(/compact|eloquence/i.test(v.voiceURI)?1:0);
return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)&&!JOKE.test(v.name)).sort((a,b)=>sc(b)-sc(a))}
/* the one picked in Settings, or the best on this device */
const singer=()=>{const L=voiceList();return L.find(v=>v.voiceURI===set.singer)||L[0]||null};
function voiceUI(){const e=$('singer');if(!e)return;const L=voiceList();e.innerHTML='';for(const[v,n]of[['','Best available'],...L.map(v=>[v.voiceURI,v.name+' ('+v.lang+')'])]){const o=document.createElement('option');o.value=v;o.textContent=n;e.append(o)}e.value=L.some(v=>v.voiceURI===set.singer)?set.singer:''}
function say(text,p,r,vol){const u=new SpeechSynthesisUtterance(text),v=singer();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-US';u.pitch=p;u.rate=r;u.volume=vol;speechSynthesis.cancel();speechSynthesis.speak(u)}
function sing(text,st,barS,dl){const show=()=>{if(RD.st!==st||!RD.on)return;RD.line=text;const e=$('lyric');if(e){e.textContent='\u266a '+text;e.hidden=false;clearTimeout(RD.lt);RD.lt=setTimeout(()=>e.hidden=true,barS*1000*(st==='rap'?1.1:2.1))}if(set.voc&&self.speechSynthesis){const[p,r,v]=VOICE[st],words=text.split(' ').length;say(text,p,st==='rap'?clamp(words/(barS*3),.95,1.35):r,clamp(set.mvol*1.6,0,1)*v)}};setTimeout(show,V.max(0,dl*1000))}
const syl=w=>V.max(1,(w.toLowerCase().replace(/e$/,'').match(/[aeiouy]+/g)||[1]).length);
function radioTick(){if(!AC||!RD.on||AC.state!=='running')return;const st=RD.st,song=RD.song,f=form(song,st),sl=60/song.bpm/4;if(RD.t<AC.currentTime-.2)RD.t=AC.currentTime+.05;let guard=0;while(RD.t<AC.currentTime+(document.hidden?1.4:.3)&&guard++<24){const bar=RD.step/16|0;if(bar>=f.bars){radioNext();return}
playStep(st,song,f,RD.step,RD.t,sl);
if(RD.step%16===0){const[sec,b]=where(f,bar);if((sec==='v'||sec==='c')&&b%f.per===0){const line=(sec==='v'?song.v:song.c)[b/f.per|0],dl=RD.t-AC.currentTime;if(line){sing(line,st,sl*16,dl+(st==='rap'?0:sl*4));
if(st==='metal'&&set.voc){/* growl one burst per syllable */const S=line.split(' ').flatMap(w=>Array(syl(w)).fill(0)),long=S.length<4,gap=long?8:V.max(2,Math.floor(28/S.length));S.forEach((_,i)=>inote('growl',song.root+(sec==='c'?3:0)+(i%3===2?1:0),RD.t+sl*(2+i*gap),.8,sl*(long?7:gap*.9),(hsh(line)+i)%5))}}}}
RD.t+=sl;RD.step++}}
/* every song in the station plays once, in random order, before any repeats */
function radioDeal(){const L=ALL().filter(x=>RD.on==='mix'||x.st===RD.on);for(let i=L.length-1;i>0;i--){const j=V.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}if(L.length>1&&L[L.length-1].song===RD.song)L.unshift(L.pop());return L}
function radioNext(){if(!AC||!RD.on)return;if(!RD.bag.length)RD.bag=radioDeal();const x=RD.bag.pop();RD.st=x.st;RD.song=x.song;RD.step=0;if(RD.ex)RD.ex.disconnect();RD.ex=AC.createGain();RD.ex.gain.value=LEVEL[x.st];RD.ex.connect(musBus);RD.t=AC.currentTime+.15;if(self.speechSynthesis)speechSynthesis.cancel();radioUI();const e=$('lyric');if(e){e.textContent='\u266a '+STATIONS[x.st]+': '+x.song.n;e.hidden=false;clearTimeout(RD.lt);RD.lt=setTimeout(()=>e.hidden=true,3500)}}
/* apply what the settings say */
function radioSet(){if(set.mvol===undefined)set.mvol=.6;if(set.voc===undefined)set.voc=true;if(!STATIONS[set.radio])set.radio='off';if(!AC){radioUI();return}musBus.gain.value=set.mvol;const want=set.radio==='off'?'':set.radio;if(want!==RD.on){RD.on=want;RD.bag=[];if(RD.ex){RD.ex.disconnect();RD.ex=null}if(self.speechSynthesis)speechSynthesis.cancel();if($('lyric'))$('lyric').hidden=true;if(want)radioNext()}radioUI()}
function radioUI(){const b=$('stations');if(!b)return;if(!b.children.length){for(const[k,n]of Object.entries(STATIONS)){const x=document.createElement('button');x.className='opt';x.dataset.r=k;x.textContent=n;x.onclick=()=>{set.radio=k;persist();audio();radioSet();if(k!=='off'&&self.speechSynthesis&&set.voc){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}};b.append(x)}$('rnext').onclick=()=>{audio();radioNext()};$('mvol').value=set.mvol;$('mvol').oninput=e=>{set.mvol=e.target.valueAsNumber;persist();if(musBus)musBus.gain.value=set.mvol};$('voc').checked=set.voc;$('voc').onchange=e=>{set.voc=e.target.checked;persist();if(!set.voc&&self.speechSynthesis)speechSynthesis.cancel()};if(self.speechSynthesis){voiceUI();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',voiceUI);$('singer').onchange=e=>{set.singer=e.target.value;persist();audio();say('Save the galaxy tonight',1,1,1)}}else $('singer').closest('label').hidden=true}
for(const x of b.children)x.setAttribute('aria-pressed',x.dataset.r===set.radio);$('np').textContent=RD.on&&RD.song?'Now playing: '+RD.song.n:'Radio is off';$('rnext').hidden=!RD.on}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden){if(self.speechSynthesis)speechSynthesis.cancel();AC.suspend()}else AC.resume()});
addEventListener('pointerdown',()=>{if(set.radio&&set.radio!=='off')audio()},{passive:true});

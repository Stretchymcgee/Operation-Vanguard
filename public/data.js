/* ===== Maps ===== */
const DAY=0,DUSK=1,NIGHT=2,TODN=['day','dusk','night'];
/* roster slots: swarm, gunner, guard, flyer, elite, heavy, and the map's two specials */
const THEMES=[
{n:'Red Mesa',ground:'#c98a5c',rock:'#a8603f',wall:'#c9b6a4',steel:'#5f6b70',trim:'#e8642c',pan:'#2f6f74',dust:'#a05a34',tint:[1.08,.96,.86],mt:0,rip:1,w:'dust',lm:'wreck',prop:'rock',mods:['bunker','ruins','yard','hill','tower','cover'],en:['nip','raider','bul','wasp','stalk','maul','maw','maw'],boss:'Dune Colossus',bp:[0,1],vesk:['#3d3566','#8c1f3a','#d99a2b'],vent:[.22,1.15,.06]},
{n:'Frostline Station',ground:'#dfe9f2',rock:'#9fb4c8',wall:'#b9c6d2',steel:'#54636f',trim:'#d9442f',pan:'#2b567a',dust:'#eef5fb',tint:[.92,1,1.12],mt:1,rip:.3,w:'snow',lm:'dish',prop:'pine',mods:['bunker','compound','hill','tower','plant','cover'],en:['shard','raider','bul','prism','stalk','maul','shard','hop'],boss:'Rime Colossus',bp:[3,1],vesk:['#2f5f86','#dfe6ee','#4fb7d6'],vent:[.1,.7,1.5]},
{n:'Verdant Ruins',ground:'#6f8a43',rock:'#6c6a58',wall:'#9a9a80',steel:'#5b6a55',trim:'#e2b13c',pan:'#4d6b3a',dust:'#4a6b2c',tint:[.95,1.05,.92],mt:1,rip:.2,w:'spore',lm:'trees',prop:'tree',mods:['ruins','pillars','hill','trees','ruins','cover'],en:['nip','spit','bul','wasp','wraith','brood','spit','brood'],boss:'Bramble Colossus',bp:[2,1],vesk:['#2f5b33','#7a2f5a','#c9a43a'],vent:[1.3,.5,.05]},
{n:'Ember Foundry',ground:'#4a3a38',rock:'#3a2e30',wall:'#7d6d68',steel:'#4a4c52',trim:'#ff9a2e',pan:'#7a2f22',dust:'#2a2022',tint:[1.12,.86,.76],mt:0,rip:.4,w:'ash',lm:'lava',prop:'rock',mods:['plant','lava','bunker','yard','compound','cover'],en:['cinder','raider','bul','wasp','stalk','crush','cinder','crush'],boss:'Furnace Colossus',bp:[1,3],vesk:['#2b2426','#b03a17','#e0a030'],vent:[1.6,.42,.04]},
{n:'Harbor Nine',ground:'#8f9698',rock:'#6d7577',wall:'#aeb4b0',steel:'#4e5b66',trim:'#f0c33c',pan:'#1f6d8a',dust:'#6f787a',tint:[.94,1,1.06],mt:3,rip:.1,w:'rain',lm:'crane',prop:'post',mods:['yard','yard','bunker','tower','plant','cover'],en:['nip','raider','bul','wasp','hop','crush','crush','hop'],boss:'Tide Colossus',bp:[0,2],vesk:['#1f4a5c','#c2542e','#d8c25a'],vent:[.05,1.1,.9]},
{n:'Neon Spire',ground:'#5f6470',rock:'#565b66',wall:'#8b90a0',steel:'#3f4552',trim:'#ff4f7a',pan:'#3a3f8a',dust:'#4a4e5a',tint:[1,.92,1.1],mt:2,rip:0,w:'rain',lm:'block',prop:'post',mods:['compound','block','bunker','tower','cover','block'],en:['nip','raider','bul','prism','wraith','maul','wraith','prism'],boss:'Skyline Colossus',bp:[0,3],vesk:['#26263c','#a81f63','#3fb8c8'],vent:[1.4,.15,.7]},
{n:'Crystal Hollow',ground:'#8a7a9c',rock:'#5d4c7a',wall:'#a99cc0',steel:'#5b5670',trim:'#5fd6e0',pan:'#6a3f94',dust:'#6f5a8c',tint:[1.04,.9,1.14],mt:1,rip:.5,w:'spore',lm:'crystal',prop:'shard',mods:['crystal','hill','ruins','pillars','cover','bunker'],en:['shard','raider','bul','prism','stalk','brood','prism','howl'],boss:'Prism Colossus',bp:[3,0],vesk:['#4a2f7a','#2f8f9a','#e08fd0'],vent:[1.1,.3,1.5]},
{n:'Deadlight Moon',ground:'#a3a39f',rock:'#7c7c7a',wall:'#d4d4cf',steel:'#666a72',trim:'#ff7a2f',pan:'#8a8f98',dust:'#83837f',tint:[.7,.72,.78],mt:3,rip:.1,w:'none',lm:'lander',prop:'rock',space:1,light:1,mods:['bunker','plant','compound','hill','tower','cover'],en:['nip','raider','bul','wasp','hop','maul','hop','howl'],boss:'Hollow Colossus',bp:[1,2],vesk:['#5a5a66','#6f2230','#d8d0b0'],vent:[.9,1.2,.1]},
{n:'Sunken Temple',ground:'#7d7a55',rock:'#5f6650',wall:'#b3a883',steel:'#6a6a58',trim:'#3fb39a',pan:'#7a5a34',dust:'#3f5a3c',tint:[1,1,.88],mt:1,rip:.3,w:'spore',lm:'pyramid',prop:'tree',mods:['pillars','pyramid','ruins','pool','ruins','cover'],en:['nip','spit','bul','wasp','howl','brood','howl','maw'],boss:'Idol Colossus',bp:[2,3],vesk:['#35524a','#94602a','#d6b84a'],vent:[.1,1.2,.75]},
{n:'Skybreak Highlands',ground:'#8fa552',rock:'#8b8578',wall:'#d6c9ae',steel:'#6b6458',trim:'#c0392b',pan:'#8a4a2c',dust:'#7a8f3e',tint:[1.02,1.02,.96],mt:1,rip:.3,w:'dust',lm:'farm',prop:'pine',mods:['farm','hill','ruins','cover','tower','bunker'],en:['nip','raider','bul','wasp','stalk','crush','howl','cinder'],boss:'Thunder Colossus',bp:[1,0],vesk:['#5b3a2a','#2f4f8f','#e8c84a'],vent:[.3,.8,1.6]}];

/* ===== Enemies ===== hp, shield, speed, preferred range, points */
const EN={
nip:{n:'Nipper',hp:26,sp:7.4,pts:50,r:.4,h:[.5,.28,.45],b:[[.45,.42]],melee:15,mr:1.7,sc:1},
raider:{n:'Raider',hp:48,sp:4,pref:20,pts:100,r:.42,h:[1.42,.24,.12],b:[[.55,.32],[1,.38]],burst:3,gap:.2,cd:2,dmg:8,bs:27,err:.05,sc:.88},
bul:{n:'Bulwark',hp:55,sg:170,sp:3.4,pref:14,pts:150,r:.42,h:[1.62,.23,.1],b:[[.6,.34],[1.15,.4]],burst:1,gap:.3,cd:1.5,dmg:15,bs:30,err:.03,sc:1},
wasp:{n:'Wasp',hp:38,sp:7.5,pref:15,pts:120,r:.5,fly:1,h:[0,.2,.4],b:[[0,.5]],burst:4,gap:.12,cd:2.6,dmg:6,bs:29,err:.055,sc:1},
stalk:{n:'Stalker',hp:90,sh:110,sp:5.8,pref:13,pts:300,r:.48,h:[2.02,.25,.14],b:[[.7,.4],[1.4,.47]],burst:5,gap:.12,cd:1.8,dmg:10,bs:34,err:.035,melee:45,mr:2.2,nade:1,sc:1.22},
maul:{n:'Mauler',hp:480,sp:3,pref:20,pts:600,r:.55,h:[2.35,.3,.3],b:[[.8,.6],[1.6,.85]],burst:2,gap:.6,cd:3,dmg:34,bs:17,err:.02,mortar:1,melee:60,mr:2.9,sc:1.5},
/* specials */
maw:{n:'Sandmaw',hp:210,sp:9,pts:350,r:.6,h:[2.3,.5,.3],b:[[.7,.6],[1.6,.6]],burrow:1,melee:48,mr:3.4,burst:3,gap:.25,cd:1.6,dmg:12,bs:24,err:.05,sc:1},
shard:{n:'Shardback',hp:70,sp:6.2,pref:8,pts:130,r:.5,h:[.72,.3,.75],b:[[.65,.6]],burst:1,gap:.2,cd:1.9,dmg:9,bs:26,err:.03,tri:1,ice:1,melee:18,mr:1.9,sc:1.5},
spit:{n:'Spitvine',hp:75,sp:3.2,pref:22,pts:160,r:.5,h:[1.5,.3,.2],b:[[.6,.45],[1.1,.4]],burst:2,gap:.45,cd:2.6,dmg:9,bs:20,err:.05,acid:1,sc:1},
cinder:{n:'Cinder',hp:42,sp:8.2,pts:110,r:.45,h:[.6,.42,0],b:[[.6,.5]],fuse:1,sc:1},
crush:{n:'Ramhorn',hp:340,sp:4,pts:420,r:.6,h:[1.35,.3,1.05],b:[[1,.85]],charge:1,melee:55,mr:2.6,sc:2.1},
wraith:{n:'Wraith',hp:80,sp:7,pts:260,r:.42,h:[1.75,.25,.12],b:[[.6,.36],[1.2,.42]],cloak:1,melee:38,mr:2.1,sc:1.05},
prism:{n:'Prism',hp:65,sp:4,pref:36,pts:220,r:.5,fly:1,h:[0,.28,0],b:[[0,.55]],snipe:1,cd:3.4,dmg:42,sc:1},
hop:{n:'Leaper',hp:65,sp:6,pref:10,pts:170,r:.42,h:[1.55,.25,.12],b:[[.6,.34],[1.1,.38]],leap:1,burst:2,gap:.15,cd:2,dmg:9,bs:28,err:.05,melee:26,mr:2,sc:.95},
brood:{n:'Broodmother',hp:420,sp:2.6,pref:18,pts:650,r:.6,h:[1.2,.45,1.5],b:[[1.2,1]],brood:1,burst:2,gap:.5,cd:3.4,dmg:14,bs:20,err:.05,acid:1,melee:40,mr:3,sc:3},
howl:{n:'Howler',hp:130,sp:4.4,pref:19,pts:340,r:.45,h:[1.85,.25,.12],b:[[.65,.38],[1.25,.42]],aura:1,burst:2,gap:.3,cd:2.6,dmg:9,bs:26,err:.05,sc:1.1},
boss:{n:'Colossus',hp:2800,sp:2.6,pref:22,pts:2500,r:.6,h:[4.3,.62,1.3],b:[[3.9,1.5],[2.6,.8]],burst:9,gap:.13,cd:2.4,dmg:13,bs:32,err:.06,melee:70,mr:4,sc:1}};
const EKEY=Object.keys(EN);
const MODS=[
['thick','Thick hides','Every Vesk has 30% more health.',.3],['swift','Fever blood','Vesk move and attack 25% faster.',.35],['blind','Jammed tracker','Your motion tracker goes dark.',.2],['thin','Cracked emitters','Shields hold a third less charge.',.4],['pop','Volatile dead','Dead Vesk burst a moment later. It hurts them too.',.2],['scarce','Lean supply','Fewer ammo drops, no field medkits.',.25],['light','Low gravity','Everyone jumps higher and falls slower.',.15],['swarm','Nest opened','Extra swarmers join every wave.',.3],['heavy','Heavy armor','Maulers and other heavies come more often.',.35],['dark','Lights out','Night falls, whatever the hour.',.2]];
const DIFF=[['Recruit',.55,.8,.5],['Soldier',1,1,1],['Veteran',1.45,1.15,1.5],['Nightmare',2.1,1.35,2.2]];

/* ===== Weapons: 9 classes of 8 ===== */
const CLS={
ar:{n:'Assault',head:1.5,zoom:1.35,rl:1.8,kick:.6,x:10,rs:6,auto:1,fall:55},
smg:{n:'SMG',head:1.4,zoom:1.2,rl:1.5,kick:.42,x:12,rs:7,auto:1,fall:24},
sg:{n:'Shotgun',head:1.2,zoom:1.15,rl:2.1,kick:2.3,x:22,rs:5,pel:11,fall:13},
pi:{n:'Pistol',head:2.2,zoom:1.6,rl:1.2,kick:1.1,x:6,rs:7,fall:40},
mk:{n:'Marksman',head:2.4,zoom:2.8,scope:1,rl:2,kick:1.3,x:5,rs:5,fall:200},
hv:{n:'Heavy',head:1.2,zoom:1.35,rl:3,kick:1.2,x:16,rs:4,slow:.88,fall:80},
si:{n:'Silent',head:2.7,zoom:1.6,rl:1.6,kick:.5,x:7,rs:6,quiet:1,fall:60},
en:{n:'Energy',head:1.15,zoom:1.3,rl:1.8,kick:.3,x:9,rs:4,ion:2.6,fall:60},
la:{n:'Launcher',head:1,zoom:1.35,rl:2.6,kick:1.6,x:16,rs:4,slow:.92,fall:200}};
const CK=Object.keys(CLS),GOLDF=[1.6,.9,.4],BLUF=[.4,1.1,1.8];
/* name, damage, seconds per shot, magazine, spread, extras */
const WT={
ar:[['Kestrel',12,.095,32,.016],['Bulldog',18,.135,26,.013],['Tribune',10,.068,45,.022],['Harrier',14,.09,30,.012],['Ironside',27,.19,20,.008],['Cobalt',14,.08,42,.015],['Sentinel',20,.11,36,.011],['Vanguard Prime',21,.088,40,.01]],
smg:[['Rattler',9,.066,36,.026],['Hornet',8,.05,40,.03],['Scythe',12,.075,32,.022],['Buzzcut',9,.045,50,.034],['Pocketknife',14,.085,28,.018],['Viper',12,.06,42,.022],['Blizzard',11,.046,64,.028],['Twinfang',16,.055,54,.022]],
sg:[['Breaker',15,.72,7,.062],['Doorman',24,.95,2,.075,{rl:1.4}],['Mule',12,.36,8,.07,{auto:1}],['Longneck',17,.8,6,.04,{fall:22}],['Stampede',11,.24,16,.08,{auto:1}],['Slugger',150,.85,6,.003,{pel:1,fall:45,head:1.8}],['Hailstorm',13,.55,10,.055,{pel:16}],['Thunderhead',22,.62,8,.055,{pel:14}]],
pi:[['Pike',26,.2,10,.006],['Snub',40,.34,6,.012],['Quickdraw',18,.09,15,.014,{auto:1}],['Magnus',72,.45,6,.005,{kick:2}],['Duelist',34,.2,12,.004],['Triad',17,.055,18,.018,{auto:1}],['Judge',48,.26,8,.02,{pel:3}],['Lawbringer',95,.36,8,.003,{kick:2}]],
mk:[['Longwatch',44,.33,14,.002],['Pilgrim',68,.6,8,.001],['Carver',36,.2,20,.004],['Skylark',58,.36,12,.001],['Headsman',150,1.2,5,0,{zoom:4.5}],['Tempest',40,.16,24,.004,{auto:1}],['Horizon',190,1.05,5,0,{zoom:4.5,pierce:1,rail:1}],['Eventide',240,.95,6,0,{zoom:5,pierce:1,rail:1}]],
hv:[['Comet',230,.9,2,0,{k:'rk',r:5.5}],['Anvil',19,.085,100,.024,{auto:1}],['Thumper',130,.55,6,0,{k:'gl',r:4.2}],['Grinder',14,.042,160,.034,{auto:1,slow:.75}],['Furnace',9,.055,90,.09,{auto:1,k:'fl',pel:3,fall:9,burn:1}],['Hydra',95,.24,8,.02,{k:'rk',r:3.6,auto:1}],['Siegebreaker',34,.1,80,.016,{auto:1,pierce:1}],['Doomsday',620,1.6,1,0,{k:'rk',r:10,rs:6}]],
si:[['Whisper',30,.17,14,.006],['Hush',11,.06,34,.018,{auto:1}],['Nightjar',88,.7,7,.001,{scope:1,zoom:3}],['Vesper',19,.095,28,.012,{auto:1}],['Thornbow',160,.95,1,0,{rl:.8,rs:30,k:'bo',zoom:2}],['Lullaby',26,.11,24,.008,{auto:1}],['Ghostline',170,.85,6,0,{scope:1,zoom:4}],['Silence',34,.1,30,.006,{auto:1}]],
en:[['Storm coil',8,.07,60,.02,{auto:1,arc:1}],['Sunlance',10,.06,80,.003,{auto:1}],['Plasma caster',42,.24,20,.004,{k:'pl',r:1.8}],['Ion repeater',15,.09,48,.014,{auto:1}],['Tesla fork',14,.09,50,.02,{auto:1,arc:1,chain:2}],['Nova orb',160,.9,5,0,{k:'pl',r:5,big:1}],['Pulsar',24,.1,45,.008,{auto:1}],['Singularity',420,1.5,3,0,{k:'pl',r:8,big:1}]],
la:[['Sparrow',160,.75,3,0,{k:'rk',r:4}],['Limpet',190,.6,5,0,{k:'st',r:4.2}],['Seeker',150,.8,4,0,{k:'hm',r:3.8}],['Skipjack',120,.4,8,.01,{k:'gl',r:3.8}],['Arcburst',150,.7,5,0,{k:'pl',r:5,ion:3,big:1}],['Scatterjack',110,1,4,0,{k:'cl',r:3.6,cl:6}],['Dragonfly',70,.17,14,.05,{k:'hm',r:2.6,auto:1}],['Worldender',420,1.8,1,0,{k:'hm',r:8,cl:8,rs:6}]]};
const WPN={},WIDS=[];
CK.forEach((c,ci)=>WT[c].forEach((r,i)=>{const id=c+i,b=CLS[c],x=r[5]||{};WPN[id]={id,c,i,...b,n:r[0],cn:b.n,dmg:r[1],rate:r[2],mag:r[3],spr:r[4],...x,col:c==='en'?BLUF:GOLDF,lvl:i?V.min(50,2+(i-1)*7+(ci*3)%7):1};WPN[id].res=V.ceil(WPN[id].mag*WPN[id].rs);WIDS.push(id)}));
/* mounted guns, same shape as hand weapons */
const VG={
chain:{id:'vc',c:'hv',n:'Chain turret',dmg:24,rate:.075,spr:.014,head:1.3,fall:120,kick:.2,col:GOLDF,veh:1},
cannon:{id:'vk',c:'hv',n:'Main cannon',dmg:460,rate:2,spr:0,head:1,k:'rk',r:7,kick:0,col:[1.8,.8,.3],veh:1},
coax:{id:'vx',c:'hv',n:'Turret gun',dmg:17,rate:.08,spr:.016,head:1.3,fall:120,kick:.1,col:GOLDF,veh:1},
dual:{id:'vd',c:'hv',n:'Dual chain guns',dmg:19,rate:.05,spr:.02,head:1.3,fall:110,kick:.1,col:GOLDF,veh:1}};

/* mods unlock from kills with that one weapon */
const PARTS={
o:[['Iron sights',0,'Clean and simple',{}],['Red dot',5,'1.5x zoom, tighter spread',{zoom:1.5,spr:.9}],['Holo sight',15,'1.9x zoom',{zoom:1.9,spr:.85}],['2.6x optic',30,'Mid-range glass',{zoom:2.6,spr:.75}],['4x scope',60,'Full scope view',{zoom:4,spr:.6,scope:1}],['Thermal',100,'2.4x, Vesk glow while aiming',{zoom:2.4,spr:.8,thermal:1}]],
a:[['Standard',0,'Factory rounds',{}],['Hollow point',10,'+18% damage to flesh',{flesh:1.18}],['Armor piercing',25,'Punches guards, +60% to shields',{ap:1,ionx:1.6}],['Incendiary',45,'Sets targets alight',{burn:1}],['Cryo',70,'Slows targets',{cold:1}],['Shock',95,'2.4x damage to shields',{ionx:2.4}],['Explosive',130,'Small blast on impact',{boomy:1}]],
t:[['None',0,'Lightest setup',{}],['Extended mag',8,'+40% magazine',{mag:1.4}],['Fast mag',20,'Reloads 30% faster',{rl:.7}],['Compensator',35,'Half the recoil',{kick:.5}],['Foregrip',55,'35% tighter spread',{spr2:.65}],['Long barrel',80,'+12% damage, more reach',{dmg:1.12,fall:1.5}],['Light stock',110,'Move 8% faster, aim faster',{light:1}]]};
const SLOTN={o:'Optic',a:'Ammo',t:'Attachment'};

/* ===== Cosmetics ===== */
const SKINS=[['Factory','#4a5046','#23252a','#e8642c',0],['Sandstorm','#b08a5a','#4d3f30','#2f6f74',10],['Arctic','#cdd8e0','#59656f','#3f8fc8',18],['Woodland','#4f6b35','#2a2f22','#c9a43a',10],['Hazard','#f0c022','#1c1c1e','#1c1c1e',11],['Carbon','#4a4d55','#1a1b1f','#c0392b',12],['Pixel','#5a7a8a','#22303a','#e8e2d0',13],['Tiger','#e8842a','#1f1a18','#fff0d8',11],['Bubblegum','#ff8fc0','#7a3a6a','#fff0fa',17],['Royal','#4a3a9a','#1f1a3a','#e0b040',12],['Mint','#8fe0c0','#2a4a48','#ffffff',19],['Bloodline','#a01f2a','#1c1214','#e0c0a0',14],['Magma','#ff6a20','#241414','#ffb040',14],['Toxic','#9af03a','#1a2418','#e0ff80',14],['Glacier','#5ac8ff','#17283a','#e0f6ff',14],['Zebra','#f0f0ea','#17171a','#c0392b',19],['Chrome','#c8d0d8','#6a727a','#2f6fd0',15],['Gold','#f0b428','#6a4a10','#fff0b0',15],['Galaxy','#7a5aff','#120f28','#ff8ff0',16],['Vanguard','#ff5a30','#1a1418','#ffd8a0',16]].map((s,i)=>({n:s[0],c:[C(s[1]),C(s[2]),C('#8b8f88'),C(s[3]),C(s[3]).map(v=>v*1.6+.1)],hex:s[1],p:s[4],lvl:i?1+V.floor(i*2.55):1}));
const SWATCH=['#4f6b4a','#6b7a86','#e8642c','#b3222e','#2f5fa8','#2f8f8a','#e0b040','#f0ece0','#2a2a30','#7a4aa8','#e88ab8','#8a6a48'];
/* parts: [shape,x,y,z,sx,sy,sz,colour,glow,rx,ry,rz]; colours: 0 primary 1 accent 2 dark 3 visor 4 bone 5 gold 6 glow. x<0 with m=1 mirrored by the drawer */
const HV=[BOX,0,.02,.145,.24,.08,.06,3,.5],HB=[BEV,0,.02,0,.29,.3,.32,0,0],HJ=[TAP,0,-.1,.09,.2,.12,.16,2,0],mir=(...p)=>[p,p.map((v,i)=>i===1||i===10||i===11?-v:v)];
const HEADS=[
['Recon',[HB,HV,HJ]],
['Trooper',[HB,HJ,[BOX,0,.03,.14,.26,.1,.06,3,.5],[TAP,0,.16,0,.24,.08,.34,1,0],...mir(CYL,.16,-.02,0,.1,.05,.1,2,0,0,0,PI/2)]],
['Dome',[[SPH,0,.03,0,.36,.38,.38,0,0],[SPH,0,.03,.05,.3,.24,.32,3,.35],HJ]],
['Slit',[HB,[BOX,0,.03,.15,.27,.025,.05,3,1.2],[TAP,0,-.08,.1,.24,.18,.18,0,0]]],
['Mohawk',[HB,HV,HJ,[BOX,0,.21,-.02,.04,.14,.34,1,.3],[BOX,0,.18,-.17,.04,.2,.1,1,.3]]],
['Aviator',[[SPH,0,.05,0,.33,.32,.34,2,0],...mir(CYL,.07,.03,.16,.12,.05,.12,3,.5,PI/2),[BOX,0,.03,.15,.3,.03,.03,1,0],...mir(SPH,.17,-.02,0,.1,.16,.12,1,0)]],
['Horned',[HB,HV,HJ,...mir(CONE,.2,.2,0,.09,.3,.09,4,0,0,0,-.6)]],
['Samurai',[[TAP,0,.1,-.02,.42,.18,.44,0,0],[BEV,0,0,.02,.26,.24,.28,2,0],HV,...mir(CONE,.09,.3,.12,.04,.3,.03,5,0,0,0,-.45),[TAP,0,-.1,.12,.2,.1,.1,1,0]]],
['Knight',[[CYL,0,.02,0,.33,.38,.33,0,0],[BOX,0,.05,.16,.28,.035,.03,3,.9],[BOX,0,-.05,.165,.03,.2,.02,5,0],[CONE,0,.27,-.05,.08,.18,.2,1,0]]],
['Cyclops',[HB,HJ,[SPH,0,.04,.13,.17,.17,.12,3,1.3],[CYL,0,.04,.12,.22,.05,.22,2,0,PI/2]]],
['Antenna',[HB,HV,HJ,...mir(CYL,.15,.28,-.04,.018,.36,.018,2,0),...mir(SPH,.15,.47,-.04,.05,.05,.05,6,1.5)]],
['Shark',[HB,HV,[CONE,0,.25,-.06,.05,.26,.26,1,0,-.3],[TAP,0,-.1,.12,.24,.1,.2,4,0]]],
['Diver',[[SPH,0,.02,0,.42,.42,.42,5,0],[CYL,0,.03,.18,.24,.06,.24,2,0,PI/2],[SPH,0,.03,.18,.2,.2,.08,3,.5],...mir(CYL,.2,.03,.02,.13,.05,.13,2,0,0,0,PI/2)]],
['Beret',[[SPH,0,.02,0,.28,.32,.3,4,0],[BOX,0,.05,.13,.24,.06,.06,2,0],[SPH,-.04,.17,0,.38,.12,.36,1,0],[SPH,.08,.17,.14,.05,.05,.03,5,.3]]],
['Bull',[HB,HV,[TAP,0,-.09,.15,.22,.14,.16,2,0],...mir(CONE,.24,.1,.02,.1,.26,.1,4,0,0,0,-1.3),...mir(CONE,.36,.2,.02,.07,.2,.07,4,0)]],
['Viking',[[SPH,0,.07,0,.36,.3,.38,5,0],[SPH,0,-.02,.02,.28,.28,.28,4,0],[BOX,0,.02,.15,.26,.04,.03,3,.7],...mir(CONE,.25,.24,0,.1,.34,.1,4,0,0,0,-.35),[CONE,0,-.2,.1,.2,.26,.12,1,0,PI]]],
['Pumpkin',[[SPH,0,.03,0,.46,.38,.44,1,0],[CYL,0,.24,0,.06,.1,.06,2,0,.2],...mir(CONE,.08,.07,.2,.08,.08,.04,6,2),[BOX,0,-.05,.2,.2,.04,.04,6,2]]],
['Wizard',[[SPH,0,0,0,.28,.32,.3,4,0],HV,[CYL,0,.13,0,.56,.03,.56,0,0],[CONE,0,.37,-.02,.32,.48,.32,0,0,-.15],[CYL,0,.17,0,.33,.05,.33,5,.2]]],
['Fox',[[BEV,0,.02,0,.3,.28,.3,1,0],[CONE,0,-.03,.2,.18,.2,.14,4,0,PI/2],...mir(CONE,.1,.24,0,.12,.2,.07,1,0,0,0,-.15),...mir(BOX,.07,.05,.145,.08,.03,.03,3,1.4)]],
['Cube',[[BOX,0,.06,0,.38,.38,.38,0,0],...mir(BOX,.08,.08,.19,.07,.07,.02,3,1.5),[BOX,0,-.04,.19,.2,.04,.02,3,1.2]]],
['Skull',[[SPH,0,.05,0,.33,.34,.36,4,0],[TAP,0,-.11,.08,.18,.12,.16,4,0,PI],...mir(SPH,.07,.04,.15,.1,.1,.07,2,0),...mir(SPH,.07,.04,.175,.04,.04,.04,6,2.4)]],
['Halo of light',[HB,HV,HJ,[CYL,0,.34,0,.42,.025,.42,6,1.6]]],
['Dragon',[HB,...mir(BOX,.08,.04,.15,.09,.03,.05,6,2),[TAP,0,-.06,.2,.2,.14,.28,0,0],...mir(CONE,.11,.2,-.14,.07,.34,.07,5,0,-1),...mir(CONE,.17,.08,-.14,.05,.24,.05,5,0,-1.2,0,-.3),[CONE,0,.18,.02,.05,.14,.2,1,0]]],
['Crown',[HB,HV,HJ,[CYL,0,.19,0,.32,.07,.32,5,.15],...mir(CONE,.12,.27,.07,.07,.13,.05,5,.2),...mir(CONE,.12,.27,-.09,.07,.13,.05,5,.2),[CONE,0,.29,.14,.08,.17,.05,5,.2],[SPH,0,.2,.16,.05,.05,.04,1,1]]],
['Phoenix',[HB,[BOX,0,.03,.15,.26,.05,.05,6,2],[CONE,0,.32,-.05,.09,.4,.26,1,.9,-.5],...mir(CONE,.12,.24,-.08,.07,.36,.18,1,.7,-.6,0,-.4),[TAP,0,-.08,.12,.22,.14,.16,5,0]]]
].map((h,i)=>({n:h[0],p:h[1],lvl:i?i*2:1}));
/* shoulder, chest, back, bulk, light strips, knees */
const ARMORS=[['Scout',0,0,0,.92,0,0],['Standard issue',1,1,1,1,0,1],['Ranger',0,2,3,.95,0,1],['Breacher',3,1,0,1.14,0,1],['Signal corps',1,3,4,1,1,0],['Jumpjet',0,3,2,1,1,1],['Spiked',2,2,0,1.05,0,1],['Deep diver',3,3,6,1.1,1,1],['Vanguard',1,4,3,1.05,1,1],['Juggernaut',4,1,1,1.25,0,1],['Seraph',0,4,5,.96,1,0],['Sentinel',4,3,7,1.12,1,1],['Reaper',2,4,3,.98,1,1],['Titan',4,2,2,1.3,1,1],['Paragon',5,4,5,1.1,1,1]].map((a,i)=>({n:a[0],a:a.slice(1),lvl:i?i*3+1:1}));
const COLS={4:C('#d9cbb0'),5:C('#d9a430'),2:C('#26282e')};

/* ===== Vehicles ===== */
const VT={
jackal:{n:'Jackal',cost:1200,hp:800,sp:21,ac:2.2,r:1.35,len:1.35,st:.62,turn:2.6,cam:[2.6,7.5],seats:['Driver','Turret','Passenger','Passenger'],d:'Fast 4-seat scout truck. One driver, one turret, two passengers with their own guns.'},
guardian:{n:'Guardian',cost:2600,hp:1500,sp:11.5,ac:7,r:1.15,len:0,st:1.05,turn:9,cam:[4.2,6.4],seats:['Pilot'],d:'One-seat mech suit. Dual chain guns with 1,500 rounds, a stomp, high speed and a self-destruct.'},
behemoth:{n:'Behemoth',cost:3200,hp:2800,sp:10,ac:1.6,r:1.95,len:1.6,st:.95,turn:1.5,cam:[4,10],seats:['Driver and cannon','Turret'],d:'Heavy tank. The driver fires the cannon and a second player takes the turret. Alone, you fire both.'}};
const VK=Object.keys(VT);
/* paint jobs for vehicles: a finish over any two colours */
const VSK=[['Solid',0,1],['Woodland',10,3],['Racing stripes',11,6],['Carbon',12,9],['Digital',13,12],['Zebra',19,16],['Winter',18,20],['Metallic',15,25],['Magma',14,31],['Iridescent',17,38],['Galaxy',16,45]].map(s=>({n:s[0],p:s[1]?s[1]+.5:0,lvl:s[2]}));
const NADES=[['Frag','Bounces, then a wide blast',1],['Sticky','Clings to walls, Vesk and vehicles',3],['Homing','Seeks the nearest target',6]];
const POWT={jet:['Jetpack','Hold jump in the air to fly',[.4,.9,1.6]],speed:['Double speed','Run twice as fast for 1 minute',[1.6,1.2,.2]],armor:['Armor +25','',[.3,1.2,.5]],ammo:['Unlimited ammo','Bottomless magazines for 30 seconds',[1.7,.5,.15]],portal:['Portal kit','Place two linked portals',[1,.3,1.6]]};
const TEAMN=['Blue','Red'],TEAMC=['#3f8fe0','#d8393a'],GMODES={pve:['Survival','Hold out against endless Vesk waves.'],br:['Vanguard Royale','48 players in squads of 4. Loot, buy back, outlast the ring. One second chance in the Pit.'],brc:['Cash grab','48 players. Grab the most money in 15 minutes. Respawns unless your squad is wiped.'],brr:['Reload','48 players. Respawns until circle 3. Last squad standing wins.'],orb:['Orbital strike','Drop onto a huge planet, finish 3 missions, exfil in 20 minutes. Up to 4.'],tdm:['Team deathmatch','6 v 6. First team to 60 kills.'],ffa:['Free for all','12 fighters, no teams. First to 25 kills.'],ctf:['Capture the flag','6 v 6. First team to 3 captures.'],cas:['Castle wars','6 v 6. Cross the sky bridge, steal the crown. First to 3.']};
const PKD={n:'player',pts:100,r:.5,sc:1,h:[.7,.22,0],b:[[.25,.4],[.45,.36]]};
const PKC={n:'player',pts:100,r:.4,sc:1,h:[1.1,.2,.05],b:[[.35,.33],[.75,.37]]};
const PK={n:'player',pts:100,r:.4,sc:1,h:[1.68,.2,.02],b:[[.5,.33],[1.15,.38]]},VKB={jackal:{pts:500,r:1.4,h:[-9,.01,0],b:[[1,1.25],[1.7,.8]]},guardian:{pts:500,r:1.1,h:[-9,.01,0],b:[[1.2,.8],[2.6,.95]]},behemoth:{pts:500,r:2,h:[-9,.01,0],b:[[1.1,1.9],[1.9,1.2]]}};
const xpNeed=l=>300+l*110;

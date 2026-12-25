'use strict';
/* Vanguard Radio: the game's songs, plus any picked from this device (those are never uploaded) */
const TRACKS=[['kitten-commander','Kitten Commander'],['sir-beans','Sir Beans'],['feast-of-the-hungry-god','Feast of the Hungry God'],['claws-of-the-war-kitten','Claws of the War Kitten'],['pancakes-at-the-end-of-the-world','Pancakes at the End of the World'],['shoulder-to-shoulder','Shoulder to Shoulder'],['burn-the-hive','Burn the Hive'],['call-my-name','Call My Name'],['kitten-in-the-cockpit','Kitten in the Cockpit'],['ramen-rain','Ramen Rain'],['victory-barbecue','Victory Barbecue']].map(([id,n])=>({id,n}));
const RD={on:'',song:null,bag:[],src:null,buf:new Map(),busy:0,seq:0,lt:0,mine:[]};
const radioList=()=>TRACKS.concat(RD.mine);
function ticker(text){const e=$('lyric');if(!e)return;e.textContent=text;e.hidden=false;clearTimeout(RD.lt);RD.lt=setTimeout(()=>e.hidden=true,3500)}
/* the one-file build carries the songs inside it, the website loads them as they are needed */
async function songBytes(x){if(x.file)return x.file.arrayBuffer();const d=self.OV_SONGS&&OV_SONGS[x.id];if(d){const s=atob(d),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}const r=await fetch(x.id+'.mp3');if(!r.ok)throw new Error('song '+r.status);return r.arrayBuffer()}
/* decoded songs are large, so only the last two are kept */
async function songBuffer(x){let b=RD.buf.get(x.id);if(!b){const raw=await songBytes(x);b=await new Promise((ok,no)=>AC.decodeAudioData(raw,ok,no));RD.buf.set(x.id,b);while(RD.buf.size>2)RD.buf.delete(RD.buf.keys().next().value)}return b}
function radioStop(){RD.seq++;RD.busy=0;if(RD.src){RD.src.onended=null;RD.src.stop();RD.src.disconnect();RD.src=null}}
/* every song plays once, in random order, before any repeats */
function radioDeal(){const L=radioList().slice();for(let i=L.length-1;i>0;i--){const j=V.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}if(L.length>1&&L[L.length-1]===RD.song)L.unshift(L.pop());return L}
async function radioNext(){if(!AC||!RD.on)return;radioStop();let x=radioList().find(t=>t.id===RD.on);if(!x){if(!RD.bag.length)RD.bag=radioDeal();x=RD.bag.pop()}RD.song=x;const n=RD.seq;RD.busy=1;radioUI();
try{const b=await songBuffer(x);if(n!==RD.seq)return;const s=AC.createBufferSource();s.buffer=b;s.connect(musBus);s.onended=()=>{if(RD.src===s){RD.src=null;radioNext()}};s.start();RD.src=s;RD.busy=0;radioUI();ticker('\u266a '+x.n)}
catch(e){if(n!==RD.seq)return;RD.busy=0;RD.song=null;radioUI();$('np').textContent='Could not play '+x.n;RD.fail=performance.now()}}
/* called every frame: retries a song that failed to load, after a pause */
function radioTick(){if(RD.on&&!RD.src&&!RD.busy&&AC&&AC.state==='running'&&performance.now()-(RD.fail||0)>8000)radioNext()}
/* apply what the settings say */
function radioSet(){if(set.mvol===undefined)set.mvol=.6;if(set.radio!=='off'&&set.radio!=='mix'&&!radioList().some(t=>t.id===set.radio))set.radio=!set.radio||/^(jazz|rap|rock|metal)$/.test(set.radio)?(set.radio?'mix':'off'):'off';if(!AC){radioUI();return}musBus.gain.value=set.mvol;const want=set.radio==='off'?'':set.radio;if(want!==RD.on){RD.on=want;RD.bag=[];RD.fail=0;radioStop();RD.song=null;if($('lyric'))$('lyric').hidden=true;if(want)radioNext()}radioUI()}
function radioPick(k){set.radio=k;persist();audio();radioSet()}
function radioUI(){const b=$('stations');if(!b)return;const L=[['off','Off'],['mix','Shuffle all'],...radioList().map(t=>[t.id,t.n])];
if(b.children.length!==L.length){b.textContent='';for(const[k,n]of L){const x=document.createElement('button');x.className='opt';x.dataset.r=k;x.textContent=n;x.onclick=()=>radioPick(k);b.append(x)}$('rnext').onclick=()=>{if(RD.on!=='mix')radioPick('mix');else{audio();radioNext()}};$('mvol').value=set.mvol;$('mvol').oninput=e=>{set.mvol=e.target.valueAsNumber;persist();if(musBus)musBus.gain.value=set.mvol};
$('mymusic').onchange=e=>{for(const f of e.target.files)if(!RD.mine.some(t=>t.n===f.name.replace(/\.\w+$/,'')))RD.mine.push({id:'my:'+f.name,n:f.name.replace(/\.\w+$/,''),file:f});e.target.value='';RD.bag=[];radioUI();if(RD.mine.length)radioPick(RD.mine[RD.mine.length-1].id)}}
for(const x of b.children)x.setAttribute('aria-pressed',x.dataset.r===set.radio);$('np').textContent=RD.on&&RD.song?(RD.busy?'Loading: ':'Now playing: ')+RD.song.n:'Radio is off';$('rnext').hidden=!RD.on}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
addEventListener('pointerdown',()=>{if(set.radio&&set.radio!=='off')audio()},{passive:true});

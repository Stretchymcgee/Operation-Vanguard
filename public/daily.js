'use strict';
/* Daily challenges: one easy, one medium and one hard, the same all day, new at midnight on your device */
const DAILY=[
[['kills','Snack Attack','Defeat 40 enemies',40],['head','Clean Shot','Get 10 headshots',10],['waves','Hold the Kitchen','Clear 5 Survival waves',5]],
[['melee','Paws On','Get 8 melee kills',8],['blast','Too Hot to Handle','Blow up 12 enemies',12],['slide','Slip and Slice','Get 5 kills while sliding',5],['versus','Friendly Rivals','Finish 2 versus matches',2]],
[['mission','Galaxy Saver','Complete 3 Orbital strike missions',3],['exfil','Home for Dinner','Get off a planet alive',1],['boss','Big Bite','Help defeat a boss',1],['many','Alien Buffet','Defeat 150 enemies',150],['flag','Yoink','Capture 2 flags or crowns',2]]];
const DXP=[250,400,650],DBONUS=500;
const dayKey=(d=new Date())=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
function daily(){const k=dayKey();let s=sv.daily;if(!s||s.day!==k){let h=2166136261;for(const c of k)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;s=sv.daily={day:k,pick:DAILY.map((t,i)=>(h>>>(i*9))%t.length),n:[0,0,0],bonus:0,owed:(s&&s.owed)||0};persist()}return s}
const dailyList=()=>{const s=daily();return s.pick.map((p,i)=>{const[id,name,text,goal]=DAILY[i][p];return{id,name,text,goal,xp:DXP[i],n:s.n[i],done:s.n[i]>=goal}})};
/* something happened that a challenge may be counting */
function dailyAdd(...ids){const s=daily(),L=dailyList();let hit=0;L.forEach((c,i)=>{if(c.done||!ids.includes(c.id))return;s.n[i]++;hit=1;if(s.n[i]>=c.goal){s.owed+=c.xp;dailyNews('Challenge complete: '+c.name+', +'+c.xp+' XP')}});
if(!hit)return;if(!s.bonus&&dailyList().every(c=>c.done)){s.bonus=1;s.owed+=DBONUS;dailyNews('All daily challenges done, +'+DBONUS+' XP')}persist()}
function dailyNews(t){if(!g)return;feed(t);tone(.12,784,784,.14,null,'triangle');tone(.3,1175,1175,.14,null,'triangle',.12)}
/* called by the end screen, which pays out what has been earned */
function dailyPay(){const s=daily(),x=s.owed;s.owed=0;return x}
function dailyKill(o){const i=['kills','many'];if(o.head)i.push('head');if(o.melee)i.push('melee');if(o.blast)i.push('blast');if(pl&&pl.slide>0)i.push('slide');dailyAdd(...i)}
function dailyHTML(){const s=daily(),L=dailyList(),now=new Date(),left=Math.ceil((new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now)/6e4);
return`<details id="daily"${set.dopen?' open':''}><summary><b>Daily challenges, ${L.filter(c=>c.done).length} of 3 done</b><span>Show or hide</span></summary><p class="note">New ones in ${left/60|0}h ${left%60}m.</p>${L.map(c=>`<div class="dc${c.done?' done':''}"><b>${c.name}</b><em>${c.done?'Done':'+'+c.xp+' XP'}</em><small>${c.text}: ${Math.min(c.n,c.goal)} of ${c.goal}</small><i><u style="width:${Math.min(100,c.n/c.goal*100)}%"></u></i></div>`).join('')}<p class="note">${s.bonus?'All done. +'+DBONUS+' bonus XP earned.':'Finish all three for '+DBONUS+' bonus XP.'}${s.owed?' '+s.owed+' XP is added after your next match.':''}</p></details>`}

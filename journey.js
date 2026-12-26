const today=()=>new Date().toISOString().slice(0,10)
record.legacy??={xp:Array(15).fill(0),talents:[0,0,0],prestige:0,skin:0}
const legacy=record.legacy
function daily(){if(legacy.date!==today()){legacy.date=today();legacy.day=0}}
daily()
function earned(){return Math.floor(record.total/75)+record.crowns-legacy.talents.reduce((a,b)=>a+b,0)}
function train(i){
 if(i===3&&record.wins>=3*(legacy.prestige+1))legacy.prestige++
 else if(i<3&&earned()>0&&legacy.talents[i]<5&&(!i||legacy.talents[0]))legacy.talents[i]++
 save();tree()
}
function tree(){
 daily()
 panel('ISKROBÓR • '+earned()+' PT','Talenty',`<p>75 ☠ / 1 ♛ → 1 PT · ${heroes[hero][0]} ★ ${Math.floor(legacy.xp[hero]/100)} · +1 DMG / 100 ☠</p><article>${['Fortuna +5%','Wampir +1%','Unik +3%'].map((n,i)=>'<button onclick="train('+i+')" '+(i&&!legacy.talents[0]?'disabled':'')+'>'+n+'<b>'+legacy.talents[i]+'/5</b></button>').join('')}</article>
<p>☀ ${today()} · ${Math.min(100,legacy.day)}/100 ☠ → 50 zł</p>
<p>${record.best>=100?'★':'☆'} 100 ☠ · ${record.crowns>=3?'★':'☆'} 3 ♛ · ${record.wins?'★':'☆'} 1 ◆</p>
<button onclick="train(3)">Prestiż ${legacy.prestige} · +5 HP / 3 ◆</button>
<button onclick="legacy.skin=(legacy.skin+1)%(1+Number(record.best>=100)+Number(record.crowns>=3)+Number(record.wins>0));save();tree()">Skórka ${legacy.skin+1}</button><p><button onclick="home()">Wróć</button></p>`)
}
function credit(){
 daily();legacy.xp[hero]++
 if(++legacy.day===100){record.gold+=50;notice='☀ +50 zł';until=t+4;save()}
}
function report(){
 return '<p>DMG / s · '+Object.entries(p.damage).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/Math.max(1,t)).toFixed(1)).join(' · ')+'</p>'
}
function runInit(){
 Object.assign(p,{waveAt:16,hostile:[],damage:{},banned:new Set(),rolls:3,jumps:0,gate:0,nextEvent:23,underground:false})
 p.max+=5*legacy.prestige;p.hp=p.max;p.dmg+=Math.floor(legacy.xp[hero]/100)
}
function roll(i){
 if(i===-2){record.gold+=3;play();return}
 if(!p.rolls)return
 p.rolls--;if(i>=0)p.banned.add(choice[i][0])
 offer()
}
function badge(n){
 let a=0;for(let c of n)a=(a*31+c.charCodeAt(0))>>>0
 let s='<svg viewBox="0 0 11 11" style="width:34px;vertical-align:middle;fill:hsl('+a%360+',92%,67%)">'
 for(let i=0;i<30;i++)if((a>>>i)&1)for(let x of [i%5+1,9-i%5])s+='<rect x="'+x+'" y="'+(2+Math.floor(i/5))+'" width="1" height="1"/>'
 return s+'</svg>'
}
const grid=new Map(),free=[],rounds=[]
function indexEnemies(){
 for(let arr of grid.values()){arr.length=0;free.push(arr)}
 grid.clear()
 for(let e of en){let k=Math.floor(e.x/110)*65536+Math.floor(e.y/110)
 if(!grid.has(k))grid.set(k,free.pop()||[])
 grid.get(k).push(e)}
}
function nearby(s){
 const out=nearby.out??=[];out.length=0
 let a=Math.floor(s.x/110)*65536+Math.floor(s.y/110)
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){let b=grid.get(a+x*65536+y);if(b)out.push(...b)}
 return out
}
function shoot(data){let s=rounds.pop()||{hit:new Set};s.hit.clear();Object.assign(s,{power:0,source:'Salwa',bounced:false},data);shots.push(s)}
function damagePlayer(n){
 if(R()>=legacy.talents[2]*.03){p.hp-=Math.max(2,n-p.armor);shake=.19}
}
let shake=0,freeze=0
function journey(d){
 shake=Math.max(0,shake-d)
 if(t>p.nextEvent){
 p.nextEvent=t+28
 let n=Math.floor(R()*3)
 if(n===0)p.boost=10
 if(n===1)for(let q of loot)q.pull=true
 if(n===2)for(let i=0;i<16;i++)loot.push({x:p.x+115*S(i*.393),y:p.y+115*C(i*.393),type:0})
 notice=['⚡ ×2','◆ → ●','+16 ◆'][n];until=t+2}
 if(p.gate&&dist(p.gate)<42){
 biome=(biome+1)%4;seed=R()*50;ox=undefined;opened.clear();p.gate=0;p.underground=false;p.inv=2
 palette();notice=biomes[biome];until=t+3}
}
function landmarks(X,Z){
 if(p.gate){let x=p.gate.x/22,z=p.gate.y/22;marks.push([x-X,z-Z,0x33ffff])
 for(let i=0;i<22;i++)box(x+1.6*C(i*.286+t),hill(x,z)+2+1.6*S(i*.286+t),z,.34,.34,.34,0x26ffff,t)}
 let x=Math.round((X+5)/42)*42-5,z=Math.round((Z+8)/42)*42-8,k='altar'+x+','+z
 if(!opened.has(k)){
 marks.push([x-X,z-Z,0xff2255]);box(x,hill(x,z)+1,z,1,2,1,0x332448);box(x,hill(x,z)+2.5,z,.9,.9,.9,0xff1456,t)
 if(mode==='run'&&D(X-x,Z-z)<2){opened.add(k);panel('✦','Ołtarz','<p>−35 HP → +12 DMG · '+chiefs[9]+'</p><button '+(p.hp<=35?'disabled':'')+' onclick="summon()">Przyjmij</button> <button onclick="play()">Wróć</button>')}}
}
function summon(){p.hp-=35;p.dmg+=12;en.push({x:p.x+240,y:p.y,r:36,hp:630,max:630,speed:122,type:2,king:true,k:9,warp:t+4,cast:t+2});play()}
function criticalBounce(s){
 if(s.bounced||!p.items.Igła||s.hit.size<p.pierce)return false
 let e=en.find(o=>o.hp>0&&!s.hit.has(o)&&D(o.x-s.x,o.y-s.y)<180)
 if(!e)return false
 s.a=Math.atan2(e.y-s.y,e.x-s.x);s.bounced=true;return true
}

function swarm(count,angle){
 const n=Math.min(count,380-en.length)
 for(let i=0;i<n;i++){
  const a=angle+(i%2?1:-1)*Math.floor((i+1)/2)*.18
  const radius=420+45*(i%3),base=92+Math.min(t*.22,65)+i%4*6
  const hp=Math.round((8+t*.09)*(1+hard*.35))
  en.push({x:p.x+C(a)*radius,y:p.y+S(a)*radius,r:11,type:1,style:i%7===0?2:0,
   speed:base,base,hp,max:hp,cast:t+3,swarm:true})
 }
}
function siege(){
 if(t>=p.waveAt){
  const count=Math.min(48,12+6*Math.floor(t/30)+hard*4)
  const angle=R()*Math.PI*2
  swarm(count/2,angle);swarm(count/2,angle+Math.PI)
  p.waveAt=t+Math.max(14,22-hard*2-t/40)
  p.waveMsg=t+2
 }
 for(const s of p.hostile){
  const age=t-s.start
  if(age<0)continue
  s.x=s.ox+age*s.vx;s.y=s.oy+age*s.vy
  if(dist(s)<24&&alt<1.05&&p.inv<=0){damagePlayer(16);p.inv=.6;s.end=0}
 }
 p.hostile=p.hostile.filter(s=>s.end>t)
}
function special(e){
 const phase=e.hp<e.max*.5
 const pattern=(e.k+(e.turn??0))%4
 e.turn=(e.turn??0)+1
 e.cast=t+(phase?2.45:3.35)
 const dir=Math.atan2(p.y-e.y,p.x-e.x)
 const names=cfg.en?['Fan','Shock ring','Crossfire','Reinforcements']:['Wachlarz','Pierścień','Krzyż ognia','Posiłki']
 p.alert=chiefs[e.k]+' · '+names[pattern];p.alertEnd=t+1.1
 if(pattern===3){swarm(phase?18:10,dir+Math.PI);return}
 if(pattern===2){
  for(let i=-3;i<=3;i++)for(let axis=0;axis<2;axis++){
   if(!i&&axis)continue
   zones.push({x:p.x+(axis?0:i*68),y:p.y+(axis?i*68:0),r:39,end:t+1+Math.abs(i)*.15})
  }
  return
 }
 const n=pattern?(phase?20:14):(phase?9:5)
 for(let i=0;i<n;i++){
  const a=dir+(pattern?i*2*Math.PI/n:(i-(n-1)/2)*.21)
  const v=phase?240:196
  p.hostile.push({ox:e.x,oy:e.y,x:e.x,y:e.y,vx:v*C(a),vy:v*S(a),start:t+.85,end:t+4.4})
 }
}

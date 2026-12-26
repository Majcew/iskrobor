
const g=field.getContext('2d'),R=Math.random,D=Math.hypot,C=Math.cos,S=Math.sin
let w,h,z,mode,hero=0,p,en,loot,shots,t,kills,spawn,fire,keys={},jx=0,jy=0,id=null,dx=1,dy=0,last=0
const heroes=[['Żar','#ffb54d','Ognista salwa','Dwa pociski na strzał'],['Runa','#68efd0','Leśna straż','150 HP i regeneracja'],['Zmora','#c59bff','Widmowy grot','Przebija 3 cele i szybszy unik']]
function portrait(n){return `<svg viewBox="0 0 100 100" fill="var(--c)"><circle cx="50" cy="50" r="44" opacity=".12"/><path d="M8 80L25 40 14 15 38 24 50 6 62 24 86 15 75 40 92 80 50 96Z"/><path fill="#081725" d="M22 59L32 39 50 28 68 39 78 59 50 81Z"/><path d="M31 49L45 54 43 61 34 58ZM69 49L55 54 57 61 66 58Z"/><text x="50" y="31" text-anchor="middle" fill="#152332">${['✦','♣','☾'][n]}</text><path fill="#fff5ce" d="M43 81L50 74 57 81 50 91Z"/></svg>`}
function panel(label,title,body){if(document.pointerLockElement)document.exitPointerLock();menu.className="";mode=label;hud.hidden=true;menu.hidden=false;menu.innerHTML='<section><small>'+label+'</small><h1>'+title+'</h1>'+body+'</section>';menu.scrollTop=0;translate();reset()}
function home(){lobby()}
function play(){frame.last=performance.now();menu.hidden=true;hud.hidden=false;mode='run'}
function start(){nextBoss=0;zones=[];fx=[];vx=vz=until=0;face=Math.PI;boss=false;opened.clear();hits=[];pitch=.29;alt=vy=yaw=0;dx=0;dy=-1;let hp=hero===1?150:100;if(record.crowns)hp+=15;p={timers:{},crit:5,armor:0,regen:0,volleyAt:18,items:{[arms[weapon(hero)][1]]:1},bolt:0,ice:0,comet:0,x:0,y:0,hp,max:hp,xp:0,lv:1,dmg:12,count:hero===0?2:1,rate:hero===0?.48:.32,speed:165,mag:95,cd:0,inv:0,burst:0,boost:0,pierce:hero===2?3:1};en=[];loot=[];shots=[];t=kills=spawn=fire=0;prepare();play()}
function pause(){if(mode==='run')panel('ISKROBÓR','Pauza',report()+bag()+'<p>Obrażenia '+p.dmg+' · Krytyk '+p.crit+'% · Pancerz '+p.armor+' · Szybkość '+p.speed+'</p><button onclick="settings()">Opcje</button><p>◆ XP · ♥ Leczenie · ⚡ Szybkostrzelność · ✦ Przyciąganie XP</p><button class=go onclick="play()">Wznów</button> <button onclick="home()">Menu</button>');else if(mode==='ISKROBÓR')play()}
function reset(){keys={};jx=jy=0;id=null;stick.style.transform=''}
function evade(){if(mode==='run'&&p.cd<=0){p.cd=hero===2?1.4:2.4;p.inv=.35;p.burst=.26}}
onkeydown=e=>{keys[e.code]=1;if(!e.repeat){if(e.code.startsWith('Shift'))evade();if(e.code==='Escape')pause();if(e.code==='Space'){e.preventDefault();leap()}}}
onkeyup=e=>keys[e.code]=0
onblur=()=>{if(mode==='run')pause()}
dash.onpointerdown=evade
joy.onpointerdown=e=>{id=e.pointerId;joy.setPointerCapture(id);joy.onpointermove(e)}
joy.onpointermove=e=>{if(id!==e.pointerId)return;let r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=Math.max(32,D(x,y));jx=x/m;jy=y/m;stick.style.transform='translate('+jx*32+'px,'+jy*32+'px)'}
joy.onlostpointercapture=e=>{if(id===e.pointerId)reset()}
const perks=[
['Burza','Co 4. salwa strzela też wokół ciebie',()=>p.ring=(p.ring||0)+1],['Iskra','+5 obrażeń',()=>p.dmg+=5],['Echo','+1 pocisk',()=>p.count++],['Wicher','+20% szybkostrzelności',()=>p.rate/=1.2],['Korzenie','+30 maks. HP i leczenie o 50',()=>p.hp=Math.min(p.max+=30,p.hp+50)],['Wir','+70 zasięgu zbierania',()=>p.mag+=70],['Pęd','+20 szybkości',()=>p.speed+=20],['Igła','+1 przebity cel',()=>p.pierce++]]
const saveKey='iskrobor.v3'
let record={best:0,total:0,wins:0,crowns:0},storageOK=true
try{Object.assign(record,JSON.parse(localStorage.getItem(saveKey)))}catch{storageOK=false}
function save(){
 record.best=Math.max(record.best,kills)
 try{localStorage.setItem(saveKey,JSON.stringify(record))}catch{storageOK=false}
}
const arms=[
 ['Kosą księżyca','Półksiężyc','Ostrza krążą wokół bohatera','Igła','Drugie ostrze'],
 ['Łukiem burzy','Piorun','Wyładowanie między wrogami','Wir','Łańcuch trafia 3 dodatkowe cele'],
 ['Sercem zimy','Mróz','Fala lodu spowalnia pobliskie duchy','Korzenie','Lód leczy 3 HP'],
 ['Kometa','Kometa','Deszcz ognia wokół celu','Iskra','Podwójne obrażenia wybuchu']]
const chiefs=['Cierń','Widmo','Król Popiołu']
let fx=[],zones=[],choice=[],nextBoss=0
function bag(){return '<p>'+Object.entries(p.items).map(([k,v])=>k+' ×'+v).join(' · ')+'</p><p>'+arms.filter(a=>p.items[a[1]]).map(a=>a[1]+' + '+a[3]+' → '+a[4]+(p.items[a[3]]?' ✓':'')).join('<br>')+'</p>'}
function stats(){return '<p>Rekord '+record.best+' · Pokonani '+record.total+' · Korony '+record.crowns+' · Wygrane '+record.wins+'</p><p>'+(record.total<30?'Kometa za '+(30-record.total)+' pokonanych':'Kometa dostępna przy awansie')+' · '+(record.crowns?'Pieczęć króla +15 HP':'Pieczęć za pierwszego bossa')+(storageOK?'':' · Zapis niedostępny')+'</p>'}
function finish(){
 record.history.unshift(heroes[hero][0]+' · '+biomes[biome]+' · '+Math.floor(t)+' s · '+kills+' duchów');record.history.length=Math.min(15,record.history.length)
 if(p.hp>0)record.wins++;track.pause()
 save()
 panel('KONIEC • POZIOM '+p.lv,p.hp>0?'Zwycięstwo':'Porażka','<p>'+Math.floor(t)+' s · Pokonane duchy '+kills+'</p>'+report()+bag()+stats()+'<button class=go onclick="start()">Jeszcze raz</button> <button onclick="home()">Menu</button>')
}
function add(k){p.items[k]=(p.items[k]||0)+1}
function pick(i){if(!mode.startsWith("POZIOM"))return;let a=choice[i];p.dmg+=p.ranks[i];add(a[0]);a[2]();if(p.items[a[0]]===3&&arms.some(b=>b[1]===a[0])){notice='★ '+a[0]+' ×2';until=t+3}play()}
function level(){
 p.xp-=p.lv+3;p.lv++;beep(680);save();offer()}
function offer(){
 let list=arms.filter(a=>!p.banned.has(a[1])).filter((a,i)=>i!==3||record.total>=30).map(a=>[a[1],a[2]+' • '+a[3]+' → '+a[4],()=>{}])
 let all=perks.filter(a=>!p.banned.has(a[0])),links=arms.filter(a=>p.items[a[1]]&&!p.items[a[3]]).map(a=>perks.find(v=>v[0]===a[3])).filter(v=>all.includes(v))
 function drawOne(pool){return pool.splice(Math.floor(R()*pool.length),1)[0]}
 let own=list.filter(v=>p.items[v[0]]);choice=[drawOne(own.length&&R()<.42?own:list),drawOne(links.length?links:all)]
 choice.push(drawOne(all.concat(list).filter(v=>!choice.includes(v))))
 let ranks=choice.map(()=>Math.min(4,Math.floor(R()**2*5+legacy.talents[0]*.1)));p.ranks=ranks
 panel('POZIOM '+p.lv,'Wybierz dar','<article>'+choice.map(([k,d],i)=>'<button style="border-color:'+colors[ranks[i]]+'" onclick="pick('+i+')"><small>'+(arms.some(a=>a[1]===k)?'BROŃ':'PERK')+' '+((p.items[k]||0)+1)+'</small><b>'+badge(k)+k+'</b><span>'+tiers[ranks[i]]+' · +'+ranks[i]+' DMG<br>'+d+'</span></button>').join('')+'</article><button onclick="roll(-1)">Losuj ×'+p.rolls+'</button> <button onclick="roll(-2)">Pomiń +3 zł</button><p>Wyklucz '+choice.map((_,i)=>'<button onclick="roll('+i+')">× '+(i+1)+'</button>').join(' ')+'</p>'+bag())
}
function hurt(e,num,source="Salwa"){
 if(e.hp<=0)return
 let critical=R()*100<p.crit,n=Math.round(num*(critical?2:1))
 if(p.items[source]>=3)n*=2
 p.damage[source]=(p.damage[source]||0)+Math.min(e.hp,n)
 p.hp=Math.min(p.max,p.hp+n*legacy.talents[1]*.01)
 if(critical){freeze=.025;if(!e.king){let l=dist(e)||1;e.x+=24*(e.x-p.x)/l;e.y+=24*(e.y-p.y)/l}}
 if(motes.length<130)for(let i=0;i<(critical?8:3);i++)motes.push({x:e.x/22,z:e.y/22,y:hill(e.x/22,e.y/22)+1,f:R()*6.28,time:t,c:critical?0xffdb29:0xde3441})
 hits.push({x:e.x,y:e.y,time:t,num:n,critical});e.hp-=n;e.flash=t+.1
 if(e.hp>0)return
 fallen.push({...e,time:t});if(e.king){p.gate={x:e.x+90,y:e.y};record.crowns++;p.count++;add('Korona');notice='Korona • +1 pocisk';until=t+3}
 credit();kills++;record.total++;if(kills%5===0)record.gold++;if(e.king)beep(260)
 if(e.king||record.total===30||kills%10===0)save()
 loot.push({x:e.x,y:e.y,type:0})
 if(kills%9===0)loot.push({x:e.x+15,y:e.y,type:1+Math.floor(R()*3)})
}
function pulse(x,y,r,c){fx.push({x,y,r,c,end:t+.42})}
function orbit(i){let a=t*4+i*Math.PI;return {x:p.x+68*C(a),y:p.y+68*S(a)}}
function battle(d){
 if(trial&&(kills>=trial.goal||t>trial.end)){if(kills>=trial.goal)treasure(4);trial=null}
 if(endless&&t>=(cycle+1)*180){cycle++;nextBoss=0}
 p.hp=Math.min(p.max,p.hp+p.regen*d)
 sun.intensity=2+.35*S(t*.16)

 if(t>p.volleyAt){
 p.volleyAt=t+Math.max(3,8-t/36)
 zones.push({x:p.x,y:p.y,r:66,end:t+1.6})
}
if(nextBoss<3&&t-cycle*180>=[45,100,150][nextBoss]){
 let stage=nextBoss++,k=(biome*3+stage+cycle)%10,hp=Math.round([235,540,1050][stage]*(1+hard*.55+cycle*.4))
 en.push({x:p.x-300*S(yaw),y:p.y-300*C(yaw),r:32+k%3*5,hp,max:hp,speed:106+12*k,type:2,king:true,k,warp:t+4,cast:t+2})
 notice=chiefs[k];until=t+2}
 for(let e of en)if(e.king&&t>e.cast){
 if((e.attack=(e.attack||0)+1)%2){special(e);continue}
 if(e.k===9)e.hp=Math.min(e.max,e.hp+30)
 if(e.k===4||e.k===7)for(let n=0;n<6;n++)zones.push({x:p.x+115*S(n*1.047),y:p.y+115*C(n*1.047),r:54,end:t+1.6})
 if(e.k===3||e.k===6)for(let n=0;n<4;n++)zones.push({x:p.x+100*n*S(yaw),y:p.y+100*n*C(yaw),r:60,end:t+1+n*.18})
 e.cast=t+3.4-e.k*.14
 for(let i=0;i<=e.k%4;i++)zones.push({x:p.x+vx*.26+90*i*C(t),y:p.y+vz*.26+90*i*S(t),r:64+5*e.k,end:t+1.15})}
 zones=zones.filter(o=>{if(o.end>t)return true
 pulse(o.x,o.y,o.r,0xff4025)
 if(dist(o)<o.r&&alt<1&&p.inv<=0){damagePlayer(18);p.inv=.6}return false})
 fx=fx.filter(o=>o.end>t)
 let m=p.items
 if(m.Półksiężyc)for(let i=0;i<(m.Igła?2:1);i++){
 let b=orbit(i);for(let e of en)if(D(e.x-b.x,e.y-b.y)<e.r+21&&!(e.cut>t)){hurt(e,p.dmg*m.Półksiężyc,"Półksiężyc");e.cut=t+.33}}
 let near=en.filter(e=>dist(e)<330&&e.hp>0).sort((a,b)=>dist(a)-dist(b))
 magic(near);if(!near.length)return
 if(m.Piorun&&t>=p.bolt){p.bolt=t+1.55;let from=p
 for(let e of near.slice(0,m.Wir?5:2)){fx.push({x:from.x,y:from.y,to:e,end:t+.22});hurt(e,p.dmg*m.Piorun,"Piorun");from=e}}
 if(m.Mróz&&t>=p.ice&&dist(near[0])<146){p.ice=t+2.6;pulse(p.x,p.y,146,0x68ffff)
 for(let e of near)if(dist(e)<146){e.cold=t+2;hurt(e,p.dmg*m.Mróz,"Mróz")}
 if(m.Korzenie)p.hp=Math.min(p.max,p.hp+3)}
 if(m.Kometa&&t>=p.comet){p.comet=t+2;let b=near[0];pulse(b.x,b.y,97,0xff7617)
 for(let e of near)if(D(e.x-b.x,e.y-b.y)<97)hurt(e,p.dmg*m.Kometa*(m.Iskra?2:1),"Kometa")}
 en=en.filter(e=>e.hp>0)
}
function effects(){
 for(let s of p.hostile){
  if(t<s.start){
   for(let j=1;j<=6;j++){
    let x=(s.x+s.vx*.12*j)/22,z=(s.y+s.vy*.12*j)/22
    box(x,hill(x,z)+.15,z,.17,.12,.17,0xff9634)
   }
  }else{
   let x=s.x/22,z=s.y/22
   box(x,hill(x,z)+.67,z,.72,.72,.72,0xff204b,t*6)
   box(x,hill(x,z)+.67,z,.43,.86,.43,0xffe672,t*6)
  }
 }
 for(let o of [...zones,...fx]){
 let warn=zones.includes(o)
 for(let i=0;i<32;i++){
 let a=i*.19635,r=o.r*(warn?1:1-(o.end-t)/.42)
 let x=(o.to?o.x+(o.to.x-o.x)*i/32:o.x+C(a)*r)/22,z=(o.to?o.y+(o.to.y-o.y)*i/32:o.y+S(a)*r)/22
 box(x,hill(x,z)+(o.to?1.1+R()*.38:.22),z,.23,warn?.25+.2*S(t*24):.38,.23,warn?0xff1525:o.c||0xafffff)}}
 if(p.items.Półksiężyc)for(let i=0;i<(p.items.Igła?2:1);i++){let b=orbit(i),x=b.x/22,z=b.y/22;box(x,hill(x,z)+1,z,1.8,.22,.35,0xffffff,t*9)}
 for(let e of en)if(e.king)for(let i=-1;i<=1;i++)box(e.x/22+i*.68,hill(e.x/22,e.y/22)+e.r*.14,e.y/22,.42,1.3,.42,0xffcd28,t)
}
function dist(a){return D(a.x-p.x,a.y-p.y)}
function step(d){
yaw+=((keys.KeyQ||0)-(keys.KeyE||0))*d*2.7
vy-=26*d;alt=Math.max(0,alt+vy*d);if(!alt){vy=0;p.jumps=0}
t+=d;p.inv-=d;p.cd-=d;p.burst-=d;p.boost-=d
if(hero===1)p.hp=Math.min(p.max,p.hp+d*1.5)
let x=jx+ +(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),y=jy+ +(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0),m=D(x,y)
if(m){dx=(x*C(yaw)+y*S(yaw))/m;dy=(y*C(yaw)-x*S(yaw))/m}
if(!alt&&vy===0&&!keys.Space)chain=0;let speed=p.speed*(1+chain*.08)*Math.min(1,m),blend=1-Math.exp(-d*(alt?2.3:12))
if(p.burst>0){let boost=510+200*(hill(p.x/22,p.y/22)-hill(p.x/22+dx,p.y/22+dy));vx=dx*boost;vz=dy*boost}
else{vx+=(speed*dx-vx)*blend;vz+=(speed*dy-vz)*blend}
if(m)face+=Math.atan2(S(Math.atan2(dx,dy)-face),C(Math.atan2(dx,dy)-face))*Math.min(1,d*14)
p.x+=vx*d;p.y+=vz*d
journey(d);siege();battle(d)
hits=hits.filter(o=>t-o.time<.55)
if((spawn-=d)<=0){spawn=Math.max(.032,.56/(1+t/40+hard));let a=t<3?-Math.PI/2+(R()-.5)*1.3:R()*6.28,type=t>35&&R()<.22?2:t>15&&R()<.35?1:0
let kind=Math.floor(R()*Math.min(25,4+Math.floor(t/5))),style=kind%5,family=Math.floor(kind/5),elite=R()<.06
let hp=Math.round((8+family*5+type*4)*(1+hard*.55+t*.005)*(elite?3:1)),base=70+17*style-5*family+Math.min(t*.22,75)
if(en.length<380)en.push({x:p.x+C(a)*410,y:p.y+S(a)*410,hp,max:hp,style,family,elite,cast:t+2,base,speed:base,r:10+family*2+(elite?6:0),type})}
en=en.filter(e=>e.king||dist(e)<750)
let target
for(let e of en){let l=dist(e)||1;enemy(e,d,l);if(e.hp<=0)continue;e.x+=(p.x-e.x)*e.speed*(e.cold>t?.38:1)*d/l;e.y+=(p.y-e.y)*e.speed*(e.cold>t?.38:1)*d/l;if(!target||l<dist(target))target=e
if(vy<0&&alt>1&&alt<1.45&&l<e.r+15){vy=11;p.jumps=1;hurt(e,p.dmg)}else if(alt<1.1&&l<e.r+12&&p.inv<=0){damagePlayer(e.type===2?24:12);p.inv=.7}}
if((fire-=d)<=0&&target&&dist(target)<350){fire=p.rate*(p.boost>0?.48:1)
p.volley=(p.volley||0)+1
if(p.ring&&p.volley%4===0)for(let k=0;k<12*p.ring;k++)shoot({x:p.x,y:p.y,a:k*6.283/(12*p.ring),life:.84})
for(let i=0;i<p.count;i++){let a=Math.atan2(target.y-p.y,target.x-p.x)+(i%2?1:-1)*Math.ceil(i/2)*.105;shoot({x:p.x,y:p.y,a,life:.84})}}
indexEnemies();for(let s of shots){s.life-=d;s.x+=C(s.a)*510*d;s.y+=S(s.a)*510*d
for(let e of nearby(s))if(e.hp>0&&!s.hit.has(e)&&D(e.x-s.x,e.y-s.y)<e.r+6){s.hit.add(e);if(s.power)status(e,s.element,s.power,s.source);else hurt(e,p.dmg)
if(criticalBounce(s))break
if(s.hit.size>=p.pierce){s.life=0;break}}}
shots=shots.filter(s=>{if(s.life>0)return true;rounds.push(s);return false});en=en.filter(e=>e.hp>0)
loot=loot.filter(o=>{let l=dist(o);if(l>1300&&!o.pull)return false;if(l<20){if(!o.type)p.xp++;else if(o.type===1)p.hp=Math.min(p.max,p.hp+30);else if(o.type===2)p.boost=8;else for(let q of loot)if(!q.type)q.pull=true;return false}
if(l<p.mag||o.pull){o.pull=true;o.x+=(p.x-o.x)*700*d/l;o.y+=(p.y-o.y)*700*d/l}return true})
if(p.hp<=0||(!endless&&t>=180&&!en.some(e=>e.king)))finish()
else if(p.xp>=p.lv+3)level()
}
const biomes=['Zielony Bór','Złote Wydmy','Biały Grzbiet','Żużlowy Jar'], tiers=['Zwykły','Magiczny','Rzadki','Epicki','Legendarny'], colors=['#dae4ef','#73fbaf','#67caff','#d594ff','#ffc851']
let fallen=[],camY=0;let biome=0,hard=0,endless=false,seed=0,cycle=0,chain=0,trial=null,marks=[],motes=[],ac,track=new Audio('forest.mp3')
track.loop=true;track.volume=.24
record.gold??=0;record.history??=[];record.shop??=[0,0,0];record.cfg??={}
let cfg=Object.assign({fov:64,sens:100,quality:2,size:100,music:1},record.cfg)
record.cfg=cfg
function beep(f){if(!ac||!cfg.music)return;let a=ac.createOscillator(),v=ac.createGain();a.type='triangle';a.frequency.value=f;a.connect(v).connect(ac.destination);v.gain.setValueAtTime(.08,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.14);a.start();a.stop(ac.currentTime+.15)}
function sound(){if(cfg.music){ac??=new AudioContext();ac.resume();track.play().catch(()=>{})}else track.pause()}
function settings(){panel('OPCJE','Ustawienia',Object.entries({fov:['Pole widzenia',50,85],sens:['Czułość',30,220],quality:['Grafika',1,3],size:['Dotyk',75,125],music:['Dźwięk',0,1]}).map(([k,[n,min,max]])=>`<p>${n} <input type=range min=${min} max=${max} value=${cfg[k]} oninput="configure('${k}',+this.value);this.nextElementSibling.textContent=this.value"><output>${cfg[k]}</output></p>`).join('')+'<button onclick="document.documentElement.requestFullscreen?.()">Pełny ekran</button> <button onclick="back()">Powrót</button>')}
function configure(k,v){cfg[k]=v;save();resizePad();onresize();if(k==='music')sound()}
function resizePad(){for(let el of [joy,jump,dash])el.style.scale=cfg.size/100;jump.style.bottom=25+cfg.size+'px'}
function back(){if(p){play();pause()}else home()}
const names='Sokół Lilia Miedź Szept Malwa Bursztyn Zefir Onyks Koral Cis Grom Jutrzenka'.split(' ')
const boost=['dmg','speed','max','mag','crit','pierce','rate','count','regen','armor'],labels=['moc','szybkość','zdrowie','magnes','krytyk %','przebicie','tempo %','pociski','leczenie/s','pancerz']
function buff(i,v){let k=boost[i];if(i===6)p.rate=Math.max(.09,p.rate/(1+v/100));else p[k]=(p[k]||0)+v;if(i===2)p.hp+=v}
const val=[3,14,20,36,6,1,14,1,.6,1]
names.forEach((n,i)=>heroes.push([n,'hsl('+i*29+',85%,69%)','',labels[i%10]+' +'+val[i%10]]))
const effectsList=['Płomień','Szron','Jad','Ładunek','Krwotok']
const extra=[]
for(let i=0;i<32;i++){
 let k=i%10,v=+(val[k]*(1+Math.floor(i/10)*.5)).toFixed(1),j=(k+3+Math.floor(i/10))%10
 if(k===5||k===7)v=Math.ceil(v)
 extra.push([['Znak','Runo','Pieśń','Serce'][Math.floor(i/10)]+' • '+labels[k],labels[k]+' +'+v+' · '+labels[j]+' +'+val[j],()=>{buff(k,v);buff(j,val[j])}])}
perks.push(...extra)
const relics=Array.from({length:100},(_,i)=>{
 let k=i%10,j=Math.floor(i/10),v=val[k]*2,n='Kieł Liść Medalion Totem Pierścień Róg Pióro Amulet Łuska Kryształ'.split(' ')[j]+' '+'ognia wichru życia próżni łowcy kolców czasu echa źródła skały'.split(' ')[k]
 return [n,labels[k]+' +'+v+' · '+labels[j]+' +'+val[j],r=>{buff(k,v);buff(j,val[j]);if(r)buff(0,r*2)}]})
const spells=[]
for(let i=0;i<26;i++){
 let a=i%5,j=Math.floor(i/5),n=effectsList[a]+' • '+['strzała','wachlarz','nova','wybuch','para','spirala'][j]
 arms.push([n,n,['Celny strzał','Salwa','Krąg','Eksplozja','Podwójny cios','Wir'][j]+' · '+effectsList[a],perks[i][0],'×2 mocy'])
 spells.push({a,j,n,link:perks[i][0]})}
function magic(near){
 for(let q of spells){let rank=p.items[q.n]
 if(!rank||!near.length||p.timers[q.n]>t)continue
 p.timers[q.n]=t+1.4+q.j*.27
 let b=near[0],power=p.dmg*rank*(p.items[q.link]?2:1)
 if(q.j===3){pulse(b.x,b.y,82,colors[q.a]);for(let e of near)if(D(e.x-b.x,e.y-b.y)<82)status(e,q.a,power,q.n);continue}
 let count=[1,5,12,0,2,18][q.j]
 for(let i=0;i<count;i++)shoot({x:p.x,y:p.y,a:Math.atan2(b.y-p.y,b.x-p.x)+(q.j===1?(i-2)*.22:q.j===2||q.j===5?i*6.283/count+t:0),life:.9,element:q.a,power,source:q.n})}}
function status(e,k,n,source){e.source=source;if(k===1)e.cold=t+2
 if(k===3){let other=en.find(b=>b!==e&&D(e.x-b.x,e.y-b.y)<115);if(other)hurt(other,n,source)}
 if(k===0||k===2||k===4){e.dot=t+[2,0,5,0,3][k];e.tick=n*[.45,0,.2,0,.34][k]}
 hurt(e,n,source)}
function treasure(r){let [n,d,use]=relics[Math.floor(R()*100)];use(r);add(n);notice=tiers[r]+' • '+n+' +'+2*r+' mocy';until=t+3;beep(820)}
function locked(i){return i>=3&&record.total<(i-2)*50}
function roster(){panel('DRUŻYNA','Bohaterowie','<div class=grid>'+heroes.map(([n,c,a,d],i)=>`<button style="--c:${c}" ${locked(i)?'disabled':''} onclick="hero=${i};home()"><b>${n}</b>${locked(i)?(i-2)*50+' eliminacji':d+' · '+arms[weapon(i)][1]}</button>`).join('')+'</div><button onclick="home()">Wróć</button>')}
function weapon(i){return i<3?i:i+1}
function buy(i){let price=40*(1+record.shop[i]);if(record.gold>=price){record.gold-=price;record.shop[i]++;save()}shop()}
function shop(){panel('ZŁOTO '+record.gold,'Kuźnia',['+2 mocy','+10 HP','+5 szybkości'].map((a,i)=>'<button onclick="buy('+i+')">'+a+' · '+record.shop[i]+' lvl<br>'+40*(1+record.shop[i])+' zł</button>').join(' ')+'<p>Trwałe ulepszenia · 1 zł za 5 duchów</p><button onclick="home()">Wróć</button>')}
function book(i=0){panel('KRONIKA','Atlas','<nav>'+['Bronie','Perki','Relikty','Rundy'].map((n,j)=>'<button onclick="book('+j+')">'+n+'</button>').join('')+'<button onclick="home()">Wróć</button></nav><div class=grid>'+(i===3?record.history.map(x=>'<p>'+x+'</p>'):[arms,perks,relics][i].map((a,j)=>'<div><b style="color:'+colors[j%5]+'">'+badge(a[i?0:1])+' '+a[i?0:1]+'</b>'+ (i?a[1]:a[2]+' + '+a[3]+' → '+a[4])+'</div>')).join('')+'</div>')}
function lobby(){
 if(p)save();p=null;track.pause();camY=hill(0,0)+1.85
 let [n,c,a,d]=heroes[hero]
 panel('✦  WYPRAWA 2.1  ✦','Iskrobór',`<button onclick="roster()" style="--c:${c}"><b>‹ ${n} ›</b>${arms[weapon(hero)][1]} · ${d}</button><p><button onclick="biome=(biome+1)%4;home()">${biomes[biome]} ›</button> <button onclick="hard=(hard+1)%3;home()">${['Zwykły','Trudny','Koszmar'][hard]} ›</button> <button onclick="endless=!endless;home()">${endless?'Bez końca':'3 min · 3 bossów'} ›</button></p><button class=go onclick="start()">GRAJ ▶</button><p><button onclick="tree()">Talenty</button> <button onclick="language()">PL / EN</button> <button onclick="shop()">Kuźnia · ${record.gold} zł</button> <button onclick="book()">Atlas</button> <button onclick="settings()">Opcje</button></p><p>WASD · Spacja – skok · Shift – ślizg · Q/E lub przeciągnij kamerę<br>Dotyk – joystick i przyciski · Zbieraj kryształy i otwieraj skrzynie</p>${stats()}`)
 menu.className='lobby';menu.scrollTop=0
}
function prepare(){runInit();
 sound();resizePad();fallen=[];cycle=chain=0;trial=null;marks=[];motes=[];seed=R()*50;ox=undefined
 palette()
 for(let i=0;i<3;i++)buff([0,2,1][i],record.shop[i]*[2,10,5][i])
 if(hero>=3)buff((hero-3)%10,val[(hero-3)%10])
}
function site(x,z,key,type,X,Z){
 let y=hill(x,z),l=D(x-X,z-Z)
 if(p?.underground||l>34||opened.has(key))return
 let c=[0xffac20,0x84fff9,0xff4672][type]
 marks.push([x-X,z-Z,c])
 if(type===1){for(let i=-3;i<=3;i++)box(x+i,y+3-Math.abs(i)*.45,z,1.3,1.5,4,0x504554);for(let n of [-1,1])box(x+n*3,y,z,1.5,3,4,0x53444e)}
 else{box(x,y+.5,z,2,1,1,0x86412b);for(let i of [-1,1])box(x+i,y+1,z,.16,2,.16,0x412931);box(x,y+2,z,2.6,.38,2,c)}
 box(x,y+2.9+.3*S(t*3),z,.55,.55,.55,c,t)
 if(l>2||mode!=='run')return
 if(type===0){
 panel('HANDLARZ','Obóz','<p>Losowy epicki relikt za 12 zł · Masz '+record.gold+' zł</p><button '+(record.gold<12?'disabled':'')+' onclick="record.gold-=12;treasure(3);save();play()">Kup</button> <button onclick="play()">Odejdź</button>')
 }else if(type===1){treasure(4);p.underground=true;scene.fog.color.set(0x271c48);scene.fog.far=23;sun.color.set(0x9664ff);p.gate={x:p.x,y:p.y-200}}
 else trial={goal:kills+12,end:t+15}
 opened.add(key)
}
function radar(){
 let x=w-50,y=h>500?130:100
 g.fillStyle='#061727a6';g.fillRect(x-40,y-40,80,80)
 function dot(a,b,c,r){let q=Math.min(1,36/(D(a,b)||1));g.fillStyle=c;g.fillRect(x+(a*C(yaw)-b*S(yaw))*q-r,y+(a*S(yaw)+b*C(yaw))*q-r,2*r,2*r)}
 for(let e of en)dot((e.x-p.x)/15,(e.y-p.y)/15,e.king?'#ffce21':'#f75470',e.king?3:1.4)
 for(let [a,b,c] of marks)dot(a,b,'#'+c.toString(16).padStart(6,'0'),2.6)
 dot(0,0,'white',3)
 if(trial)label(w/2,146,'Pokonaj '+(trial.goal-kills)+' • '+Math.ceil(trial.end-t)+' s','#fff2bc')
}
function enemy(e,d,l){
 if(e.king){if(e.k>=5&&l>350)e.speed=205;else if(e.k%3===0)e.speed=l>240?172:88;if(e.k%3===1&&t>e.warp){e.warp=t+7;e.x=p.x+220*S(t);e.y=p.y+220*C(t)}return}
 if(e.dot>t&&!(e.next>t)){hurt(e,e.tick,e.source);e.next=t+.6}
 e.speed=e.base
 if(e.style===1&&l<260){e.speed=l<120?-48:0;if(t>e.cast){zones.push({x:p.x,y:p.y,r:52,end:t+1.35});e.cast=t+5}}
 if(e.style===2&&t%3<.5)e.speed*=2.6
 if(e.style===3){e.x+=C(t*6)*d*82;e.y+=S(t*6)*d*82}
 if(e.style===4&&t%4<1)e.hp=Math.min(e.max,e.hp+8*d)
}
function particles(){
 motes=motes.filter(o=>t-o.time<.38)
 for(let o of motes){let a=t-o.time;box(o.x+S(o.f)*a*4,o.y+4*a-10*a*a,o.z+C(o.f)*a*4,.14,.14,.14,o.c,a*9)}
}
chiefs.push('Młot','Księżyc','Hydra','Kruk','Tytan','Pustka','Feniks')

const T=THREE,renderer=new T.WebGLRenderer({canvas:world}),scene=new T.Scene(),cam=new T.PerspectiveCamera( sixty(),1,.1,95)
function sixty(){return cfg.fov+(innerWidth<innerHeight?13:0)}
scene.background=new T.Color(0xffcf99)
scene.fog=new T.Fog(0xffe6c6,21,76)
scene.add(new T.HemisphereLight(0xfffaff,0x8977ac,1.65))
const sun=new T.DirectionalLight(0xffe6ba,2)
sun.position.set(6,10,4);scene.add(sun)
const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),12000),obj=new T.Object3D(),ink=new T.Color()
blocks.frustumCulled=false;scene.add(blocks)
function box(x,y,z,a,b,c,color,angle=0){
if(blocks.count>=12000)return
obj.position.set(x,y,z);obj.scale.set(a,b,c);obj.rotation.y=angle;obj.updateMatrix()
blocks.setMatrixAt(blocks.count,obj.matrix);blocks.setColorAt(blocks.count++,ink.set(color))}
let yaw=0,pitch=.29,look=null,lx,ly,alt=0,vy=0
field.onpointerdown=e=>{if(mode==='run'){look=e.pointerId;field.setPointerCapture(look);lx=e.clientX;ly=e.clientY}}
field.onpointermove=e=>{if(e.pointerId===look){yaw-=(e.clientX-lx)*.007*cfg.sens/100;pitch=Math.max(.18,Math.min(1.05,pitch+(e.clientY-ly)*.005*cfg.sens/100));lx=e.clientX;ly=e.clientY}}
field.onlostpointercapture=()=>look=null
function leap(){if(mode==="run"&&p.jumps<2){p.jumps++;vy=10;chain=Math.min(chain+1,4);vx*=1.08;vz*=1.08;beep(350)}}
jump.onpointerdown=leap
onresize=()=>{w=field.width=innerWidth;h=field.height=innerHeight;cam.aspect=w/h;cam.fov=sixty();cam.updateProjectionMatrix();let k=resolution*Math.min(.85,(180+cfg.quality*120)/h,(340+cfg.quality*240)/w);renderer.setSize(Math.round(w*k),Math.round(h*k),false)}
const hill=(x,z)=>Math.max(surface(t||0),landHeight(x,z))
const landHeight=(x,z)=>-waterLevel(x,z)+(1.55+biome*.54)*S(x*.15+seed)*C(z*.14)+.82*S(z*.24)+.42*C(x*.37+z*.15)
const land=new T.PlaneGeometry(144,144,144,144)
land.rotateX(-Math.PI/2)
const tex=document.createElement('canvas');tex.width=tex.height=1024
let ctx=tex.getContext('2d')
for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){
let x=(i-512)*144/1024,z=(j-512)*144/1024,a=S(x*.6+z*.43)+C(z*.8)+S(x*2+z)+R()*2
ctx.fillStyle=Math.abs(x-3*S(z*.22))<1.6+R()*.48?['#cb9059','#e2ae68','#eabd72'][Math.floor(R()*3)]:['#468648','#589947','#70ab43','#8dbc46','#a6ca4e'][Math.min(4,Math.floor((a+3)*.65))]
ctx.fillRect(i,j,1,1)}
let map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter
let ground=new T.Mesh(land,new T.MeshLambertMaterial({map,flatShading:true}));scene.add(ground)
let ox,oz
function terrain(X,Z){
let a=Math.round(X/16)*16,b=Math.round(Z/16)*16
if(a===ox&&b===oz)return
ox=a;oz=b;ground.position.set(a,0,b)
let pos=land.attributes.position
for(let i=0;i<pos.count;i++)pos.setY(i,landHeight(pos.getX(i)+a,pos.getZ(i)+b))
pos.needsUpdate=true;map.offset.set(a/144,-b/144);map.wrapS=map.wrapT=T.RepeatWrapping
}
const sky=new T.Mesh(new T.SphereGeometry(86,32,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){vec3 n=normalize(v);vec3 c=mix(vec3(1.,.89,.65),vec3(.16,.62,.94),smoothstep(-.04,.47,n.y));if(distance(n,normalize(vec3(.39,.21,-1.)))<.085)c=vec3(1.,1.,.81);gl_FragColor=vec4(c,1.);}' }))
scene.add(sky)
let vx=0,vz=0,face=Math.PI,opened=new Set(),hits=[],boss=false,notice='',until=0
function woods(X,Z,u){
marks=[];terrain(X,Z);sky.position.copy(cam.position)
for(let i=Math.floor(X/5)-12;i<=Math.floor(X/5)+12;i++)
for(let j=Math.floor(Z/5)-12;j<=Math.floor(Z/5)+12;j++){
let f=Math.abs(S(i*74+j*139+seed)*41371),r=f%1,x=i*5+S(f)*2,z=j*5+C(f)*2,l=D(x-X,z-Z),y=hill(x,z)
if(p?.underground||l>42+cfg.quality*6||hill(x,z)<-4)continue
if(p&&Math.abs(i%5)===2&&j%5===0)site(x,z,'s'+i+','+j,Math.floor(r*3),X,Z)
let near=l<8&&(x-X)*S(yaw)+(z-Z)*C(yaw)>0
if(r<[.19,.08,.15,.1][biome]&&Math.abs(x-3*S(z*.22))>3&&!near&&l>1.3){
let k=.72+f%0.65
box(x,y+1,z,.59,3.8,.59,0x62382b)
for(let n=0;n<6;n++){let a=(3.6-n*.55)*k
box(x,y+1.9*k+n*.74*k,z,a,1.18*k,a,biome===2&&n>1?0xe0f3ff:biome===3?0x802d32:biome===1?0xb98542:[0x124837,0x166348,0x187852,0x269453,0x54a946,0x93c34b][n],f)}
for(let n=0;n<5;n++)box(x-n*.55,hill(x-n*.55,z)+.055,z,1,.085,1.4,0x396636)
}
if(l<10+cfg.quality*5)for(let n=0;n<6;n++){let a=x+S(f+n)*2,b=z+C(f*n+1)*2,h=hill(a,b)
if(Math.abs(a-3*S(b*.22))>2){box(a+.1*S((t||0)*5+a)/(1+D(a-X,b-Z)),h+.13,b,.09,.38,.09,0x498233);if(r>.6)box(a,h+.37,b,.21,.17,.22,n%2?0xffdb32:0xfffbea)}}
if(i%6===0&&Math.abs(j%6)===3&&!near){
let a=i*5,b=j*5,h=hill(a,b),seal="gate"+i+","+j
if(!opened.has(seal)){
box(a,h+1.3+.22*S(u*3),b,.62,.62,.62,0x27fff6,u)
if(mode==="run"&&D(X-a,Z-b)<1.9){opened.add(seal);p.hp=p.max;p.boost=12;notice="Kapliczka • zdrowie i furia";until=t+3}}
for(let n of [-1,1]){for(let m=0;m<6;m++)box(a+n*3,h+m,b,1.46,1,1.6,m%2?0x736481:0x867997)
box(a+n*3,h+5,b,2,1,2,0xb6a6a4);box(a+n*3,h+3,b+.84,.42,2,.1,0x42ffed)}
box(a,h+6,b,8.6,1.25,2,0x645673);box(a,h+6.78,b,9,.34,2.4,0x749637)
box(a,h+5.25,b,1.1,1.7,2.25,0xe9aa43)}
if(i%4===0&&j%4===0){
let a=i*5+2,b=j*5-6,h=hill(a,b),key=i+','+j
if(!opened.has(key)){let rarity=Math.floor((Math.abs(S(i*71+j*23+seed)*837)%1)**2*5),gem=parseInt(colors[rarity].slice(1),16);marks.push([a-X,b-Z,gem]);
box(a,h+.45,b,1.5,.9,1,0xad4820);box(a,h+.94,b,1.55,.19,1.08,0xffbc28)
for(let n of [-1,1])box(a+n*.5,h+.5,b,.13,1.04,1.1,0xffcf46)
box(a,h+.6,b+.55,.29,.34,.1,0xffef76);box(a,h+1.72+.2*S(u*4),b,.34,.34,.34,gem,u*2)
if(mode==='run'&&D(X-a,Z-b)<1.65){opened.add(key);if(rarity>=3&&record.gold>=5){panel("SKARB",tiers[rarity],'<button onclick="record.gold-=5;treasure('+rarity+');save();play()">5 zł</button> <button onclick="treasure(0);play()">Zwykły</button>')}else treasure(rarity);until=t+3}}
}}
for(let i=0;i<32;i++){let a=i*2.4,x=X+S(a)*54,z=Z+C(a)*54,h=8+6*S(i*31)
for(let n=0;n<5;n++)box(x,h*n/5-2,z,15-n*2.8,h*.5,14-n*2.5,n===4?0xffead5:0x625e91,i)
box(x,15+S(i)*4,z,10,1,4,0xfff8ed)}
}
function draw(){
blocks.count=0
let X=(p?.x||0)/22,Z=(p?.y||0)/22,u=t||0
camY+=(hill(X,Z)+1.85+alt*.45-camY)*.32;cam.position.set(X+S(yaw)*7*C(pitch),camY+7*S(pitch),Z+C(yaw)*7*C(pitch))
cam.lookAt(X+shake*S(u*105),camY,Z);cam.updateMatrixWorld()
woods(X,Z,u);weather(X,Z,u);lighting(X,Z)
function body(x,z,y,size,col,angle,bad){
let base=hill(x,z);y+=base;if(bad&&D(x-X,z-Z)>(en.length>100?10:19)){box(x,y+size,z,size,1.7*size,size,col,angle);return}for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
let a=x+i*size*.26,b=z+j*size*.22
box(a,hill(a,b)+.07,b,size*.29,.04,size*.25,0x395330)}
function part(a,b,c,L,H,W,k){box(x+size*(a*C(angle)+c*S(angle)),y+b*size,z+size*(c*C(angle)-a*S(angle)),L*size,H*size,W*size,k,angle)}
for(let n of [-1,1]){
if(bad||!p||p.burst>0)part(.21*n,.24+.14*n*S(u*17)*(bad?1:Math.min(1,D(vx,vz)/100)),0,.28,.45,.38,0x302339)
part(.44*n,1.83,0,.2,.44,.28,bad?0xffdda2:col)}
part(0,.7,0,.79,.78,.62,col)
part(0,1.37,0,1.06,.87,.91,col)
part(0,1.34,.46,.91,.53,.06,0x1c1730)
for(let n of [-1,1])part(n*.22,1.37,.51,.13,.21,.05,bad?0xff5348:0xfffbaa)
if(!bad){
if(hero%3===1)for(let k of [-1,1])part(k*.57,2,0,.15,.86,.17,0x964828)
if(hero%3===2)part(0,1.91,0,.62,.48,.68,col)
if(hero>=3)part(0,2.1,0,.28,.32,.28,0xffed78)
part(-.6,.8+.22*S(u*9),0,.28,.61,.32,col);part(.6,1+.22*C(u*12),0,.28,.61,.32,col);
for(let i=0;i<5;i++)part(.15*S(u*8+i),1-i*.09,-.55-i*.18,.34,.14,.24,i===4?0xffbe28:0xd32624)
part(0,.63,-.43,.74,.64,.2,0x372748);part(0,1.77,0,1.16,.19,1.04,0xffdb77)
part(0,1.43,-.46,.25,.25,.05,0xffef99)
part(0,.96,0,1,.2,1,0xff5535);part(.23,.66,-.52,.32,.6,.14,0xb32a36);part(.65,.97+.25*Math.min(1,(fire||0)*3),0,.1,1.85,.1,0x542e31);part(.65,1.96+.25*Math.min(1,(fire||0)*3),0,.3,.36,.3,0xffed91)}}
if(!p){let a=performance.now()/900;body(-cam.aspect*2.35,0,.05*S(a*2),1.55,heroes[hero][1],.42*S(a),false)}
if(p){
fallen=fallen.filter(o=>t-o.time<.32)
for(let o of fallen)body(o.x/22,o.y/22,0,Math.max(.02,1-(t-o.time)*3.1),0x782847,t*11,true)
particles();effects();for(let e of en)body(e.x/22,e.y/22,e.style===3?1+.3*S(t*7):0,e.r/14,e.flash>t?0xffffff:e.cold>t?0x63dcff:e.king?[0xca4125,0x3377aa,0x451852][e.k%3]:e.elite?0xff9128:[0x873776,0xef643d,0x574195][e.type],Math.atan2(p.x-e.x,p.y-e.y),true)
for(let o of loot){if(dist(o)>720)continue;let a=o.type?.58:.32;box(o.x/22,hill(o.x/22,o.y/22)+.47+.14*S(u*5+o.x),o.y/22,a,a,a,[0x26ffed,0xff3645,0xffdb28,0xdb66ff][o.type],u*3)}
for(let s of shots)box(s.x/22,hill(s.x/22,s.y/22)+1,s.y/22,.27,.27,.65,0xffed85,Math.PI/2-s.a)
body(X,Z,alt,p.burst>0?.68:1,p.inv>0?0xffffff:([null,0x55ffdc,0xff5588,0xffd236][legacy.skin]||heroes[hero][1]),face,false)}
blocks.instanceMatrix.needsUpdate=true;blocks.instanceColor.needsUpdate=true;renderer.render(scene,cam)
}
function label(x,y,s,c,size=16){s=tr(String(s));g.fillStyle=c;g.font='bold '+size+'px monospace';g.textAlign='center';g.fillText(s,x,y)}
function frame(now){
let d=Math.min(.033,(now-last)/1000);last=now
adjust(now);if(freeze>0){freeze-=d;frame.last=now;requestAnimationFrame(frame);return}if(mode==='run'){if(keys.Space&&!alt)leap();let left=Math.min(.12,(now-(frame.last||now))/1000);while(left>0&&mode==='run'){let slice=Math.min(.024,left);step(slice);left-=slice}}else if(!p)yaw=.06*S(now*.00018)
frame.last=now;draw();g.clearRect(0,0,w,h)
if(mode==='run'){radar();
g.shadowColor='#210f24';g.shadowBlur=3
for(let o of hits){let v=new T.Vector3(o.x/22,hill(o.x/22,o.y/22)+2+3*(t-o.time),o.y/22).project(cam);if(Math.abs(v.z)<1)label((1+v.x)*w/2,(1-v.y)*h/2,o.num+(o.critical?'!':''),o.critical?'#ff8b38':'#fff484',o.critical?29:20)}
if(zones.some(o=>dist(o)<o.r))label(w/2,h*.33,'SKOCZ LUB UCIEKAJ','#fffda2',18)
if(t<p.alertEnd)label(w/2,83,p.alert,"#ffe385",16);else if(t<p.waveMsg)label(w/2,83,cfg.en?"HORDE":"HORDA","#ffbe65",17);else if(t<until)label(w/2,92,notice,'#fff081',Math.min(18,w/(notice.length+1)))
for(let e of en){let a=Math.atan2(e.x-p.x,e.y-p.y)-yaw
if(dist(e)<170&&C(a)>0)label(w/2+S(a)*72,h*.58+C(a)*62,'◆','#ff5252',12)}
g.fillStyle='#061320';g.fillRect(10,10,146,52)
for(let i=0;i<2;i++){g.fillStyle=i?'#52eaca':'#fa667c';g.fillRect(16,16+i*23,134*(i?p.xp/(p.lv+3):Math.max(0,p.hp)/p.max),18)}
label(83,30,Math.ceil(p.hp)+' / '+p.max,'white',12);label(83,53,'POZ. '+p.lv+'   '+p.xp+'/'+(p.lv+3),'white',12)
let chief=en.find(e=>e.king)
if(chief){g.fillStyle='#280f28';g.fillRect(w/2-105,104,210,19);g.fillStyle='#b52947';g.fillRect(w/2-105,104,210*chief.hp/chief.max,19);label(w/2,119,chiefs[chief.k]+' '+chief.hp,'white',14)}
let sec=Math.max(0,Math.ceil(endless?t:180-t));label(w/2+30,32,Math.floor(sec/60)+'∶'+String(sec%60).padStart(2,'0'),'#ffdc84',21);label(w/2+30,54,'☠ '+kills+(p.boost>0?' ⚡':''),'white',14)
dash.textContent=p.cd>0?p.cd.toFixed(1):tr('ŚLIZG')}
requestAnimationFrame(frame)}

let resolution=1,frames=0,since=0
function adjust(now){
 if(!since)since=now
 if(++frames>45){
 let fps=frames*1000/(now-since),r=resolution
 if(fps<34)resolution=Math.max(.56,resolution-.1)
 if(fps>56)resolution=Math.min(1,resolution+.05)
 if(resolution!==r)onresize()
 frames=0;since=now}
}
const bones=new T.Group(),limbs=[]
scene.add(bones)
for(let i=0;i<4;i++){
 let joint=new T.Bone(),mesh=new T.Mesh(new T.BoxGeometry(.265,.55,.31),new T.MeshLambertMaterial())
 mesh.position.y=-.23;joint.add(mesh);bones.add(joint);limbs.push(joint)
}
const sea=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshPhongMaterial({color:0x249dcc,transparent:true,opacity:.83}))
sea.rotation.x=-Math.PI/2;scene.add(sea)
const shine=new T.PointLight(0xffbf55,4,5);scene.add(shine)
function weather(X,Z,u){
 let move=p?Math.min(1,D(vx,vz)/130):.2
 bones.visible=!!p&&p.burst<=0
 bones.position.set(X,hill(X,Z)+alt,Z);bones.rotation.y=face
 limbs.forEach((b,i)=>{let n=i%2?1:-1;b.position.set(n*(i<2?.22:.54),i<2?.48:1.04,0)
 b.rotation.x=(i<2?1:-1)*n*(alt?.7:S(u*16)*move*.86)+(i===3?Math.max(0,fire||0)*2:0)
 b.children[0].material.color.set(i<2?0x312741:heroes[hero][1])})
 sea.position.set(X,surface(u),Z)
 sea.material.color.set(biome===3?0xff5322:0x209bc1)
 shine.position.set(X,1.9+hill(X,Z)+alt,Z)
 sun.position.set(6*C(u*.06),10,6*S(u*.06))
 if(!p)return
 landmarks(X,Z);wake(X,Z,u)
 if(biome>0||S(u*.19)>.32)for(let i=0;i<50*cfg.quality;i++){
 let a=X+12*S(i*12.7)+C(u+i),z=Z+12*C(i*91),h=10-(i*7.7+u*(biome===2?2:9))%10
 box(a,h+hill(X,Z),z,.055,biome===0?.45:.08,.06,[0x97beff,0xffac41,0xffffff,0xff6623][biome])}
 dungeon(X,Z);arsenal(X,Z,u)

}
function waterLevel(x,z){return Math.max(0,D(Math.sin(x*.038),Math.sin(z*.038))-.76)*20}
function surface(u){return -4.2+.09*S(u*2)}
function wake(X,Z,u){
 if(!p||alt>.12||landHeight(X,Z)>surface(u))return
 for(let i=0;i<16;i++){
  let a=i*Math.PI/8,r=.55+(u*1.65)%1
  box(X+r*C(a),surface(u)+.045,Z+r*S(a),.16,.045,.16,biome===3?0xffdc55:0xc2ffff,a)
 }
}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===field&&mode==='run'){yaw-=e.movementX*.003*cfg.sens/100;pitch=Math.max(.12,Math.min(1.13,pitch+e.movementY*.003*cfg.sens/100))}})
field.addEventListener('click',e=>{if(mode==='run'&&e.pointerType==='mouse')field.requestPointerLock?.()?.catch(()=>{})})
function palette(){
 scene.fog.far=76
 ground.material.color.set([0xffffff,0xffcb82,0xdfffff,0xff6844][biome])
 scene.fog.color.set([0xffe6c6,0xffcf84,0xd7e9ff,0xd96348][biome])
 sun.color.set([0xffe6ba,0xffdb94,0xaccaff,0xff7252][biome])
}
function dungeon(X,Z){
 if(!p?.underground)return
 for(let x=Math.floor(X/4)-6;x<=Math.floor(X/4)+6;x++)
 for(let z=Math.floor(Z/4)-6;z<=Math.floor(Z/4)+6;z++){
 let a=x*4,b=z*4,h=hill(a,b)
 box(a,h+10,b,4.2,3,4.2,0x21182e)
 if((x+z)%4===0&&D(X-a,Z-b)>6){
 box(a,h+4,b,1.25,10,1.25,0x362e4a)
 box(a,h+2,b,1.43,.34,1.43,0xc546ff)}
 }
}
function arsenal(X,Z,u){
 let i=0
 for(let [,name] of arms){
 let rank=p.items[name];if(!rank)continue
 let n=arms.findIndex(o=>o[1]===name),a=u*(1.3+n*.035)+i++*2.4
 let x=X+1.35*S(a),z=Z+1.35*C(a),y=hill(X,Z)+alt+1.4+.22*S(a*2)
 let c=colors[n%5],size=rank>=3?1.5:1
 box(x,y,z,.09,size*.72,.09,0x57293a,a)
 for(let j=0;j<=n%5;j++){
 let q=a+j*.7,r=(1+Math.floor(n/5))*.052
 box(x+r*C(q),y+.24+.06*j,z+r*S(q),size*.16,.18+n%6*.05,.15,c,q)}
 if(rank>=3)box(x,y+.76,z,.15,.15,.15,0xffdb21,u*6)
 }
}
const halo=document.createElement('canvas')
halo.width=halo.height=64
const paint=halo.getContext('2d'),fade=paint.createRadialGradient(32,32,1,32,32,31)
fade.addColorStop(0,'#fffa');fade.addColorStop(.4,'#ffe04738');fade.addColorStop(1,'#ff900000')
paint.fillStyle=fade;paint.fillRect(0,0,64,64)
const aura=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(halo),blending:T.AdditiveBlending,depthWrite:false}))
scene.add(aura)
function lighting(X,Z){
 aura.visible=!!p;aura.position.copy(shine.position);aura.scale.setScalar(1.7+.35*S((t||0)*6))
 const shadows=cfg.quality===3
 renderer.shadowMap.enabled=shadows
 sun.castShadow=ground.receiveShadow=blocks.castShadow=shadows
 if(shadows){
 sun.position.x+=X;sun.position.z+=Z;sun.target.position.set(X,0,Z)
 if(!sun.target.parent)scene.add(sun.target)
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,far:45})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.001
 }
}

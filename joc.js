const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(61,1,.04,130),R=new T.WebGLRenderer({antialias:true,alpha:true}),pi=Math.PI,{sin,cos}=Math;
document.body.append(R.domElement);
const loader=new T.TextureLoader()
let high=!matchMedia('(pointer:coarse)').matches
S.fog=new T.FogExp2(0xffe6c6,.010)
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.04
let sky=loader.load('art/sky.webp',m=>{m.mapping=T.EquirectangularReflectionMapping;m.colorSpace=T.SRGBColorSpace;S.background=m;S.backgroundIntensity=1.08})
new RGBELoader().load('art/light.hdr',m=>{m.mapping=T.EquirectangularReflectionMapping;S.environment=m})
S.add(new T.HemisphereLight(0xc8ddff,0xfac798,.86))
let sun=new T.DirectionalLight(0xffdfbf,4.1);sun.position.set(-32,26,19);S.add(sun)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-31,right:31,top:31,bottom:-31,near:.1,far:100});sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
function resize(){C.aspect=innerWidth/innerHeight;C.fov=C.aspect<.8?76:65;C.updateProjectionMatrix();R.setPixelRatio(Math.min(high?1.5:1,devicePixelRatio));R.setSize(innerWidth,innerHeight)}
function mode(){R.shadowMap.needsUpdate=true;let n=Math.min(R.capabilities.maxTextureSize,high?4096:1536);sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}quality.textContent=high?'ALTA':'FLUIDA';resize()}
quality.onclick=()=>{high=!high;mode()};onresize=resize;mode()
function surface(name,u,v,tint=0xffffff,depth=.7){
function map(s){let m=loader.load('art/'+name+'_'+s+'.webp');m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(u,v);m.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(s==='diff')m.colorSpace=T.SRGBColorSpace;return m}
return new T.MeshStandardMaterial({map:map('diff'),normalMap:map('nor_gl'),normalScale:new T.Vector2(depth,depth),roughnessMap:name==='white_sandstone_bricks'?null:map('rough'),roughness:name==='white_sandstone_bricks'?0.88:1,color:tint,envMapIntensity:.35})}
let seed=123,rand=()=> (seed=seed*16807%2147483647)/2147483647;
const mats={},cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,18,12),world=new T.Group;S.add(world)
function group(p,x,y,z){let a=new T.Group;p.add(a);a.position.set(x,y,z);return a}
function obj(p,g,c,x,y,z,w=1,h=1,d=1){let a=new T.Mesh(g,c.isMaterial?c:mats[c]??=new T.MeshLambertMaterial({color:c}));a.scale.set(w,h,d);a.position.set(x,y,z);a.castShadow=p!==S;a.receiveShadow=true;p.add(a);return a}
const box=(p,c,...v)=>obj(p,cube,c,...v),ball=(p,c,...v)=>obj(p,sphere,c,...v),pole=(p,c,x,y,z,r,h,t=r,n=12)=>obj(p,new T.CylinderGeometry(t,r,h,n),c,x,y,z);
let floor=box(S,surface('rectangular_paving',19,19,0xfff0ec,1.15),0,-.1,0,90,.2,90);floor.castShadow=false;floor.material.color.setRGB(1.76,1.51,1.47)
const cream=surface('sandstone_blocks_04',1,1,0xfff3e4),trim=surface('sandstone_blocks_04',1,1,0xc1ada0),dark=0x242634,wood=new T.MeshStandardMaterial({color:0x542e1b,roughness:.72}),stone=surface('white_sandstone_bricks',4,4,0xffe7d2),church=group(world,0,0,-18)
let tower=surface('white_sandstone_bricks',1.45,5.7,0xffead5),bark=surface('grey_plaster',1,2,0x977659),stucco=surface('grey_plaster',1,1)
let leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=128
let lk=leafCanvas.getContext('2d')
for(let i=0;i<165;i++){let a=rand()*6.28,r=Math.sqrt(rand())*53;lk.fillStyle=['#a4ae49','#52763b','#3e622c','#879a39'][i%4];lk.beginPath();lk.ellipse(64+cos(a)*r,64+sin(a)*r,4,9,rand()*3,0,pi*2);lk.fill()}
let leaves=new T.MeshLambertMaterial({map:new T.CanvasTexture(leafCanvas),alphaTest:.49,side:T.DoubleSide});leaves.map.onUpdate=()=>{R.shadowMap.needsUpdate=true};leaves.map.colorSpace=T.SRGBColorSpace
const twig=new T.PlaneGeometry()
function disk(p,c,x,y,z,r){pole(p,c,x,y,z,r,.09,r,40).rotation.x=pi/2}
function arch(p,x,y,z,r,h,c){box(p,c,x,y+h/2,z,2*r,h,.09);disk(p,c,x,y+h,z,r)}
const pale=stone.clone();pale.color.setRGB(1.48,1.42,1.35)
box(church,pale,0,6.65,-9,21,13.3,18)
for(let i=-16;i<=16;i++){let h=3.48-Math.abs(i)*.206;box(church,cream,i*.31,13.3+h/2,-.16,.32,h,.4)}
function rose(x,y,z,r){
let a=group(church,x,y,z);a.scale.setScalar(r)
disk(a,trim,0,0,.03,1.08);disk(a,dark,0,0,.095,.98)
for(let [n,d,h] of [[8,.648,.255],[1,0,.253],[1,0,1]]){
for(let i=0;i<n;i++){let t=i*2*pi/n;obj(a,new T.TorusGeometry(h,.046,6,32),cream,sin(t)*d,cos(t)*d,.155)}}
}
rose(0,9,.03,2.38)
for(let i=-2;i<=2;i++)arch(church,i*.94,14.18-Math.abs(i)*.63,.13,.166,1.03,dark)
for(let s of [-1,1]){
box(church,cream,s*2.7,15.23,.22,6.54,.22,.33).rotation.z=-s*.588
let x=5.64*s,a=group(church,x,0,.55)
box(a,pale,0,6.72,-1.7,4.14,13.44,4)
for(let j of [-1,1]){box(a,cream,j*1.98,7,.34,.22,14,.39);arch(a,j*.43,6,.45,.345,3.54,dark);box(a,cream,j*.45,10,.5,1.52,.17,.23).rotation.z=-j*.85}
rose(x,3.32,1,.98)
for(let j=0;j<20;j++)box(church,cream,s*10.34,.34+j*.665,.12,.43,.58,.42)
for(let [y,h,r,t,c] of [[17.1,8.2,2.04,2.04,cream],[21.2,.35,2.27,2.27,trim],[23.25,4,2,2,cream],[25.3,.24,2.23,2.23,cream],[26.54,2.42,1.13,1.13,cream],[27.83,.21,1.31,1.31,trim],[28.24,.66,1.23,.13,dark]])pole(a,c,0,y,-1.6,r,h,t,8).rotation.y=pi/8
for(let j=0;j<8;j++){let g=group(a,0,0,-1.6);g.rotation.y=j*pi/4;arch(g,0,21.46,1.87,.57,2.63,dark);arch(g,0,25.54,1.06,.31,1.58,dark)}
disk(a,dark,0,13,.44,.47)
box(a,dark,0,29,-1.6,.062,1.5,.062);box(a,dark,0,29.24,-1.6,.75,.062,.062)
for(let q of [1.73,1.93,2.13])pole(church,cream,q*s,1.95,.36,.1,3.84)
for(let i=0;i<5;i++)box(church,dark,s*.72,1.06+i*.57,.53,1.34,.044,.05)
}
for(let j=4;j>=0;j--)arch(church,0,.12,.44-j*.068,1.42+j*.19,3.27,[wood,trim,cream,trim,cream][j])
box(church,dark,0,2,.56,.045,4,.065)
box(church,cream,0,17.42,0,.19,1.71,.2);box(church,cream,0,17.62,0,1.04,.19,.2)
for(let i=0;i<3;i++)box(church,cream,0,.067+.122*i,1.48-i*.35,5.55,.14,1)
for(let z=-15;z<19;z+=4.4)box(world,trim,0,.002,z,28,.009,.123)
let glass=new T.MeshStandardMaterial({color:0x7690a1,roughness:.19,metalness:.61,envMapIntensity:1.6})
let bulb=new T.MeshBasicMaterial({color:0xffe6a3,toneMapped:false})
let flowers=[0xc52c3b,0xf17b61,0xaf2350]
function planter(a,x,y){
box(a,0x9e573d,x,y,.81,1.3,.24,.31)
for(let i=0;i<11;i++){
let f=x+rand()*1.14-.57
obj(a,new T.IcosahedronGeometry(.143),0x54622c,f,y+.16,.83)
obj(a,new T.IcosahedronGeometry(.073),flowers[i%3],f,y+.235+rand()*.1,.93)
}}
for(let i=0;i<530;i++){
let x=(i%2?1:-1)*(6+rand()*10),z=rand()*35-17
let l=obj(world,new T.OctahedronGeometry(1),[0x965928,0xad7e39,0x987436][i%3],x,.012,z,.036,.009,.083);l.rotation.y=rand()*pi
}

const obstacles=[]
const tar=surface('grey_plaster',5,9,0x646976,.3)
for(let s of [-1,1]){
box(world,tar,17*s,.004,0,5.4,.013,46)
for(let i=0;i<9;i++)box(world,0xeee8da,10*s,.028,17.15+i*.51,3.24,.014,.28)
}
box(world,tar,0,.009,19.5,39,.019,5.6)
for(let x of [-13,-7,-3,3,7,13]){
pole(world,0x66544a,x,.33,15.93,.36,.66,.55)
pole(world,0x897165,x,.65,15.93,.56,.09,.57,24)
pole(world,0x362821,x,.699,15.93,.5,.012,.5,24)
for(let i=0;i<62;i++){
 let a=i*2.4,r=Math.sqrt(i/62),h=.44-.24*r*r+.09*sin(i)
 let sprig=obj(world,twig,leaves,x+.43*r*sin(a),.73+h*.54,15.93+.43*r*cos(a),.32,h+.21,1)
 sprig.rotation.set(0,a,-.12,'YXZ');sprig.rotateX(r*.87)
}
obstacles.push([x,15.93,.75,.75])}
let dial=group(world,0,0,12.1)
for(let i=-6;i<=6;i++){let a=i*pi/12;box(dial,0xffeed4,sin(a)*4,.011,-cos(a)*4,.27,.021,.76).rotation.y=-a}
let style=new T.Shape();style.moveTo(0,0);style.lineTo(1.51,0);style.lineTo(2.94,3.43);style.closePath()
obj(dial,new T.ExtrudeGeometry(style,{depth:.115,bevelEnabled:false}),0x713a2a,0,0,1).rotation.y=pi/2
obstacles.push([0,11.38,.47,1.21])
for(let z of [-14,-1,10]){
let palm=group(world,-13,0,z);obstacles.push([-13,z,.58,.58])
pole(palm,bark,0,3.45,0,.28,6.9,.21)
for(let i=0;i<21;i++){
let a=group(palm,0,6.8,0);a.rotation.y=i*2.4
let rise=.6+rand()*2.5
for(let j=0;j<17;j++){let k=j/17,y=rise*k-2.2*k*k
let f=group(a,k*3,y,0);f.rotation.z=Math.atan((rise-4.4*k)/3)
box(f,0x5c6e2d,0,0,0,.23,.041,.046)
for(let s of [-1,1]){let l=.11+.62*sin(k*pi);let blade=box(f,[0x597330,0x425c29,0x838b3d][i%3],.09,-.105,s*l*.39,.112,.027,l);blade.rotation.x=s*.38;blade.rotation.y=s*.48}
}}}
for(let j=0;j<4;j++){
let side=group(world,0,0,0);side.rotation.y=j*pi/2
for(let i=-4;i<=4;i++){
if(!j&&Math.abs(i)<3)continue
let a=group(side,i*6,0,-23),h=6+Math.floor(rand()*3)*2.6
let wall=stucco.clone();wall.color.set([0xffd69f,0xe49d73,0xffefda,0xe9b870,0xc97961][Math.floor(rand()*5)]);wall.color.multiplyScalar(1.7);box(a,wall,0,h/2,-3,6,h,6)
box(a,trim,0,.19,.04,5.98,.38,.14)
pole(a,0x695e55,2.77,h/2,.22,.05,h)
box(a,cream,0,h-.23,.06,6,.16,.34)
box(a,0xb95738,0,h,-3,6.2,.36,6.5)
box(a,cream,0,3,0,6,.22,.35)
arch(a,0,0,.1,1,1.8,wood)
for(let x of [-1.76,1.76])for(let y=1.5;y<h-.7;y+=2.7){
box(a,cream,x,y,.08,1.44,2,.15);box(a,glass,x,y,.17,1.2,1.8,.12)
box(a,wood,x,y,.245,.046,1.81,.035)
box(a,wood,x,y+.31,.245,1.2,.055,.034)
box(a,trim,x,y-.95,.17,1.57,.1,.38)
for(let s of [-1,1])box(a,[0x39544b,0x59483c,0x3e515e][Math.abs(i)%3],x+s*.84,y,.23,.44,1.8,.14)
if(y>2){if(rand()<.24)planter(a,x,y-.75);box(a,cream,x,y-.95,.45,2,.13,.95);box(a,dark,x,y-.16,.9,2,.08,.08);for(let n=-4;n<=4;n++)box(a,dark,x+n*.23,y-.55,.9,.038,.8,.038)}
}
if(rand()<.4){box(a,0xffca38,1.75,3.54,1,1.36,1.28,.04);for(let n=-1.5;n<=1.5;n++)box(a,0xcf2227,1.75+n*.3,3.54,1.03,.15,1.28,.03)}
}}
for(let [x,z] of [[-13,-7],[-13,5],[13,-13],[13,-6],[13,3],[13,9]]){
let s=Math.sign(x),a=group(world,x,0,z);a.scale.setScalar(.71);obstacles.push([x,z,.56,.56],[s*12,z,.63,1.72],[s*13,z+2.6,.36,.36])
pole(a,bark,0,2,0,.29,4,.125)
for(let i=0;i<9;i++){
let f=group(a,0,2.4+rand(),0);f.rotation.y=i*2.39
pole(f,bark,.73,.9,0,.126,2.55,.04,7).rotation.z=-.66
for(let j=0;j<39;j++){
let l=obj(f,twig,leaves,1.5+rand()*2-1,1.65+rand()*2.4,rand()*2.5-1.25,1.24,1.24,1)
l.rotation.set(rand()*pi,rand()*pi,rand()*pi)
}}
let b=group(world,s*12,0,z)
for(let j=-2;j<=2;j++)box(b,0x995031,j*.14,.52,0,.125,.11,2.9)
for(let j=0;j<3;j++)box(b,0x995031,s*.34,.7+j*.16,0,.11,.14,2.9)
for(let j of [-1,1])box(b,dark,0,.25,j,.5,.5,.13)
let l=group(world,s*13,0,z+2.6);pole(l,dark,0,.33,0,.195,.66,.146);pole(l,dark,0,3.65,0,.22,.11,.25);for(let n=0;n<4;n++){let q=n*pi/2;pole(l,dark,.24*sin(q),4,.24*cos(q),.028,.7,.027)}pole(l,dark,0,1.85,0,.11,3.7,.06);pole(l,bulb,0,4,0,.22,.66,.34,4);pole(l,dark,0,4.48,0,.49,.33,.06,4)
}
// Agrupa la geometria estàtica per material per reduir les crides de dibuix.
world.updateMatrixWorld(true)
let batches=new Map
world.traverse(o=>{if(!o.isMesh)return;let a=batches.get(o.material)||[[],[],[]];batches.set(o.material,a);let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();['position','normal','uv'].forEach((k,i)=>a[i].push(...g.attributes[k].array))})
S.remove(world)
for(let [m,a] of batches){let g=new T.BufferGeometry;['position','normal','uv'].forEach((k,i)=>g.setAttribute(k,new T.Float32BufferAttribute(a[i],i===2?2:3)));let mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=true;S.add(mesh)}batches.clear()
let hero=group(S,-1.35,0,15),body=group(hero,0,0,0),black=0x14151a,skin=0xd58b61,red=0xe4142a,limbs=[]
let jersey=surface('cotton_jersey',3,2,0xffffff,.5);jersey.map=null;jersey.color.set(0x22232a)
let hat=jersey.clone();hat.color.set(0xdf0a18)
let pants=jersey.clone();pants.color.set(0x383a41)
function cloth(p,m,rings,depth=1){
let g=new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),36),v=g.attributes.position
for(let i=0;i<v.count;i++){let x=v.getX(i),y=v.getY(i),z=v.getZ(i),w=1+.022*sin(26*x+11*y)+.015*cos(36*y+15*z);v.setXYZ(i,x*w,y,z*w*depth)}
g.computeVertexNormals();return obj(p,g,m,0,0,0)}
cloth(body,jersey,[[.001,.79],[.197,.79],[.205,.87],[.23,.89],[.225,.91],[.24,.94],[.213,1.04],[.218,1.14],[.25,1.32],[.225,1.39],[.1,1.47],[0,1.47]],.77)
ball(body,jersey,0,1.332,.115,.213,.16,.122).rotation.x=.4
for(let j=0;j<3;j++){let ring=obj(body,new T.TorusGeometry(.164+j*.009,.033,9,38),jersey,0,1.435-j*.023,.055);ring.rotation.x=1.27-j*.11}
ball(body,skin,0,1.603,0,.148,.183,.16)
ball(body,0x362017,0,1.65,.029,.163,.164,.16)
for(let i=0;i<36;i++){let a=i*2*pi/36;ball(body,i%3?0x321f17:0x492c1d,.143*sin(a),1.654+rand()*.028,.146*cos(a)+.025,.032,.048+rand()*.034,.043).rotation.z=.34}
ball(body,jersey,0,1.519,-.026,.155,.105,.167)
cloth(body,jersey,[[.13,1.431],[.149,1.46],[.14,1.5],[.157,1.54],[.153,1.575]],1.07)
pole(body,jersey,0,1.744,0,.181,.079,.18,40).scale.z=1.08
let cap=cloth(body,hat,[[.17,1.775],[.178,1.797],[.191,1.808],[.184,1.827],[.182,1.868],[.165,1.91],[.137,1.941],[.08,1.959],[0,1.972]],1.1)
ball(body,hat,.128,1.886,.059,.161,.094,.156).rotation.z=-.42
ball(body,hat,.217,1.824,.092,.084,.116,.116).rotation.z=.44
for(let s of [-1,1]){
ball(body,0xeee3d7,s*.055,1.629,-.147,.036,.014,.012);ball(body,0x281a14,s*.052,1.628,-.157,.013,.014,.008)
box(body,0x2a1812,s*.06,1.653,-.144,.071,.014,.018).rotation.z=s*.16
let leg=group(hero,s*.105,.865,0),knee=group(leg,0,-.415,0),arm=group(body,s*.241,1.332,0);let elbow=group(arm,0,-.294,0);limbs.push([leg,arm,s,knee,elbow])
cloth(knee,pants,[[.073,-.358],[.08,-.29],[.082,-.265],[.075,-.24],[.084,-.225],[.075,-.075],[.088,0],[.075,.045],[0,.065]],1.12);cloth(leg,pants,[[0,-.475],[.085,-.433],[.082,-.38],[.102,-.14],[.109,-.02],[.096,.037],[0,.06]],1.12)
ball(knee,black,0,-.351,-.042,.092,.083,.15);ball(knee,0xcbc8bf,0,-.412,-.046,.094,.036,.158)
for(let j=0;j<4;j++)box(knee,0x545158,0,-.283-j*.009,-.092-j*.017,.094,.007,.009)
cloth(arm,jersey,[[0,-.36],[.07,-.32],[.084,-.29],[.079,-.26],[.09,-.23],[.086,-.19],[.094,-.08],[.096,0],[.083,.047],[.05,.081],[0,.093]],1.07)
cloth(elbow,jersey,[[.001,-.278],[.058,-.278],[.061,-.22],[.078,-.209],[.073,-.19],[.085,-.157],[.078,-.11],[.087,-.048],[.083,.012],[0,.063]],1.08)
ball(elbow,skin,0,-.32,0,.046,.086,.055);ball(elbow,skin,-s*.034,-.302,-.04,.024,.044,.022)
pole(body,0x898581,s*.079,1.33,-.19,.004,.15)
}
for(let i=-1.5;i<2;i++)pole(body,0xffffff,i*.059,1.21,-.19,.021,.229,.003,5).rotation.z=-.39
// Merge rigid pieces in the local coordinates of each joint.
function pack(joint){
 const bins=new Map()
 for(const o of [...joint.children]){
  if(!o.isMesh){pack(o);continue}
  const arrays=bins.get(o.material)||[[],[],[]]
  bins.set(o.material,arrays);o.updateMatrix()
  let geo=o.geometry.clone().applyMatrix4(o.matrix)
  if(geo.index)geo=geo.toNonIndexed()
  ;['position','normal','uv'].forEach((name,i)=>arrays[i].push(...geo.attributes[name].array))
  joint.remove(o)
 }
 for(const [mat,data] of bins){
  let geo=new T.BufferGeometry()
  ;['position','normal','uv'].forEach((name,i)=>geo.setAttribute(name,new T.Float32BufferAttribute(data[i],i===2?2:3)))
  obj(joint,geo,mat,0,0,0).castShadow=false
 }
}
pack(hero)
const occ=document.createElement('canvas');occ.width=occ.height=64
const brush=occ.getContext('2d'),fade=brush.createRadialGradient(32,32,1,32,32,32)
fade.addColorStop(0,'rgba(24,16,13,.83)');fade.addColorStop(.4,'rgba(37,23,22,.48)');fade.addColorStop(1,'rgba(44,23,21,0)')
brush.fillStyle=fade;brush.fillRect(0,0,64,64)
const contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(occ),transparent:true,depthWrite:false})
const spots=obstacles.concat([[0,-16.9,10,1.8]])
const ao=new T.InstancedMesh(twig,contact,spots.length)
spots.forEach(([x,z,w,h],i)=>ao.setMatrixAt(i,new T.Matrix4().makeRotationX(-pi/2).scale(new T.Vector3(w*3,h*3,1)).setPosition(x,.023,z)))
S.add(ao)
const feet=limbs.map(()=>{let a=obj(S,twig,contact.clone(),0,0,0,.49,.68,1);a.rotation.x=-pi/2;return a})
let speedNow=0,stride=0
const shade=document.createElement('canvas');shade.width=shade.height=256
const ink=shade.getContext('2d'),texture=new T.CanvasTexture(shade)
texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
const shadow=obj(S,twig,new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.46,depthWrite:false}),0,.032,0,7,7,1)
shadow.rotation.x=-pi/2
const pt=new T.Vector3()
function groundShadow(p){
 shadow.position.set(p.x+1.6,.032,p.z-1)
 hero.updateMatrixWorld(true)
 limbs.forEach(([l,a,s,k],i)=>{pt.set(0,-.418,-.044).applyMatrix4(k.matrixWorld);let foot=feet[i];foot.position.set(pt.x,.026,pt.z);foot.rotation.order="YXZ";foot.rotation.y=hero.rotation.y;foot.material.opacity=Math.max(0,1-pt.y*3)})
 ink.clearRect(0,0,256,256);ink.lineCap='round';ink.strokeStyle='#1b1924'
 function stroke(part,y,end,width){
  ink.beginPath()
  for(let h of [y,end]){
   pt.set(0,h,0).applyMatrix4(part.matrixWorld)
   ink.lineTo(128+(pt.x-shadow.position.x+pt.y*32/26)*256/7,128+(pt.z-shadow.position.z-pt.y*19/26)*256/7)
  }
  ink.lineWidth=width*256/7;ink.stroke()
 }
 stroke(body,.89,1.4,.46);stroke(body,1.54,1.83,.34)
 for(let [l,a,s,k,e] of limbs){stroke(l,0,-.415,.18);stroke(k,0,-.41,.16);stroke(a,0,-.294,.16);stroke(e,0,-.34,.13)}
 texture.needsUpdate=true
}
let keys={},dx=0,dy=0,yaw=0,pitch=.146,v=0,t=0,last=0,stick,view,mx,my;
function leap(){if(hero.position.y===0)v=5}
onkeydown=e=>{keys[e.code]=1;if(e.code==='Space'&&!e.repeat)leap()};onkeyup=e=>keys[e.code]=0
jump.onpointerdown=leap
reset.onclick=()=>{R.shadowMap.needsUpdate=true;hero.position.set(-1.35,0,15);hero.rotation.y=yaw=v=speedNow=stride=0;pitch=.146}
function move(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.left-55,y=e.clientY-r.top-55,k=Math.max(36,Math.hypot(x,y));dx=x/k;dy=y/k;pad.firstChild.style.transform='translate('+dx*35+'px,'+dy*35+'px)'}
pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);move(e)}
R.domElement.onpointerdown=e=>{view=e.pointerId;mx=e.clientX;my=e.clientY;R.domElement.setPointerCapture(view)}
onpointermove=e=>{if(e.pointerId===stick)move(e);if(e.pointerId===view){yaw-=(e.clientX-mx)*.007;pitch=T.MathUtils.clamp(pitch+(e.clientY-my)*.004,-.58,.65);mx=e.clientX;my=e.clientY}}
onpointerup=onpointercancel=e=>{if(e.pointerId===stick){stick=null;dx=dy=0;pad.firstChild.style.transform=''}if(e.pointerId===view)view=null}
onblur=()=>{keys={};dx=dy=0;stick=view=null;pad.firstChild.style.transform=''}
let previousMotion=true;function frame(ms){
let dt=Math.min(.06,(ms-last)/1000);last=ms
let x=dx+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft),z=dy+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp),n=Math.hypot(x,z),speed=(keys.ShiftLeft||keys.ShiftRight||Math.hypot(dx,dy)>.8?5.3:2.05)*Math.min(n,1),p=hero.position
function ok(x,z){return Math.abs(x)<18.99&&z<21.95&&z>(Math.abs(x)<3?-15.6:Math.abs(x)<11?-16.53:-21.95)&&!obstacles.some(([a,b,w,h])=>Math.abs(x-a)<w&&Math.abs(z-b)<h)}
speedNow+=(speed-speedNow)*(1-Math.exp(-dt*13))
let oldX=p.x,oldZ=p.z
if(n){let a=yaw+Math.atan2(-x,-z),X=p.x-sin(a)*dt*speedNow,Z=p.z-cos(a)*dt*speedNow;if(ok(X,p.z))p.x=X;if(ok(p.x,Z))p.z=Z;let d=a-hero.rotation.y;hero.rotation.y+=Math.atan2(sin(d),cos(d))*Math.min(1,dt*15)}
v-=13*dt;p.y=Math.max(0,p.y+v*dt);if(!p.y)v=0
let pace=dt?Math.hypot(p.x-oldX,p.z-oldZ)/dt:0
stride+=(pace-stride)*(1-Math.exp(-dt*16))
let run=T.MathUtils.clamp((stride-2)/3,0,1),walk=Math.min(1,stride/1.6)
t+=dt*(5.2+stride*1.04)*walk
body.position.y=.006*sin(ms*.003)+walk*(.026+.024*run)*(-cos(2*t))
body.rotation.y=.105*sin(t)*walk
body.rotation.x=-(.033+.067*run)*walk
body.position.z=-body.rotation.x*.89
for(let [l,a,s,k,e] of limbs){
 let swing=s*sin(t),lift=Math.max(0,-s*cos(t)),bend=walk*(.11+lift*(.72+.65*run))
 k.rotation.x=p.y?.8+s*.29:bend
 l.rotation.x=p.y?-.43+s*.45:swing*walk*(.49+.26*run)-bend*.43
 a.rotation.x=.15-walk*swing*(.39+.31*run)+run*.33
 a.rotation.z=s*(p.y?.97:.106)
 e.rotation.x=-.24-.24*walk-.7*run+.09*walk*swing
}
if(stride>.001||p.y||previousMotion||R.shadowMap.needsUpdate)groundShadow(p)

let D=C.aspect<.8?4.75:4.85
for(let r=.5;r<D;r+=.1){let X=p.x+sin(yaw)*r,Z=p.z+cos(yaw)*r;if(Math.abs(X)>19.38||Z>22.09||Z<(Math.abs(X)<11?-16.45:-22.12)||obstacles.some(([a,b,w,h])=>w===h&&Math.hypot(X-a,Z-b)<w)){D=Math.max(1.65,r);break}}
C.position.set(p.x+sin(yaw)*D,1.34+p.y*.65+D*.166,p.z+cos(yaw)*D)
C.rotation.order='YXZ';C.rotation.set(pitch-.079+Math.min(0,D-4)*.11,yaw,0)
previousMotion=stride>.001||p.y>0
R.shadowMap.autoUpdate=false
R.render(S,C);requestAnimationFrame(frame)}
requestAnimationFrame(frame)

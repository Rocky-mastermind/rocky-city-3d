import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
/* ROCKY CITY 3D — by ALVEE EVAN */
const $=id=>document.getElementById(id);
const CITY=224,STEP=56,ROAD_W=15;
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const renderer=new THREE.WebGLRenderer({canvas:$("game"),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x2a1145,90,420);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,900);
const hemi=new THREE.HemisphereLight(0xffb3d9,0x1b0f38,.95);scene.add(hemi);
const sunLight=new THREE.DirectionalLight(0xff9a5c,1.9);
sunLight.position.set(-90,110,-140);sunLight.castShadow=true;
sunLight.shadow.mapSize.set(2048,2048);
Object.assign(sunLight.shadow.camera,{left:-70,right:70,top:70,bottom:-70});
sunLight.shadow.camera.updateProjectionMatrix();
scene.add(sunLight,sunLight.target,new THREE.AmbientLight(0x6040a0,.55));
const sky=new THREE.Mesh(new THREE.SphereGeometry(760,24,14),new THREE.ShaderMaterial({
side:THREE.BackSide,depthWrite:false,fog:false,
uniforms:{uTop:{value:new THREE.Color(0x1a0d52)},uMid:{value:new THREE.Color(0x8c297a)},uLow:{value:new THREE.Color(0xff7326)}},
vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
fragmentShader:`varying vec3 vP;uniform vec3 uTop,uMid,uLow;
void main(){float h=normalize(vP).y;
vec3 c=h>.22?mix(uMid,uTop,smoothstep(.22,.75,h)):mix(uLow,uMid,smoothstep(-.05,.22,h));
gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
function glowTex(a,b){const c=document.createElement("canvas");c.width=c.height=256;
const g=c.getContext("2d"),gr=g.createRadialGradient(128,128,4,128,128,128);
gr.addColorStop(0,a);gr.addColorStop(.35,b);gr.addColorStop(1,"rgba(0,0,0,0)");
g.fillStyle=gr;g.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)}
const sunSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex("rgba(255,240,200,1)","rgba(255,110,60,.55)"),transparent:true,depthWrite:false,fog:false}));
sunSprite.scale.set(340,340,1);sunSprite.position.set(-260,95,-560);scene.add(sunSprite);
function buildingTex(base,lit){const c=document.createElement("canvas");c.width=128;c.height=256;
const g=c.getContext("2d");g.fillStyle=base;g.fillRect(0,0,128,256);
for(let y=10;y<246;y+=17)for(let x=9;x<116;x+=17){const on=Math.random()<.62;
g.fillStyle=on?pick(lit):"rgba(12,14,34,.92)";g.globalAlpha=on?rand(.65,1):1;g.fillRect(x,y,10,12)}
const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function signTex(text,color){const c=document.createElement("canvas");c.width=512;c.height=128;
const g=c.getContext("2d");g.fillStyle="rgba(8,2,24,.92)";g.fillRect(0,0,512,128);
g.strokeStyle=color;g.lineWidth=5;g.strokeRect(8,8,496,112);
g.font="italic 900 54px Arial";g.textAlign="center";g.textBaseline="middle";
g.shadowColor=color;g.shadowBlur=26;g.fillStyle="#fff";
g.fillText(text,256,68);g.fillText(text,256,68);
const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function roadTex(){const c=document.createElement("canvas");c.width=c.height=128;
const g=c.getContext("2d");g.fillStyle="#23202e";g.fillRect(0,0,128,128);
for(let i=0;i<500;i++){g.fillStyle=`rgba(255,255,255,${rand(.02,.09)})`;g.fillRect(rand(0,128),rand(0,128),2,2)}
g.fillStyle="#f8fafc";g.fillRect(4,0,4,128);g.fillRect(120,0,4,128);
g.fillStyle="#ffd166";g.fillRect(61,6,6,52);
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const colliders=[];
{const ground=new THREE.Mesh(new THREE.PlaneGeometry(CITY*2+160,CITY*2+160),
new THREE.MeshStandardMaterial({color:0x5b7a52,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const rt=roadTex();
for(let i=-4;i<=4;i++)for(const v of[true,false]){
const tex=rt.clone();tex.needsUpdate=true;tex.repeat.set(1,CITY*2/STEP);
const road=new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W,CITY*2),
new THREE.MeshStandardMaterial({map:tex,roughness:.5,metalness:.2}));
road.rotation.x=-Math.PI/2;if(!v)road.rotation.z=Math.PI/2;
road.position.set(v?i*STEP:0,.02,v?0:i*STEP);road.receiveShadow=true;scene.add(road)}
const palettes=[["#d8cfc0",["#7dd3fc","#bae6fd","#fef3c7"]],["#c9b8a8",["#93c5fd","#e0f2fe","#fde68a"]],
["#b8c4cc",["#67e8f9","#bae6fd","#ffffff"]],["#e3c8b8",["#fda4af","#bae6fd","#fef3c7"]],
["#cbd5e1",["#7dd3fc","#e0f2fe","#a7f3d0"]],["#e8e0d0",["#93c5fd","#fef9c3","#bae6fd"]]];
const roofMat=new THREE.MeshStandardMaterial({color:0x171126,roughness:1});
const signs=[["ROCKY","#ff2e63"],["ALVEE EVAN","#00e5ff"],["ROCKY CITY","#ffd166"],
["EVAN","#a855f7"],["ALVEE","#22c55e"],["ROCKY 3D","#ff8a00"]]
.map(([t,c])=>new THREE.MeshBasicMaterial({map:signTex(t,c)}));
for(let bx=-3.5;bx<=3.5;bx++)for(let bz=-3.5;bz<=3.5;bz++){
const cx=bx*STEP,cz=bz*STEP;
const walk=new THREE.Mesh(new THREE.BoxGeometry(STEP-ROAD_W,.35,STEP-ROAD_W),
new THREE.MeshStandardMaterial({color:0x9aa0a6,roughness:1}));
walk.position.set(cx,.17,cz);walk.receiveShadow=true;scene.add(walk);
for(const[ox,oz]of[[-11,-11],[11,11],[-11,11],[11,-11]]){
if(Math.random()<.3)continue;
const w=rand(14,19),d=rand(14,19),h=rand(16,58)*(1.25-Math.hypot(cx,cz)/(CITY*1.7));
const[base,lit]=pick(palettes),tex=buildingTex(base,lit);
const side=new THREE.MeshStandardMaterial({map:tex,roughness:.75,emissive:0xffffff,emissiveIntensity:.05,emissiveMap:tex});
const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,roofMat,roofMat,side,side]);
b.position.set(cx+ox,h/2+.3,cz+oz);b.castShadow=b.receiveShadow=true;scene.add(b);
colliders.push({x:b.position.x,z:b.position.z,hx:w/2,hz:d/2});
if(Math.random()<.34){const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w+3,20),4.6),pick(signs));
const f=Math.floor(rand(0,4)),y=rand(7,Math.max(9,h-3));
if(f===0)sign.position.set(b.position.x,y,b.position.z+d/2+.12);
if(f===1){sign.position.set(b.position.x,y,b.position.z-d/2-.12);sign.rotation.y=Math.PI}
if(f===2){sign.position.set(b.position.x+w/2+.12,y,b.position.z);sign.rotation.y=Math.PI/2}
if(f===3){sign.position.set(b.position.x-w/2-.12,y,b.position.z);sign.rotation.y=-Math.PI/2}
scene.add(sign)}}}
const trunkMat=new THREE.MeshStandardMaterial({color:0x4a2c2a,roughness:1});
const sakura=[0xff9ecb,0xffb7d5,0xf472b6].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9,emissive:c,emissiveIntensity:.14}));
const poleMat=new THREE.MeshStandardMaterial({color:0x222238,roughness:.6,metalness:.6});
const lampMat=new THREE.MeshBasicMaterial({color:0xffe6b0});
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
if(Math.random()<.55){const tree=new THREE.Group();
const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,3.2,7),trunkMat);
trunk.position.y=1.6;trunk.castShadow=true;tree.add(trunk);
for(let k=0;k<3;k++){const puff=new THREE.Mesh(new THREE.SphereGeometry(rand(1.7,2.5),12,10),pick(sakura));
puff.position.set(rand(-1,1),4+k*.9,rand(-1,1));puff.castShadow=true;tree.add(puff)}
tree.position.set(i*STEP+ROAD_W/2+2.6,0,j*STEP+rand(-16,16));scene.add(tree)}
if((i+j)%2===0){const lamp=new THREE.Group();
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,6,6),poleMat);
pole.position.y=3;lamp.add(pole);
const bulb=new THREE.Mesh(new THREE.SphereGeometry(.34,10,10),lampMat);
bulb.position.y=6.05;lamp.add(bulb);
const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex("rgba(255,230,170,.9)","rgba(255,150,80,.35)"),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));gl.scale.set(7,7,1);gl.position.y=6.05;lamp.add(gl);
lamp.position.set(i*STEP-ROAD_W/2-1.4,0,j*STEP+14);scene.add(lamp)}}}
{const sea=new THREE.Mesh(new THREE.PlaneGeometry(360,CITY*2+320),
new THREE.MeshStandardMaterial({color:0x0ea5b7,roughness:.15,metalness:.35,transparent:true,opacity:.92,emissive:0x075985,emissiveIntensity:.45}));
sea.rotation.x=-Math.PI/2;sea.position.set(-CITY-190,.04,0);scene.add(sea);
const sand=new THREE.Mesh(new THREE.PlaneGeometry(52,CITY*2+160),
new THREE.MeshStandardMaterial({color:0xf6d7a8,roughness:1}));
sand.rotation.x=-Math.PI/2;sand.position.set(-CITY-26,.06,0);sand.receiveShadow=true;scene.add(sand);
const palmTrunk=new THREE.MeshStandardMaterial({color:0x8a5a3b,roughness:1});
const palmLeaf=new THREE.MeshStandardMaterial({color:0x16a34a,roughness:.85,emissive:0x14532d,emissiveIntensity:.35,side:THREE.DoubleSide});
for(let i=0;i<26;i++){const palm=new THREE.Group();
const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,7.5,8),palmTrunk);
trunk.position.y=3.75;trunk.rotation.z=rand(-.16,.16);trunk.castShadow=true;palm.add(trunk);
for(let k=0;k<7;k++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.55,4.6,5),palmLeaf);
const a=k/7*Math.PI*2;
leaf.position.set(Math.cos(a)*1.7,7.9,Math.sin(a)*1.7);
leaf.rotation.set(Math.sin(a)*1.15,0,-Math.cos(a)*1.15);
leaf.scale.set(1,1,.28);palm.add(leaf)}
const coco=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),
new THREE.MeshStandardMaterial({color:0x65a30d,roughness:.8}));
coco.position.y=7.35;palm.add(coco);
palm.position.set(-CITY-rand(8,38),0,rand(-CITY,CITY));
scene.add(palm)}
for(let i=0;i<16;i++){const cloud=new THREE.Sprite(new THREE.SpriteMaterial({
map:glowTex("rgba(255,255,255,.85)","rgba(255,183,213,.35)"),transparent:true,depthWrite:false,opacity:.75}));
cloud.scale.set(rand(70,150),rand(18,34),1);
cloud.position.set(rand(-420,420),rand(95,170),rand(-460,-260));scene.add(cloud)}}
{const mountainMat=new THREE.MeshStandardMaterial({color:0x6b7f8e,roughness:1,flatShading:true});
const snowMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true});
for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.2;
const h=rand(55,110),mountain=new THREE.Mesh(new THREE.ConeGeometry(rand(55,95),h,7),mountainMat);
mountain.position.set(Math.cos(a)*560,h/2-4,Math.sin(a)*560);scene.add(mountain);
const snow=new THREE.Mesh(new THREE.ConeGeometry(22,h*.32,7),snowMat);
snow.position.set(mountain.position.x,h*.84,mountain.position.z);scene.add(snow)}
const crossMat=new THREE.MeshBasicMaterial({color:0xffffff});
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
for(let k=0;k<5;k++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(1.6,4.6),crossMat);
stripe.rotation.x=-Math.PI/2;
stripe.position.set(i*STEP-5.6+k*2.8,.045,j*STEP+ROAD_W/2+2.4);scene.add(stripe)}}
const lightPole=new THREE.MeshStandardMaterial({color:0x22262e,roughness:.5,metalness:.6});
window.__trafficLights=[];
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
if((i+j)%2!==0)continue;
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,6.4,8),lightPole);
pole.position.set(i*STEP+ROAD_W/2+1.2,3.2,j*STEP+ROAD_W/2+1.2);scene.add(pole);
const box=new THREE.Mesh(new THREE.BoxGeometry(.62,1.7,.5),lightPole);
box.position.set(pole.position.x,6.6,pole.position.z);scene.add(box);
const lamps=[];
[0xff3344,0xffcc22,0x22dd66].forEach((c,k)=>{
const lamp=new THREE.Mesh(new THREE.SphereGeometry(.17,10,10),
new THREE.MeshBasicMaterial({color:c}));
lamp.position.set(pole.position.x-.34,7.15-k*.55,pole.position.z);scene.add(lamp);lamps.push(lamp)});
window.__trafficLights.push(lamps)}
const placeSign=(text,color,x,z,ry=0)=>{
const sign=new THREE.Mesh(new THREE.PlaneGeometry(18,4.5),
new THREE.MeshBasicMaterial({map:signTex(text,color)}));
sign.position.set(x,9,z);sign.rotation.y=ry;scene.add(sign)};
placeSign("ROCKY FUEL","#22c55e",28,28,Math.PI);
placeSign("ROCKY HOSPITAL","#ef4444",-84,28,Math.PI);
placeSign("POLICE STATION","#3b82f6",84,-84,0);
placeSign("ALVEE EVAN PARK","#16a34a",-84,-84,0);
placeSign("ROCKY GARAGE","#ff2e63",140,84,Math.PI);
placeSign("EVAN MALL","#a855f7",-140,84,Math.PI);
const park=new THREE.Mesh(new THREE.CylinderGeometry(20,20,.5,36),
new THREE.MeshStandardMaterial({color:0x3f9e4d,roughness:1}));
park.position.set(-84,.25,-84);park.receiveShadow=true;scene.add(park);
const fountain=new THREE.Mesh(new THREE.CylinderGeometry(4.5,5.2,1,24),
new THREE.MeshStandardMaterial({color:0x38bdf8,roughness:.15,metalness:.3,emissive:0x0369a1,emissiveIntensity:.5}));
fountain.position.set(-84,.8,-84);scene.add(fountain)}
function makePoints(n,color,size,opacity){const pos=new Float32Array(n*3);
for(let i=0;i<n;i++)pos.set([rand(-70,70),rand(0,45),rand(-70,70)],i*3);
const geo=new THREE.BufferGeometry();
geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
const pts=new THREE.Points(geo,new THREE.PointsMaterial({color,size,transparent:true,opacity,depthWrite:false}));
scene.add(pts);return pts}
const petals=makePoints(650,0xffb7d5,.42,.9);
const rain=makePoints(900,0xa5d8ff,.32,.75);rain.visible=false;
/* ================= CARS ================= */
function makeCar(color,{sport=false}={}){
const car=new THREE.Group();
const paint=new THREE.MeshPhysicalMaterial({color,roughness:.3,metalness:.55,clearcoat:1,clearcoatRoughness:.08});
const glass=new THREE.MeshStandardMaterial({color:0x0b1a2b,roughness:.05,metalness:.9,emissive:0x0a2540,emissiveIntensity:.55});
const dark=new THREE.MeshStandardMaterial({color:0x0c0c12,roughness:.55,metalness:.35});
const lamp=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i});
const prof=(pts,w,b)=>{const sh=new THREE.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
const g=new THREE.ExtrudeGeometry(sh,{depth:w-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:8});
g.translate(0,0,-(w-b*2)/2);g.rotateY(-Math.PI/2);return g};
const add=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;car.add(m);return m};
add(prof([[-2.25,.38],[-2.3,.8],[-2.1,1],[-1,1.04],[1.1,1.04],[2.1,.9],[2.32,.68],[2.28,.38]],1.94,.07),paint);
add(prof([[-1.35,1],[-.8,1.5],[.5,1.5],[1.2,1]],1.72,.03),glass);
add(prof([[-.85,1.47],[-.78,1.54],[.45,1.54],[.52,1.47]],1.76,.02),paint);
add(new THREE.BoxGeometry(1.78,.46,.08),paint,0,1.25,-.1);
add(new THREE.BoxGeometry(1.9,.12,4.5),dark,0,.34,0);
add(new THREE.BoxGeometry(.95,.18,.05),dark,0,.62,2.34);
for(const s of[-1,1]){add(new THREE.BoxGeometry(.42,.13,.07),lamp(0xfff3c4,2.2),s*.68,.78,2.3);
add(new THREE.BoxGeometry(.1,.1,.2),paint,s*1.02,1.08,.7)}
add(new THREE.BoxGeometry(1.7,.1,.05),lamp(0xff1133,2.4),0,.86,-2.33);
const plate=add(new THREE.PlaneGeometry(1.1,.3),new THREE.MeshBasicMaterial({map:signTex("ROCKY","#ffd166")}),0,.6,-2.37);plate.rotation.y=Math.PI;plate.castShadow=false;
if(sport){add(new THREE.BoxGeometry(1.9,.07,.5),dark,0,1.32,-2.15);for(const s of[-.7,.7])add(new THREE.BoxGeometry(.06,.3,.3),dark,s,1.17,-2.12)}
const glow=new THREE.Mesh(new THREE.PlaneGeometry(3.6,6.4),new THREE.MeshBasicMaterial({map:glowTex("rgba(255,46,99,.8)","rgba(124,58,237,.3)"),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
glow.rotation.x=-Math.PI/2;glow.position.y=.05;car.add(glow);
const tG=new THREE.CylinderGeometry(.37,.37,.28,24).rotateZ(Math.PI/2),rG=new THREE.CylinderGeometry(.24,.24,.3,16).rotateZ(Math.PI/2);
const rimM=new THREE.MeshStandardMaterial({color:0xdfe5ee,roughness:.2,metalness:1});
car.userData={paint,spin:[],front:[]};
for(const[x,z,f]of[[-.97,1.42,1],[.97,1.42,1],[-.97,-1.45,0],[.97,-1.45,0]]){
const piv=new THREE.Group(),sp=new THREE.Group();piv.position.set(x,.37,z);
const t=new THREE.Mesh(tG,dark),r=new THREE.Mesh(rG,rimM);t.castShadow=true;sp.add(t,r);
for(let k=0;k<5;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.32,.05,.06),dark);s.position.x=Math.sign(x)*.16;s.rotation.x=k*Math.PI*2/5;sp.add(s)}
piv.add(sp);car.add(piv);car.userData.spin.push(sp);if(f)car.userData.front.push(piv)}
const door=new THREE.Group();door.position.set(-.99,.72,.85);
const dp=new THREE.Mesh(new THREE.BoxGeometry(.05,.6,1.3),paint);dp.position.z=-.65;dp.castShadow=true;door.add(dp);
car.add(door);car.userData.door=door;return car}
const SPEC={sedan:{max:46,acc:24,sc:[1,1,1]},suv:{max:42,acc:20,sc:[1.1,1.14,1.05]},sport:{max:62,acc:32,sc:[1,.94,1.02]}};

/* ================= HERO ================= */
function makeHero(hair){
const g=new THREE.Group(),M=(c,r=.7)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const skin=M(0xf2c9a5,.6),jacket=M(0x6d28d9),pants=M(0x1f2937),hairM=M(hair,.45),shoe=M(0xf8fafc);
const part=(geo,mat,x,y,z,p=g)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
part(new THREE.BoxGeometry(.54,.72,.3),jacket,0,1.15,0);
part(new THREE.SphereGeometry(.21,20,16),skin,0,1.72,0);
part(new THREE.SphereGeometry(.235,20,14,0,Math.PI*2,0,Math.PI*.62),hairM,0,1.75,-.02);
part(new THREE.BoxGeometry(.42,.34,.14),hairM,0,1.62,-.14);
for(const s of[-1,1]){part(new THREE.BoxGeometry(.05,.07,.03),M(0x111111),s*.08,1.74,.2)}
const mk=(x,y,w,h,d,mat,hand)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);
part(new THREE.BoxGeometry(w,h,d),mat,0,-h/2,0,p);if(hand)part(new THREE.SphereGeometry(.08,10,8),skin,0,-h-.02,0,p);else part(new THREE.BoxGeometry(w+.02,.1,d+.12),shoe,0,-h+.04,.05,p);return p};
g.userData={hairM,legL:mk(-.14,.8,.2,.8,.22,pants),legR:mk(.14,.8,.2,.8,.22,pants),armL:mk(-.36,1.48,.14,.64,.16,jacket,1),armR:mk(.36,1.48,.14,.64,.16,jacket,1),ph:0,punch:0};
return g}

/* ================= STATE ================= */
const store={get(k,d){try{const v=localStorage.getItem("rc_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("rc_"+k,JSON.stringify(v))}catch(e){}}};
const S={sel:{hero:"rocky",car:"sedan",color:0x06b6d4,world:"beach",weapon:"fist",hair:0x1d2fa8,mode:"drive"},
owned:new Set(store.get("owned",["car:sedan","col:"+0x06b6d4,"col:"+0xdc2626])),bank:store.get("bank",0),best:store.get("best",0),
state:"menu",inCar:true,sp:0,h:0,steer:0,nitro:1,cam:0,score:0,coins:0,money:0,missions:0,goal:20,got:0,dist:0,trans:null,door:0,go:false,sound:true,vib:true,prompt:""};
const keys={},hid=id=>$(id).classList.add("hidden"),shw=id=>$(id).classList.remove("hidden");
const HUD=["scoreTop","missionBox","rightHud","minimap","speedBox","bottomButtons"];
let player=null,hero=makeHero(S.sel.hair);hero.visible=false;scene.add(hero);
const headlight=new THREE.SpotLight(0xffe9b0,0,70,.55,.45,1.6);headlight.target.position.set(0,0,26);
function buildPlayer(){if(player)scene.remove(player);
player=makeCar(S.sel.color,{sport:S.sel.car==="sport"});player.scale.set(...SPEC[S.sel.car].sc);
headlight.position.set(0,1,2.6);player.add(headlight,headlight.target);scene.add(player)}
buildPlayer();
const pos=new THREE.Vector3(0,0,-8),hp=new THREE.Vector3(),hh={a:0,sp:0};
function place(){player.position.set(pos.x,0,pos.z);player.rotation.y=S.h}
function toast(t,ms=1400){const e=$("toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),ms)}
const buzz=n=>{if(S.vib&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};

/* ================= COINS + TRAFFIC ================= */
const coinGeo=new THREE.CylinderGeometry(.65,.65,.14,24).rotateX(Math.PI/2),coinMat=new THREE.MeshStandardMaterial({color:0xffc83d,emissive:0xff9a00,emissiveIntensity:.7,metalness:.9,roughness:.25});
const coinList=[];
function coinSpot(c){const v=Math.random()<.5,line=Math.round(rand(-3,3))*STEP,t=rand(-CITY+20,CITY-20);c.position.set(v?line:t,1.3,v?t:line)}
for(let i=0;i<36;i++){const c=new THREE.Mesh(coinGeo,coinMat);coinSpot(c);scene.add(c);coinList.push(c)}
const traffic=[];
for(let i=0;i<12;i++){const m=makeCar(pick([0xf8fafc,0xf59e0b,0xa855f7,0x22c55e,0xef4444,0x94a3b8]));m.children.forEach(o=>{if(o.material&&o.material.blending===THREE.AdditiveBlending)o.visible=false});
const vert=i%2===0,line=Math.round(rand(-3,3))*STEP,dir=Math.random()<.5?1:-1;
const t={m,vert,line,dir,p:rand(-CITY,CITY),v:rand(9,14)};scene.add(m);traffic.push(t)}
function trafficStep(dt){for(const t of traffic){t.p+=t.dir*t.v*dt;if(Math.abs(t.p)>CITY+20)t.p=-Math.sign(t.p)*(CITY+10);
const off=t.dir*3.6*(t.vert?-1:1);
t.m.position.set(t.vert?t.line+off:t.p,0,t.vert?t.p:t.line+off);
t.m.rotation.y=t.vert?(t.dir>0?0:Math.PI):(t.dir>0?Math.PI/2:-Math.PI/2);
t.m.userData.spin.forEach(s=>s.rotation.x+=t.v*dt*2.7);
const dx=pos.x-t.m.position.x,dz=pos.z-t.m.position.z;
if(S.inCar&&dx*dx+dz*dz<7){const d=Math.hypot(dx,dz)||1;pos.x+=dx/d*.6;pos.z+=dz/d*.6;if(Math.abs(S.sp)>6){S.sp*=.55;buzz(60);toast("💥 CRASH")}}}}

/* ================= PHYSICS HELPERS ================= */
function resolve(p,r){let hit=false;for(const c of colliders){const nx=clamp(p.x,c.x-c.hx,c.x+c.hx),nz=clamp(p.z,c.z-c.hz,c.z+c.hz);
let dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);
if(d<r){hit=true;if(d<1e-4){dx=p.x-c.x;dz=p.z-c.z;d=Math.hypot(dx,dz)||1}p.x=nx+dx/d*r;p.z=nz+dz/d*r}}
const L=CITY+60;p.x=clamp(p.x,-L,L);p.z=clamp(p.z,-L,L);return hit}
const fw=h=>[Math.sin(h),Math.cos(h)],rt=h=>[Math.cos(h),-Math.sin(h)];
const doorSpot=()=>{const r=rt(S.h),f=fw(S.h);return new THREE.Vector3(pos.x-r[0]*2.1+f[0]*.4,0,pos.z-r[1]*2.1+f[1]*.4)};

/* ================= ENTER / EXIT CAR ================= */
function toggleCar(){if(S.state!=="play"||!S.go||S.trans)return;
if(S.inCar){if(Math.abs(S.sp)>7){toast("Slow down to get out");return}
S.trans={t:0,kind:"exit",from:new THREE.Vector3(pos.x,0,pos.z),to:doorSpot()};hero.visible=false;hh.a=S.h;hp.copy(S.trans.from)}
else{const d=Math.hypot(hp.x-pos.x,hp.z-pos.z);if(d>5.5){toast("Go near the car");return}
S.trans={t:0,kind:"enter",from:hp.clone(),to:doorSpot()}}}
function transStep(dt){const T=S.trans;if(!T)return;T.t+=dt;
if(T.kind==="exit"){S.sp=0;S.door=1;const u=clamp((T.t-.25)/.6,0,1),e=u*u*(3-2*u);
hp.lerpVectors(T.from,T.to,e);hh.a=S.h;hh.sp=u<1?1.6:0;if(T.t>.35)hero.visible=true;
if(T.t>1.5)S.door=0;if(T.t>1.9){S.inCar=false;S.trans=null;document.body.classList.add("on-foot")}}
else{S.door=T.t<1.1?1:0;const u=clamp(T.t/.6,0,1),e=u*u*(3-2*u);
if(T.t<.6){hp.lerpVectors(T.from,T.to,e);hh.a=Math.atan2(T.to.x-T.from.x,T.to.z-T.from.z);hh.sp=1.8}
else if(T.t<1){const w=(T.t-.6)/.4;hp.lerpVectors(T.to,pos,w);hh.a=Math.atan2(pos.x-T.to.x,pos.z-T.to.z);hh.sp=1;hero.scale.setScalar(1-w*.6)}
else{hero.visible=false;hero.scale.setScalar(1)}
if(T.t>1.5){S.inCar=true;S.trans=null;S.sp=0;document.body.classList.remove("on-foot")}}}

/* ================= INPUT ================= */
const KM={KeyW:"gas",ArrowUp:"gas",KeyS:"brake",ArrowDown:"brake",KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right",ShiftLeft:"nitro",ShiftRight:"nitro",Space:"space"};
addEventListener("keydown",e=>{const k=KM[e.code];if(k){keys[k]=1;e.preventDefault()}
if(e.repeat)return;if(e.code==="KeyE")toggleCar();if(e.code==="KeyC")S.cam=(S.cam+1)%3;if(e.code==="KeyP"||e.code==="Escape")pauseToggle();
if(e.code==="KeyF")fight("punch");if(e.code==="KeyG")fight("kick");if(e.code==="KeyH")fight("shoot")});
addEventListener("keyup",e=>{const k=KM[e.code];if(k)keys[k]=0});
addEventListener("blur",()=>{for(const k in keys)keys[k]=0});
document.querySelectorAll("#touch button[data-key]").forEach(b=>{const k=b.dataset.key,on=e=>{e.preventDefault();keys[k]=1;b.classList.add("on")},off=e=>{e.preventDefault();keys[k]=0;b.classList.remove("on")};
b.addEventListener("pointerdown",on);["pointerup","pointercancel","pointerleave"].forEach(n=>b.addEventListener(n,off))});
function fight(kind){if(S.state!=="play"||S.inCar||S.trans)return;hero.userData.punch=.28;toast(kind==="shoot"?"🎯 Bang!":kind==="kick"?"🦶 Kick!":"👊 Punch!",600)}
$("punchBtn").onclick=()=>fight("punch");$("kickBtn").onclick=()=>fight("kick");$("shootBtn").onclick=()=>fight("shoot");
$("doorBtn").onclick=toggleCar;$("cameraBtn").onclick=()=>S.cam=(S.cam+1)%3;
$("soundBtn").onclick=()=>{S.sound=!S.sound;$("soundBtn").textContent=S.sound?"🔊":"🔇"};
$("speedModeBtn").onclick=()=>toast("🚀 Hold SHIFT / 🔥 for nitro");$("musicBtn").onclick=$("radioBtn").onclick=()=>toast("🎵 Music coming soon");

/* ================= MENU ================= */
const tog=(id,fn)=>$(id).onclick=()=>{const on=!$(id).classList.contains("on");$(id).classList.toggle("on",on);$(id).textContent=on?"ON":"OFF";fn&&fn(on)};
tog("soundToggle",v=>{S.sound=v});tog("vibrateToggle",v=>{S.vib=v});tog("radioToggle");tog("musicToggle");
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.tab-page").forEach(e=>e.classList.remove("active"));b.classList.add("active");$("tab-"+b.dataset.tab).classList.add("active")});
document.querySelectorAll(".mode").forEach(b=>b.onclick=()=>{document.querySelectorAll(".mode").forEach(e=>e.classList.remove("active"));b.classList.add("active");S.sel.mode=b.dataset.mode});
const pickOne=(sel,key,fn)=>document.querySelectorAll(sel).forEach(b=>b.onclick=()=>{if(fn&&fn(b)===false)return;document.querySelectorAll(sel).forEach(e=>e.classList.remove("selected"));b.classList.add("selected")});
const buy=(id,price)=>{if(S.owned.has(id)||price===0)return true;if(S.bank<price){toast("Need "+price+" coins 🪙");return false}
S.bank-=price;S.owned.add(id);store.set("bank",S.bank);store.set("owned",[...S.owned]);refreshMenu();toast("Unlocked!");return true};
pickOne(".card[data-hero]","hero",b=>{S.sel.hero=b.dataset.hero});
pickOne(".card[data-car]","car",b=>{if(!buy("car:"+b.dataset.car,+b.dataset.price))return false;S.sel.car=b.dataset.car;buildPlayer()});
pickOne(".swatch[data-color]","color",b=>{if(!buy("col:"+Number(b.dataset.color),+b.dataset.price))return false;S.sel.color=Number(b.dataset.color);player.userData.paint.color.setHex(S.sel.color)});
pickOne(".swatch[data-hair]","hair",b=>{S.sel.hair=Number(b.dataset.hair);hero.userData.hairM.color.setHex(S.sel.hair)});
pickOne(".card[data-world]","world",b=>{S.sel.world=b.dataset.world;applyWorld()});
pickOne(".card[data-weapon]","weapon",b=>{S.sel.weapon=b.dataset.weapon});
function refreshMenu(){$("bestPill").textContent=S.best;$("bankPill").textContent=S.bank;
document.querySelectorAll(".card[data-car]").forEach(b=>{b.querySelector("small").textContent=S.owned.has("car:"+b.dataset.car)||b.dataset.price==="0"?"Owned":"🔒 "+b.dataset.price});
document.querySelectorAll(".swatch[data-color]").forEach(b=>{const s=b.querySelector("small");if(s&&(S.owned.has("col:"+Number(b.dataset.color))))s.textContent="✓"})}
const WORLDS={beach:{top:0x2f7fe0,mid:0x8cc8f5,low:0xffe7c2,fog:0xbfe0f5,fd:[140,560],hemi:[0xdcecff,0x7c8a5c,1.05],sun:[0xfff1d0,2.4],exp:1.0,amb:.7,head:0},
neon:{top:0x1a0d52,mid:0x8c297a,low:0xff7326,fog:0x2a1145,fd:[90,420],hemi:[0xffb3d9,0x1b0f38,.95],sun:[0xff9a5c,1.9],exp:1.12,amb:.55,head:260},
rain:{top:0x3b4252,mid:0x69738a,low:0x9aa4b6,fog:0x59627a,fd:[40,260],hemi:[0xb8c4dc,0x2a3042,.8],sun:[0xc7d2e6,.9],exp:.95,amb:.6,head:180}};
function applyWorld(){const w=WORLDS[S.sel.world],u=sky.material.uniforms;u.uTop.value.setHex(w.top);u.uMid.value.setHex(w.mid);u.uLow.value.setHex(w.low);
scene.fog.color.setHex(w.fog);scene.fog.near=w.fd[0];scene.fog.far=w.fd[1];hemi.color.setHex(w.hemi[0]);hemi.groundColor.setHex(w.hemi[1]);hemi.intensity=w.hemi[2];
sunLight.color.setHex(w.sun[0]);sunLight.intensity=w.sun[1];renderer.toneMappingExposure=w.exp;headlight.intensity=w.head;rain.visible=S.sel.world==="rain";petals.visible=S.sel.world!=="rain";sunSprite.visible=S.sel.world!=="rain"}
applyWorld();refreshMenu();

/* ================= FLOW ================= */
function startRun(){S.state="play";S.go=false;S.sp=0;S.h=0;S.steer=0;S.nitro=1;S.score=0;S.coins=0;S.money=0;S.missions=0;S.goal=20;S.got=0;S.dist=0;S.trans=null;S.door=0;
pos.set(0,0,-8);S.inCar=S.sel.mode==="drive";document.body.classList.toggle("on-foot",!S.inCar);
const dd=doorSpot();hp.copy(dd);hh.a=0;hero.visible=!S.inCar;hero.scale.setScalar(1);buildPlayer();place();
hid("startScreen");hid("pauseScreen");hid("overScreen");HUD.forEach(shw);audioInit();
let n=3;shw("countdown");$("countdown").textContent=n;
const iv=setInterval(()=>{n--;if(n>0)$("countdown").textContent=n;else if(n===0)$("countdown").textContent="GO!";else{hid("countdown");S.go=true;clearInterval(iv);if(S.sel.mode!=="drive")toast("Press E / 🚪 near the car to drive",2500)}},800)}
function showMenu(){S.state="menu";HUD.forEach(hid);hid("pauseScreen");hid("overScreen");hid("countdown");shw("startScreen");refreshMenu()}
function endRun(){if(S.state!=="play")return;S.state="over";const sc=Math.floor(S.score);const nb=sc>S.best;if(nb){S.best=sc;store.set("best",sc)}
S.bank+=S.coins;store.set("bank",S.bank);HUD.forEach(hid);$("overTitle").textContent="🏁 Run complete";$("finalScore").textContent=sc;$("finalDist").textContent=Math.floor(S.dist);$("finalCoins").textContent=S.coins;$("finalMissions").textContent=S.missions;
$("newBest").classList.toggle("hidden",!nb);$("bestLine").textContent="Best: "+S.best;shw("overScreen");refreshMenu()}
function pauseToggle(){if(S.state==="play"&&S.go){S.state="pause";shw("pauseScreen")}else if(S.state==="pause"){S.state="play";hid("pauseScreen")}}
$("playBtn").onclick=startRun;$("pauseBtn").onclick=pauseToggle;$("resumeBtn").onclick=pauseToggle;
$("restartBtn1").onclick=$("restartBtn2").onclick=startRun;$("homeBtn").onclick=endRun;
$("homeBtn1").onclick=()=>{S.state="play";endRun()};$("homeBtn2").onclick=showMenu;
fetch("/api/rocky").then(r=>r.json()).then(j=>{$("apiStatus").textContent=j.ok?"online ✅":"offline"}).catch(()=>{$("apiStatus").textContent="offline (local)"});

/* ================= AUDIO ================= */
let ac=null,eng=null,eg=null;
function audioInit(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();eng=ac.createOscillator();eg=ac.createGain();eng.type="sawtooth";eg.gain.value=0;
const f=ac.createBiquadFilter();f.type="lowpass";f.frequency.value=420;eng.connect(f);f.connect(eg);eg.connect(ac.destination);eng.start()}catch(e){ac=null}}

/* ================= UPDATE ================= */
const prompt_=document.createElement("div");prompt_.id="prompt";prompt_.className="hidden";document.body.appendChild(prompt_);
const camPos=new THREE.Vector3(0,8,-16),camLook=new THREE.Vector3();let phaseT=0,mmT=0;
function carStep(dt){const sp=SPEC[S.sel.car],k=keys;const n=k.nitro&&S.nitro>0.02&&S.sp>3;
const max=sp.max*(n?1.45:1)*(S.sel.hero==="rocky"?1.03:1);
const thr=(k.gas?1:0)-(k.brake?1:0);
if(thr>0){S.sp+=(S.sp<-.2?40:sp.acc*(n?1.9:1)*Math.max(.05,1-Math.max(0,S.sp)/max))*dt}
else if(thr<0){S.sp-=(S.sp>.2?38:13)*dt;S.sp=Math.max(S.sp,-13)}
else S.sp-=Math.sign(S.sp)*Math.min(Math.abs(S.sp),5*dt);
if(k.space)S.sp-=Math.sign(S.sp)*Math.min(Math.abs(S.sp),48*dt);
if(S.sp>max)S.sp-=(S.sp-max)*Math.min(1,2*dt);
S.nitro=clamp(S.nitro+(n?-.3*(S.sel.hero==="rocky"?.7:1):.07)*dt,0,1);
const tgt=(k.left?1:0)-(k.right?1:0);S.steer+=(tgt-S.steer)*Math.min(1,9*dt);
S.h+=S.steer*dt*clamp(S.sp/6,-1,1)*(2.1-clamp(Math.abs(S.sp)/70,0,1.2));
const f=fw(S.h);pos.x+=f[0]*S.sp*dt;pos.z+=f[1]*S.sp*dt;
if(resolve(pos,1.7)&&Math.abs(S.sp)>8){S.sp*=-.25;buzz(80);toast("💥 CRASH")}else if(Math.abs(S.sp)>4)resolve(pos,1.7);
const u=player.userData;u.spin.forEach(s=>s.rotation.x+=S.sp*dt/.37);u.front.forEach(p=>p.rotation.y=S.steer*.45);
player.rotation.z+=(-S.steer*clamp(S.sp/60,0,1)*.05-player.rotation.z)*Math.min(1,6*dt);
S.dist+=Math.abs(S.sp)*dt;return n}
function footStep(dt){const k=keys,run=k.nitro?1.9:1,spd=((k.gas?1:0)-(k.brake?.6:0))*4.2*run;
hh.a+=((k.left?1:0)-(k.right?1:0))*2.6*dt;hh.sp=Math.abs(spd);
hp.x+=Math.sin(hh.a)*spd*dt;hp.z+=Math.cos(hh.a)*spd*dt;resolve(hp,.55);
const dx=hp.x-pos.x,dz=hp.z-pos.z;if(dx*dx+dz*dz<4.4){const d=Math.hypot(dx,dz)||1;hp.x=pos.x+dx/d*2.1;hp.z=pos.z+dz/d*2.1}
S.dist+=Math.abs(spd)*dt}
function update(dt){
if(S.go&&!S.trans){if(S.inCar)carStep(dt);else footStep(dt)}
if(S.trans)transStep(dt);
if(!S.inCar||S.trans){}else{hp.copy(pos)}
trafficStep(dt);place();
S.door+=0;const dT=S.door;player.userData.door.rotation.y+=((dT?1.05:0)-player.userData.door.rotation.y)*Math.min(1,9*dt);
/* hero pose */
const hd=hero.userData;hero.position.copy(hp);hero.rotation.y=hh.a;phaseT+=dt*(2+hh.sp*1.3);
const sw=Math.sin(phaseT*2.2)*clamp(hh.sp/3,0,1)*.9;hd.legL.rotation.x=sw;hd.legR.rotation.x=-sw;hd.armL.rotation.x=-sw*.8;hd.armR.rotation.x=sw*.8;
if(hd.punch>0){hd.punch-=dt;hd.armR.rotation.x=-1.7*Math.sin(Math.max(0,hd.punch)/.28*Math.PI)}
hero.position.y=Math.abs(Math.sin(phaseT*2.2))*.05*clamp(hh.sp/3,0,1);
/* coins */
const hx=S.inCar?pos.x:hp.x,hz=S.inCar?pos.z:hp.z,rad=(S.inCar?3.2:2.2)*(S.sel.hero==="alvee"?2:1);let near=1e9;
for(const c of coinList){c.rotation.y+=dt*3;const dx=c.position.x-hx,dz=c.position.z-hz,d=dx*dx+dz*dz;near=Math.min(near,d);
if(d<rad*rad){coinSpot(c);S.coins++;S.got++;S.score+=50;buzz(20);
if(S.got>=S.goal){S.missions++;S.money+=100;S.score+=500;S.got=0;S.goal+=10;toast("🎯 MISSION COMPLETE +$100",2000)}}}
/* environment */
sunLight.position.set(hx-90,110,hz-140);sunLight.target.position.set(hx,0,hz);
for(const p of[petals,rain]){if(!p.visible)continue;p.position.set(hx,0,hz);const a=p.geometry.attributes.position;
for(let i=0;i<a.count;i++){let y=a.getY(i)-(p===rain?38:2.2)*dt;if(y<0)y+=45;a.setY(i,y);if(p===petals)a.setX(i,a.getX(i)+Math.sin(y+i)*dt*.8)}a.needsUpdate=true}
/* camera */
const f=fw(S.inCar?S.h:hh.a),fx=S.inCar?pos.x:hp.x,fz=S.inCar?pos.z:hp.z;let dist,h,look;
if(S.inCar&&!S.trans){[dist,h,look]=[[10.5,4.1,5],[7,2.7,5],[-.2,1.55,18]][S.cam]}else{[dist,h,look]=[5.5,2.7,3]}
const tp=new THREE.Vector3(fx-f[0]*dist,h,fz-f[1]*dist);
if(S.cam===2&&S.inCar&&!S.trans)tp.set(pos.x+f[0]*.5,1.4,pos.z+f[1]*.5);
camPos.lerp(tp,Math.min(1,(S.cam===2&&S.inCar?30:7)*dt));camera.position.copy(camPos);
camLook.set(fx+f[0]*look,S.inCar?1.2:1.5,fz+f[1]*look);camera.lookAt(camLook);
const fov=62+clamp(Math.abs(S.sp)/70,0,1)*14;if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,4*dt);camera.updateProjectionMatrix()}
sky.position.copy(camera.position);
player.visible=!(S.cam===2&&S.inCar&&!S.trans)||true;
/* HUD */
S.score+=Math.abs(S.inCar?S.sp:hh.sp)*dt*.1;
$("scoreTop").textContent=Math.floor(S.score);$("money").textContent=S.money;$("coins").textContent=S.coins;
$("missionText").textContent=`🎯 Collect coins ${S.got}/${S.goal}`;$("missionBar").style.width=S.got/S.goal*100+"%";$("missionDist").textContent=near<1e8?Math.round(Math.sqrt(near))+" m to nearest coin":"";
$("speed").textContent=Math.round((S.inCar?Math.abs(S.sp):hh.sp)*3.6);$("nitroBar").style.width=S.nitro*100+"%";
$("weaponPill").textContent=({fist:"👊 Fist",pistol:"🔫 Pistol",rifle:"🎯 Rifle"})[S.sel.weapon];
let pr="";if(S.go&&!S.trans){if(S.inCar&&Math.abs(S.sp)<7)pr="Press E / 🚪 to get out";else if(!S.inCar&&Math.hypot(hp.x-pos.x,hp.z-pos.z)<5.5)pr="Press E / 🚪 to enter the car"}
if(pr!==S.prompt){S.prompt=pr;prompt_.textContent=pr;prompt_.classList.toggle("hidden",!pr)}
if(eg&&ac){eg.gain.value=S.sound&&S.inCar?.025+Math.min(.03,Math.abs(S.sp)/2000):0;eng.frequency.value=55+Math.abs(S.sp)*5+(keys.gas?10:0)}
mmT-=dt;if(mmT<=0){mmT=.08;minimap()}}
const mm=$("minimap").getContext("2d");
function minimap(){const W=150,c=W/2,sc=.42,h=S.inCar?S.h:hh.a,cx=S.inCar?pos.x:hp.x,cz=S.inCar?pos.z:hp.z,sn=Math.sin(h),cs=Math.cos(h);
const P=(x,z)=>{const dx=x-cx,dz=z-cz;return[c+(dx*cs-dz*sn)*sc,c-(dx*sn+dz*cs)*sc]};
mm.clearRect(0,0,W,W);mm.save();mm.beginPath();mm.arc(c,c,c-2,0,7);mm.clip();mm.fillStyle="#1a1230";mm.fillRect(0,0,W,W);
mm.strokeStyle="#6b5ca8";mm.lineWidth=5;
for(let i=-4;i<=4;i++){let a=P(i*STEP,-CITY),b=P(i*STEP,CITY);mm.beginPath();mm.moveTo(...a);mm.lineTo(...b);mm.stroke();a=P(-CITY,i*STEP);b=P(CITY,i*STEP);mm.beginPath();mm.moveTo(...a);mm.lineTo(...b);mm.stroke()}
mm.fillStyle="#ffc83d";for(const co of coinList){const[x,y]=P(co.position.x,co.position.z);mm.fillRect(x-2,y-2,4,4)}
mm.restore();mm.fillStyle="#00e5ff";mm.beginPath();mm.moveTo(c,c-8);mm.lineTo(c+6,c+7);mm.lineTo(c-6,c+7);mm.fill()}

/* ================= LOOP ================= */
function menuCam(t){const a=t*.12;camera.position.set(Math.sin(a)*60,16,-8+Math.cos(a)*60);camera.lookAt(0,4,-8);sky.position.copy(camera.position)}
let last=performance.now(),mt=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
if(S.state==="play")update(dt);else if(S.state==="menu"){mt+=dt;menuCam(mt);trafficStep(dt);place();hero.visible=false}
renderer.render(scene,camera)}
addEventListener("resize",()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});
requestAnimationFrame(loop);
window.__ready=true;document.dispatchEvent(new Event("rocky-ready"));

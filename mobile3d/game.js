import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';
const $=id=>document.getElementById(id),N=1,E=2,S=4,W=8,opposite={1:4,2:8,4:1,8:2},vectors={1:[0,-1],2:[1,0],4:[0,1],8:[-1,0]};
const route=[[2,0],[2,1],[1,1],[1,2],[1,3],[2,3],[3,3],[3,4],[3,5]],goal=[2,5],rows=5,cols=6,key=(r,c)=>r+','+c;
function direction(a,b){return b[0]<a[0]?N:b[0]>a[0]?S:b[1]>a[1]?E:W}
function rotateMask(mask,n){for(let i=0;i<n;i++)mask=((mask<<1)&15)|((mask>>3)&1);return mask}
function pathMask(i){return (i===0?W:direction(route[i],route[i-1]))|(i===route.length-1?direction(route[i],goal):direction(route[i],route[i+1]))}
let scene,camera,renderer,root,tiles=[],mat,moveCount=0,wet=new Set(),complete=false,restoring=false,restoreStart=0,clock=new THREE.Clock(),flowDrops=[],gardenParts=[];
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m}
function cylinder(parent,rt,rb,h,material,x,y,z,segments=9){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);parent.add(m);return m}
function makeMaterials(){return {stone:new THREE.MeshStandardMaterial({color:0x927b59,roughness:.88}),edge:new THREE.MeshStandardMaterial({color:0x4d4537,roughness:.8}),water:new THREE.MeshStandardMaterial({color:0x35d8e5,emissive:0x087e91,emissiveIntensity:1.25,roughness:.22}),grass:new THREE.MeshStandardMaterial({color:0x397a4b}),leaf:new THREE.MeshStandardMaterial({color:0x397f50}),flower:new THREE.MeshStandardMaterial({color:0xf6c4d2}),gold:new THREE.MeshStandardMaterial({color:0xc7ad72})}}
function addChannel(parent,mask){const waters=[];box(parent,.42,.16,.42,mat.edge,0,.06,0);for(const bit of [N,E,S,W]){if(!(mask&bit))continue;const [dx,dz]=vectors[bit],horizontal=dx!==0,len=.58;box(parent,horizontal?len:.25,.075,horizontal?.25:len,mat.stone,dx*.31,.17,dz*.31);const water=box(parent,horizontal?len*.9:.105,.025,horizontal?.105:len*.9,mat.water,dx*.31,.22,dz*.31);water.visible=false;waters.push(water);for(const side of [-1,1])box(parent,horizontal?len:.075,.13,horizontal?.075:len,mat.gold,dx*.31+(horizontal?0:side*.14),.235,dz*.31+(horizontal?side*.14:0))}return waters}
function makeGarden(){const lawn=box(root,12,.3,10,new THREE.MeshStandardMaterial({color:0x786d49,roughness:1}),0,-.25,0);gardenParts.push({mesh:lawn,kind:'lawn'});const stone=new THREE.MeshStandardMaterial({color:0x8b8067});for(let i=0;i<18;i++){const x=-5.3+(i%6)*2.1,z=-4.2+Math.floor(i/6)*4.1;box(root,.65,.22,.48,stone,x,-.05,z)}for(let i=0;i<13;i++){const x=-5.4+(i*1.73)%10.8,z=i%2?-4.3:4.25;cylinder(root,.13,.19,1.45,mat.edge,x,.55,z);const crown=cylinder(root,.85,.95,1.25,new THREE.MeshStandardMaterial({color:0x716d4c}),x,1.7,z,8);crown.scale.y=1.15;gardenParts.push({mesh:crown,kind:'leaf'});}for(let i=0;i<30;i++){const x=-5.5+(i*1.13)%11,z=-4.5+((i*2.17)%9);cylinder(root,.025,.035,.38,mat.leaf,x,.12,z,5);const bloom=cylinder(root,.12,.04,.11,new THREE.MeshStandardMaterial({color:0x8b7960}),x,.36,z,7);gardenParts.push({mesh:bloom,kind:'flower'});}const pool=cylinder(root,.95,.95,.13,mat.edge,-4.8,.02,-2.55,32);pool.material=new THREE.MeshStandardMaterial({color:0x167f86,roughness:.2,emissive:0x063f47});const disk=new THREE.Mesh(new THREE.CircleGeometry(.78,32),mat.water);disk.rotation.x=-Math.PI/2;disk.position.set(-4.8,.095,-2.55);root.add(disk);cylinder(root,.26,.26,.08,mat.water,-4.8,.27,-2.55,20);box(root,1.2,.12,1.15,mat.gold,4.8,-.02,-2.55)}
function buildBoard(){const board=new THREE.Group();root.add(board);const sx=-(cols-1)*.82/2,sz=-(rows-1)*.82/2;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const cell=new THREE.Group();cell.position.set(sx+c*.82,.28,sz+r*.82);board.add(cell);const pad=box(cell,.76,.18,.76,mat.stone,0,0,0);pad.userData={r,c};let idx=route.findIndex(p=>p[0]===r&&p[1]===c),type=idx>=0?'pipe':(r===goal[0]&&c===goal[1]?'goal':'empty');if(type!=='empty'){const mask=type==='goal'?S:pathMask(idx),waters=addChannel(cell,mask),scramble=type==='pipe'?([1,2,1,3,2,1,3,2,1][idx]||1):0;cell.rotation.y=scramble*Math.PI/2;cell.userData={r,c,type,baseMask:mask,correctMask:rotateMask(mask,scramble),rotation:scramble,initialRotation:scramble,waterPieces:waters};tiles.push(cell);
if(idx===4){
 const valve=new THREE.Group();valve.position.set(0,.43,0);cell.add(valve);
 const body=cylinder(valve,.16,.16,.09,mat.gold,0,0,0,12);
 const shaft=box(valve,.07,.07,.48,mat.edge,0,.08,0);
 const pointer=new THREE.Mesh(new THREE.ConeGeometry(.13,.22,8),mat.gold);pointer.position.set(0,.08,.29);pointer.rotation.x=Math.PI/2;valve.add(pointer);
 valve.userData.valveControl=true;cell.userData.valve={group:valve,rotation:1};
 valve.rotation.y=(1-scramble)*Math.PI/2;
}
}}const source=new THREE.Group();source.position.set(sx-.84,.26,sz+2*.82);board.add(source);cylinder(source,.34,.4,.32,mat.gold,0,.08,0,12);cylinder(source,.26,.26,.08,mat.water,0,.27,0,20);const ring=new THREE.Mesh(new THREE.TorusGeometry(.32,.065,8,24),mat.flower);ring.rotation.x=Math.PI/2;ring.position.set(sx+goal[1]*.82,.63,sz+goal[0]*.82);board.add(ring);board.position.y=.05}
function refreshFlow(){
 wet.clear();
 const byCell=new Map(tiles.map(t=>[key(t.userData.r,t.userData.c),t]));
 const first=byCell.get(key(...route[0]));
 const sourceConnected=!!first&&(first.userData.correctMask&W)!==0;
 const queue=sourceConnected?[[route[0],W]]:[],seen=new Set(sourceConnected?[key(...route[0])]:[]);
 while(queue.length){
  const [[r,c],entry]=queue.shift(),tile=byCell.get(key(r,c));if(!tile)continue;
  const u=tile.userData;
  if(u.valve&&entry!==rotateMask(W,u.valve.rotation))continue;
  wet.add(key(r,c));
  let exits=u.correctMask&~entry;
  if(u.valve)exits=rotateMask(S,u.valve.rotation);
  for(const bit of [N,E,S,W]){
   if(!(exits&bit))continue;
   const [dx,dz]=vectors[bit],nr=r+dz,nc=c+dx,next=byCell.get(key(nr,nc));
   if(!next||!(next.userData.correctMask&opposite[bit]))continue;
   const k=key(nr,nc),nextEntry=opposite[bit];
   if(!seen.has(k)){seen.add(k);queue.push([[nr,nc],nextEntry])}
  }
 }
 tiles.forEach(t=>{const on=wet.has(key(t.userData.r,t.userData.c));t.userData.waterPieces.forEach(w=>w.visible=on)});
 const goalTile=byCell.get(key(...goal));
 const reached=!!goalTile&&wet.has(key(...goal));
 $('status').textContent=reached?'Water reached the garden inlet. Release it into the garden.':wet.size?'Water has reached '+wet.size+' connected channels. Keep routing it.':'The channels are dry. Find the first connection.';
 return reached
}
function onTap(ev){
 if(complete)return;
 const rect=renderer.domElement.getBoundingClientRect(),mouse=new THREE.Vector2((ev.clientX-rect.left)/rect.width*2-1,-((ev.clientY-rect.top)/rect.height)*2+1),ray=new THREE.Raycaster();
 ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(tiles,true);if(!hits.length)return;
 let hit=hits[0].object,control=false,obj=hit;
 while(obj){if(obj.userData.valveControl){control=true;obj=obj.parent;break}if(obj.userData.type)break;obj=obj.parent}
 while(obj&&!obj.userData.type)obj=obj.parent;if(!obj)return;
 const u=obj.userData;
 if(control&&u.valve){u.valve.rotation=(u.valve.rotation+1)%4;u.valve.group.rotation.y=(u.valve.rotation-u.rotation)*Math.PI/2}
 else{u.rotation=(u.rotation+1)%4;u.correctMask=rotateMask(u.baseMask,u.rotation);obj.rotation.y=u.rotation*Math.PI/2;if(u.valve)u.valve.group.rotation.y=(u.valve.rotation-u.rotation)*Math.PI/2}
 moveCount++;$('moves').textContent=moveCount;refreshFlow()
}
function resetBoard(){$('complete').classList.add('hidden');$('game').classList.remove('hidden');tiles.forEach(t=>{const u=t.userData;u.rotation=u.initialRotation;u.correctMask=rotateMask(u.baseMask,u.rotation);t.rotation.y=u.rotation*Math.PI/2;u.waterPieces.forEach(w=>w.visible=false);if(u.valve){u.valve.rotation=1;u.valve.group.rotation.y=(u.valve.rotation-u.rotation)*Math.PI/2}});moveCount=0;complete=false;restoring=false;gardenParts.forEach(part=>{const dry=part.kind==='lawn'?0x786d49:part.kind==='leaf'?0x716d4c:0x8b7960;part.mesh.material.color.setHex(dry);if(part.kind==='flower')part.mesh.scale.setScalar(1)});$('release').textContent='RELEASE WATER ↗';$('moves').textContent='0';$('status').textContent='Turn a channel to begin.';refreshFlow()}
function resize(){if(!renderer)return;const w=$('scene').clientWidth,h=$('scene').clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function animate(){
 const elapsed=clock.getElapsedTime(),pulse=1.05+Math.sin(elapsed*3.2)*.18;
 mat.water.emissiveIntensity=pulse;
 let flowing=0;
 while(flowing<route.length&&wet.has(key(...route[flowing])))flowing++;
 const active=flowing>0,span=Math.max(1,flowing);
 flowDrops.forEach((drop,i)=>{
   drop.visible=active&&i<Math.min(flowDrops.length,flowing*2);
   if(!drop.visible)return;
   const p=((elapsed*.42+i/flowDrops.length)%1)*span;
   const index=Math.min(flowing-1,Math.floor(p)),fraction=p-index;
   const a=route[index],b=route[Math.min(index+1,flowing-1)];
   const sx=-(cols-1)*.82/2,sz=-(rows-1)*.82/2;
   drop.position.set(sx+(a[1]+(b[1]-a[1])*fraction)*.82,.63,sz+(a[0]+(b[0]-a[0])*fraction)*.82);
 });
 if(restoring){
   const t=Math.min(1,(performance.now()-restoreStart)/5200),ease=t*t*(3-2*t);
   gardenParts.forEach(part=>{
     const target=part.kind==='lawn'?new THREE.Color(0x397a4b):part.kind==='leaf'?new THREE.Color(0x397f50):new THREE.Color(0xf6c4d2);
     const dry=part.kind==='lawn'?new THREE.Color(0x786d49):part.kind==='leaf'?new THREE.Color(0x716d4c):new THREE.Color(0x8b7960);
     part.mesh.material.color.copy(dry).lerp(target,ease);
     if(part.kind==='flower')part.mesh.scale.setScalar(.65+ease*.35);
   });
   if(t>=1){restoring=false;$('complete').classList.remove('hidden');}
 }
 renderer.render(scene,camera);
}
function init(){scene=new THREE.Scene();scene.fog=new THREE.Fog(0x527e68,14,27);camera=new THREE.PerspectiveCamera(37,1,.1,100);camera.position.set(8,10,12);camera.lookAt(0,0,0);renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;$('scene').appendChild(renderer.domElement);scene.add(new THREE.HemisphereLight(0xd9f4e3,0x405b40,2.1));const sun=new THREE.DirectionalLight(0xffe6b8,2.2);sun.position.set(-5,10,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);mat=makeMaterials();root=new THREE.Group();scene.add(root);makeGarden();buildBoard();
 const dropGeo=new THREE.SphereGeometry(.055,8,8),dropMat=new THREE.MeshStandardMaterial({color:0x8ffaff,emissive:0x19b9d0,emissiveIntensity:2});
 for(let i=0;i<10;i++){const d=new THREE.Mesh(dropGeo,dropMat);d.visible=false;root.add(d);flowDrops.push(d)}
 resize();window.addEventListener('resize',resize);renderer.domElement.addEventListener('pointerdown',onTap);renderer.setAnimationLoop(animate)}
$('start').addEventListener('click',()=>{$('intro').classList.add('hidden');$('game').classList.remove('hidden');if(!renderer)init();else resize()});$('reset').addEventListener('click',resetBoard);$('release').addEventListener('click',()=>{
 if(!refreshFlow()){$('status').textContent='The spring has not reached the garden. Check the route.';return}
 if(complete||restoring)return;
 complete=true;restoring=true;restoreStart=performance.now();
 $('status').textContent='Water is spreading through the garden…';
 $('release').textContent='GARDEN RESTORING';
});$('again').addEventListener('click',resetBoard);

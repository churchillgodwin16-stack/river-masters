(() => {
function showSafeWaterFallback(reason){
  const base=document.getElementById('game');
  const layer=document.createElement('canvas');
  layer.id='water-fallback';
  Object.assign(layer.style,{position:'fixed',inset:'0',width:'100%',height:'100%',display:'block',zIndex:'0',pointerEvents:'none'});
  document.body.insertBefore(layer,document.body.firstChild);
  const c=layer.getContext('2d');
  const mini=document.getElementById('minimap'),m=mini.getContext('2d');
  let w=0,h=0,t=0,speed=0,steer=0,throttle=0,brake=false,boost=false;
  function resize(){w=layer.width=Math.max(1,innerWidth*devicePixelRatio);h=layer.height=Math.max(1,innerHeight*devicePixelRatio);c.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
  resize();addEventListener('resize',resize);
  const stick=document.getElementById('stick'),knob=stick.querySelector('.stick-knob');let drag=false;
  function move(e){const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,lim=34;steer=Math.max(-1,Math.min(1,dx/lim));knob.style.transform='translate('+Math.max(-lim,Math.min(lim,dx))+'px,0)';}
  stick.addEventListener('pointerdown',e=>{drag=true;stick.setPointerCapture(e.pointerId);move(e);});
  stick.addEventListener('pointermove',e=>{if(drag)move(e);});
  function release(){drag=false;steer=0;knob.style.transform='translate(0,0)';}
  stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);
  function hold(id,down,up){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();if(el.setPointerCapture)el.setPointerCapture(e.pointerId);el.classList.add('is-held');down();});const release=e=>{if(e)e.preventDefault();el.classList.remove('is-held');up();};el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);el.addEventListener('contextmenu',e=>e.preventDefault());}
  hold('throttle',()=>throttle=1,()=>throttle=0);hold('brake',()=>brake=true,()=>brake=false);hold('boost',()=>boost=true,()=>boost=false);
  addEventListener('keydown',e=>{if(e.key==='ArrowUp')throttle=1;if(e.key==='ArrowLeft')steer=-1;if(e.key==='ArrowRight')steer=1;if(e.key==='ArrowDown')brake=true;});
  addEventListener('keyup',e=>{if(e.key==='ArrowUp')throttle=0;if(['ArrowLeft','ArrowRight'].includes(e.key))steer=0;if(e.key==='ArrowDown')brake=false;});
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{document.getElementById('modeLabel').textContent=b.dataset.mode;document.getElementById('startScreen').style.display='none';});
  let last=0;
  function frame(now){
    const dt=Math.min((now-last)/1000,.04)||0;last=now;t+=dt;
    speed=Math.max(0,Math.min(48,speed+throttle*(boost?28:17)*dt-(brake?28:3.8)*dt));
    const sw=innerWidth,sh=innerHeight,dpr=devicePixelRatio;
    c.clearRect(0,0,sw,sh);
    const sky=c.createLinearGradient(0,0,0,sh*.58);sky.addColorStop(0,'#8bc8df');sky.addColorStop(1,'#e3d5b6');c.fillStyle=sky;c.fillRect(0,0,sw,sh);
    const horizon=sh*.39;
    c.fillStyle='#315d50';c.beginPath();c.moveTo(0,horizon+18);c.lineTo(sw*.12,horizon-22);c.lineTo(sw*.24,horizon+12);c.lineTo(sw*.39,horizon-30);c.lineTo(sw*.55,horizon+14);c.lineTo(sw*.72,horizon-24);c.lineTo(sw*.9,horizon+8);c.lineTo(sw,horizon-15);c.lineTo(sw,sh);c.lineTo(0,sh);c.fill();
    const water=c.createLinearGradient(0,horizon,0,sh);water.addColorStop(0,'#2b91ad');water.addColorStop(.45,'#08718f');water.addColorStop(1,'#032d4a');c.fillStyle=water;c.fillRect(0,horizon,sw,sh-horizon);
    c.save();c.beginPath();c.rect(0,horizon,sw,sh-horizon);c.clip();
    for(let i=0;i<42;i++){const y=horizon+((i*31+t*(speed*.7+10))%(sh-horizon));const spread=(y-horizon)/(sh-horizon);const x=((i*137+t*(i%2?18:-13))%sw+sw)%sw;c.strokeStyle=i%3?'rgba(190,240,246,.23)':'rgba(255,255,255,.42)';c.lineWidth=.5+spread*2;c.beginPath();c.moveTo(x-8-spread*28,y);c.lineTo(x+8+spread*42,y);c.stroke();}
    c.restore();
    const cx=sw/2+steer*sw*.09,by=sh*.73;
    c.save();c.translate(cx,by);c.rotate(-steer*.12);
    c.fillStyle='rgba(0,15,25,.35)';c.beginPath();c.ellipse(0,32,sw*.12,18,0,0,Math.PI*2);c.fill();
    c.fillStyle='#d9e5e9';c.beginPath();c.moveTo(-sw*.095,0);c.lineTo(-sw*.055,-48);c.lineTo(-sw*.026,-92);c.lineTo(0,-116);c.lineTo(sw*.026,-92);c.lineTo(sw*.055,-48);c.lineTo(sw*.095,0);c.lineTo(sw*.07,24);c.lineTo(-sw*.07,24);c.closePath();c.fill();
    c.fillStyle='#0b344c';c.beginPath();c.moveTo(-sw*.053,-48);c.lineTo(-sw*.026,-91);c.lineTo(0,-108);c.lineTo(sw*.026,-91);c.lineTo(sw*.053,-48);c.closePath();c.fill();
    c.fillStyle='#1ca7c5';c.fillRect(-sw*.035,-42,sw*.07,10);c.fillStyle='#142d3c';c.fillRect(-sw*.018,-25,sw*.036,22);
    c.restore();
    document.getElementById('speed').textContent=Math.round(speed*2.05);
    document.getElementById('distance').textContent=(t*speed/3600).toFixed(2);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
try {

const canvas=document.getElementById('game'), mini=document.getElementById('minimap'), mctx=mini.getContext('2d');
const engine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,antialias:true});
const scene=new BABYLON.Scene(engine); scene.clearColor=new BABYLON.Color4(.48,.72,.82,1); scene.fogMode=BABYLON.Scene.FOGMODE_EXP2;scene.fogDensity=.0018;scene.fogColor=new BABYLON.Color3(.48,.72,.82);
const camera=new BABYLON.FollowCamera('chase',new BABYLON.Vector3(0,7,-14),scene);camera.radius=13;camera.heightOffset=4.2;camera.rotationOffset=180;camera.cameraAcceleration=.12;camera.maxCameraSpeed=10;camera.attachControl(canvas,true);scene.activeCamera=camera;
const hemi=new BABYLON.HemisphericLight('sky',new BABYLON.Vector3(0,1,0),scene);hemi.intensity=.85;
const sun=new BABYLON.DirectionalLight('sun',new BABYLON.Vector3(-.4,-1,.3),scene);sun.position=new BABYLON.Vector3(40,70,-30);sun.intensity=1.1;
const waterMat=new BABYLON.StandardMaterial('water',scene);waterMat.diffuseColor=new BABYLON.Color3(.025,.32,.48);waterMat.specularColor=new BABYLON.Color3(.75,.9,1);waterMat.specularPower=100;waterMat.emissiveColor=new BABYLON.Color3(.005,.075,.12);

// A real winding river channel over a broad green landscape (not a flat ocean plane).
const terrain=BABYLON.MeshBuilder.CreateGround('river-valley',{width:2200,height:2400,subdivisions:2},scene);
terrain.position.y=-1.25;
const earthMat=new BABYLON.StandardMaterial('river-valley-material',scene);
earthMat.diffuseColor=new BABYLON.Color3(.19,.29,.18);
earthMat.specularColor=new BABYLON.Color3(.04,.06,.04);
terrain.material=earthMat;
function riverCenterX(z){return Math.sin(z*.00115)*24+Math.sin(z*.0032)*5;}
const leftBank=[],rightBank=[],leftShore=[],rightShore=[];
for(let z=-1200;z<=1200;z+=12){
 const x=riverCenterX(z),bend=Math.cos(z*.0038)*.35+Math.cos(z*.0105)*.23;
 leftBank.push(new BABYLON.Vector3(x-32-bend*2,-.25,z));
 rightBank.push(new BABYLON.Vector3(x+32-bend*2,-.25,z));
 leftShore.push(new BABYLON.Vector3(x-37-bend*3,1.2,z));
 rightShore.push(new BABYLON.Vector3(x+37-bend*3,1.2,z));
}
const river=BABYLON.MeshBuilder.CreateRibbon('winding-river',{pathArray:[leftBank,rightBank],sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);
river.material=waterMat;
const bankMat=new BABYLON.StandardMaterial('riverbank-material',scene);
bankMat.diffuseColor=new BABYLON.Color3(.31,.37,.19);
bankMat.specularColor=new BABYLON.Color3(.08,.1,.05);
const bankL=BABYLON.MeshBuilder.CreateRibbon('left-raised-bank',{pathArray:[leftBank,leftShore],sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);bankL.material=bankMat;
const bankR=BABYLON.MeshBuilder.CreateRibbon('right-raised-bank',{pathArray:[rightBank,rightShore],sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);bankR.material=bankMat;
const shoreFoamMat=new BABYLON.StandardMaterial('shore-foam',scene);shoreFoamMat.emissiveColor=new BABYLON.Color3(.18,.28,.24);shoreFoamMat.diffuseColor=new BABYLON.Color3(.55,.66,.48);
const shoreLineL=BABYLON.MeshBuilder.CreateLines('left-water-edge',{points:leftBank.map(p=>new BABYLON.Vector3(p.x,-.12,p.z))},scene);shoreLineL.color=new BABYLON.Color3(.34,.48,.39);shoreLineL.alpha=.72;
const shoreLineR=BABYLON.MeshBuilder.CreateLines('right-water-edge',{points:rightBank.map(p=>new BABYLON.Vector3(p.x,-.12,p.z))},scene);shoreLineR.color=new BABYLON.Color3(.34,.48,.39);shoreLineR.alpha=.72;
// Tree-lined banks make the channel readable from the chase camera.
for(let z=-1100;z<=1100;z+=48){
 const cx=riverCenterX(z);
 for(const side of [-1,1]){
  const tx=cx+side*(46+Math.sin(z*.018)*2),tz=z+Math.sin(z*.07+side)*13;
  const trunk=BABYLON.MeshBuilder.CreateCylinder('river-tree-trunk',{height:5,diameter:.8,tessellation:7},scene);
  trunk.position.set(tx,1.7,tz);
  const bark=new BABYLON.StandardMaterial('bark-'+z+'-'+side,scene);bark.diffuseColor=new BABYLON.Color3(.25,.15,.08);trunk.material=bark;
  const crown=BABYLON.MeshBuilder.CreateSphere('river-tree-crown',{diameter:6,segments:7},scene);
  crown.scaling.y=1.25;crown.position.set(tx,5,tz);
  const leaves=new BABYLON.StandardMaterial('leaves-'+z+'-'+side,scene);leaves.diffuseColor=new BABYLON.Color3(.08,.25+Math.random()*.12,.12);crown.material=leaves;
 }
}

const sunDisk=BABYLON.MeshBuilder.CreateSphere('sun',{diameter:13,segments:24},scene);sunDisk.position=new BABYLON.Vector3(-170,110,330);const sm=new BABYLON.StandardMaterial('sunmat',scene);sm.emissiveColor=new BABYLON.Color3(1,.72,.39);sunDisk.material=sm;
const hull=new BABYLON.Mesh('hull',scene);
{
 const bottom=[[-.62,-2.65],[.62,-2.65],[1.08,1.15],[0,2.95],[-1.08,1.15]];
 const top=[[-1.08,-2.45],[1.08,-2.45],[1.22,1.12],[0,2.95],[-1.22,1.12]];
 const p=[],idx=[];
 for(const [x,z] of bottom)p.push(x,-.28,z);
 for(const [x,z] of top)p.push(x,.42,z);
 for(let i=0;i<5;i++){const n=(i+1)%5;idx.push(i,n,5+n,i,5+n,5+i);}
 idx.push(0,4,3,0,3,2,0,2,1,5,6,7,5,7,8,5,8,9);
 const vd=new BABYLON.VertexData();vd.positions=p;vd.indices=idx;const normals=[];BABYLON.VertexData.ComputeNormals(p,idx,normals);vd.normals=normals;vd.applyToMesh(hull);
}
hull.position.y=.65;const hullMat=new BABYLON.StandardMaterial('hullmat',scene);hullMat.diffuseColor=new BABYLON.Color3(.025,.12,.19);hullMat.specularColor=new BABYLON.Color3(.7,.9,1);hull.material=hullMat;
const deck=BABYLON.MeshBuilder.CreateBox('deck',{width:1.9,height:.22,depth:2.7},scene);deck.position.set(0,1.08,-.35);const deckMat=new BABYLON.StandardMaterial('deckmat',scene);deckMat.diffuseColor=new BABYLON.Color3(.04,.46,.62);deck.material=deckMat;
const glass=new BABYLON.StandardMaterial('glass',scene);glass.diffuseColor=new BABYLON.Color3(.035,.16,.22);glass.specularColor=new BABYLON.Color3(.8,.95,1);glass.alpha=.78;
const trimMat=new BABYLON.StandardMaterial('boat-trim',scene);trimMat.diffuseColor=new BABYLON.Color3(.92,.94,.9);
const seatMat=new BABYLON.StandardMaterial('seat-leather',scene);seatMat.diffuseColor=new BABYLON.Color3(.09,.12,.14);
const parts=[hull,deck];
function addBox(name,w,h,d,x,y,z,mat){const q=BABYLON.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.material=mat;parts.push(q);return q;}
function addCylinder(name,diam,height,x,y,z,mat){const q=BABYLON.MeshBuilder.CreateCylinder(name,{diameter:diam,height,tessellation:16},scene);q.position.set(x,y,z);q.material=mat;parts.push(q);return q;}
deck.position.set(0,.96,-.25);deck.scaling.set(0.88,1,0.86);
addBox('cockpit-floor',1.48,.13,1.72,0,1.17,-.72,seatMat);
addBox('port-seat-cushion',.58,.18,.72,-.39,1.48,-.72,seatMat);
addBox('starboard-seat-cushion',.58,.18,.72,.39,1.48,-.72,seatMat);
addBox('port-seat-back',.58,.58,.16,-.39,1.72,-1.05,seatMat);
addBox('starboard-seat-back',.58,.58,.16,.39,1.72,-1.05,seatMat);
addBox('dashboard',1.28,.3,.22,0,1.62,.18,seatMat);
addBox('windscreen',1.38,.78,.09,0,2.04,.52,glass).rotation.x=-.22;
addBox('windscreen-frame',1.48,.07,.13,0,2.42,.5,trimMat).rotation.x=-.22;
addBox('side-rail-left',.08,.12,2.5,-1.02,1.2,-.2,trimMat);
addBox('side-rail-right',.08,.12,2.5,1.02,1.2,-.2,trimMat);
addBox('bow-stripe',.09,.035,2.9,0,1.09,1.05,trimMat);
addBox('engine-cowl',.72,.52,.62,0,1.18,-2.35,hullMat);
addBox('engine-lower',.24,.72,.24,0,.78,-2.55,seatMat);
addCylinder('steering-wheel',.42,.055,0,1.92,.02,trimMat).rotation.x=Math.PI/2;
const player=new BABYLON.TransformNode('player',scene);parts.forEach(x=>x.parent=player);player.position.y=0;camera.lockedTarget=player;
const rival=player.clone('rival');rival.position.set(7,0,42);rival.scaling.setAll(.88);const rivalMat=new BABYLON.StandardMaterial('rivalmat',scene);rivalMat.diffuseColor=new BABYLON.Color3(.9,.23,.12);rival.getChildMeshes().forEach(x=>{x.material=rivalMat});
function island(x,z,s=1){const land=BABYLON.MeshBuilder.CreateCylinder('island',{height:3*s,diameter:22*s,tessellation:7},scene);land.position.set(x,1.0*s,z);const mat=new BABYLON.StandardMaterial('landmat',scene);mat.diffuseColor=new BABYLON.Color3(.19,.34,.24);land.material=mat;for(let i=0;i<9;i++){const t=BABYLON.MeshBuilder.CreateCylinder('tree',{height:4*s,diameterTop:0,diameterBottom:1.8*s,tessellation:6},scene);t.position.set(x+(Math.random()-.5)*17*s,3*s,z+(Math.random()-.5)*17*s);const tm=new BABYLON.StandardMaterial('treemat',scene);tm.diffuseColor=new BABYLON.Color3(.08,.25,.15);t.material=tm;}}
// Keep this first river course clear; islands will be introduced as mapped obstacles later.
const boats=[];let speed=0,steer=0,throttle=0,reversing=false,boosting=false,mode='FREE CRUISE',elapsed=0,distance=0,view='chase',soundOn=true,engineSound=null;
let audioCtx=null,osc=null,gain=null;
function startAudio(){if(audioCtx||!soundOn)return;try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();osc=audioCtx.createOscillator();gain=audioCtx.createGain();osc.type='sawtooth';osc.frequency.value=55;gain.gain.value=.012;osc.connect(gain);gain.connect(audioCtx.destination);osc.start();engineSound=true;}catch(e){}}
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800)}
function setView(v){view=v;document.querySelectorAll('.view-switch button').forEach(b=>b.classList.toggle('active',b.dataset.view===v));if(v==='rival'){camera.lockedTarget=rival;camera.radius=13;camera.heightOffset=4;}else{camera.lockedTarget=player;camera.radius=v==='top'?32:v==='low'?9:16;camera.heightOffset=v==='top'?25:v==='low'?2.5:5;camera.rotationOffset=v==='top'?180:180;} }
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
document.getElementById('cameraBtn').onclick=()=>{const a=['chase','low','top'];setView(a[(a.indexOf(view)+1)%a.length]);};
document.getElementById('soundBtn').onclick=()=>{soundOn=!soundOn;document.getElementById('soundBtn').textContent=soundOn?'SOUND ON':'SOUND OFF';if(gain)gain.gain.value=soundOn?.012:0;};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.getElementById('modeLabel').textContent=mode;document.getElementById('startScreen').style.display='none';startAudio();toast(mode==='MARATHON'?'Marathon voyage started':'Your voyage has begun');});
const stick=document.getElementById('stick'),knob=stick.querySelector('.stick-knob');let dragging=false;
function moveStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx),dy=(e.clientY-cy),lim=30,l=Math.hypot(dx,dy);if(l>lim){dx=dx/l*lim;dy=dy/l*lim;}knob.style.transform='translate('+dx+'px,'+dy+'px)';steer=Math.max(-1,Math.min(1,dx/lim))*.62;}
stick.addEventListener('pointerdown',e=>{dragging=true;stick.setPointerCapture(e.pointerId);moveStick(e);});stick.addEventListener('pointermove',e=>{if(dragging)moveStick(e);});function release(){dragging=false;steer=0;knob.style.transform='translate(0,0)';}stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);stick.addEventListener('lostpointercapture',release);
const th=document.getElementById('throttle'),br=document.getElementById('brake'),bo=document.getElementById('boost');
function hold(el,down,up){el.addEventListener('pointerdown',e=>{e.preventDefault();if(el.setPointerCapture)el.setPointerCapture(e.pointerId);down();});const release=e=>{if(e)e.preventDefault();up();};el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('contextmenu',e=>e.preventDefault());}
hold(th,()=>{throttle=1;reversing=false;},()=>throttle=0);hold(br,()=>{reversing=true;throttle=0;},()=>reversing=false);hold(bo,()=>boosting=true,()=>boosting=false);
window.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='w')throttle=1;if(e.key==='ArrowLeft'||e.key==='a')steer=-1;if(e.key==='ArrowRight'||e.key==='d')steer=1;if(e.key==='ArrowDown'||e.key==='s')reversing=true;});window.addEventListener('keyup',e=>{if(['ArrowUp','w'].includes(e.key))throttle=0;if(['ArrowLeft','a','ArrowRight','d'].includes(e.key))steer=0;if(['ArrowDown','s'].includes(e.key))reversing=false;});
const wakeMat=new BABYLON.StandardMaterial('wake',scene);wakeMat.diffuseColor=new BABYLON.Color3(.78,.94,1);wakeMat.emissiveColor=new BABYLON.Color3(.12,.22,.27);wakeMat.alpha=.48;wakeMat.specularColor=new BABYLON.Color3(.8,.95,1);
const wakeLeft=BABYLON.MeshBuilder.CreateLines('wake-left',{points:[new BABYLON.Vector3(-.7,.04,-2),new BABYLON.Vector3(-1.3,.03,-5),new BABYLON.Vector3(-2.4,.02,-9),new BABYLON.Vector3(-3.8,.01,-14)],updatable:true},scene);
const wakeRight=BABYLON.MeshBuilder.CreateLines('wake-right',{points:[new BABYLON.Vector3(.7,.04,-2),new BABYLON.Vector3(1.3,.03,-5),new BABYLON.Vector3(2.4,.02,-9),new BABYLON.Vector3(3.8,.01,-14)],updatable:true},scene);
wakeLeft.color=new BABYLON.Color3(.72,.92,1);wakeRight.color=new BABYLON.Color3(.72,.92,1);wakeLeft.alpha=.7;wakeRight.alpha=.7;
let waveTime=0;
scene.onBeforeRenderObservable.add(()=>{
 const dt=Math.min(engine.getDeltaTime()/1000,.04);elapsed+=dt;waveTime+=dt;
 const accel=throttle*(boosting?38:26);if(throttle)speed=Math.min(boosting?52:42,speed+accel*dt);else if(reversing)speed=Math.max(-16,speed-22*dt);else speed-=Math.sign(speed)*Math.min(Math.abs(speed),5*dt);
 const turnFactor=.34+Math.abs(speed)/110;player.rotation.y+=steer*turnFactor*dt*1.15*(speed<0?-1:1);
 const nextX=player.position.x+Math.sin(player.rotation.y)*speed*dt*.58;
 const nextZ=player.position.z+Math.cos(player.rotation.y)*speed*dt*.58;
 const riverCenter=riverCenterX(nextZ),edge=Math.abs(nextX-riverCenter);
 if(edge>26){speed=0;player.rotation.y=Math.atan2(riverCenter-nextX,1);player.position.x=riverCenter+Math.sign(nextX-riverCenter)*26;if(!player._bankHit||elapsed-player._bankHit>1.5){toast('RIVER BANK — TURN BACK');player._bankHit=elapsed;}}
 else{player.position.x=nextX;player.position.z=nextZ;}
 player.position.y=Math.sin(waveTime*1.5+player.position.z*.012)*.035;player.rotation.z=-steer*Math.min(Math.abs(speed)/80,.45)*.10;player.rotation.x=Math.sin(waveTime*1.2)*.009;
 const wakeLength=2+Math.min(Math.abs(speed)*.19,10),wakeSpread=.7+Math.min(Math.abs(speed)*.055,2.2);
 const wakePoints=(side)=>{const pts=[];for(let i=0;i<4;i++){const t=i/3,d=2+t*wakeLength,spread=.7+t*wakeSpread;pts.push(new BABYLON.Vector3(Math.sin(player.rotation.y)*-d+Math.cos(player.rotation.y)*side*spread,player.position.y+.035-t*.008,player.position.z-Math.cos(player.rotation.y)*d+Math.sin(player.rotation.y)*side*spread));}return pts;};
 BABYLON.MeshBuilder.CreateLines('wake-left',{points:wakePoints(-1),instance:wakeLeft});BABYLON.MeshBuilder.CreateLines('wake-right',{points:wakePoints(1),instance:wakeRight});
 wakeLeft.isVisible=Math.abs(speed)>2;wakeRight.isVisible=Math.abs(speed)>2;
 distance+=Math.max(0,speed)*dt/3600;document.getElementById('speed').textContent=Math.round(Math.abs(speed)*2.05);document.getElementById('distance').textContent=distance.toFixed(2);
 const rivalSpeed=25+Math.sin(elapsed*.35)*3;rival.position.z+=rivalSpeed*dt*.42;rival.position.x=7+Math.sin(elapsed*.12)*5;rival.rotation.y=Math.sin(elapsed*.12)*.13;
 const gap=Math.round((rival.position.z-player.position.z)*2.4);document.getElementById('rivalLabel').textContent=gap>=0?'RIVAL '+gap+' m AHEAD':'RIVAL '+Math.abs(gap)+' m BEHIND';

 if(gain&&osc){osc.frequency.setTargetAtTime(48+speed*2.4,audioCtx.currentTime,.08);gain.gain.setTargetAtTime(soundOn?.009:0,audioCtx.currentTime,.1);}
 drawMap();
});
function drawMap(){
 mctx.clearRect(0,0,240,160);
 mctx.fillStyle='#20372d';mctx.fillRect(0,0,240,160);
 mctx.lineCap='round';mctx.lineJoin='round';
 function riverPath(offset=0){mctx.beginPath();for(let z=player.position.z+260;z>=player.position.z-105;z-=8){const x=120+(riverCenterX(z)-player.position.x)*.43+offset;const y=130-(z-player.position.z)*.34;if(z===player.position.z+260)mctx.moveTo(x,y);else mctx.lineTo(x,y);}}
 riverPath();mctx.strokeStyle='#8c9870';mctx.lineWidth=35;mctx.stroke();
 riverPath();mctx.strokeStyle='#167b9a';mctx.lineWidth=31;mctx.stroke();
 riverPath();mctx.strokeStyle='rgba(155,225,235,.24)';mctx.lineWidth=1.5;mctx.stroke();
 const ry=130-(rival.position.z-player.position.z)*.34,rx=120+(rival.position.x-player.position.x)*.43;
 mctx.fillStyle='#ff765f';mctx.beginPath();mctx.arc(rx,ry,4,0,Math.PI*2);mctx.fill();
 mctx.fillStyle='#fff';mctx.beginPath();mctx.moveTo(120,119);mctx.lineTo(114,134);mctx.lineTo(126,134);mctx.closePath();mctx.fill();
 mctx.strokeStyle='rgba(255,255,255,.55)';mctx.lineWidth=1;mctx.strokeRect(1,1,238,158);
}
engine.runRenderLoop(()=>{try{scene.render();}catch(err){engine.stopRenderLoop();showSafeWaterFallback(err.message);}});
engine.onContextLostObservable.add(()=>{engine.stopRenderLoop();showSafeWaterFallback('WebGL context lost');});
window.addEventListener('resize',()=>engine.resize());
} catch(err) { console.error('River Masters 3D startup failed:',err); showSafeWaterFallback(err.message); }
})();
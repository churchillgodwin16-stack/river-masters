(() => {
const canvas=document.getElementById('game'), mini=document.getElementById('minimap'), mctx=mini.getContext('2d');
const engine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,antialias:true});
const scene=new BABYLON.Scene(engine); scene.clearColor=new BABYLON.Color4(.48,.72,.82,1); scene.fogMode=BABYLON.Scene.FOGMODE_EXP2;scene.fogDensity=.0018;scene.fogColor=new BABYLON.Color3(.48,.72,.82);
const camera=new BABYLON.FollowCamera('chase',new BABYLON.Vector3(0,7,-14),scene);camera.radius=16;camera.heightOffset=5;camera.rotationOffset=180;camera.cameraAcceleration=.045;camera.maxCameraSpeed=18;camera.attachControl(canvas,true);scene.activeCamera=camera;
const hemi=new BABYLON.HemisphericLight('sky',new BABYLON.Vector3(0,1,0),scene);hemi.intensity=.85;
const sun=new BABYLON.DirectionalLight('sun',new BABYLON.Vector3(-.4,-1,.3),scene);sun.position=new BABYLON.Vector3(40,70,-30);sun.intensity=1.1;
const waterMat=new BABYLON.StandardMaterial('water',scene);waterMat.diffuseColor=new BABYLON.Color3(.025,.32,.48);waterMat.specularColor=new BABYLON.Color3(.75,.9,1);waterMat.specularPower=100;waterMat.emissiveColor=new BABYLON.Color3(.005,.075,.12);
const water=BABYLON.MeshBuilder.CreateGround('ocean',{width:1800,height:1800,subdivisions:100},scene);water.position.y=-.35;water.material=waterMat;
const sunDisk=BABYLON.MeshBuilder.CreateSphere('sun',{diameter:13,segments:24},scene);sunDisk.position=new BABYLON.Vector3(-170,110,330);const sm=new BABYLON.StandardMaterial('sunmat',scene);sm.emissiveColor=new BABYLON.Color3(1,.72,.39);sunDisk.material=sm;
const hull=BABYLON.MeshBuilder.CreateBox('hull',{width:2.35,height:.75,depth:5.2},scene);hull.position.y=.65;const hullMat=new BABYLON.StandardMaterial('hullmat',scene);hullMat.diffuseColor=new BABYLON.Color3(.025,.12,.19);hullMat.specularColor=new BABYLON.Color3(.7,.9,1);hull.material=hullMat;
const bow=BABYLON.MeshBuilder.CreateCylinder('bow',{height:2.35,diameter:2.3,tessellation:3},scene);bow.rotation.z=Math.PI/2;bow.rotation.y=Math.PI/2;bow.scaling.z=1.12;bow.position.set(0,.62,2.65);bow.material=hullMat;
const deck=BABYLON.MeshBuilder.CreateBox('deck',{width:1.9,height:.22,depth:2.7},scene);deck.position.set(0,1.08,-.35);const deckMat=new BABYLON.StandardMaterial('deckmat',scene);deckMat.diffuseColor=new BABYLON.Color3(.04,.46,.62);deck.material=deckMat;
const cabin=BABYLON.MeshBuilder.CreateBox('cabin',{width:1.35,height:.9,depth:1.25},scene);cabin.position.set(0,1.58,-.65);const glass=new BABYLON.StandardMaterial('glass',scene);glass.diffuseColor=new BABYLON.Color3(.03,.12,.17);glass.alpha=.82;cabin.material=glass;
const player=new BABYLON.TransformNode('player',scene);[hull,bow,deck,cabin].forEach(x=>x.parent=player);player.position.y=0;camera.lockedTarget=player;
const rival=player.clone('rival');rival.position.set(7,0,42);rival.scaling.setAll(.88);const rivalMat=new BABYLON.StandardMaterial('rivalmat',scene);rivalMat.diffuseColor=new BABYLON.Color3(.9,.23,.12);rival.getChildMeshes().forEach(x=>{x.material=rivalMat});
function island(x,z,s=1){const land=BABYLON.MeshBuilder.CreateCylinder('island',{height:3*s,diameter:22*s,tessellation:7},scene);land.position.set(x,1.0*s,z);const mat=new BABYLON.StandardMaterial('landmat',scene);mat.diffuseColor=new BABYLON.Color3(.19,.34,.24);land.material=mat;for(let i=0;i<9;i++){const t=BABYLON.MeshBuilder.CreateCylinder('tree',{height:4*s,diameterTop:0,diameterBottom:1.8*s,tessellation:6},scene);t.position.set(x+(Math.random()-.5)*17*s,3*s,z+(Math.random()-.5)*17*s);const tm=new BABYLON.StandardMaterial('treemat',scene);tm.diffuseColor=new BABYLON.Color3(.08,.25,.15);t.material=tm;}}
island(-75,95,1.2);island(100,210,1.7);island(65,-150,1.1);island(-150,-210,1.5);
const boats=[];let speed=0,steer=0,throttle=0,braking=false,boosting=false,mode='FREE CRUISE',elapsed=0,distance=0,view='chase',soundOn=true,engineSound=null;
let audioCtx=null,osc=null,gain=null;
function startAudio(){if(audioCtx||!soundOn)return;try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();osc=audioCtx.createOscillator();gain=audioCtx.createGain();osc.type='sawtooth';osc.frequency.value=55;gain.gain.value=.012;osc.connect(gain);gain.connect(audioCtx.destination);osc.start();engineSound=true;}catch(e){}}
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800)}
function setView(v){view=v;document.querySelectorAll('.view-switch button').forEach(b=>b.classList.toggle('active',b.dataset.view===v));if(v==='rival'){camera.lockedTarget=rival;camera.radius=13;camera.heightOffset=4;}else{camera.lockedTarget=player;camera.radius=v==='top'?32:v==='low'?9:16;camera.heightOffset=v==='top'?25:v==='low'?2.5:5;camera.rotationOffset=v==='top'?180:180;} }
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
document.getElementById('cameraBtn').onclick=()=>{const a=['chase','low','top'];setView(a[(a.indexOf(view)+1)%a.length]);};
document.getElementById('soundBtn').onclick=()=>{soundOn=!soundOn;document.getElementById('soundBtn').textContent=soundOn?'SOUND ON':'SOUND OFF';if(gain)gain.gain.value=soundOn?.012:0;};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.getElementById('modeLabel').textContent=mode;document.getElementById('startScreen').style.display='none';startAudio();toast(mode==='MARATHON'?'Marathon voyage started':'Your voyage has begun');});
const stick=document.getElementById('stick'),knob=stick.querySelector('.stick-knob');let dragging=false;
function moveStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx),dy=(e.clientY-cy),lim=34,l=Math.hypot(dx,dy);if(l>lim){dx=dx/l*lim;dy=dy/l*lim;}knob.style.transform='translate('+dx+'px,'+dy+'px)';steer=dx/lim;}
stick.addEventListener('pointerdown',e=>{dragging=true;stick.setPointerCapture(e.pointerId);moveStick(e);});stick.addEventListener('pointermove',e=>{if(dragging)moveStick(e);});function release(){dragging=false;steer=0;knob.style.transform='translate(0,0)';}stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);
const th=document.getElementById('throttle'),br=document.getElementById('brake'),bo=document.getElementById('boost');
function hold(el,down,up){el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);down();});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));}
hold(th,()=>throttle=1,()=>throttle=0);hold(br,()=>braking=true,()=>braking=false);hold(bo,()=>boosting=true,()=>boosting=false);
window.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='w')throttle=1;if(e.key==='ArrowLeft'||e.key==='a')steer=-1;if(e.key==='ArrowRight'||e.key==='d')steer=1;if(e.key==='ArrowDown'||e.key==='s')braking=true;});window.addEventListener('keyup',e=>{if(['ArrowUp','w'].includes(e.key))throttle=0;if(['ArrowLeft','a','ArrowRight','d'].includes(e.key))steer=0;if(['ArrowDown','s'].includes(e.key))braking=false;});
const wakeMat=new BABYLON.StandardMaterial('wake',scene);wakeMat.diffuseColor=new BABYLON.Color3(.75,.94,1);wakeMat.alpha=.26;
let waveTime=0;
scene.onBeforeRenderObservable.add(()=>{
 const dt=Math.min(engine.getDeltaTime()/1000,.04);elapsed+=dt;waveTime+=dt;
 const accel=throttle*(boosting?30:17);speed+=accel*dt;speed-= (braking?29:4.5)*dt;speed=Math.max(0,Math.min(speed,boosting?58:42));
 const turnFactor=.25+speed/38;player.rotation.y+=steer*turnFactor*dt*1.9;
 player.position.x+=Math.sin(player.rotation.y)*speed*dt*.42;player.position.z+=Math.cos(player.rotation.y)*speed*dt*.42;
 player.position.y=Math.sin(waveTime*2.2+player.position.z*.025)*.10;player.rotation.z=-steer*Math.min(speed/50,.7)*.12;player.rotation.x=Math.sin(waveTime*1.7)*.018;
 distance+=speed*dt/3600;document.getElementById('speed').textContent=Math.round(speed*1.85);document.getElementById('distance').textContent=distance.toFixed(2);
 const rivalSpeed=25+Math.sin(elapsed*.35)*3;rival.position.z+=rivalSpeed*dt*.42;rival.position.x=7+Math.sin(elapsed*.12)*5;rival.rotation.y=Math.sin(elapsed*.12)*.13;
 const gap=Math.round((rival.position.z-player.position.z)*1.8);document.getElementById('rivalLabel').textContent=gap>=0?'RIVAL '+gap+' m AHEAD':'RIVAL '+Math.abs(gap)+' m BEHIND';
 water.position.x=player.position.x;water.position.z=player.position.z;
 if(gain&&osc){osc.frequency.setTargetAtTime(48+speed*2.4,audioCtx.currentTime,.08);gain.gain.setTargetAtTime(soundOn?.009:0,audioCtx.currentTime,.1);}
 drawMap();
});
function drawMap(){mctx.clearRect(0,0,240,160);mctx.fillStyle='#0a354b';mctx.fillRect(0,0,240,160);mctx.strokeStyle='#4c91a7';mctx.globalAlpha=.35;mctx.lineWidth=1;for(let x=0;x<240;x+=24){mctx.beginPath();mctx.moveTo(x,0);mctx.lineTo(x,160);mctx.stroke();}for(let y=0;y<160;y+=24){mctx.beginPath();mctx.moveTo(0,y);mctx.lineTo(240,y);mctx.stroke();}mctx.globalAlpha=1;const px=120+Math.max(-90,Math.min(90,player.position.x*.18)),py=126; mctx.fillStyle='#59e5ff';mctx.beginPath();mctx.arc(px,py,5,0,Math.PI*2);mctx.fill();mctx.fillStyle='#ff785e';mctx.beginPath();mctx.arc(120+Math.max(-90,Math.min(90,rival.position.x*.18)),Math.max(12,py-(rival.position.z-player.position.z)*.18),4,0,Math.PI*2);mctx.fill();mctx.strokeStyle='#70e9ff';mctx.setLineDash([4,4]);mctx.beginPath();mctx.moveTo(px,py);mctx.lineTo(120,14);mctx.stroke();mctx.setLineDash([]);}
engine.runRenderLoop(()=>scene.render());window.addEventListener('resize',()=>engine.resize());
})();
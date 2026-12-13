(() => {
'use strict';
const canvas=document.getElementById('game'), mini=document.getElementById('minimap'), mctx=mini.getContext('2d');
const engine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,antialias:true});
const scene=new BABYLON.Scene(engine);
scene.clearColor=new BABYLON.Color4(.66,.79,.86,1);
scene.fogMode=BABYLON.Scene.FOGMODE_EXP2;scene.fogDensity=.00072;scene.fogColor=new BABYLON.Color3(.66,.79,.86);
const camera=new BABYLON.FollowCamera('chase',new BABYLON.Vector3(0,8,-18),scene);
camera.radius=19;camera.heightOffset=6;camera.rotationOffset=180;camera.cameraAcceleration=.035;camera.maxCameraSpeed=20;camera.lockedTarget=null;scene.activeCamera=camera;
const hemi=new BABYLON.HemisphericLight('skyLight',new BABYLON.Vector3(0,1,0),scene);hemi.intensity=.95;hemi.groundColor=new BABYLON.Color3(.28,.31,.25);
const sun=new BABYLON.DirectionalLight('sunLight',new BABYLON.Vector3(-.45,-1,.3),scene);sun.position=new BABYLON.Vector3(100,150,-80);sun.intensity=1.35;
const mat=(name,color,rough=.7)=>{const m=new BABYLON.StandardMaterial(name,scene);m.diffuseColor=BABYLON.Color3.FromHexString(color);m.specularColor=new BABYLON.Color3(.24,.27,.28);m.specularPower=rough<.3?90:24;return m;};
const waterMat=new BABYLON.StandardMaterial('riverWater',scene);waterMat.diffuseColor=new BABYLON.Color3(.035,.31,.39);waterMat.specularColor=new BABYLON.Color3(.72,.9,.94);waterMat.specularPower=110;waterMat.emissiveColor=new BABYLON.Color3(.012,.075,.085);
const sandMat=mat('riverSand','#9b9870'),grassMat=mat('riverGrass','#526c42'),grass2=mat('sunlitGrass','#70824b'),trunkMat=mat('treeTrunks','#594331'),leafMats=['#244b32','#315d38','#3c6840','#527343'].map((c,i)=>mat('foliage'+i,c)),rockMat=mat('riverStone','#77796f');
const waterWidth=112, rows=260, cols=24, waterPositions=[],waterIndices=[],waterBase=[];
function riverX(z){return Math.sin(z*.0031)*34+Math.sin(z*.00105)*44;}
for(let j=0;j<=rows;j++){let z=-180+j*7;for(let i=0;i<=cols;i++){let u=i/cols,x=riverX(z)+(u-.5)*waterWidth;waterPositions.push(x,-.32,z);waterBase.push(x,-.32,z);if(j<rows&&i<cols){let a=j*(cols+1)+i,b=a+cols+1;waterIndices.push(a,b,a+1,b,b+1,a+1);}}}
const water=BABYLON.MeshBuilder.CreateGround('riverSurface',{width:1,height:1},scene);
const wdata=new BABYLON.VertexData();wdata.positions=waterPositions;wdata.indices=waterIndices;wdata.normals=[];wdata.applyToMesh(water,true);water.material=waterMat;water.isPickable=false;
const wp=water.getVerticesData(BABYLON.VertexBuffer.PositionKind);
const landMat=grassMat;
function ribbon(name,side){const p=[],idx=[],r=220,c=8;for(let j=0;j<=r;j++){let z=-180+j*8,center=riverX(z);for(let i=0;i<=c;i++){let t=i/c,inner=side*(waterWidth/2+2),outer=side*(waterWidth/2+105),x=center+inner+(outer-inner)*t;let h=-.65+Math.sin(z*.037+i*1.7)*.42+Math.sin(z*.013+i*.8)*.65;p.push(x,h,z);if(j<r&&i<c){let a=j*(c+1)+i,b=a+c+1;if(side===1)idx.push(a,b,a+1,a+1,b,b+1);else idx.push(a,a+1,b,a+1,b+1,b);}}}let mesh=new BABYLON.Mesh(name,scene),vd=new BABYLON.VertexData();vd.positions=p;vd.indices=idx;BABYLON.VertexData.ComputeNormals(p,idx,vd.normals=[]);vd.applyToMesh(mesh);mesh.material=landMat;mesh.isPickable=false;return mesh;}
ribbon('leftRiverBank',-1);ribbon('rightRiverBank',1);
function makeTree(x,z,s){const root=new BABYLON.TransformNode('riverTree',scene);root.position.set(x,0,z);root.scaling.setAll(s);const trunk=BABYLON.MeshBuilder.CreateCylinder('trunk',{height:5,diameterTop:.45,diameterBottom:.9,tessellation:7},scene);trunk.position.y=2;trunk.material=trunkMat;trunk.parent=root;for(let k=0;k<3;k++){const crown=BABYLON.MeshBuilder.CreateCylinder('crown',{height:5.2-k*.7,diameterTop:.05,diameterBottom:4.4-k*.8,tessellation:7},scene);crown.position.y=4.2+k*1.55;crown.material=leafMats[Math.floor(Math.random()*leafMats.length)];crown.parent=root;}return root;}
for(let z=-110;z<1550;z+=19){for(const side of [-1,1]){const edge=waterWidth/2+8+Math.random()*53;makeTree(riverX(z)+side*edge,z+(Math.random()-.5)*9,.72+Math.random()*.8);if(Math.random()>.42){const rock=BABYLON.MeshBuilder.CreateIcoSphere('riverRock',{radius:1+Math.random()*2,subdivisions:1},scene);rock.position.set(riverX(z)+side*(waterWidth/2+3+Math.random()*9),-.05,z+Math.random()*7);rock.scaling.y=.55;rock.material=rockMat;}}}
function makeBoat(name,color){const root=new BABYLON.TransformNode(name,scene), hullMat=mat(name+'Hull',color,.22), trim=mat(name+'Trim','#e7e6d9',.25), glass=mat(name+'Glass','#173746',.12),seat=mat(name+'Seat','#242d32',.6);
const stations=[[-3.9,.12,.12,.45],[-3.25,.82,.28,.8],[-2.1,1.05,.42,.9],[0,1.1,.48,.92],[2.25,.88,.38,.83],[3.5,.42,.2,.65]];
const p=[],ix=[];for(const [z,w,keel,top] of stations){p.push(-w,keel,z,w,keel,z,-w,top,z,w,top,z);}
for(let j=0;j<stations.length-1;j++){let a=j*4,b=a+4;ix.push(a,b,a+2,b,b+2,a+2,a+1,a+3,b+1,a+3,b+3,b+1,a,a+1,b,a+1,b+1,b);}
const mesh=new BABYLON.Mesh(name+'HullMesh',scene),vd=new BABYLON.VertexData();vd.positions=p;vd.indices=ix;vd.normals=[];BABYLON.VertexData.ComputeNormals(p,ix,vd.normals);vd.applyToMesh(mesh);mesh.material=hullMat;mesh.parent=root;
const deck=BABYLON.MeshBuilder.CreateBox(name+'Deck',{width:1.72,height:.18,depth:4.5},scene);deck.position.set(0,.88,-.15);deck.material=trim;deck.parent=root;
const cockpit=BABYLON.MeshBuilder.CreateBox(name+'Cockpit',{width:1.48,height:.78,depth:1.72},scene);cockpit.position.set(0,1.35,-.85);cockpit.material=glass;cockpit.parent=root;
const roof=BABYLON.MeshBuilder.CreateBox(name+'Canopy',{width:1.55,height:.12,depth:1.8},scene);roof.position.set(0,1.78,-.8);roof.material=hullMat;roof.parent=root;
const seatMesh=BABYLON.MeshBuilder.CreateBox(name+'Seat',{width:1.1,height:.28,depth:.65},scene);seatMesh.position.set(0,1.05,-1.65);seatMesh.material=seat;seatMesh.parent=root;
for(const side of [-1,1]){const rail=BABYLON.MeshBuilder.CreateBox(name+'Rail',{width:.09,height:.16,depth:3.5},scene);rail.position.set(side*.89,.98,-.05);rail.material=trim;rail.parent=root;}
const windshield=BABYLON.MeshBuilder.CreateBox(name+'Windshield',{width:1.34,height:.48,depth:.07},scene);windshield.position.set(0,1.62,.03);windshield.rotation.x=-.22;windshield.material=glass;windshield.parent=root;
const motor=BABYLON.MeshBuilder.CreateBox(name+'Outboard',{width:.48,height:.72,depth:.5},scene);motor.position.set(0,.42,-3.75);motor.material=mat(name+'Motor','#343b40');motor.parent=root;
return root;}
const player=makeBoat('playerBoat','#d94b25');player.position.set(riverX(0),0,0);camera.lockedTarget=player;
const rival=makeBoat('trafficBoat','#e8bd32');rival.position.set(riverX(52)+17,0,52);rival.scaling.setAll(.82);
const boats=[rival];
const wakeMat=new BABYLON.StandardMaterial('boatWake',scene);wakeMat.diffuseColor=new BABYLON.Color3(.8,.94,.95);wakeMat.emissiveColor=new BABYLON.Color3(.15,.22,.22);wakeMat.alpha=.28;wakeMat.specularColor=new BABYLON.Color3(.8,.9,1);
const wakeL=BABYLON.MeshBuilder.CreateGround('leftWake',{width:1.2,height:8},scene);wakeL.material=wakeMat;wakeL.parent=player;wakeL.position.set(-.75,-.12,-4.5);
const wakeR=BABYLON.MeshBuilder.CreateGround('rightWake',{width:1.2,height:8},scene);wakeR.material=wakeMat;wakeR.parent=player;wakeR.position.set(.75,-.12,-4.5);
let speed=0,steer=0,throttle=0,braking=false,boosting=false,mode='FREE CRUISE',elapsed=0,distance=0,view='chase',soundOn=true,audioCtx=null,osc=null,gain=null;
function startAudio(){if(audioCtx||!soundOn)return;try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();osc=audioCtx.createOscillator();gain=audioCtx.createGain();osc.type='sawtooth';osc.frequency.value=55;gain.gain.value=.009;osc.connect(gain);gain.connect(audioCtx.destination);osc.start();}catch(e){}}
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800);}
function setView(v){view=v;document.querySelectorAll('.view-switch button').forEach(b=>b.classList.toggle('active',b.dataset.view===v));camera.lockedTarget=v==='rival'?rival:player;camera.radius=v==='top'?37:v==='low'?10:v==='rival'?17:19;camera.heightOffset=v==='top'?32:v==='low'?2.8:6;camera.rotationOffset=v==='top'?180:180;}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
document.getElementById('cameraBtn').onclick=()=>{const a=['chase','low','top'];setView(a[(a.indexOf(view)+1)%a.length]);};
document.getElementById('soundBtn').onclick=()=>{soundOn=!soundOn;document.getElementById('soundBtn').textContent=soundOn?'SOUND ON':'SOUND OFF';if(gain)gain.gain.value=soundOn?.009:0;};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.getElementById('modeLabel').textContent=mode;document.getElementById('startScreen').style.display='none';startAudio();toast(mode==='MARATHON'?'Marathon voyage started':'Your voyage has begun');});
const stick=document.getElementById('stick'),knob=stick.querySelector('.stick-knob');let dragging=false;
function moveStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,lim=34,l=Math.hypot(dx,dy);if(l>lim){dx=dx/l*lim;dy=dy/l*lim;}knob.style.transform='translate('+dx+'px,'+dy+'px)';steer=dx/lim;}
stick.addEventListener('pointerdown',e=>{dragging=true;stick.setPointerCapture(e.pointerId);moveStick(e);});stick.addEventListener('pointermove',e=>{if(dragging)moveStick(e);});function release(){dragging=false;steer=0;knob.style.transform='translate(0,0)';}stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);
const th=document.getElementById('throttle'),br=document.getElementById('brake'),bo=document.getElementById('boost');
function hold(el,down,up){el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);down();});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));}
hold(th,()=>throttle=1,()=>throttle=0);hold(br,()=>braking=true,()=>braking=false);hold(bo,()=>boosting=true,()=>boosting=false);
window.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='w')throttle=1;if(e.key==='ArrowLeft'||e.key==='a')steer=-1;if(e.key==='ArrowRight'||e.key==='d')steer=1;if(e.key==='ArrowDown'||e.key==='s')braking=true;});
window.addEventListener('keyup',e=>{if(['ArrowUp','w'].includes(e.key))throttle=0;if(['ArrowLeft','a','ArrowRight','d'].includes(e.key))steer=0;if(['ArrowDown','s'].includes(e.key))braking=false;});
let waveTime=0;
scene.onBeforeRenderObservable.add(()=>{const dt=Math.min(engine.getDeltaTime()/1000,.04);elapsed+=dt;waveTime+=dt;
const accel=throttle*(boosting?27:15);speed+=accel*dt;speed-=(braking?28:3.7)*dt;speed=Math.max(0,Math.min(speed,boosting?54:38));
player.rotation.y+=steer*(.22+speed/42)*dt*1.65;
const forward=Math.cos(player.rotation.y),side=Math.sin(player.rotation.y);
player.position.x+=side*speed*dt*.38;player.position.z+=forward*speed*dt*.38;
const center=riverX(player.position.z),offset=player.position.x-center;
player.position.y=-.12+Math.sin(waveTime*2.1+player.position.z*.035)*.055;
player.rotation.z=-steer*Math.min(speed/48,.8)*.1;player.rotation.x=Math.sin(waveTime*1.5)*.012;
if(Math.abs(offset)>waterWidth*.39){speed*=.985;}
distance+=speed*dt/3600;document.getElementById('speed').textContent=Math.round(speed*1.85);document.getElementById('distance').textContent=distance.toFixed(2);
const rz=player.position.z+52;rival.position.z=rz;rival.position.x=riverX(rz)+Math.sin(elapsed*.45)*19;rival.rotation.y=Math.atan2(riverX(rz+5)-riverX(rz),5);
const gap=Math.round((rival.position.z-player.position.z)*1.8);document.getElementById('rivalLabel').textContent='TRAFFIC '+Math.abs(gap)+' m '+(gap>=0?'AHEAD':'BEHIND');
const arr=water.getVerticesData(BABYLON.VertexBuffer.PositionKind);for(let i=0;i<arr.length;i+=3){const x=waterBase[i],z=waterBase[i+2];arr[i+1]=-.32+Math.sin(x*.13+waveTime*1.6)*.12+Math.sin(z*.09-waveTime*1.25)*.09+Math.sin((x+z)*.045+waveTime)*.06;}water.updateVerticesData(BABYLON.VertexBuffer.PositionKind,arr);BABYLON.VertexData.ComputeNormals(arr,waterIndices,water.getVerticesData(BABYLON.VertexBuffer.NormalKind));water.updateVerticesData(BABYLON.VertexBuffer.NormalKind,water.getVerticesData(BABYLON.VertexBuffer.NormalKind));
if(gain&&osc){osc.frequency.setTargetAtTime(48+speed*2.1,audioCtx.currentTime,.08);gain.gain.setTargetAtTime(soundOn?.009:0,audioCtx.currentTime,.1);}
drawMap();});
function drawMap(){mctx.clearRect(0,0,240,160);mctx.fillStyle='#164b42';mctx.fillRect(0,0,240,160);mctx.beginPath();for(let y=0;y<=160;y+=2){let z=player.position.z+(80-y)*2.1,x=120+(riverX(z)-riverX(player.position.z))*1.15;if(y===0)mctx.moveTo(x,y);else mctx.lineTo(x,y);}mctx.strokeStyle='#4d9b91';mctx.lineWidth=42;mctx.stroke();mctx.strokeStyle='#65b8b0';mctx.lineWidth=34;mctx.stroke();mctx.fillStyle='#f8df75';mctx.beginPath();mctx.arc(120,124,5,0,Math.PI*2);mctx.fill();mctx.fillStyle='#ff7457';mctx.beginPath();mctx.arc(120+(rival.position.x-player.position.x)*.7,124-(rival.position.z-player.position.z)*.45,4,0,Math.PI*2);mctx.fill();}
engine.runRenderLoop(()=>scene.render());window.addEventListener('resize',()=>engine.resize());
})();
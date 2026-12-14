(()=>{
'use strict';
const $=id=>document.getElementById(id),dirs=['N','E','S','W'],delta={N:[-1,0],E:[0,1],S:[1,0],W:[0,-1]};
const base={straight:['E','W'],elbow:['N','E'],tee:['N','E','W'],cross:['N','E','S','W']};
function makeGardenLevel(name,world,stage,difficulty,rows,cols,path,goal,story,prompt,decoyCount){
 const solution={},tiles=[],occupied=new Set(path.map(([r,c])=>r+','+c));
 const dir=(a,b)=>b[0]<a[0]?'N':b[0]>a[0]?'S':b[1]>a[1]?'E':'W';
 const rotatePorts=(ports,n)=>{let out=ports.slice();for(let i=0;i<n;i++)out=out.map(d=>dirs[(dirs.indexOf(d)+1)%4]);return out};
 path.forEach((p,i)=>{
  const prev=i===0?'W':dir(path[i],path[i-1]);
  const next=i===path.length-1?dir(path[i],goal):dir(path[i],path[i+1]);
  const wanted=[prev,next],type=(dirs.indexOf(prev)%2)!==(dirs.indexOf(next)%2)?'elbow':'straight';
  const basePorts=base[type];let rot=0;
  for(;rot<4;rot++){const got=rotatePorts(basePorts,rot);if(wanted.every(d=>got.includes(d))&&got.every(d=>wanted.includes(d)))break}
  const key=p[0]+','+p[1];solution[key]=rot;
  tiles.push({r:p[0],c:p[1],t:type,rot:(rot+1)%4});
 });
 const candidates=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const key=r+','+c;if(!occupied.has(key)&&!(r===goal[0]&&c===goal[1]))candidates.push([r,c])}
 // Deterministic decoy branches create extra choices without touching the guaranteed route.
 for(let i=0;i<Math.min(decoyCount,candidates.length);i++){
  const [r,c]=candidates[(i*7+3)%candidates.length];
  tiles.push({r,c,t:i%3===0?'tee':i%2===0?'elbow':'straight',rot:(i*3+1)%4});
 }
 const obstacles=[];
 for(let i=0;i<Math.min(9,candidates.length);i++){const [r,c]=candidates[(i*11+5)%candidates.length];if(!tiles.some(t=>t.r===r&&t.c===c))obstacles.push({r,c,t:i%3===0?'rock':i%3===1?'thorn':'bloom'})}
 return {name,world,stage,difficulty,time:rows*cols>=80?300:240,rows,cols,title:'Reconnect the river',story,prompt,path,goal,sourceDir:'W',solution,tiles,obstacles};
}
const levels=[
 makeGardenLevel('The Forgotten Garden','WORLD 01 · THE FORGOTTEN GARDEN','WORLD 01 · STAGE 01','THOUGHTFUL',7,8,[[3,0],[3,1],[3,2],[3,3],[3,4],[3,5],[3,6],[3,7],[4,7],[4,6],[4,5],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[5,1],[5,2],[5,3],[5,4],[5,5],[5,6]],[5,7],'An old orchard has gone dry. A spring still runs beyond the stone wall, but its winding channel network has broken apart.','Reconnect the river through the orchard and bring water to the flower beds.',12),
 makeGardenLevel('The Glasswater Garden','WORLD 02 · THE GLASSWATER GARDEN','WORLD 02 · STAGE 02','CHALLENGING',8,9,[[4,0],[4,1],[4,2],[4,3],[4,4],[4,5],[4,6],[4,7],[4,8],[5,8],[5,7],[5,6],[5,5],[5,4],[5,3],[5,2],[5,1],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[6,7]],[6,8],'A hidden water garden lies behind glassy falls. Several old channels cross the grounds, and only one route reaches the lotus pond.','Find the true channel through the tangled garden. Dead ends will waste your time.',18),
 makeGardenLevel('The Sunken Courtyard','WORLD 03 · THE SUNKEN COURTYARD','WORLD 03 · STAGE 03','EXPERT',9,10,[[5,0],[5,1],[5,2],[5,3],[5,4],[5,5],[5,6],[5,7],[5,8],[5,9],[6,9],[6,8],[6,7],[6,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6],[7,7],[7,8]],[7,9],'The old courtyard has collapsed into a maze of stone drains. Many channels look promising, but the river must reach the garden without escaping.','A long, difficult network stands between the spring and the courtyard. Choose each turn carefully.',24)
];
let levelIndex=0,board=[],remaining=0,timerId=null,turns=0,flowing=false,soundOn=true,audioCtx=null,gateOpen=false,clockStarted=false,tutorialStep=0;
function tone(freq=520,duration=.08,type='sine',volume=.035){if(!soundOn)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}}
function buzz(ms=12){try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
function L(){return levels[levelIndex%levels.length]}
function validateLevel(level,index){
 const errors=[],grid=Array.from({length:level.rows},()=>Array.from({length:level.cols},()=>({t:'empty',rot:0})));
 level.obstacles.forEach(o=>grid[o.r][o.c]={t:o.t,rot:0});
 level.tiles.forEach(p=>grid[p.r][p.c]={t:p.t,rot:level.solution[p.r+','+p.c]??p.rot});
 const [gr,gc]=level.goal;grid[gr][gc]={t:'goal',rot:0};
 const gate=level.tiles.some(t=>t.t==='gate');
 const getPorts=cell=>cell.t==='gate'?(gate?rotate(['E','W'],cell.rot):[]):base[cell.t]?rotate(base[cell.t],cell.rot):cell.t==='goal'?['W']:[];
 const path=level.path;
 if(!path?.length)errors.push('missing source path');
 if(!level.solution||Object.keys(level.solution).length!==path.length)errors.push('solution must define every path tile exactly once');
 for(let i=0;i<path.length;i++){
  const [r,c]=path[i],key=r+','+c,cell=grid[r]?.[c];
  if(!cell||(!base[cell.t]&&cell.t!=='gate')){errors.push('path tile '+key+' is missing or not a channel');continue}
  if(!Number.isInteger(level.solution[key])||level.solution[key]<0||level.solution[key]>3)errors.push('invalid solution rotation at '+key);
  if(i===0&&!getPorts(cell).includes(level.sourceDir))errors.push('source outlet does not connect at '+key);
  if(i>0){
   const [pr,pc]=path[i-1],dr=r-pr,dc=c-pc;
   const direction=dr===-1?'N':dr===1?'S':dc===1?'E':dc===-1?'W':null;
   if(!direction){errors.push('non-adjacent path cells '+path[i-1]+' and '+path[i]);continue}
   const opposite=dirs[(dirs.indexOf(direction)+2)%4];
   if(!getPorts(grid[pr][pc]).includes(direction)||!getPorts(cell).includes(opposite))errors.push('channel openings do not join between '+path[i-1]+' and '+path[i]);
  }
 }
 const [sr,sc]=path[0]||[-1,-1],queue=[[sr,sc]],seen=new Set([sr+','+sc]);
 while(queue.length){
  const [r,c]=queue.shift();
  if(r===gr&&c===gc)break;
  const cell=grid[r]?.[c];if(!cell)continue;
  for(const d of getPorts(cell)){
   const [dr,dc]=delta[d],nr=r+dr,nc=c+dc,next=grid[nr]?.[nc],op=dirs[(dirs.indexOf(d)+2)%4];
   if(!next||!getPorts(next).includes(op))continue;
   const k=nr+','+nc;if(!seen.has(k)){seen.add(k);queue.push([nr,nc])}
  }
 }
 if(!seen.has(gr+','+gc))errors.push('solution cannot reach the garden inlet');
 return {name:level.name,valid:errors.length===0,errors};
}
function validateAllLevels(){
 const results=levels.map(validateLevel);
 levels.forEach((level,i)=>{if(level.tiles.some(t=>t.t==='gate')&&!level.obstacles.some(o=>o.t==='switch'))results[i].errors.push('gate has no reachable pressure switch');if(level.tiles.some(t=>t.t==='gate')&&level.path.some(([r,c])=>level.tiles.find(t=>t.r===r&&t.c===c)?.t==='gate')&&!level.obstacles.some(o=>o.t==='switch'))results[i].errors.push('gate route cannot be activated');results[i].valid=results[i].errors.length===0;});
 results.forEach((result,index)=>{if(!result.valid)console.error('[Echo Water] Level '+(index+1)+' failed validation:',result.name,result.errors)});
 const failures=results.filter(result=>!result.valid);
 if(failures.length)console.warn('[Echo Water] '+failures.length+' level(s) need repair before release.');
 else console.info('[Echo Water] All '+results.length+' authored level solutions passed route validation.');
 return failures.length===0;
}
function rotate(list,n){let a=list.slice();for(let i=0;i<n;i++)a=a.map(d=>dirs[(dirs.indexOf(d)+1)%4]);return a}
function makeBoard(){const l=L();gateOpen=false;board=Array.from({length:l.rows},()=>Array.from({length:l.cols},()=>({t:'empty',rot:0})));l.obstacles.forEach(o=>board[o.r][o.c]={t:o.t,rot:0});l.tiles.forEach(p=>board[p.r][p.c]={t:p.t,rot:p.rot});const [r,c]=l.goal;board[r][c]={t:'goal',rot:0}}
function ports(cell){if(cell.t==='gate')return gateOpen?rotate(['E','W'],cell.rot):[];return base[cell.t]?rotate(base[cell.t],cell.rot):cell.t==='goal'?['W']:[]}
function svg(cell){const d=ports(cell),p=d.map(x=>({N:'M50 50 L50 5',E:'M50 50 L95 50',S:'M50 50 L50 95',W:'M50 50 L5 50'}[x])).map(x=>'<path class="pipe-base" d="'+x+'"/><path class="pipe-water" d="'+x+'"/><path class="pipe-core" d="'+x+'"/>').join('');return '<svg class="pipe-svg" viewBox="0 0 100 100" aria-hidden="true">'+p+'<circle cx="50" cy="50" r="8" fill="#a6f7ee" stroke="#147c83" stroke-width="4"/></svg>'}
function refreshLiveWater(){
 const l=L(),start=l.path[0],queue=[start],seen=new Set([start.join(',')]),leaks=new Set();
 while(queue.length){
  const [r,c]=queue.shift(),cell=board[r]?.[c];if(!cell)continue;
  for(const d of ports(cell)){
   if(r===start[0]&&c===start[1]&&d===l.sourceDir)continue;
   const [dr,dc]=delta[d],nr=r+dr,nc=c+dc;
   if(nr<0||nc<0||nr>=l.rows||nc>=l.cols){leaks.add(r+','+c);continue}
   const next=board[nr][nc],op=dirs[(dirs.indexOf(d)+2)%4];
   if(!ports(next).includes(op)){leaks.add(r+','+c);continue}
   if(next.t==='switch')continue;
   const key=nr+','+nc;if(!seen.has(key)){seen.add(key);queue.push([nr,nc])}
  }
 }
 const nodes=$('board').children;
 for(let i=0;i<nodes.length;i++){
  const r=Math.floor(i/l.cols),c=i%l.cols,key=r+','+c;
  nodes[i].classList.toggle('water-active',seen.has(key));
  nodes[i].classList.toggle('water-leak',leaks.has(key));
 }
}
function render(){const l=L(),el=$('board');el.style.setProperty('--cols',l.cols);el.style.setProperty('--ratio',l.cols+'/'+l.rows);el.innerHTML='';for(let r=0;r<l.rows;r++)for(let c=0;c<l.cols;c++){const cell=board[r][c],b=document.createElement('button');b.type='button';b.className='tile '+cell.t;if(r===l.path[0][0]&&c===l.path[0][1])b.classList.add('source-tile');if(r===l.goal[0]&&c===l.goal[1])b.classList.add('garden-tile');if(cell.t==='gate'&&gateOpen)b.classList.add('open');b.setAttribute('aria-label',cell.t==='gate'?(gateOpen?'Open floodgate channel':'Closed floodgate') : cell.t+' tile');if(base[cell.t]||cell.t==='gate'){b.classList.add('channel');b.innerHTML=cell.t==='gate'?(gateOpen?svg(cell):'<span class="tile-symbol">▥</span>'):svg(cell);b.addEventListener('click',()=>{if(flowing)return;if(cell.t==='gate'&&!gateOpen){toast('The floodgate is locked. Find and activate the pressure switch.');return;}cell.rot=(cell.rot+1)%4;turns++;startClock();$('timerNote').textContent='TIME IS RUNNING · GUIDE THE STREAM';tone(420+cell.rot*85,.055,'sine',.022);buzz(9);b.innerHTML=svg(cell);$('moveCount').textContent=turns+' CHANNEL TURNS';if($('moveDisplay'))$('moveDisplay').textContent=turns+' MOVES';b.classList.add('selected','gold-touch');setTimeout(()=>b.classList.remove('selected','gold-touch'),620);refreshLiveWater()})}else if(cell.t==='switch'){b.classList.add('switch-tile');b.innerHTML='<span class="tile-symbol">'+(gateOpen?'●':'◉')+'</span>';b.setAttribute('aria-label','Pressure switch');b.addEventListener('click',()=>{if(flowing)return;gateOpen=!gateOpen;startClock();$('timerNote').textContent='TIME IS RUNNING · GUIDE THE STREAM';render();refreshLiveWater();tone(gateOpen?760:260,.18,'triangle');buzz(22);toast(gateOpen?'Pressure switch activated. The floodgate is open!':'Floodgate closed. Activate the switch to open it.');})}else if(cell.t==='goal')b.innerHTML='<span class="tile-symbol">✿</span>';else if(cell.t==='rock')b.innerHTML='<span class="tile-symbol">◆</span>';else if(cell.t==='thorn')b.innerHTML='<span class="tile-symbol">✥</span>';else if(cell.t==='ice')b.innerHTML='<span class="tile-symbol">❄</span>';el.appendChild(b)}refreshLiveWater()}
function route(){const l=L(),start=l.path[0],goal=l.goal;if(!ports(board[start[0]][start[1]]).includes(l.sourceDir))return null;const q=[start],seen=new Set([start.join(',')]),prev=new Map();while(q.length){const [r,c]=q.shift();if(r===goal[0]&&c===goal[1]){const out=[];let cur=goal;while(cur){out.unshift(cur);cur=prev.get(cur.join(','))||null}return out}const cell=board[r]?.[c];if(!cell||(!base[cell.t]&&cell.t!=='gate'))continue;for(const d of ports(cell)){const [dr,dc]=delta[d],nr=r+dr,nc=c+dc;if(nr<0||nc<0||nr>=l.rows||nc>=l.cols)continue;const next=board[nr][nc],op=dirs[(dirs.indexOf(d)+2)%4];if(!ports(next).includes(op))continue;if(next.t==='switch')continue;const key=nr+','+nc;if(!seen.has(key)){seen.add(key);prev.set(key,[r,c]);q.push([nr,nc])}}}return null}
function showTutorial(){const card=$('tutorialCard');if(card)card.classList.add('hidden')}function updateTutorial(){const steps=[['GUIDED PRACTICE · 1 OF 3','Find the spring','The glowing blue tile is where water enters. Water can only travel through matching open channel ends.'],['GUIDED PRACTICE · 2 OF 3','Turn the stone channels','Tap a channel stone to rotate it. Watch the aqua openings: they must face the next connected channel. A bright leak means water is escaping.'],['GUIDED PRACTICE · 3 OF 3','Release the water','When the spring connects all the way to the flower, press RELEASE THE WATER. The stream will travel through your route and restore the garden.']];const s=steps[tutorialStep];$('tutorialStep').textContent=s[0];$('tutorialTitle').textContent=s[1];$('tutorialText').textContent=s[2];$('tutorialNext').textContent=tutorialStep===2?'START THE PUZZLE ✓':'NEXT TIP →'}function hint(){startClock();$('timerNote').textContent='TIME IS RUNNING · GUIDE THE STREAM';const l=L();const key=Object.keys(l.solution).find(k=>{const [r,c]=k.split(',').map(Number);return board[r][c].rot!==l.solution[k]});if(!key){toast('Your channels are aligned. Release the water!');return}const [r,c]=key;const el=$('board').children[r*l.cols+c];el.classList.add('hint-pulse');setTimeout(()=>el.classList.remove('hint-pulse'),1200);toast('Look closely at the glowing channel. Rotate it until its openings match the route.')}
function toast(t){const e=$('message');e.textContent=t;e.classList.add('show');clearTimeout(toast.id);toast.id=setTimeout(()=>e.classList.remove('show'),2200)}
function updateTimer(){const m=Math.floor(remaining/60),s=remaining%60;const clock=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');$('timer').textContent=clock;if($('timerDisplay'))$('timerDisplay').textContent=clock;$('timerBar').style.width=(remaining/L().time*100)+'%';$('timerBar').style.background=remaining<25?'linear-gradient(90deg,#ff8b76,#f6c477)':'linear-gradient(90deg,#80dbad,#e9ce83)'}
function startClock(){if(clockStarted)return;clockStarted=true;clearInterval(timerId);timerId=setInterval(()=>{remaining--;updateTimer();if(remaining<=0){clearInterval(timerId);$('timeoutModal').classList.remove('hidden')}},1000)}
let showcaseTimer=null,showcaseIndex=0;function setGardenArtwork(i){const files=['garden-landscape.svg','garden-glasswater.svg','garden-courtyard.svg'];document.querySelectorAll('.garden-backdrop').forEach(img=>img.src=files[i%files.length])}function paintShowcase(){const l=levels[showcaseIndex];setGardenArtwork(showcaseIndex);$('introGardenName').textContent=l.name.toUpperCase();$('introStory').textContent=l.story;$('introPrompt').textContent=l.prompt;$('introStage').textContent=l.stage;$('introDifficulty').textContent=l.difficulty;$('showcaseCounter').textContent=String(showcaseIndex+1).padStart(2,'0')+' / '+String(levels.length).padStart(2,'0');$('introGarden').classList.remove('dead-preview','world-frozen','world-sunken');$('introGarden').classList.add(showcaseIndex===1?'world-frozen':showcaseIndex===2?'world-sunken':'world-first');document.querySelectorAll('.rail-stage').forEach((el,i)=>el.classList.toggle('active',i===showcaseIndex));setTimeout(()=>{if(!$('introScreen').classList.contains('hidden')&&showcaseIndex===Number($('showcaseCounter').textContent.split('/')[0])-1)$('introGarden').classList.add('dead-preview')},3600)}function intro(){const l=L();$('introScreen').classList.remove('hidden');$('gameScreen').classList.add('hidden');$('restoreScreen').classList.add('hidden');$('introGarden').classList.remove('dead-preview');$('introGardenName').textContent=l.name.toUpperCase();$('introStory').textContent=l.story;$('introPrompt').textContent=l.prompt;$('introStage').textContent=l.stage;$('introDifficulty').textContent=l.difficulty;showcaseIndex=levelIndex;paintShowcase();clearInterval(showcaseTimer);showcaseTimer=setInterval(()=>{if($('introScreen').classList.contains('hidden'))return;showcaseIndex=(showcaseIndex+1)%levels.length;paintShowcase()},7600)}
function begin(){const l=L();setGardenArtwork(levelIndex);try{localStorage.setItem('echo-water-current',String(levelIndex+1))}catch(e){}$('introScreen').classList.add('hidden');$('restoreScreen').classList.add('hidden');$('gameScreen').classList.remove('hidden');$('worldLabel').textContent=l.world;$('levelTitle').textContent=l.title;$('timeoutModal').classList.add('hidden');$('testBtn').disabled=false;$('testBtn').innerHTML='RELEASE THE WATER <span>↗</span>';turns=0;flowing=false;gateOpen=false;clockStarted=false;clearInterval(timerId);remaining=l.time;updateTimer();$('timerNote').textContent='THE CLOCK STARTS WHEN YOU FIRST TURN A CHANNEL';$('moveCount').textContent='0 CHANNEL TURNS';makeBoard();render();refreshLiveWater();showTutorial()}
async function test(){if(flowing)return;startClock();const path=route();if(!path){refreshLiveWater();toast('The stream is escaping. Turn the channels until every join connects.');return}flowing=true;clearInterval(timerId);$('testBtn').disabled=true;$('testBtn').textContent='RIVER FLOWING…';const boardEl=$('board');const old=boardEl.querySelector('.river-run');if(old)old.remove();const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('class','river-run');svg.setAttribute('viewBox','0 0 '+(L().cols*100)+' '+(L().rows*100));svg.setAttribute('preserveAspectRatio','none');const line=document.createElementNS(ns,'polyline');line.setAttribute('points',path.map(([r,c])=>(c*100+50)+','+(r*100+50)).join(' '));line.setAttribute('class','river-run-line');svg.appendChild(line);boardEl.appendChild(svg);tone(280,.22,'triangle',.04);buzz(25);for(let i=0;i<path.length;i++){const [r,c]=path[i];boardEl.children[r*L().cols+c].classList.add('water-active');tone(360+i*24,.12,'sine',.02);await new Promise(resolve=>setTimeout(resolve,850))}win()}
function win(){setGardenArtwork(levelIndex);clearInterval(timerId);[523,659,784,1046].forEach((n,i)=>setTimeout(()=>tone(n,.34,'sine',.04),i*145));buzz([25,35,55]);try{const best=Number(localStorage.getItem('echo-water-unlocked')||1);localStorage.setItem('echo-water-unlocked',String(Math.max(best,levelIndex+2)));localStorage.setItem('echo-water-clears',String(Number(localStorage.getItem('echo-water-clears')||0)+1))}catch(e){}$('gameScreen').classList.add('hidden');$('restoreScreen').classList.remove('hidden');$('restoreTitle').innerHTML=L().name.toUpperCase()+'<br><em>IS ALIVE.</em>';$('restoreText').textContent='The water has returned. The trees are waking, the flowers are opening, and life is flowing again.';$('completionStats').textContent='STAGE '+String(levelIndex+1).padStart(2,'0')+' COMPLETE · '+turns+' TURNS · '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')+' LEFT';$('pathMessage').textContent=levelIndex<levels.length-1?'The garden has awakened. A hidden path to the next garden is opening.':'All known gardens are restored. Your journey can begin again.';$('restoreGarden').classList.remove('restored');void $('restoreGarden').offsetWidth;$('restoreGarden').classList.add('restored');$('nextBtn').textContent=levelIndex===levels.length-1?'REPLAY THE FIRST GARDEN':'NEXT GARDEN';$('restoreText').textContent='The river is home.'}
$('beginBtn').addEventListener('click',()=>{clearInterval(showcaseTimer);begin()});$('testBtn').addEventListener('click',test);$('restartBtn').addEventListener('click',()=>{toast('Stage restarted. Find the route again.');begin()});$('retryBtn').addEventListener('click',begin);$('nextBtn').addEventListener('click',()=>{levelIndex=levelIndex>=levels.length-1?0:levelIndex+1;try{localStorage.setItem('echo-water-current',String(levelIndex+1))}catch(e){}intro()});$('exitJourneyBtn').addEventListener('click',()=>{intro()});$('hintBtn').addEventListener('click',hint);$('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♫':'♪';$('soundBtn').setAttribute('aria-label',soundOn?'Mute sound':'Enable sound');if(soundOn)tone(660,.1);toast(soundOn?'Garden sounds enabled.':'Garden sounds muted.')});try{const unlocked=Math.max(1,Math.min(levels.length,Number(localStorage.getItem('echo-water-unlocked')||1)));const saved=Math.max(1,Math.min(unlocked,Number(localStorage.getItem('echo-water-current')||1)));levelIndex=saved-1}catch(e){levelIndex=0}validateAllLevels();intro();
})();
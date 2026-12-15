const $=id=>document.getElementById(id);
let featuredTimer=null,featuredIndex=0,featuredFrame=0;

const SLIDE_STAGES=[
 {id:1,name:"The King",image:"https://images.unsplash.com/photo-1711976219702-83c9fe83b07f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=90&w=2000",time:300,moves:100},
 {id:2,name:"Kingfisher Detail",image:"https://www.sony.eu/alphauniverse/assets/2020/11/petar-sabol-sony-alpha-7RM4-close-up-of-a-kingfisher-with-an-orange-breast-and-piercing-black-eyes-scaled.jpg",time:300,moves:100},
 {id:3,name:"Butterfly’s Eye",image:"https://cdn.fstoppers.com/styles/xlarge/s3/media/2021/09/29/nando-rf100mm-butterfly-04.jpg?itok=b_MDNtTE",time:300,moves:100},
 {id:4,name:"Koi Convergence",image:"https://a.storyblok.com/f/108167/1512x982/93b9508222/97bee992-7e3f-45fe-84fd-a75ff5cb7d98.jpg",time:300,moves:100},
 {id:5,name:"Clockwork Maze",image:"https://www.gettyimages.com/",time:300,moves:100},
 {id:6,name:"Clownfish Garden",image:"https://a.storyblok.com/f/108167/1512x982/93b9508222/97bee992-7e3f-45fe-84fd-a75ff5cb7d98.jpg",time:300,moves:100},
 {id:7,name:"Fox in Detail",image:"https://n1s1.hsmedia.ru/f7/96/aa/f796aa784562fb1f29f3e649e876d797/728x483_1_8142246c0cdd65d9d4a1545d51f802bb%401000x664_0xac120003_12932565311615821008.jpg.webp",time:300,moves:100},
 {id:8,name:"Jellyfish Veil",image:"https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Parumbrosa_polylobata_01.jpg/1280px-Parumbrosa_polylobata_01.jpg",time:300,moves:100},
 {id:9,name:"Glass Architecture",image:"https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:10,name:"Golden Portrait",image:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:11,name:"Silver Falls",image:"https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:12,name:"Enchanted Forest",image:"https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:13,name:"Wildflower Mosaic",image:"https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:14,name:"Sculpted Dunes",image:"https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:15,name:"Skyline Crossing",image:"https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:16,name:"Open Sea Voyage",image:"https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=2000&q=90",time:300,moves:100},
 {id:17,name:"Frozen Kingdom",image:"https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=2000&q=90",time:300,moves:100}
];

let slideIndex=0,slideTiles=[],slideMoves=0,slideSeconds=0,slideClock=null,slideActive=false,slideImage="";
const SLIDE_SIZE=3;
/* All 17 Sliding Worlds pictures are open during the full-category review. */
const SLIDE_OPEN_STAGES=SLIDE_STAGES.length;
const SLIDE_PROGRESS_KEY="puzo-sliding-unlocked-through-v1";
function getUnlockedThrough(){
 try{
  const saved=Math.min(SLIDE_STAGES.length,Number(localStorage.getItem(SLIDE_PROGRESS_KEY))||0);
  const unlocked=Math.max(SLIDE_OPEN_STAGES,saved);
  localStorage.setItem(SLIDE_PROGRESS_KEY,String(unlocked));
  return unlocked;
 }catch{return SLIDE_OPEN_STAGES;}
}
function unlockNextSlideStage(completedIndex){
 const unlocked=getUnlockedThrough();
 const next=Math.min(SLIDE_STAGES.length,completedIndex+2);
 if(next>unlocked){try{localStorage.setItem(SLIDE_PROGRESS_KEY,String(next));}catch{}}
}
function fmt(n){return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
function showView(id){
 document.querySelectorAll(".view").forEach(view=>view.classList.toggle("active",view.id===id));
 window.scrollTo({top:0,behavior:"smooth"});
}
function stopSlideClock(){clearInterval(slideClock);slideClock=null;}
function getBest(id){try{return localStorage.getItem("puzo-sliding-best-v2-"+id)||"—";}catch{return "—";}}
function setBest(id,moves){try{const key="puzo-sliding-best-v2-"+id,old=Number(localStorage.getItem(key)||0);if(!old||moves<old)localStorage.setItem(key,String(moves));}catch{}}
function openSliding(index){
 document.body.classList.remove("sliding-immersive");
 if(index>=getUnlockedThrough())return;
 stopSlideClock();slideActive=false;slideIndex=Math.max(0,Math.min(getUnlockedThrough()-1,index));
 const stage=SLIDE_STAGES[slideIndex];slideImage=stage.image;$("slideReference").src=stage.image;$("slideReference").alt="Reference picture: "+stage.name;
 slideTiles=Array.from({length:SLIDE_SIZE*SLIDE_SIZE},(_,i)=>i);
 slideMoves=stage.moves;slideSeconds=stage.time;
 $("slideTime").textContent=fmt(slideSeconds);
 $("slideTitle").textContent=stage.name.toUpperCase();
 $("slideStage").textContent=String(stage.id).padStart(2,"0");
 $("slideTime").textContent=fmt(slideSeconds);$("slideMoves").textContent=slideMoves;
 $("slideBest").textContent=getBest(stage.id);
 $("slideBoard").style.gridTemplateColumns="repeat(3,minmax(0,1fr))";
 $("slideBoard").style.gridTemplateRows="repeat(3,minmax(0,1fr))";
 $("slideBoard").style.aspectRatio="1";
 $("slideStart").textContent="START";$("slideStart").disabled=false;
 $("slideMessage").textContent="";
 renderSlideStages();renderSlideBoard();showView("slidingView");
}
function renderSlideStages(){
 const rail=$("slideStages");rail.innerHTML="";
 SLIDE_STAGES.forEach((stage,index)=>{
  const card=document.createElement("button");card.type="button";
  const locked=index>=getUnlockedThrough();
  card.className="slide-picture-card"+(index===slideIndex?" active":"")+(locked?" locked":"");
  card.disabled=locked;
  card.setAttribute("aria-label",locked?"Locked picture "+stage.id+": "+stage.name:"Choose picture "+stage.id+": "+stage.name);
  const image=document.createElement("img");image.loading="lazy";image.src=stage.image;image.alt="";
  const line=document.createElement("div");line.className="slide-card-line";
  const number=document.createElement("span");number.className="slide-card-no";number.textContent="PICTURE "+String(stage.id).padStart(2,"0");
  const status=document.createElement("span");status.className="slide-card-status";status.textContent=locked?"🔒 LOCKED":(index===slideIndex?"SELECTED":"OPEN");
  const name=document.createElement("strong");name.textContent=stage.name;
  line.append(number,status);card.append(image,line,name);
  if(!locked)card.addEventListener("click",()=>openSliding(index));
  rail.append(card);
 });
}
function createSlideArrangement(){
 const count=SLIDE_SIZE*SLIDE_SIZE;
 const solved=Array.from({length:count-1},(_,i)=>i);solved.push(null);
 const neighbours=position=>{
  const row=Math.floor(position/SLIDE_SIZE),col=position%SLIDE_SIZE,options=[];
  if(row>0)options.push(position-SLIDE_SIZE);
  if(row<SLIDE_SIZE-1)options.push(position+SLIDE_SIZE);
  if(col>0)options.push(position-1);
  if(col<SLIDE_SIZE-1)options.push(position+1);
  return options;
 };
 // Every stage keeps the same eight picture tiles and one empty space.
 // Stage 1 uses a short, fair scramble so the clear picture remains easy to recognise.
 // Later pictures receive gradually more legal moves. No reverse move is allowed immediately.
 const scrambleSteps=6+slideIndex*2;
 const minimumDisplaced=Math.min(7,3+Math.floor(slideIndex/2));
 let best=solved;
 for(let attempt=0;attempt<100;attempt++){
  const candidate=solved.slice();let blank=count-1,previous=-1;
  for(let step=0;step<scrambleSteps;step++){
   const choices=neighbours(blank).filter(position=>position!==previous);
   const next=choices[Math.floor(Math.random()*choices.length)];
   [candidate[blank],candidate[next]]=[candidate[next],candidate[blank]];
   previous=blank;blank=next;
  }
  best=candidate;
  const displaced=candidate.reduce((total,tile,index)=>total+(tile!==null&&tile!==index?1:0),0);
  if(displaced>=minimumDisplaced)break;
 }
 slideTiles=best;
}
function renderSlideBoard(){
 const board=$("slideBoard");board.innerHTML="";
 board.style.gridTemplateColumns="repeat(3,minmax(0,1fr))";
 board.style.gridTemplateRows="repeat(3,minmax(0,1fr))";
 board.style.aspectRatio="1";
 slideTiles.forEach((tile,position)=>{
  const button=document.createElement("button");
  button.type="button";button.className="slide-tile"+(tile===null?" slide-empty":(!slideActive?" preview-tile":""));
  button.disabled=!slideActive||tile===null;
  if(tile!==null){
   const row=Math.floor(tile/SLIDE_SIZE),col=tile%SLIDE_SIZE;
   button.style.backgroundImage='url("'+slideImage+'")';
   button.style.backgroundSize="300% 300%";
   button.style.backgroundPosition=(col*50)+"% "+(row*50)+"%";
   button.setAttribute("aria-label","Move picture tile "+(tile+1));
   button.addEventListener("click",()=>moveSlideTile(position));
  }else button.setAttribute("aria-label","Empty space");
  board.append(button);
 });
}
function moveSlideTile(position){
 if(!slideActive)return;
 const blank=slideTiles.indexOf(null);
 const adjacent=Math.abs(Math.floor(position/SLIDE_SIZE)-Math.floor(blank/SLIDE_SIZE))+Math.abs(position%SLIDE_SIZE-blank%SLIDE_SIZE)===1;
 if(!adjacent)return;
 [slideTiles[position],slideTiles[blank]]=[slideTiles[blank],slideTiles[position]];
 slideMoves--;renderSlideBoard();$("slideMoves").textContent=slideMoves;
 if(slideTiles[SLIDE_SIZE*SLIDE_SIZE-1]===null&&slideTiles.slice(0,-1).every((tile,index)=>tile===index)){finishSliding(true,"complete");return;}
 if(slideMoves<=0){finishSliding(false,"moves");return;}
}
function startSliding(){
 if(slideActive)return;
 document.body.classList.add("sliding-immersive");
 createSlideArrangement();const stage=SLIDE_STAGES[slideIndex];
 slideMoves=stage.moves;slideSeconds=stage.time;slideActive=true;
 $("slideStart").textContent="RESTART";
 $("slideStart").setAttribute("aria-label","Return to picture categories");
 $("slideMessage").textContent="";
 renderSlideBoard();$("slideMoves").textContent=slideMoves;$("slideTime").textContent=fmt(slideSeconds);
 stopSlideClock();
 slideClock=setInterval(()=>{
  slideSeconds=Math.max(0,slideSeconds-1);$("slideTime").textContent=fmt(slideSeconds);
  if(slideSeconds<=0)finishSliding(false,"time");
 },1000);
}
function finishSliding(won,reason){
 slideActive=false;stopSlideClock();renderSlideBoard();
 $("complete").classList.remove("hidden");
 const resultImage=$("resultImage");
 if(won){
  document.body.classList.remove("sliding-immersive");
  resultImage.src=slideImage;resultImage.alt="Completed picture: "+SLIDE_STAGES[slideIndex].name;resultImage.classList.remove("hidden");
  const used=SLIDE_STAGES[slideIndex].moves-slideMoves;setBest(SLIDE_STAGES[slideIndex].id,used);
  unlockNextSlideStage(slideIndex);renderSlideStages();
  $("slideBest").textContent=getBest(SLIDE_STAGES[slideIndex].id);
  $("modalEyebrow").textContent="SLIDING WORLDS · STAGE COMPLETE";
  $("modalTitle").textContent="Congratulations!";
  $("resultText").textContent="You successfully restored "+SLIDE_STAGES[slideIndex].name+" in "+used+" moves. "+(slideIndex+1<getUnlockedThrough()?"The next picture is now ready to play!":"You have completed every currently available picture.");
  $("modalAction").textContent=slideIndex+1<getUnlockedThrough()?"UNLOCKED · NEXT STAGE":"BACK TO PUZZLE WORLD";
  $("modalAction").onclick=()=>{
   $("complete").classList.add("hidden");
   if(slideIndex+1<getUnlockedThrough())openSliding(slideIndex+1);
   else renderFeaturedDemo();
startGameRailMotion();
showView("homeView");
  };
 }else{
  document.body.classList.remove("sliding-immersive");
  $("resultImage").classList.add("hidden");$("resultImage").removeAttribute("src");
  $("modalEyebrow").textContent="SLIDING WORLDS";
  $("modalTitle").textContent=reason==="moves"?"No moves left":"Time is up";
  $("resultText").textContent="The picture is not restored yet. Try the puzzle again.";
  $("modalAction").textContent="TRY AGAIN";
  $("modalAction").onclick=()=>{$("complete").classList.add("hidden");openSliding(slideIndex);startSliding();};
 }
}

/* The Explore feature runs a complete, readable gameplay sample for each of the three games.
   It advances only after the current game's instruction and action sequence has finished. */
const FEATURED_GAMES=[
 {key:"sliding",name:"Sliding Worlds",kicker:"GAMEPLAY SAMPLE · SLIDING PUZZLE",description:"Watch picture tiles move one space at a time into the empty square. Match the picture to restore the complete image.",steps:["SLIDE A NEIGHBOURING TILE","THE EMPTY SPACE GUIDES EACH MOVE","RESTORE THE COMPLETE PICTURE"]},
 {key:"rotation",name:"Rotation Lab",kicker:"GAMEPLAY SAMPLE · ROTATION PUZZLE",description:"Select a turned picture fragment and rotate it clockwise. Keep correcting the fragments until the picture is upright.",steps:["SELECT A TURNED FRAGMENT","ROTATE IT 90° CLOCKWISE","MAKE EVERY FRAGMENT UPRIGHT"]},
 {key:"shape",name:"Shape Logic",kicker:"GAMEPLAY SAMPLE · PATTERN CHALLENGE",description:"Study the shape and colour pattern, identify the missing piece, then choose the answer that completes the rule.",steps:["STUDY THE ROW AND COLUMN RULE","FIND THE MISSING SHAPE","CHOOSE THE MATCHING ANSWER"]}
];
function renderFeaturedDemo(){
 const game=FEATURED_GAMES[featuredIndex],root=$("featureDemo");
 if(!root)return;
 const status=$("featureDemoStatus");
 const lion=SLIDE_STAGES[0].image;
 const rotationImage="https://commons.wikimedia.org/wiki/Special:FilePath/Rubiks_cube.jpg?width=1200";
 $("featuredGame").dataset.game=game.key;
 $("featuredKicker").textContent=game.kicker;
 $("featuredTitle").textContent=game.name;
 $("featuredDescription").textContent=game.description;
 $("featuredGame").setAttribute("aria-label","Play featured game: "+game.name);
 clearInterval(featuredTimer);clearTimeout(featuredTimer);featuredFrame=0;
 if(game.key==="sliding"){
  root.innerHTML='<div class="feature-demo-caption">STAGE 01 · THE KING</div><div class="lion-demo-scene" id="lionDemoScene"><img class="lion-demo-whole" src="'+lion+'" alt="Complete Stage 1 lion picture"><div class="lion-demo-grid" id="lionDemoGrid"></div></div><div class="feature-demo-progress"><span id="lionDemoProgress"></span></div>';
  const scene=$("lionDemoScene"),grid=$("lionDemoGrid"),progress=$("lionDemoProgress");
  const states=[
   [0,1,2,3,4,5,6,7,null],
   [0,1,2,3,4,5,6,null,7],
   [0,1,2,3,4,5,6,7,null],
   [0,1,2,3,4,5,null,6,7],
   [0,1,2,3,4,null,5,6,7],
   [0,1,2,3,null,4,5,6,7],
   [0,1,2,null,3,4,5,6,7],
   [0,1,null,2,3,4,5,6,7],
   [0,null,1,2,3,4,5,6,7],
   [0,1,2,3,4,5,6,null,7],
   [0,1,2,3,4,5,6,7,null]
  ];
  let tick=0;
  function draw(state){
   grid.innerHTML="";
   state.forEach(tile=>{
    const el=document.createElement("div");
    el.className="lion-demo-tile"+(tile===null?" empty":"");
    if(tile!==null){
     const row=Math.floor(tile/3),col=tile%3;
     el.style.backgroundImage='url("'+lion+'")';
     el.style.backgroundSize="300% 300%";
     el.style.backgroundPosition=(col*50)+"% "+(row*50)+"%";
    }
    grid.append(el);
   });
  }
  function step(){
   tick++;
   if(tick===1){scene.classList.remove("is-split");status.textContent="THE COMPLETE LION PICTURE";}
   else if(tick===3){draw(states[0]);scene.classList.add("is-split");status.textContent="THE LION IMAGE DIVIDES INTO EIGHT TILES";}
   else if(tick>=4&&tick<=14){draw(states[Math.min(states.length-1,tick-4)]);status.textContent="SLIDE A NEIGHBOURING PICTURE TILE INTO THE EMPTY SPACE";}
   else if(tick===15){scene.classList.remove("is-split");status.textContent="THE LION PICTURE IS RESTORED";}
   else if(tick>=18){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);return;}
   progress.style.width=Math.min(100,tick/15*100)+"%";
  }
  step();featuredTimer=setInterval(step,900);
 }else if(game.key==="rotation"){
  root.innerHTML='<div class="feature-demo-caption">ROTATION LAB · STAGE 01</div><div class="rotation-demo" id="rotationDemo"><div class="rotation-photo-grid" id="rotationPhotoGrid"></div><div class="rotation-demo-hint">TAP A FRAGMENT · TURN 90°</div></div><div class="feature-demo-progress"><span id="rotationDemoProgress"></span></div>';
  const grid=$("rotationPhotoGrid"),progress=$("rotationDemoProgress");
  const positions=[0,1,2,3,4,5,6,7,8];
  positions.forEach((v,i)=>{const cell=document.createElement("div");cell.className="rotation-photo-tile";cell.style.backgroundImage='url("'+rotationImage+'")';cell.style.backgroundSize="300% 300%";cell.style.backgroundPosition=((v%3)*50)+"% "+(Math.floor(v/3)*50)+"%";grid.append(cell);});
  let step=0;
  function turn(){
   const cells=Array.from(grid.children);cells.forEach(c=>c.classList.remove("turned"));
   const target=cells[[1,5,7,2,4,0,8,3][step%8]];target.classList.add("turned");
   status.textContent=step<3?"A FRAGMENT IS TURNED SIDEWAYS":step<6?"ROTATE EACH FRAGMENT 90° CLOCKWISE":"RESTORE THE FULL UPRIGHT PICTURE";
   progress.style.width=((step+1)/10*100)+"%";step++;
   if(step===10){cells.forEach(c=>c.classList.remove("turned"));clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);}
  }
  turn();featuredTimer=setInterval(turn,850);
 }else{
  root.innerHTML='<div class="feature-demo-caption">SHAPE LOGIC · FIND THE MISSING PIECE</div><div class="shape-demo"><div class="shape-demo-pattern" id="shapeDemoPattern"><span>●</span><span>◆</span><span>▲</span><span>◆</span><span>▲</span><span>●</span><span>▲</span><span>●</span><span class="missing" id="shapeMissing">?</span></div><div class="shape-demo-choices" id="shapeDemoChoices"><span>●</span><span>◆</span><span>▲</span><span>⬟</span></div></div><div class="feature-demo-progress"><span id="shapeDemoProgress"></span></div>';
  const missing=$("shapeMissing"),choices=Array.from($("shapeDemoChoices").children),progress=$("shapeDemoProgress");
  let step=0;
  function solve(){
   choices.forEach(c=>c.classList.remove("chosen"));choices[step%choices.length].classList.add("chosen");
   status.textContent=step<3?"STUDY THE SHAPES AND COLOUR PATTERN":step<6?"CHOOSE THE SHAPE THAT COMPLETES THE RULE":"THE MISSING SHAPE IS REVEALED";
   if(step>=7){missing.textContent="◆";missing.classList.add("solved");choices[1].classList.add("chosen");}
   if(step>=9){missing.textContent="✓";}
   progress.style.width=((step+1)/11*100)+"%";step++;
   if(step===11){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);}
  }
  solve();featuredTimer=setInterval(solve,850);
 }
}

function startGameRailMotion(){
 const rail=$("gameGallery");if(!rail)return;
 let direction=1,paused=false,last=0;
 rail.addEventListener("touchstart",()=>paused=true,{passive:true});
 rail.addEventListener("touchend",()=>{setTimeout(()=>paused=false,1800)},{passive:true});
 rail.addEventListener("pointerdown",()=>paused=true);
 rail.addEventListener("pointerup",()=>{setTimeout(()=>paused=false,1800)});
 rail.addEventListener("wheel",()=>{paused=true;setTimeout(()=>paused=false,1800)},{passive:true});
 function drift(now){
  if(!last)last=now;
  if(!paused&&now-last>24){
   const max=rail.scrollWidth-rail.clientWidth;
   if(max>0){rail.scrollLeft+=direction*.45;if(rail.scrollLeft>=max-1)direction=-1;else if(rail.scrollLeft<=1)direction=1;}
   last=now;
  }
  requestAnimationFrame(drift);
 }
 requestAnimationFrame(drift);
}

function nextFeatured(){featuredIndex=(featuredIndex+1)%FEATURED_GAMES.length;renderFeaturedDemo();}
function launchGame(game){
 if(game==="sliding"){openSliding(0);return;}
 if(game==="rotation"){window.location.assign("./rotation-lab.html");return;}
 if(game==="shape"){window.location.assign("./shape-logic.html");return;}
}
const gameRail=$("gameGallery");
gameRail.addEventListener("click",event=>{
 const card=event.target.closest("[data-game]");if(!card)return;
 const game=card.getAttribute("data-game");if(game)launchGame(game);
});
$("featuredGame").addEventListener("click",()=>launchGame($("featuredGame").dataset.game||"sliding"));
$("slideExit").addEventListener("click",()=>{document.body.classList.remove("sliding-immersive");stopSlideClock();slideActive=false;$("complete").classList.add("hidden");showView("homeView");});
$("slideStart").addEventListener("click",()=>{
 if(slideActive){
  /* Leave the current puzzle and return to the picture-category rail. */
  document.body.classList.remove("sliding-immersive");
  stopSlideClock();slideActive=false;
  $("complete").classList.add("hidden");
  openSliding(slideIndex);
  return;
 }
 startSliding();
});
$("modalAction").addEventListener("click",()=>{});
$("complete").addEventListener("click",event=>{if(event.target.id==="complete")$("complete").classList.add("hidden");});
renderFeaturedDemo();
showView("homeView");

import {createState,STAGES,selectPiece,placePiece,returnPiece,startStage} from "./engine.js";

const $=id=>document.getElementById(id);
const gallery=$("gallery"),board=$("board"),tray=$("tray"),message=$("message");
const PHOTO_FILES={Lion:"Lion_front_view_portrait.jpg",Palace:"Taj_Mahal_in_March_2004.jpg",Portrait:"Girl_with_a_Pearl_Earring.jpg",Chess:"ChessSet.jpg",City:"New_York_City_at_night_HDR.jpg"};
const REBUILD_IMAGES=[
{name:"Lion",url:"https://commons.wikimedia.org/wiki/Special:FilePath/Lion_front_view_portrait.jpg?width=1600",stage:1,difficulty:"BEGINNER",rows:2,cols:3,time:240,moves:12,study:0,scatter:105},
{name:"Marble Palace",url:"https://commons.wikimedia.org/wiki/Special:FilePath/Taj_Mahal_in_March_2004.jpg?width=1600",stage:2,difficulty:"EASY",rows:3,cols:4,time:270,moves:22,study:5,scatter:145},
{name:"Woman Portrait",url:"https://commons.wikimedia.org/wiki/Special:FilePath/Girl_with_a_Pearl_Earring.jpg?width=1600",stage:3,difficulty:"EASY",rows:4,cols:4,time:300,moves:28,study:6,scatter:175},
{name:"Chess Room",url:"https://commons.wikimedia.org/wiki/Special:FilePath/ChessSet.jpg?width=1600",stage:4,difficulty:"MEDIUM",rows:4,cols:5,time:330,moves:34,study:6,scatter:205},
{name:"City at Night",url:"https://commons.wikimedia.org/wiki/Special:FilePath/New_York_City_at_night_HDR.jpg?width=1600",stage:5,difficulty:"MEDIUM",rows:5,cols:5,time:360,moves:40,study:7,scatter:230},
{name:"Ocean Waves",url:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1600",stage:6,difficulty:"MEDIUM",rows:4,cols:6,time:360,moves:44,study:7,scatter:260},
{name:"Mountain Summit",url:"https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600",stage:7,difficulty:"MEDIUM",rows:5,cols:6,time:390,moves:48,study:8,scatter:290},
{name:"Green Valley",url:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1600",stage:8,difficulty:"CHALLENGING",rows:6,cols:6,time:420,moves:52,study:8,scatter:320},
{name:"Modern House",url:"https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1600",stage:9,difficulty:"CHALLENGING",rows:5,cols:7,time:450,moves:58,study:9,scatter:350},
{name:"Woman in Light",url:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1600",stage:10,difficulty:"CHALLENGING",rows:6,cols:7,time:480,moves:64,study:9,scatter:380},
{name:"Waterfall",url:"https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1600",stage:11,difficulty:"CHALLENGING",rows:7,cols:7,time:510,moves:70,study:10,scatter:410},
{name:"Deep Forest",url:"https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600",stage:12,difficulty:"CHALLENGING",rows:6,cols:8,time:540,moves:76,study:10,scatter:440},
{name:"Flower Garden",url:"https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1600",stage:13,difficulty:"EXPERT",rows:7,cols:8,time:570,moves:82,study:11,scatter:470},
{name:"Desert Dunes",url:"https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1600",stage:14,difficulty:"EXPERT",rows:8,cols:8,time:600,moves:88,study:11,scatter:500},
{name:"City Bridge",url:"https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1600",stage:15,difficulty:"EXPERT",rows:7,cols:9,time:630,moves:94,study:12,scatter:530},
{name:"Sailing Boat",url:"https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1600",stage:16,difficulty:"EXPERT",rows:8,cols:9,time:660,moves:100,study:12,scatter:560},
{name:"Snow Peaks",url:"https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1600",stage:17,difficulty:"EXPERT",rows:9,cols:9,time:690,moves:108,study:13,scatter:590}
];
let selectedRebuildImage=REBUILD_IMAGES[0];
const PROGRESS_KEY="echo-water-unlocked-stage-v1";
let unlocked=1,rebuildUnlocked=1,stageIndex=0,state=null,seconds=0,movesLeft=0,errors=0,clock=null,previewTimer=null,studyClock=null,activeGame=false,autoGallery=null,autoGameGallery=null,artworkUrl="";
const photoUrl=stage=>"https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(PHOTO_FILES[stage.animal])+"?width=1800";
function loadProgress(){try{unlocked=Math.max(1,Math.min(STAGES.length,Number(localStorage.getItem(PROGRESS_KEY))||1));rebuildUnlocked=REBUILD_IMAGES.length;localStorage.setItem("rebuild-stage-unlocked-v2",String(rebuildUnlocked));}catch{unlocked=1;rebuildUnlocked=REBUILD_IMAGES.length;}}
function saveRebuildProgress(){try{localStorage.setItem("rebuild-stage-unlocked-v2",String(rebuildUnlocked));}catch{}}
function saveProgress(){try{localStorage.setItem(PROGRESS_KEY,String(unlocked));}catch{}}
function showView(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));document.body.classList.toggle("playing",id==="gameView");window.scrollTo({top:0,behavior:"smooth"});if(id==="galleryView")startGalleryAuto();else stopGalleryAuto();if(id==="homeView")startGameGalleryAuto();else stopGameGalleryAuto();}
function stopTimers(){clearInterval(clock);clearInterval(studyClock);clearTimeout(previewTimer);clock=studyClock=previewTimer=null;}
function stagePhoto(stage){return selectedRebuildImage?.url||photoUrl(stage);}
function selectedChallenge(){return {id:selectedRebuildImage.stage,name:"STAGE "+selectedRebuildImage.stage,animal:selectedRebuildImage.name,rows:selectedRebuildImage.rows,cols:selectedRebuildImage.cols,previewSeconds:selectedRebuildImage.study,timeLimitSeconds:selectedRebuildImage.time,moveLimit:selectedRebuildImage.moves};}
function renderRebuildCollection(){
 const rail=$("rebuildCollection");if(!rail)return;rail.innerHTML="";
 REBUILD_IMAGES.forEach((item,index)=>{
  const card=document.createElement("button");card.type="button";card.className="rebuild-choice"+(selectedRebuildImage===item?" active":"");
  card.innerHTML='<img loading="lazy" src="'+item.url+'" alt=""><span>STAGE '+String(item.stage).padStart(2,"0")+'</span>';
  card.classList.toggle("locked",item.stage>rebuildUnlocked);
  card.addEventListener("click",()=>{
   selectedRebuildImage=item;rail.querySelectorAll(".rebuild-choice").forEach((el,i)=>el.classList.toggle("active",i===index));
   artworkUrl=item.url;$("gameImage").src=item.url;$("gameImage").alt=item.name+" picture to rebuild";
   $("gameStageTitle").textContent="STAGE "+String(item.stage).padStart(2,"0");$("gameStageNo").textContent=item.stage>rebuildUnlocked?"LOCKED":"STAGE "+String(item.stage).padStart(2,"0");$("stage").textContent=item.difficulty;
   const locked=item.stage>rebuildUnlocked;$("start").disabled=locked;$("start").classList.toggle("hidden",locked);$("photoCaption").textContent="STAGE "+String(item.stage).padStart(2,"0")+" · "+item.name.toUpperCase();
   resetRebuildBoard();
   $("start").disabled=locked;$("start").classList.toggle("hidden",locked);
   $("gameStageNo").textContent=locked?"LOCKED":"STAGE "+String(item.stage).padStart(2,"0");
   $("message").textContent=locked?"STAGE "+item.stage+" IS LOCKED · COMPLETE STAGE "+rebuildUnlocked+" TO UNLOCK IT.":"Picture selected. Study it, then begin when you are ready.";
  });rail.append(card);
 });
}
function resetRebuildBoard(){
 stopTimers();activeGame=false;state=createState(selectedChallenge());seconds=state.stage.timeLimitSeconds;movesLeft=state.stage.moveLimit;errors=0;
 $("time").textContent=fmt(seconds);$("movesLeft").textContent=movesLeft;$("errors").textContent="0";
 $("start").classList.remove("hidden");$("phase").textContent="READY";
 $("board").classList.add("hidden");$("tray").classList.add("hidden");$("trayTitle").classList.add("hidden");
 $("board").innerHTML="";$("tray").innerHTML="";$("gameImage").parentElement.querySelectorAll(".shatter-layer").forEach(n=>n.remove());renderHud();
}
function renderGallery(){
 gallery.innerHTML="";
 STAGES.forEach((stage,i)=>{
  const open=stage.id<=unlocked;
  const card=document.createElement("button");
  card.className="stage-card"+(open?" active":"");
  card.disabled=!open;
  card.setAttribute("aria-label",open?"Open Stage "+stage.id+" "+stage.name:"Stage "+stage.id+" locked. Complete earlier stages first.");
  card.innerHTML='<span class="card-top"><span class="card-no">STAGE '+String(stage.id).padStart(2,"0")+'</span><span class="lock">'+(open?"AVAILABLE":"🔒 LOCKED")+'</span></span><span class="card-title">'+stage.name+'</span><span class="card-sub">'+stage.animal+" · "+stage.rows*stage.cols+' fragments</span><span class="card-symbol" aria-hidden="true">'+["◈","✧","◉","✦","◇"][i]+'</span>';
  card.addEventListener("click",()=>{if(open)openIntro(i);});
  gallery.append(card);
 });
}
function stopGalleryAuto(){clearInterval(autoGallery);autoGallery=null;}
function stopGameGalleryAuto(){clearInterval(autoGameGallery);autoGameGallery=null;}

/* Original Puzo sound design: soft environmental ambience and a clear match chime. */
let soundContext=null,ambientSource=null,ambientGain=null,soundReady=false;
function enableGameSound(){
 if(soundReady)return;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 soundContext=new AC();soundContext.resume();soundReady=true;
 const length=soundContext.sampleRate*3,buffer=soundContext.createBuffer(1,length,soundContext.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*.22;
 const noise=soundContext.createBufferSource();noise.buffer=buffer;noise.loop=true;
 const filter=soundContext.createBiquadFilter();filter.type="lowpass";filter.frequency.value=360;
 ambientGain=soundContext.createGain();ambientGain.gain.value=.018;
 noise.connect(filter);filter.connect(ambientGain);ambientGain.connect(soundContext.destination);noise.start();ambientSource=noise;
}
function playMatchSound(){
 if(!soundContext)return;
 const now=soundContext.currentTime;
 [660,880,1100].forEach((hz,i)=>{const osc=soundContext.createOscillator(),gain=soundContext.createGain();osc.type="sine";osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,now+i*.055);gain.gain.exponentialRampToValueAtTime(.075,now+i*.055+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.055+.24);osc.connect(gain);gain.connect(soundContext.destination);osc.start(now+i*.055);osc.stop(now+i*.055+.26);});
}
document.addEventListener("pointerdown",enableGameSound,{once:true,passive:true});
const FEATURE_GAMES=[
 {id:"picture",title:"Picture Reconstruction",kicker:"MEMORY · 5 STAGES",description:"Study a photograph, watch it break into fragments, then rebuild the image from memory.",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Taj_Mahal_in_March_2004.jpg?width=1400"},
 {id:"sliding",title:"Sliding Worlds",kicker:"SLIDING · 3 STAGES",description:"Slide each picture tile through the empty space until the full image returns.",image:"https://commons.wikimedia.org/wiki/Special:FilePath/New_York_City_at_night_HDR.jpg?width=1400"},
 {id:"rotation",title:"Rotation Lab",kicker:"ROTATION · 5 STAGES",description:"Turn each photographic fragment until every part faces the right direction.",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Rubiks_cube.jpg?width=1400"},
 {id:"shape",title:"Shape Logic",kicker:"LOGIC · 5 STAGES",description:"Read geometric patterns, colour sequences and visual rules to find the missing piece.",image:"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 1200 800%27%3E%3Cdefs%3E%3ClinearGradient id=%27g%27 x2=%271%27 y2=%271%27%3E%3Cstop stop-color=%27%23111c31%27/%3E%3Cstop offset=%271%27 stop-color=%27%233b3155%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%271200%27 height=%27800%27 fill=%27url(%23g)%27/%3E%3Cpath d=%27M600 100 1030 400 600 700 170 400Z%27 fill=%27%23e9bd72%27/%3E%3Ccircle cx=%27600%27 cy=%27400%27 r=%27145%27 fill=%27%237dc8c1%27/%3E%3Cpath d=%27M600 230 760 400 600 570 440 400Z%27 fill=%27%23d78d78%27/%3E%3C/svg%3E"}
];
let featureTimer=null,featureIndex=0,gameRailDirection=1;
function setFeatured(i){
 featureIndex=i%FEATURE_GAMES.length;const game=FEATURE_GAMES[featureIndex];
 $("featuredGame").dataset.game=game.id;$("featuredImage").src=game.image;
 $("featuredImage").alt=game.title+" featured game artwork";
 const preview=$("featurePreviewGrid");if(preview){preview.innerHTML="";for(let n=0;n<12;n++){const tile=document.createElement("span");tile.style.backgroundImage="url('"+(game.image||"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 120 90%27%3E%3Crect width=%27120%27 height=%2790%27 fill=%27%23121e32%27/%3E%3Cpath d=%27M60 8 112 45 60 82 8 45Z%27 fill=%27%23e7bd77%27/%3E%3C/svg%3E")+"')";tile.style.backgroundPosition=(n%4*33.333)+"% "+(Math.floor(n/4)*50)+"%";preview.append(tile);}}
 $("featuredTitle").textContent=game.title;$("featuredKicker").textContent=game.kicker;
 $("featuredDescription").textContent=game.description;
}
function startGameGalleryAuto(){
 stopGameGalleryAuto();const rail=$("gameGallery");
 if(!rail||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;gameRailDirection=1;
 autoGameGallery=setInterval(()=>{
  if(!$("homeView").classList.contains("active")||rail.matches(":hover"))return;
  const end=rail.scrollWidth-rail.clientWidth;if(end<20)return;
  let next=rail.scrollLeft+gameRailDirection*rail.clientWidth*.55;
  if(next>=end-4){next=end;gameRailDirection=-1;}else if(next<=4){next=0;gameRailDirection=1;}
  rail.scrollTo({left:next,behavior:"smooth"});
 },4300);
}
function startFeatureRotation(){
 clearInterval(featureTimer);
 let chosen=0;try{const saved=JSON.parse(localStorage.getItem("puzo-feature-pick-v1")||"null");if(saved&&Date.now()-saved.at<24*60*60*1000&&Number.isInteger(saved.index))chosen=saved.index%FEATURE_GAMES.length;else{chosen=Math.floor(Math.random()*FEATURE_GAMES.length);localStorage.setItem("puzo-feature-pick-v1",JSON.stringify({index:chosen,at:Date.now()}));}}catch{chosen=0;}
 setFeatured(chosen);
 featureTimer=setInterval(()=>{featureIndex=(featureIndex+1)%FEATURE_GAMES.length;setFeatured(featureIndex);try{localStorage.setItem("puzo-feature-pick-v1",JSON.stringify({index:featureIndex,at:Date.now()}));}catch{}},24*60*60*1000);
}
function startGalleryAuto(){
 stopGalleryAuto();if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 autoGallery=setInterval(()=>{if(!gallery.matches(":hover")&&document.getElementById("galleryView").classList.contains("active")){const end=gallery.scrollWidth-gallery.clientWidth;if(end<20)return;const next=gallery.scrollLeft+gallery.clientWidth*.72;if(next>=end-8)gallery.scrollTo({left:0,behavior:"smooth"});else gallery.scrollTo({left:next,behavior:"smooth"});}},4300);
}
gallery.addEventListener("pointerdown",stopGalleryAuto);gallery.addEventListener("touchstart",stopGalleryAuto,{passive:true});
gallery.addEventListener("pointerup",()=>{if(document.getElementById("galleryView").classList.contains("active"))setTimeout(startGalleryAuto,5000);});
function openIntro(index){
 if(index+1>unlocked)return;
 stopTimers();stageIndex=index;selectedRebuildImage=REBUILD_IMAGES[0];const stage=STAGES[index],url=stagePhoto(stage);
 $("introImage").src=url;$("introImage").alt=stage.animal+" photograph";
 $("introPhotoLabel").textContent="STAGE "+String(stage.id).padStart(2,"0")+" · "+stage.name;
 $("introEyebrow").textContent="PICTURE RECONSTRUCTION · STAGE "+String(stage.id).padStart(2,"0");
 $("introTitle").textContent=stage.name.replace(/\b\w/g,c=>c.toUpperCase());
 $("introDescription").textContent="Choose any picture. Study it, then rebuild it after it breaks into pieces.";
 $("startGame").textContent="Start Stage "+stage.id+"  →";
 $("complete").classList.add("hidden");showView("introView");
}
function openGame(){
 document.body.classList.remove("rebuilding");
 const stage=selectedChallenge();state=createState(stage);seconds=stage.timeLimitSeconds;movesLeft=stage.moveLimit;errors=0;activeGame=false;stopTimers();
 artworkUrl=selectedRebuildImage.url;$("gameImage").src=artworkUrl;$("gameImage").alt=selectedRebuildImage.name+" reference photograph";
 $("gameStageTitle").textContent="STAGE "+String(selectedRebuildImage.stage).padStart(2,"0");$("gameStageNo").textContent="STAGE "+String(selectedRebuildImage.stage).padStart(2,"0");
 $("stage").textContent=selectedRebuildImage.difficulty;$("start").disabled=selectedRebuildImage.stage>rebuildUnlocked;$("start").classList.toggle("hidden",selectedRebuildImage.stage>rebuildUnlocked);$("time").textContent=fmt(seconds);$("movesLeft").textContent=movesLeft;$("errors").textContent="0";
 $("photoCaption").textContent=selectedRebuildImage.name.toUpperCase()+" · STUDY THE IMAGE";
 $("start").textContent="Begin Stage "+selectedRebuildImage.stage;$("start").disabled=selectedRebuildImage.stage>rebuildUnlocked;$("start").classList.toggle("hidden",selectedRebuildImage.stage>rebuildUnlocked);
 $("phase").textContent="READY";$("message").textContent="Study your chosen picture. The challenge begins when it scatters.";
 $("board").classList.add("hidden");$("tray").classList.add("hidden");$("trayTitle").classList.add("hidden");
 $("board").innerHTML="";$("tray").innerHTML="";
 $("gameImage").parentElement.querySelectorAll(".shatter-layer").forEach(n=>n.remove());
 $("complete").classList.add("hidden");renderRebuildCollection();showView("gameView");renderHud();
}

const SLIDE_STAGES=[
 {id:1,animal:"Lion",name:"The King",size:3,time:120,moves:80},
 {id:2,animal:"Tiger",name:"Striped Shadow",size:3,time:115,moves:65},
 {id:3,animal:"Elephant",name:"Gentle Giant",size:4,time:180,moves:110}
];
const SLIDE_KEY="puzo-sliding-unlocked-v1";
let slideUnlocked=1,slideIndex=0,slideTiles=[],slideMoves=0,slideSeconds=0,slideClock=null,slideActive=false,slideImage="";
function loadSlideProgress(){try{slideUnlocked=Math.max(1,Math.min(SLIDE_STAGES.length,Number(localStorage.getItem(SLIDE_KEY))||1));}catch{slideUnlocked=1;}}
function saveSlideProgress(){try{localStorage.setItem(SLIDE_KEY,String(slideUnlocked));}catch{}}
function openSliding(index){
 slideIndex=Math.min(index,slideUnlocked-1);const st=SLIDE_STAGES[slideIndex];
 clearInterval(slideClock);slideActive=false;slideTiles=[];slideMoves=st.moves;slideSeconds=st.time;
 slideImage=photoUrl({animal:st.animal});
 $("slideTitle").textContent=st.name.toUpperCase();$("slideStage").textContent=String(st.id).padStart(2,"0");
 $("slidePhoto").src=slideImage;$("slideTime").textContent=fmt(slideSeconds);$("slideMoves").textContent=slideMoves;
 $("slideBest").textContent="—";$("slideMessage").textContent="Press Start, then slide a tile beside the empty space.";
 $("slideBoard").style.gridTemplateColumns="repeat("+st.size+",minmax(0,1fr))";
 $("slideBoard").style.aspectRatio="1";
 $("slideStart").textContent="Start puzzle";$("slideStart").disabled=false;
 showView("slidingView");renderSlideStages();renderSlideBoard();
}
function renderSlideStages(){
 const old=$("slideStages");if(!old)return;
 old.innerHTML="";
 SLIDE_STAGES.forEach((st,i)=>{
  const b=document.createElement("button");b.className="stage-card"+(i<slideUnlocked?" active":"");b.disabled=i>=slideUnlocked;
  b.style.flex="0 0 112px";b.style.height="64px";b.style.padding="9px";b.innerHTML='<span class="card-no">STAGE '+String(st.id).padStart(2,"0")+'</span><span class="card-sub">'+(i<slideUnlocked?"PLAY":"LOCKED")+'</span>';
  b.addEventListener("click",()=>openSliding(i));old.append(b);
 });
}
function slideShuffle(){
 const size=SLIDE_STAGES[slideIndex].size,n=size*size;
 slideTiles=Array.from({length:n-1},(_,i)=>i);slideTiles.push(null);
 let blank=n-1,previous=-1;
 for(let k=0;k<Math.max(80,n*18);k++){
  const r=Math.floor(blank/size),c=blank%size,opts=[];
  if(r>0)opts.push(blank-size);if(r<size-1)opts.push(blank+size);if(c>0)opts.push(blank-1);if(c<size-1)opts.push(blank+1);
  const legal=opts.filter(x=>x!==previous);const pick=legal[Math.floor(Math.random()*legal.length)];
  [slideTiles[blank],slideTiles[pick]]=[slideTiles[pick],slideTiles[blank]];previous=blank;blank=pick;
 }
 if(slideTiles.every((v,i)=>v===i))slideShuffle();
}
function renderSlideBoard(){
 const st=SLIDE_STAGES[slideIndex],size=st.size,board=$("slideBoard");board.innerHTML="";
 slideTiles.forEach((tile,pos)=>{
  const b=document.createElement("button");b.className="slide-tile"+(tile===null?" slide-empty":"");
  b.disabled=!slideActive||tile===null;
  if(tile!==null){
   const row=Math.floor(tile/size),col=tile%size;
   b.style.backgroundImage='url("'+slideImage+'")';
   b.style.backgroundSize=(size*100)+"% "+(size*100)+"%";
   b.style.backgroundPosition=(size===1?0:col/(size-1)*100)+"% "+(size===1?0:row/(size-1)*100)+"%";
   b.setAttribute("aria-label","Move picture tile "+(tile+1));
   b.addEventListener("click",()=>moveSlideTile(pos));
  }else b.setAttribute("aria-label","Empty space");
  board.append(b);
 });
}
function moveSlideTile(pos){
 if(!slideActive)return;const size=SLIDE_STAGES[slideIndex].size,blank=slideTiles.indexOf(null);
 const adjacent=Math.abs(Math.floor(pos/size)-Math.floor(blank/size))+Math.abs(pos%size-blank%size)===1;
 if(!adjacent)return;
 [slideTiles[pos],slideTiles[blank]]=[slideTiles[blank],slideTiles[pos]];
 slideMoves--;renderSlideBoard();$("slideMoves").textContent=slideMoves;
 if(slideTiles.every((v,i)=>v===i)){finishSliding(true,"complete");return;}
 if(slideMoves<=0){finishSliding(false,"moves");return;}
}
function startSliding(){
 if(slideActive)return;slideShuffle();slideMoves=SLIDE_STAGES[slideIndex].moves;slideSeconds=SLIDE_STAGES[slideIndex].time;
 slideActive=true;$("slideStart").textContent="Restart puzzle";$("slideMessage").textContent="Find the order. Every slide uses one move.";
 renderSlideBoard();$("slideMoves").textContent=slideMoves;$("slideTime").textContent=fmt(slideSeconds);
 clearInterval(slideClock);slideClock=setInterval(()=>{slideSeconds=Math.max(0,slideSeconds-1);$("slideTime").textContent=fmt(slideSeconds);if(slideSeconds<=0)finishSliding(false,"time");},1000);
}
function finishSliding(won,reason){
 slideActive=false;clearInterval(slideClock);renderSlideBoard();
 $("complete").classList.remove("hidden");
 if(won){
  const next=slideIndex+2;if(next<=SLIDE_STAGES.length&&slideUnlocked<next){slideUnlocked=next;saveSlideProgress();}
  $("modalEyebrow").textContent="SLIDING WORLDS · STAGE COMPLETE";
  $("modalTitle").textContent="Picture restored!";
  $("resultText").textContent="You solved "+SLIDE_STAGES[slideIndex].name+" in "+(SLIDE_STAGES[slideIndex].moves-slideMoves)+" moves.";
  $("modalAction").textContent=slideIndex+1<SLIDE_STAGES.length?"Next sliding stage":"Puzzle collection";
  $("modalAction").onclick=()=>{$("complete").classList.add("hidden");if(slideIndex+1<SLIDE_STAGES.length)openSliding(slideIndex+1);else showView("homeView");};
 }else{
  $("modalEyebrow").textContent="SLIDING WORLDS";
  $("modalTitle").textContent=reason==="moves"?"No moves left":"Time is up";
  $("resultText").textContent="The picture is not restored yet. Try the stage again.";
  $("modalAction").textContent="Try again";
  $("modalAction").onclick=()=>{$("complete").classList.add("hidden");openSliding(slideIndex);startSliding();};
 }
}

function fmt(n){return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
function renderHud(){$("time").textContent=fmt(seconds);$("movesLeft").textContent=movesLeft;$("errors").textContent=errors;}
let pieceSvgId=0;
function seededEdge(row,col,axis){
 const n=(row*73856093+col*19349663+(axis==="v"?83492791:297121507))>>>0;
 return (n&1)?1:-1;
}
function edgeSegment(x,y,dx,dy,nx,ny,tab,depth,span){
 const p=(t,o=0)=>[+(x+dx*100*t+nx*o).toFixed(2),+(y+dy*100*t+ny*o).toFixed(2)];
 if(!tab)return "L "+p(1).join(" ");
 const a=.5-span/2,b=.5+span/2,h=depth*tab;
 const p0=p(a),p1=p(a+.12,h),p2=p(b-.12,h),p3=p(b);
 const c1=p(a+.055,0),c2=p(a+.075,h*.72);
 const c3=p(a+.12,h*1.3),c4=p(.5-.035,h*1.3);
 const c5=p(.5+.035,h*1.3),c6=p(b-.12,h*1.3);
 const c7=p(b-.075,h*.72),c8=p(b-.055,0);
 return "L "+p0.join(" ")+" C "+c1.join(" ")+","+c2.join(" ")+","+p1.join(" ")+" C "+c3.join(" ")+","+c4.join(" ")+","+p(.5,h*1.3).join(" ")+" C "+c5.join(" ")+","+c6.join(" ")+","+p2.join(" ")+" C "+c7.join(" ")+","+c8.join(" ")+","+p3.join(" ")+" L "+p(1).join(" ");
}
function tilePath(id){return "M 0 0 L 100 0 L 100 100 L 0 100 Z";}
function art(id){
 const cols=state.stage.cols,rows=state.stage.rows,c=id%cols,r=Math.floor(id/cols);
 const clip="echoPiece"+(++pieceSvgId),d=tilePath(id);
 return '<svg class="piece-art" viewBox="0 0 100 100" preserveAspectRatio="none"><image href="'+artworkUrl+'" x="'+(-c*100)+'" y="'+(-r*100)+'" width="'+(cols*100)+'" height="'+(rows*100)+'" preserveAspectRatio="none"/></svg>';
}
function emptySlotArt(slot){
 const d=tilePath(slot);
 return '<svg class="slot-guide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="98" height="98" fill="#182a40" stroke="#71839c" stroke-width="1" stroke-dasharray="3 3"/></svg>';
}
function render(){
 board.innerHTML="";tray.innerHTML="";board.classList.toggle("restored",!!state.complete);board.classList.toggle("full-board",state.board.every(value=>value!==null));
 board.style.gridTemplateColumns="repeat("+state.stage.cols+",minmax(0,1fr))";board.style.gridTemplateRows="repeat("+state.stage.rows+",minmax(0,1fr))";
 board.style.aspectRatio=(state.stage.cols/state.stage.rows).toFixed(3);
 state.board.forEach((id,slot)=>{
  const b=document.createElement("button");
  b.className="slot"+(id!==null?" filled":"")+(id!==null&&id!==slot?" wrong":"")+(state.selected!==null&&id===state.selected?" selected":"");
  b.setAttribute("aria-label",id===null?"Empty picture position "+(slot+1):"Placed fragment. Tap to return it");
  if(id!==null)b.innerHTML=art(id);else b.innerHTML=emptySlotArt(slot);
  b.disabled=!activeGame;
  b.addEventListener("click",()=>{
   if(!activeGame)return;
   if(id!==null){
    if(state.selected===id){state=returnPiece(state,slot);state.selected=null;movesLeft--;message.textContent="That fragment is back in the tray. Choose another position when ready.";afterMove();return;}
    if(state.selected!==null){const selectedId=state.selected;const selectedSlot=state.board.indexOf(selectedId);if(selectedSlot>=0){state.board[selectedSlot]=id;state.board[slot]=selectedId;state.selected=null;state.moves++;state.complete=state.board.every((piece,index)=>piece===index);movesLeft--;message.textContent="The two board fragments have swapped positions.";afterMove();return;}}
    state.selected=id;message.textContent="Fragment highlighted. Tap another placed fragment to swap, an empty space to move it, or this same fragment again to return it.";render();
   }else if(state.selected!==null){
    const selectedId=state.selected;const selectedSlot=state.board.indexOf(selectedId);
    if(selectedSlot>=0){state.board[slot]=selectedId;state.board[selectedSlot]=null;state.selected=null;state.moves++;state.complete=state.board.every((piece,index)=>piece===index);movesLeft--;message.textContent="Fragment moved to the empty position.";afterMove();}
   }
  });
  board.append(b);
 });
 state.tray.forEach(id=>{
  const b=document.createElement("button");b.className="piece"+(state.selected===id?" selected":"");
  b.setAttribute("aria-label","Select picture fragment");b.innerHTML=art(id);b.disabled=!activeGame;
  b.addEventListener("click",()=>{if(!activeGame)return;const emptySlot=state.board.findIndex(value=>value===null);if(emptySlot<0)return;state.selected=id;const result=placePiece(state,emptySlot);if(result.ok){movesLeft--;if(result.correct){playMatchSound();message.textContent=result.complete?"Every fragment is home. The photograph is restored.":"Fragment placed in position "+(emptySlot+1)+". Choose the next fragment.";}else{errors++;seconds=Math.max(0,seconds-5);message.textContent="That fragment is misplaced. The board is filling; you can still return it before the final position.";}afterMove();}else render();});
  tray.append(b);
 });
 renderHud();
}
function afterMove(){
 render();
 if(state.complete){finish(true,"complete");return;}
 if(state.board.every(value=>value!==null)){finish(false,"board");return;}
 if(movesLeft<=0){finish(false,"moves");return;}
 if(seconds<=0){finish(false,"time");}
}
function finish(won,reason){
 if(!activeGame&& !won)return;
 document.body.classList.remove("rebuilding");
 activeGame=false;stopTimers();
 board.querySelectorAll("button").forEach(b=>b.disabled=true);tray.querySelectorAll("button").forEach(b=>b.disabled=true);
 $("complete").classList.remove("hidden");
 if(won){
  $("resultImage").src=artworkUrl;$("resultImage").alt="Completed Stage "+selectedRebuildImage.stage+" picture";
  if(rebuildUnlocked<REBUILD_IMAGES.length&&rebuildUnlocked<=selectedRebuildImage.stage)rebuildUnlocked=selectedRebuildImage.stage+1;
  saveRebuildProgress();
  $("modalEyebrow").textContent="STAGE "+String(selectedRebuildImage.stage).padStart(2,"0")+" COMPLETE";
  $("modalTitle").textContent="PICTURE RESTORED";
  $("resultText").textContent="Your completed picture is shown. You used "+state.moves+" moves.";
  $("modalAction").textContent=selectedRebuildImage.stage<REBUILD_IMAGES.length?"ENTER STAGE "+String(selectedRebuildImage.stage+1).padStart(2,"0"):"CHOOSE A STAGE";
  $("modalAction").onclick=()=>{ $("complete").classList.add("hidden");if(selectedRebuildImage.stage<REBUILD_IMAGES.length){selectedRebuildImage=REBUILD_IMAGES[selectedRebuildImage.stage];openGame();}else{renderRebuildCollection();openGame();} };
 }else{
  $("resultImage").removeAttribute("src");
  $("chooseStage").textContent="Choose another picture";$("chooseStage").onclick=()=>{$("complete").classList.add("hidden");renderRebuildCollection();openGame();};
  const reasonText=reason==="board"?"Every space on the board was filled, but some fragments were in the wrong positions.":reason==="moves"?"You ran out of moves, even though time remained.":"Time ran out before the picture was rebuilt.";
  $("modalEyebrow").textContent=selectedRebuildImage.difficulty+" · "+selectedRebuildImage.name.toUpperCase();
  $("modalTitle").textContent=reason==="board"?"Board filled — not yet correct":reason==="moves"?"No moves remaining.":"Time is up.";
  $("resultText").textContent=reasonText+" "+selectedRebuildImage.name+" is still waiting to be rebuilt. Your "+state.moves+" moves and "+fmt(seconds)+" remaining time are recorded for this attempt. Retry it or choose another picture." ;
  $("modalAction").textContent="Retry this picture";
  $("modalAction").onclick=()=>openGame();
 }
}
function begin(){
 if(activeGame||selectedRebuildImage.stage>rebuildUnlocked)return;
 document.body.classList.add("rebuilding");
 stopTimers();activeGame=false;startStage(state);
 $("start").classList.add("hidden");$("phase").textContent=state.stage.previewSeconds>0?"MEMORISE":"READY";
 let remaining=state.stage.previewSeconds;
 $("photoCaption").textContent="STUDY "+selectedRebuildImage.name.toUpperCase()+" · "+remaining+" SECONDS";
 $("message").textContent="Take a close look. The photograph will shatter when the study countdown ends.";
 if(remaining>0)studyClock=setInterval(()=>{remaining--;if(remaining>0)$("photoCaption").textContent="STUDY "+selectedRebuildImage.name.toUpperCase()+" · "+remaining+" SECONDS";},1000);
 previewTimer=setTimeout(()=>{
  clearInterval(studyClock);studyClock=null;$("phase").textContent="SHATTER";
  $("message").textContent="The fragments are scattering. Remember what you saw.";
  const frame=$("gameImage").parentElement,layer=document.createElement("div");
  layer.className="shatter-layer";layer.style.gridTemplateColumns="repeat("+state.stage.cols+",1fr)";layer.style.gridTemplateRows="repeat("+state.stage.rows+",1fr)";
  for(let id=0;id<state.stage.rows*state.stage.cols;id++){
   const shard=document.createElement("div");shard.className="shard";shard.innerHTML=art(id);
   const spread=selectedRebuildImage.scatter||100;shard.style.setProperty("--dx",(Math.random()*spread*2-spread)+"px");shard.style.setProperty("--dy",(Math.random()*spread*2-spread)+"px");shard.style.setProperty("--turn",(Math.random()*Math.min(150,spread)-Math.min(150,spread)/2)+"deg");shard.style.animationDelay=(Math.random()*120)+"ms";layer.append(shard);
  }
  frame.append(layer);
  setTimeout(()=>{
   layer.remove();$("photoCaption").textContent=selectedRebuildImage.name.toUpperCase()+" · REFERENCE PHOTOGRAPH";
   $("board").classList.remove("hidden");$("tray").classList.remove("hidden");$("trayTitle").classList.remove("hidden");
   $("phase").textContent="RECONSTRUCT";$("message").textContent="The photograph remains above. Look back whenever you need to, then select a fragment and place it where you believe it belongs.";
   activeGame=true;render();clock=setInterval(()=>{if(!activeGame)return;seconds=Math.max(0,seconds-1);renderHud();if(seconds<=0)finish(false,"time");},1000);
  },1050);
 },state.stage.previewSeconds*1000);
}
function restartGame(){openGame();}
$("backGallery").addEventListener("click",()=>{renderGallery();showView("galleryView");});
$("backHome").addEventListener("click",()=>showView("homeView"));


const gameRail=$("gameGallery");
function launchGame(game){
 if(game==="picture"){stageIndex=0;openGame();showView("gameView");return;}
 if(game==="sliding"){openSliding(0);startSliding();return;}
 if(game==="rotation"){window.location.assign("./rotation-lab.html");return;}
 if(game==="shape"){window.location.assign("./shape-logic.html");return;}
}
if(gameRail){
 gameRail.addEventListener("pointerdown",stopGameGalleryAuto);
 gameRail.addEventListener("touchstart",stopGameGalleryAuto,{passive:true});
 gameRail.addEventListener("pointerup",()=>{if($("homeView").classList.contains("active"))setTimeout(startGameGalleryAuto,4500);});
 gameRail.addEventListener("click",event=>{const card=event.target.closest("[data-game]");if(!card)return;event.preventDefault();const game=card.getAttribute("data-game");if(game)launchGame(game);});
 $("featuredGame").addEventListener("click",()=>launchGame($("featuredGame").dataset.game));
}

$("exitGame").addEventListener("click",()=>showView("homeView"));
$("slideExit").addEventListener("click",()=>showView("homeView"));
$("slideStart").addEventListener("click",startSliding);
$("slideShuffle").addEventListener("click",()=>{slideActive=false;clearInterval(slideClock);startSliding();});
$("startGame").addEventListener("click",openGame);
$("start").addEventListener("click",begin);
$("restart").addEventListener("click",restartGame);
$("modalAction").addEventListener("click",()=>{});$("chooseStage").addEventListener("click",()=>{$("complete").classList.add("hidden");renderRebuildCollection();openGame();});
loadProgress();loadSlideProgress();renderGallery();renderRebuildCollection();startFeatureRotation();
$("slidePhoto").addEventListener("error",()=>{$("slidePhoto").style.opacity=".25";});
showView("homeView");

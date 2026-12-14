import {createState,STAGES,selectPiece,placePiece,returnPiece,startStage} from "./engine.js";

const $=id=>document.getElementById(id);
const gallery=$("gallery"),board=$("board"),tray=$("tray"),message=$("message");
const PHOTO_FILES={Lion:"Lion_front_view_portrait.jpg",Tiger:"Tiger_(15931475963).jpg",Elephant:"African_elephant_high_resolution.jpg",Owl:"An_owl_portrait_(52264733713).jpg",Wolf:"Grey_Wolf_Portrait.jpg"};
const PROGRESS_KEY="echo-water-unlocked-stage-v1";
let unlocked=1,stageIndex=0,state=null,seconds=0,movesLeft=0,errors=0,clock=null,previewTimer=null,studyClock=null,activeGame=false,autoGallery=null,artworkUrl="";
const photoUrl=stage=>"https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(PHOTO_FILES[stage.animal])+"?width=1800";
function loadProgress(){try{unlocked=Math.max(1,Math.min(STAGES.length,Number(localStorage.getItem(PROGRESS_KEY))||1));}catch{unlocked=1;}}
function saveProgress(){try{localStorage.setItem(PROGRESS_KEY,String(unlocked));}catch{}}
function showView(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));window.scrollTo({top:0,behavior:"smooth"});if(id==="galleryView")startGalleryAuto();else stopGalleryAuto();}
function stopTimers(){clearInterval(clock);clearInterval(studyClock);clearTimeout(previewTimer);clock=studyClock=previewTimer=null;}
function stagePhoto(stage){return photoUrl(stage);}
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
function startGalleryAuto(){
 stopGalleryAuto();if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 autoGallery=setInterval(()=>{if(!gallery.matches(":hover")&&document.getElementById("galleryView").classList.contains("active")){const end=gallery.scrollWidth-gallery.clientWidth;if(end<20)return;const next=gallery.scrollLeft+gallery.clientWidth*.72;if(next>=end-8)gallery.scrollTo({left:0,behavior:"smooth"});else gallery.scrollTo({left:next,behavior:"smooth"});}},4300);
}
gallery.addEventListener("pointerdown",stopGalleryAuto);gallery.addEventListener("touchstart",stopGalleryAuto,{passive:true});
gallery.addEventListener("pointerup",()=>{if(document.getElementById("galleryView").classList.contains("active"))setTimeout(startGalleryAuto,5000);});
function openIntro(index){
 if(index+1>unlocked)return;
 stopTimers();stageIndex=index;const stage=STAGES[index],url=stagePhoto(stage);
 $("introImage").src=url;$("introImage").alt=stage.animal+" wildlife photograph";
 $("introPhotoLabel").textContent="STAGE "+String(stage.id).padStart(2,"0")+" · "+stage.name;
 $("introEyebrow").textContent="PICTURE RECONSTRUCTION · STAGE "+String(stage.id).padStart(2,"0");
 $("introTitle").textContent=stage.name.replace(/\b\w/g,c=>c.toUpperCase());
 $("introDescription").textContent="Study this remarkable wildlife photograph. When the image breaks apart, trust your memory and rebuild the complete picture, fragment by fragment. Each stage asks more of your observation and memory.";
 $("startGame").textContent="Start Stage "+stage.id+"  →";
 $("complete").classList.add("hidden");showView("introView");
}
function openGame(){
 const stage=STAGES[stageIndex];state=createState(stage);seconds=stage.timeLimitSeconds;movesLeft=stage.moveLimit;errors=0;activeGame=false;stopTimers();
 artworkUrl=stagePhoto(stage);$("gameImage").src=artworkUrl;$("gameImage").alt=stage.animal+" wildlife reference photograph";
 $("gameStageTitle").textContent=stage.name;$("gameStageNo").textContent="STAGE "+String(stage.id).padStart(2,"0");
 $("stage").textContent=String(stage.id).padStart(2,"0");$("time").textContent=fmt(seconds);$("movesLeft").textContent=movesLeft;$("errors").textContent="0";
 $("photoCaption").textContent=stage.name+" · STUDY THE IMAGE";
 $("start").classList.remove("hidden");$("start").textContent="Begin the shatter";
 $("phase").textContent="READY";$("message").textContent="Study the photograph. Begin when you are ready; the image will break apart after the memory countdown.";
 $("board").classList.add("hidden");$("tray").classList.add("hidden");$("trayTitle").classList.add("hidden");
 $("board").innerHTML="";$("tray").innerHTML="";
 $("gameImage").parentElement.querySelectorAll(".shatter-layer").forEach(n=>n.remove());
 $("complete").classList.add("hidden");showView("gameView");renderHud();
}
function fmt(n){return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
function renderHud(){$("time").textContent=fmt(seconds);$("movesLeft").textContent=movesLeft;$("errors").textContent=errors;}
function art(id){
 const cols=state.stage.cols,rows=state.stage.rows,w=600/cols,h=500/rows,c=id%cols,r=Math.floor(id/cols),x=c*w,y=r*h;
 return '<svg class="piece-art" viewBox="'+x+" "+y+" "+w+" "+h+'" preserveAspectRatio="none"><image href="'+artworkUrl+'" x="0" y="0" width="600" height="500" preserveAspectRatio="xMidYMid slice"/></svg>';
}
function render(){
 board.innerHTML="";tray.innerHTML="";
 board.style.gridTemplateColumns="repeat("+state.stage.cols+",minmax(0,1fr))";
 board.style.aspectRatio=(1.2*state.stage.cols/state.stage.rows).toFixed(3);
 state.board.forEach((id,slot)=>{
  const b=document.createElement("button");
  b.className="slot"+(id!==null?" filled":"")+(id!==null&&id!==slot?" wrong":"")+(state.selected!==null&&id===null?" selected":"");
  b.setAttribute("aria-label",id===null?"Empty picture position "+(slot+1):"Placed fragment. Tap to return it");
  if(id!==null)b.innerHTML=art(id);
  b.disabled=!activeGame;
  b.addEventListener("click",()=>{
   if(!activeGame)return;
   if(id!==null){
    state=returnPiece(state,slot);movesLeft--;message.textContent="Fragment returned. That used a move. Choose carefully.";
    afterMove();
   }else if(state.selected!==null){
    const result=placePiece(state,slot);
    if(result.ok){
     if(!result.correct){errors++;seconds=Math.max(0,seconds-5);message.textContent="Not quite. Five seconds deducted. You can return that fragment, but returning it also costs a move.";}
     else message.textContent=result.complete?"Every fragment is home. The photograph is restored.":"Correct. One more part of the photograph is back in place.";
     afterMove();
    }
   }
  });
  board.append(b);
 });
 state.tray.forEach(id=>{
  const b=document.createElement("button");b.className="piece"+(state.selected===id?" selected":"");
  b.setAttribute("aria-label","Select picture fragment");b.innerHTML=art(id);b.disabled=!activeGame;
  b.addEventListener("click",()=>{if(!activeGame)return;selectPiece(state,id);message.textContent=state.selected===null?"Fragment deselected.":"Fragment selected. Now choose where it belongs.";render();});
  tray.append(b);
 });
 renderHud();
}
function afterMove(){
 render();
 if(state.complete){finish(true,"complete");return;}
 if(movesLeft<=0){finish(false,"moves");return;}
 if(seconds<=0){finish(false,"time");}
}
function finish(won,reason){
 if(!activeGame&& !won)return;
 activeGame=false;stopTimers();
 board.querySelectorAll("button").forEach(b=>b.disabled=true);tray.querySelectorAll("button").forEach(b=>b.disabled=true);
 $("complete").classList.remove("hidden");
 if(won){
  const completed=stageIndex+1;
  if(completed<STAGES.length&&unlocked<completed+1){unlocked=completed+1;saveProgress();}
  renderGallery();$("modalEyebrow").textContent="STAGE "+String(completed).padStart(2,"0")+" COMPLETE";
  $("modalTitle").textContent="The image lives again.";
  $("resultText").textContent=STAGES[stageIndex].animal+" restored. You used "+state.moves+" moves, with "+errors+" misplaced placements. The next stage is now "+(completed<STAGES.length?"unlocked.":"ready for another challenge.");
  $("modalAction").textContent=completed<STAGES.length?"Continue to Stage "+(completed+1):"Return to the game gallery";
  $("modalAction").onclick=()=>{if(completed<STAGES.length)openIntro(stageIndex+1);else showView("galleryView");};
 }else{
  const reasonText=reason==="moves"?"You ran out of moves, even though time remained.": "Time ran out before the picture was rebuilt.";
  $("modalEyebrow").textContent="CHALLENGE ENDED";
  $("modalTitle").textContent=reason==="moves"?"No moves remaining.":"Time is up.";
  $("resultText").textContent=reasonText+" Your "+state.moves+" moves and "+fmt(seconds)+" remaining time are recorded for this attempt. Study the photograph and try again.";
  $("modalAction").textContent="Retry this stage";
  $("modalAction").onclick=()=>openGame();
 }
}
function begin(){
 if(activeGame)return;
 stopTimers();activeGame=false;startStage(state);
 $("start").classList.add("hidden");$("phase").textContent="MEMORISE";
 let remaining=state.stage.previewSeconds;
 $("photoCaption").textContent="STUDY THE "+state.stage.animal.toUpperCase()+" · "+remaining+" SECONDS";
 $("message").textContent="Take a close look. The photograph will shatter when the study countdown ends.";
 studyClock=setInterval(()=>{remaining--;if(remaining>0)$("photoCaption").textContent="STUDY THE "+state.stage.animal.toUpperCase()+" · "+remaining+" SECONDS";},1000);
 previewTimer=setTimeout(()=>{
  clearInterval(studyClock);studyClock=null;$("phase").textContent="SHATTER";
  $("message").textContent="The fragments are scattering. Remember what you saw.";
  const frame=$("gameImage").parentElement,layer=document.createElement("div");
  layer.className="shatter-layer";layer.style.gridTemplateColumns="repeat("+state.stage.cols+",1fr)";layer.style.gridTemplateRows="repeat("+state.stage.rows+",1fr)";
  for(let id=0;id<state.stage.rows*state.stage.cols;id++){
   const shard=document.createElement("div");shard.className="shard";shard.innerHTML=art(id);
   shard.style.setProperty("--dx",(Math.random()*210-105)+"px");shard.style.setProperty("--dy",(Math.random()*210-105)+"px");shard.style.setProperty("--turn",(Math.random()*90-45)+"deg");shard.style.animationDelay=(Math.random()*120)+"ms";layer.append(shard);
  }
  frame.append(layer);
  setTimeout(()=>{
   layer.remove();$("photoCaption").textContent=state.stage.name+" · REFERENCE PHOTOGRAPH";
   $("board").classList.remove("hidden");$("tray").classList.remove("hidden");$("trayTitle").classList.remove("hidden");
   $("phase").textContent="RECONSTRUCT";$("message").textContent="The photograph remains above. Look back whenever you need to, then select a fragment and place it where you believe it belongs.";
   activeGame=true;render();clock=setInterval(()=>{if(!activeGame)return;seconds=Math.max(0,seconds-1);renderHud();if(seconds<=0)finish(false,"time");},1000);
  },1050);
 },state.stage.previewSeconds*1000);
}
function restartGame(){openGame();}
$("backGallery").addEventListener("click",()=>{renderGallery();showView("galleryView");});
$("backHome").addEventListener("click",()=>showView("homeView"));
$("explorePicture").addEventListener("click",()=>{renderGallery();showView("galleryView");});
$("exitGame").addEventListener("click",()=>{renderGallery();showView("galleryView");});
$("startGame").addEventListener("click",openGame);
$("start").addEventListener("click",begin);
$("restart").addEventListener("click",restartGame);
$("modalAction").addEventListener("click",()=>{});
loadProgress();renderGallery();$("homeLion").src=stagePhoto(STAGES[0]);showView("homeView");

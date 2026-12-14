const $=id=>document.getElementById(id);

const SLIDE_STAGES=[
 {id:1,name:"The King",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Lion_front_view_portrait.jpg?width=1600",time:300,moves:100},
 {id:2,name:"Marble Palace",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Taj_Mahal_in_March_2004.jpg?width=1600",time:300,moves:100},
 {id:3,name:"Woman Portrait",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Girl_with_a_Pearl_Earring.jpg?width=1600",time:300,moves:100},
 {id:4,name:"Chess Room",image:"https://commons.wikimedia.org/wiki/Special:FilePath/ChessSet.jpg?width=1600",time:300,moves:100},
 {id:5,name:"City at Night",image:"https://commons.wikimedia.org/wiki/Special:FilePath/New_York_City_at_night_HDR.jpg?width=1600",time:300,moves:100},
 {id:6,name:"Ocean Waves",image:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1600",time:300,moves:100},
 {id:7,name:"Mountain Summit",image:"https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600",time:300,moves:100},
 {id:8,name:"Green Valley",image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1600",time:300,moves:100},
 {id:9,name:"Modern House",image:"https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1600",time:300,moves:100},
 {id:10,name:"Woman in Light",image:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1600",time:300,moves:100},
 {id:11,name:"Waterfall",image:"https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1600",time:300,moves:100},
 {id:12,name:"Deep Forest",image:"https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600",time:300,moves:100},
 {id:13,name:"Flower Garden",image:"https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1600",time:300,moves:100},
 {id:14,name:"Desert Dunes",image:"https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1600",time:300,moves:100},
 {id:15,name:"City Bridge",image:"https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1600",time:300,moves:100},
 {id:16,name:"Sailing Boat",image:"https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1600",time:300,moves:100},
 {id:17,name:"Snow Peaks",image:"https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1600",time:300,moves:100}
];

let slideIndex=0,slideTiles=[],slideMoves=0,slideSeconds=0,slideClock=null,slideActive=false,slideImage="";
let slideColumns=3,slideRows=3,slideTileCount=8;
function slideBoardShape(tileCount){
 const total=tileCount+1,columns=Math.ceil(Math.sqrt(total)),rows=Math.ceil(total/columns);
 return {total,columns,rows};
}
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
 const stage=SLIDE_STAGES[slideIndex];slideImage=stage.image;
 slideTileCount=slideIndex===0?6:slideIndex===1?7:slideIndex+6;
 const shape=slideBoardShape(slideTileCount);slideColumns=shape.columns;slideRows=shape.rows;
 slideTiles=Array.from({length:shape.total},(_,i)=>i===shape.total-1?null:i);
 slideMoves=stage.moves;slideSeconds=stage.time;
 $("slideTime").textContent=fmt(slideSeconds);
 $("slideTitle").textContent=stage.name.toUpperCase();
 $("slideStage").textContent=String(stage.id).padStart(2,"0");
 $("slideTime").textContent=fmt(slideSeconds);$("slideMoves").textContent=slideMoves;
 $("slideBest").textContent=getBest(stage.id);
 $("slideBoard").style.gridTemplateColumns="repeat("+slideColumns+",minmax(0,1fr))";
 $("slideBoard").style.gridTemplateRows="repeat("+slideRows+",minmax(0,1fr))";
 $("slideBoard").style.aspectRatio=slideColumns+"/"+slideRows;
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
  const count=document.createElement("span");count.className="slide-card-count";
  const tiles=index===0?6:index===1?7:index+6;
  count.textContent=tiles+" TILES + EMPTY";
  line.append(number,status);card.append(image,line,name,count);
  if(!locked)card.addEventListener("click",()=>openSliding(index));
  rail.append(card);
 });
}
function createSlideArrangement(){
 const shape=slideBoardShape(slideTileCount),count=shape.total,columns=shape.columns,rows=shape.rows;
 const solved=Array.from({length:count-1},(_,i)=>i);solved.push(null);
 const neighbours=position=>{
  const row=Math.floor(position/columns),col=position%columns,options=[];
  if(row>0&&position-columns<count)options.push(position-columns);
  if(row<rows-1&&position+columns<count)options.push(position+columns);
  if(col>0)options.push(position-1);
  if(col<columns-1&&position+1<count)options.push(position+1);
  return options;
 };
 // Begin at the solved board and perform legal moves. This guarantees solvability.
 // Retry until every numbered tile has left its home position, avoiding easy visual clues.
 let best=solved;
 for(let attempt=0;attempt<120;attempt++){
  const candidate=solved.slice();let blank=count-1,previous=-1;
  for(let step=0;step<Math.max(180,slideTileCount*45);step++){
   const choices=neighbours(blank).filter(position=>position!==previous);
   const next=choices[Math.floor(Math.random()*choices.length)];
   [candidate[blank],candidate[next]]=[candidate[next],candidate[blank]];
   previous=blank;blank=next;
  }
  best=candidate;
  const everyTileMoved=candidate.every((tile,index)=>tile===null||tile!==index);
  if(everyTileMoved&&!candidate.every((tile,index)=>tile===solved[index]))break;
 }
 slideTiles=best;
}
function renderSlideBoard(){
 const board=$("slideBoard");board.innerHTML="";
 const shape=slideBoardShape(slideTileCount);slideColumns=shape.columns;slideRows=shape.rows;
 board.style.gridTemplateColumns="repeat("+slideColumns+",minmax(0,1fr))";
 board.style.gridTemplateRows="repeat("+slideRows+",minmax(0,1fr))";
 board.style.aspectRatio=slideColumns+"/"+slideRows;
 slideTiles.forEach((tile,position)=>{
  const button=document.createElement("button");
  button.type="button";button.className="slide-tile"+(tile===null?" slide-empty":(!slideActive?" preview-tile":""));
  button.disabled=!slideActive||tile===null;
  if(tile!==null){
   const row=Math.floor(tile/slideColumns),col=tile%slideColumns;
   button.style.backgroundImage='url("'+slideImage+'")';
   button.style.backgroundSize=(slideColumns*100)+"% "+(slideRows*100)+"%";
   button.style.backgroundPosition=(slideColumns===1?0:col/(slideColumns-1)*100)+"% "+(slideRows===1?0:row/(slideRows-1)*100)+"%";
   button.setAttribute("aria-label","Move picture tile "+(tile+1));
   button.addEventListener("click",()=>moveSlideTile(position));
  }else button.setAttribute("aria-label","Empty space");
  board.append(button);
 });
}
function moveSlideTile(position){
 if(!slideActive)return;
 const blank=slideTiles.indexOf(null);
 const adjacent=Math.abs(Math.floor(position/slideColumns)-Math.floor(blank/slideColumns))+Math.abs(position%slideColumns-blank%slideColumns)===1;
 if(!adjacent)return;
 [slideTiles[position],slideTiles[blank]]=[slideTiles[blank],slideTiles[position]];
 slideMoves--;renderSlideBoard();$("slideMoves").textContent=slideMoves;
 if(slideTiles[slideTiles.length-1]===null&&slideTiles.slice(0,-1).every((tile,index)=>tile===index)){finishSliding(true,"complete");return;}
 if(slideMoves<=0){finishSliding(false,"moves");return;}
}
function startSliding(){
 if(slideActive)return;
 document.body.classList.add("sliding-immersive");
 slideTileCount=slideIndex===0?6:slideIndex===1?7:slideIndex+6;
 const shape=slideBoardShape(slideTileCount);slideColumns=shape.columns;slideRows=shape.rows;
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
   else showView("homeView");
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
$("featuredGame").addEventListener("click",()=>launchGame("sliding"));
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
showView("homeView");

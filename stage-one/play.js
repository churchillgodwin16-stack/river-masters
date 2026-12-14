import {createState,STAGE_ONE,ports,getFlowState,rotatePipe,sealLeak,toggleSelector,openSluice,runIrrigationCycle} from "./engine.js";
let state=createState(),moves=0;
const grid=document.querySelector("#grid"),message=document.querySelector("#message");
const edge={N:[50,4],E:[96,50],S:[50,96],W:[4,50]};
function art(cell){
 const dirs=ports(cell.shape,cell.rotation),lines=dirs.map(d=>{const [x,y]=edge[d];return `<path class="pipe-line" d="M50 50 L${x} ${y}"/><path class="pipe-core" d="M50 50 L${x} ${y}"/>`;}).join("");
 return `<svg viewBox="0 0 100 100" aria-hidden="true">${lines}<circle cx="50" cy="50" r="9" fill="#394541" stroke="#d4c9a2" stroke-width="5"/></svg>`;
}
function specialArt(kind){
 if(kind==="spring")return '<svg viewBox="0 0 100 100"><path d="M8 65 Q25 42 42 65 T76 65 T108 65" fill="none" stroke="#d8ffff" stroke-width="9" stroke-linecap="round"/><path d="M8 79 Q25 56 42 79 T76 79 T108 79" fill="none" stroke="#42f0e8" stroke-width="5" stroke-linecap="round"/></svg>';
 if(kind==="tank")return `<svg viewBox="0 0 100 100"><path d="M18 25 L82 25 L76 84 L24 84 Z" fill="#59482b" stroke="#f5d99b" stroke-width="6"/><path d="M25 67 L75 67 L73 80 L27 80 Z" fill="#40d5d6" opacity="${Math.max(.15,state.cisternFill/4)}"/><path d="M12 25 H88" stroke="#fff0c2" stroke-width="7" stroke-linecap="round"/><path d="M50 5 V25" stroke="#fff0c2" stroke-width="5"/></svg>`;
 if(kind==="sluice")return '<svg viewBox="0 0 100 100"><path d="M18 15 V85 M82 15 V85" stroke="#e9d9ad" stroke-width="8"/><path d="M22 30 H78 M22 45 H78 M22 60 H78" stroke="#f0dba5" stroke-width="8" stroke-linecap="round"/></svg>';
 if(kind==="leak")return '<svg viewBox="0 0 100 100"><path d="M50 8 C42 27 20 48 25 67 A25 25 0 0 0 75 67 C80 48 58 27 50 8Z" fill="#ffcf9b" stroke="#472f2a" stroke-width="6"/><path d="M39 64 Q43 76 56 74" fill="none" stroke="#fff1d8" stroke-width="5" stroke-linecap="round"/></svg>';
 return '<svg viewBox="0 0 100 100"><path d="M15 72 L28 30 L57 18 L86 48 L75 82 Z" fill="#68766e" stroke="#d1d4bd" stroke-width="5"/></svg>';
}
function actTile(cell){
 if(cell.id==="leak"){if(!state.leakSealed){sealLeak(state);moves++;} }
 else if(cell.id==="junction"){toggleSelector(state);moves++;}
 else if(cell.id==="sluice"){const result=openSluice(state);if(!result.ok)state.lastMessage=result.message;}
 else {rotatePipe(state,cell.id);moves++;}
 draw();
}
function draw(){
 const sim=getFlowState(state);grid.innerHTML="";
 for(let r=0;r<7;r++)for(let c=0;c<7;c++){
  const cell=state.cells.find(x=>x.r===r&&x.c===c),bed=STAGE_ONE.beds.find(x=>x.r===r&&x.c===c),b=document.createElement("button");
  b.type="button";b.className="tile";b.setAttribute("aria-label",cell?cell.id:bed?bed.id:r===3&&c===0?"Spring":r===3&&c===3?"Cistern":"Empty channel space");
  if(r===3&&c===0){b.classList.add("source");b.innerHTML=specialArt("spring")+'<small>SPRING</small>';b.disabled=true;}
  else if(r===3&&c===3){b.classList.add("tank");if(state.cisternFill>=3)b.classList.add("ready");b.innerHTML=specialArt("tank")+'<small>'+state.cisternFill+'/4</small>';b.addEventListener("click",()=>actTile({id:"sluice"}));}
  else if(bed){b.classList.add("bed");b.innerHTML='<span class="glyph">'+(state.beds[bed.id]?"✿":"●")+'</span><small>'+(bed.id==="north-bed"?"NORTH":"SOUTH")+'</small>';if(state.beds[bed.id])b.classList.add("restored");b.disabled=true;}
  else if(cell){
   if(cell.id==="leak"){b.classList.add("leak");b.innerHTML=state.leakSealed?'<span class="glyph">✓</span><small>SEALED</small>':specialArt("leak")+'<small>LEAK</small>';b.disabled=state.leakSealed;if(!state.leakSealed)b.addEventListener("click",()=>actTile(cell));}
   else if(cell.id==="rock"){b.classList.add("block");b.innerHTML=specialArt("rock");b.disabled=true;}
   else{b.classList.add("pipe");b.innerHTML=art(cell)+'<small>'+(cell.id==="junction"?(state.selector==="north"?"N ↑":"S ↓"):"")+'</small>';if(sim.wet.has(cell.id))b.classList.add("wet");b.addEventListener("click",()=>actTile(cell));}
  }else{b.classList.add("empty");b.disabled=true;}
  if(sim.wet.has(cell?.id))b.classList.add("wet");
  grid.append(b);
 }
 document.querySelector("#fill").textContent=state.cisternFill+" / 4";
 document.querySelector("#pressure").textContent=state.cisternFill>=3?"READY":state.cisternFill>0?"BUILDING":"LOW";
 document.querySelector("#bedsCount").textContent=Object.values(state.beds).filter(Boolean).length+" / 2";
 document.querySelector("#moves").textContent=moves;
 for(const [id,bed] of [["northBed","north-bed"],["southBed","south-bed"]]){
  const el=document.getElementById(id),done=state.beds[bed];el.classList.toggle("restored",done);el.querySelector("p").textContent=done?"Channel delivered water":"Awaiting a working route";
 }
 message.textContent=state.lastMessage;
}
document.querySelector("#cycle").addEventListener("click",()=>{runIrrigationCycle(state);draw();});
document.querySelector("#reset").addEventListener("click",()=>{state=createState();moves=0;draw();});
draw();

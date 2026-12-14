import {createState,STAGE_ONE,ports,inspectIntake,getFlowState,rotatePipe,sealLeak,toggleSelector,openSluice,runIrrigationCycle} from "./engine.js";
let state=createState(),moves=0;
const grid=document.querySelector("#grid"),message=document.querySelector("#message");
function glyph(cell){
 const p=ports(cell.shape,cell.rotation);
 if(cell.shape==="straight")return p.includes("N")?"│":"─";
 if(cell.shape==="elbow")return p.includes("N")?(p.includes("E")?"└":"┘"):p.includes("E")?"┌":"┐";
 if(cell.shape==="tee")return "┬";
 return "◆";
}
function actTile(cell){
 if(cell.id==="leak"){if(!state.leakSealed){sealLeak(state);moves++;draw();}return;}
 if(cell.id==="junction"){toggleSelector(state);moves++;draw();return;}
 if(cell.id==="sluice"){const result=openSluice(state);state.lastMessage=result.ok?(state.sluiceOpen?"The pressure gate is open. Water can now enter the orchard branches.":"The sluice is closed."):result.message;draw();return;}
 rotatePipe(state,cell.id);moves++;draw();
}
function draw(){
 const sim=getFlowState(state);grid.innerHTML="";
 for(let r=0;r<7;r++)for(let c=0;c<7;c++){
  const cell=state.cells.find(x=>x.r===r&&x.c===c),bed=STAGE_ONE.beds.find(x=>x.r===r&&x.c===c),b=document.createElement("button");
  b.type="button";b.className="tile";b.setAttribute("aria-label",cell?cell.id:bed?bed.id:r===3&&c===0?"Spring":r===3&&c===3?"Cistern":"Orchard ground");
  if(r===3&&c===0){b.classList.add("source");b.innerHTML='<span class="glyph">≋</span><small>SPRING</small>';b.disabled=true;}
  else if(r===3&&c===3){b.classList.add("tank");if(state.cisternFill>=3)b.classList.add("ready");if(state.sluiceOpen)b.classList.add("gate","open");b.innerHTML='<span class="glyph">'+(state.sluiceOpen?"▱":"▤")+'</span><small>'+(state.sluiceOpen?"OPEN":state.cisternFill+"/4")+'</small>';b.addEventListener("click",()=>{const result=openSluice(state);if(!result.ok)state.lastMessage=result.message;draw();});}
  else if(bed){b.classList.add("bed");if(state.beds[bed.id])b.classList.add("restored");b.innerHTML='<span class="glyph">'+(state.beds[bed.id]?"✿":"♧")+'</span><small>'+ (bed.id==="north-bed"?"NORTH":"SOUTH")+'</small>';b.disabled=true;}
  else if(cell){b.classList.add(cell.fixed?"block":"pipe");
   if(cell.id==="leak"){b.classList.toggle("leak",!state.leakSealed);b.textContent=state.leakSealed?"✓":"↓";b.innerHTML='<span class="glyph">'+(state.leakSealed?"✓":"↓")+'</span><small>'+(state.leakSealed?"SEALED":"LEAK")+'</small>';b.disabled=state.leakSealed;if(!state.leakSealed)b.addEventListener("click",()=>actTile(cell));}
   else if(cell.id==="rock"){b.textContent="◆";b.disabled=true;}
   else{b.innerHTML='<span class="glyph">'+glyph(cell)+'</span><small>'+(cell.id==="junction"?"VALVE":"")+'</small>';b.classList.add("pipe");if(sim.wet.has(cell.id))b.classList.add("wet");b.addEventListener("click",()=>actTile(cell));}
  }else{b.classList.add("empty");b.disabled=true;b.textContent="";}
  if(sim.wet.has(cell?.id))b.classList.add("wet");
  grid.append(b);
 }
 document.querySelector("#fill").textContent=state.cisternFill+" / 4";
 document.querySelector("#pressure").textContent=state.cisternFill>=3?"READY":state.cisternFill>0?"BUILDING":"LOW";
 document.querySelector("#bedsCount").textContent=Object.values(state.beds).filter(Boolean).length+" / 2";
 document.querySelector("#moves").textContent=moves;
 for(const [id,bed] of [["northBed","north-bed"],["southBed","south-bed"]]){
  const el=document.getElementById(id),done=state.beds[bed];el.classList.toggle("restored",done);el.querySelector("p").textContent=done?"Water has reached the roots · plants recovering":"Dry soil · waiting for water";
 }
 message.textContent=state.lastMessage;
}
document.querySelector("#cycle").addEventListener("click",()=>{runIrrigationCycle(state);draw();});
document.querySelector("#reset").addEventListener("click",()=>{state=createState();moves=0;draw();});
draw();

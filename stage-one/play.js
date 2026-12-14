import {createState,STAGE_ONE,ports,inspectIntake,getFlowState,rotatePipe,sealLeak,toggleSelector,openSluice,runIrrigationCycle} from "./engine.js";
let state=createState();
const grid=document.querySelector("#grid"),message=document.querySelector("#message");
function icon(cell){
  const p=ports(cell.shape,cell.rotation);
  if(cell.shape==="straight")return p.includes("N")?"│":"─";
  if(cell.shape==="elbow")return p.includes("N")?(p.includes("E")?"└":"┘"):p.includes("E")?"┌":"┐";
  if(cell.shape==="tee")return "┬";
  return "◆";
}
function draw(){
  const sim=getFlowState(state);
  grid.innerHTML="";
  for(let r=0;r<7;r++)for(let c=0;c<7;c++){
    const cell=state.cells.find(x=>x.r===r&&x.c===c);
    const bed=STAGE_ONE.beds.find(x=>x.r===r&&x.c===c);
    const isCistern=r===3&&c===3,isSource=r===3&&c===0,b=document.createElement("button");
    b.type="button";b.className="tile";b.setAttribute("aria-label",cell?cell.id:bed?bed.id:isCistern?"Cistern":isSource?"Spring":"Empty channel");
    if(isSource){b.classList.add("source");b.textContent="≋";b.disabled=true;}
    else if(isCistern){b.classList.add("cistern");b.innerHTML="▤<small>STORE</small>";b.disabled=true;if(state.cisternFill>=3)b.classList.add("wet");}
    else if(bed){b.classList.add("bed");b.textContent=state.beds[bed.id]?"✿":"♧";b.disabled=true;if(state.beds[bed.id])b.classList.add("done");}
    else if(cell){
      b.classList.add(cell.fixed?"fixed":"pipe");b.textContent=cell.shape==="drain"?(state.leakSealed?"×":"↓"):cell.shape==="block"?"▰":icon(cell);
      if(sim.wet.has(cell.id))b.classList.add("wet");
      if(!cell.fixed)b.addEventListener("click",()=>{rotatePipe(state,cell.id);draw();});
      else b.disabled=true;
    }else{b.disabled=true;b.textContent="";}
    grid.append(b);
  }
  document.querySelector("#fill").textContent=state.cisternFill+" / 4";
  document.querySelector("#pressure").textContent=state.cisternFill>=STAGE_ONE.cistern.pressureRequired?"READY":state.cisternFill>0?"BUILDING":"LOW";
  document.querySelector("#beds").textContent=Object.values(state.beds).filter(Boolean).length+" / 2";
  const selector=document.querySelector("#selector");
  selector.textContent="Selector: "+state.selector.toUpperCase();
  selector.setAttribute("aria-label","Change irrigation selector. Currently "+state.selector);
  document.querySelector("#sluice").disabled=!sim.pressureReady||state.cisternFill<3;
  document.querySelector("#seal").disabled=state.leakSealed;
  document.querySelector("#northBed").classList.toggle("restored",state.beds["north-bed"]);
  document.querySelector("#northBed").querySelector("span").textContent=state.beds["north-bed"]?"Watered · plants recovering":"Dry soil · awaiting water";
  document.querySelector("#southBed").classList.toggle("restored",state.beds["south-bed"]);
  document.querySelector("#southBed").querySelector("span").textContent=state.beds["south-bed"]?"Watered · plants recovering":"Dry soil · awaiting water";
  message.textContent=state.lastMessage;
}
document.querySelector("#seal").addEventListener("click",()=>{sealLeak(state);state.lastMessage="DAMAGED BRANCH SEALED. THE CISTERN CAN NOW BUILD PRESSURE.";draw();});
document.querySelector("#cycle").addEventListener("click",()=>{runIrrigationCycle(state);draw();});
document.querySelector("#sluice").addEventListener("click",()=>{const result=openSluice(state);state.lastMessage=result.ok?state.sluiceOpen?"SLUICE OPEN. SELECT A BED AND RUN WATER.":"SLUICE CLOSED.":result.message;draw();});
document.querySelector("#selector").addEventListener("click",()=>{toggleSelector(state);state.lastMessage="SELECTOR NOW FEEDS THE "+state.selector.toUpperCase()+" BED ONLY.";draw();});
document.querySelector("#reset").addEventListener("click",()=>{state=createState();draw();});
draw();

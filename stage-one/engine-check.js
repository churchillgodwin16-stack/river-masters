import {createState,inspectIntake,sealLeak,branchStatus,runIrrigationCycle,openSluice,toggleSelector,rotatePipe,getFlowState} from "./engine.js";
const checks=[];
function check(name,fn){try{fn();checks.push({name,ok:true});}catch(e){checks.push({name,ok:false,error:e.message});}}
function assert(value,message){if(!value)throw new Error(message);}
function prepare(){const s=createState();sealLeak(s);runIrrigationCycle(s);runIrrigationCycle(s);return s;}
check("Spring intake reaches the cistern through matching pipe joints",()=>{const v=inspectIntake(createState());assert(v.sourceConnected,"source outlet is disconnected");assert(v.cisternReached,"cistern is not reached");});
check("Open damaged branch is detected and prevents pressure",()=>{const v=inspectIntake(createState());assert(v.drains.has("leak"),"leak was not detected");assert(!v.pressureReady,"pressure built with an open leak");});
check("Sealing the leak removes water loss and permits pressure",()=>{const s=createState();sealLeak(s);const v=inspectIntake(s);assert(v.drains.size===0,"sealed leak still drains");assert(v.pressureReady,"sealed network did not build pressure");});
check("Both garden routes are physically connected to the cistern position",()=>{const s=createState();assert(branchStatus(s,"north"),"north route is disconnected");assert(branchStatus(s,"south"),"south route is disconnected");});
check("A rotated pipe breaks the route instead of falsely passing",()=>{const s=createState();rotatePipe(s,"north-elbow");assert(!branchStatus(s,"north"),"misaligned elbow still passed");});
check("Cistern must fill before the sluice can open",()=>{const s=createState();sealLeak(s);runIrrigationCycle(s);assert(s.cisternFill===2,"first cycle should add two units");assert(!openSluice(s).ok,"sluice opened too early");runIrrigationCycle(s);assert(s.cisternFill===4,"second cycle should fill cistern");assert(openSluice(s).ok,"sluice did not open at pressure");});
check("Selector sends water to north only, then south only",()=>{const s=prepare();assert(openSluice(s).ok,"sluice failed to open");let flow=getFlowState(s);assert(flow.wet.has("north-riser"),"north line did not activate");assert(!flow.wet.has("south-riser"),"south line activated at the same time");assert(runIrrigationCycle(s).ok&&s.beds["north-bed"],"north bed not watered");toggleSelector(s);flow=getFlowState(s);assert(flow.wet.has("south-riser"),"south line did not activate after switching");assert(!flow.wet.has("north-riser"),"north line remained active after switching");const result=runIrrigationCycle(s);assert(result.ok&&result.complete&&s.beds["south-bed"],"south bed did not complete the orchard");});
check("A disconnected selected branch cannot water its bed",()=>{const s=prepare();openSluice(s);rotatePipe(s,"north-elbow");const result=runIrrigationCycle(s);assert(!result.ok,"broken north route was accepted");assert(!s.beds["north-bed"],"disconnected bed was watered");});
const failed=checks.filter(x=>!x.ok);
document.querySelector("#results").innerHTML=checks.map(x=>`<li class="${x.ok?"pass":"fail"}">${x.ok?"PASS":"FAIL"} — ${x.name}${x.error?": "+x.error:""}</li>`).join("");
document.querySelector("#summary").textContent=failed.length?failed.length+" of "+checks.length+" checks failed":checks.length+" of "+checks.length+" checks passed";
if(failed.length)throw new Error("Stage One engine checks failed");

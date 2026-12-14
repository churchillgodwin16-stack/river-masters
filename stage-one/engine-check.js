import { createState, inspectIntake, sealLeak, branchStatus, runIrrigationCycle, openSluice, STAGE_ONE } from "./engine.js";

const checks=[];
function check(name,fn){try{fn();checks.push({name,ok:true});}catch(e){checks.push({name,ok:false,error:e.message});}}
function assert(value,message){if(!value)throw new Error(message);}
check("Source reaches the cistern through connected joints",()=>{
 const s=createState(), v=inspectIntake(s);
 assert(v.sourceConnected,"source outlet did not connect");
 assert(v.cisternReached,"cistern was not reached");
});
check("Open leak prevents pressure",()=>{
 const s=createState(), v=inspectIntake(s);
 assert(v.drains.has("leak"),"open drain was not detected");
 assert(!v.pressureReady,"pressure incorrectly became ready");
});
check("Sealing the leak enables pressure",()=>{
 const s=createState();sealLeak(s);const v=inspectIntake(s);
 assert(v.pressureReady,"sealed network did not build pressure");
});
check("Both garden branches have valid physical pipe paths",()=>{
 const s=createState();
 assert(branchStatus(s,"north"),"north route is disconnected");
 assert(branchStatus(s,"south"),"south route is disconnected");
});
check("Cistern requires two cycles before sluice opens",()=>{
 const s=createState();sealLeak(s);
 runIrrigationCycle(s);
 assert(s.cisternFill===2,"first cycle should add two units");
 assert(!openSluice(s).ok,"sluice opened before pressure threshold");
 runIrrigationCycle(s);
 assert(s.cisternFill===4,"second cycle should fill cistern");
 assert(openSluice(s).ok,"sluice did not open at pressure");
});
check("Selector waters both beds independently",()=>{
 const s=createState();sealLeak(s);runIrrigationCycle(s);runIrrigationCycle(s);openSluice(s);
 const a=runIrrigationCycle(s);
 assert(a.ok&&s.beds["north-bed"],"north bed did not receive water");
 s.selector="south";const b=runIrrigationCycle(s);
 assert(b.ok&&b.complete&&s.beds["south-bed"],"south bed did not complete orchard");
});
const failed=checks.filter(x=>!x.ok);
document.querySelector("#results").innerHTML=checks.map(x=>`<li class="${x.ok?"pass":"fail"}">${x.ok?"PASS":"FAIL"} — ${x.name}${x.error?": "+x.error:""}</li>`).join("");
document.querySelector("#summary").textContent=failed.length?failed.length+" of "+checks.length+" checks failed":checks.length+" of "+checks.length+" checks passed";
if(failed.length)throw new Error("Stage One engine checks failed");

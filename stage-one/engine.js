// Echo Water — Orchard waterworks. One connected, port-matched network.
export const DIRS=["N","E","S","W"];
export const DELTA={N:[-1,0],E:[0,1],S:[1,0],W:[0,-1]};
export const OPPOSITE={N:"S",E:"W",S:"N",W:"E"};
const SHAPES={straight:["E","W"],elbow:["N","E"],tee:["N","E","W"],cross:["N","E","S","W"]};
const key=(r,c)=>r+","+c;
export const STAGE_ONE={
 id:"orchard-waterworks",rows:7,cols:7,
 source:{r:3,c:0,outlet:"E"},cistern:{r:3,c:3,capacity:4,pressureRequired:3},
 beds:[{id:"north-bed",r:1,c:6},{id:"south-bed",r:5,c:6}],
 cells:[
  {id:"intake",r:3,c:1,shape:"straight",rotation:0},
  {id:"junction",r:3,c:2,shape:"tee",rotation:0},
  {id:"north-riser",r:2,c:3,shape:"straight",rotation:1},
  {id:"north-elbow",r:1,c:3,shape:"elbow",rotation:0},
  {id:"north-run-a",r:1,c:4,shape:"straight",rotation:0},
  {id:"north-run-b",r:1,c:5,shape:"straight",rotation:0},
  {id:"south-riser",r:4,c:3,shape:"straight",rotation:1},
  {id:"south-elbow",r:5,c:3,shape:"elbow",rotation:1},
  {id:"south-run-a",r:5,c:4,shape:"straight",rotation:0},
  {id:"south-run-b",r:5,c:5,shape:"straight",rotation:0},
  {id:"leak",r:2,c:2,shape:"drain",fixed:true},
  {id:"rock",r:2,c:1,shape:"block",fixed:true}
 ]
};
export function ports(shape,rotation=0){return (SHAPES[shape]||[]).map(d=>DIRS[(DIRS.indexOf(d)+rotation+4)%4]);}
export function createState(){return {cells:STAGE_ONE.cells.map(x=>({...x})),leakSealed:false,selector:"north",sluiceOpen:false,cisternFill:0,beds:{"north-bed":false,"south-bed":false},lastMessage:"The spring is running. Follow the water and restore the orchard."};}
function cellAt(s,r,c){return s.cells.find(x=>x.r===r&&x.c===c);}
function walkNetwork(s){
 const q=[{r:3,c:1}],seen=new Set(),wet=new Set(),drains=new Set();let cisternReached=false;
 while(q.length){
  const p=q.shift(),k=key(p.r,p.c);if(seen.has(k))continue;seen.add(k);
  const isTank=p.r===3&&p.c===3;
  if(isTank)cisternReached=true;
  const cell=isTank?{shape:"selector",rotation:0,id:"cistern"}:cellAt(s,p.r,p.c);
  if(!cell||cell.shape==="block"||cell.shape==="drain")continue;
  wet.add(cell.id);
  const outgoing=isTank?(s.sluiceOpen?["W",s.selector==="north"?"N":"S"]:["W"]):ports(cell.shape,cell.rotation);
  for(const d of outgoing){
   const [dr,dc]=DELTA[d],nr=p.r+dr,nc=p.c+dc;
   if(nr<0||nc<0||nr>=7||nc>=7)continue;
   const nextTank=nr===3&&nc===3;
   const next=nextTank?{shape:"cross",rotation:0}:cellAt(s,nr,nc);
   if(!next)continue;
   if(next.shape==="drain"){if(!s.leakSealed)drains.add("leak");continue;}
   if(next.shape==="block"||!ports(next.shape,next.rotation).includes(OPPOSITE[d]))continue;
   q.push({r:nr,c:nc});
  }
 }
 return {wet,drains,cisternReached};
}
export function inspectIntake(s){
 const inlet=cellAt(s,3,1),sourceConnected=!!inlet&&ports(inlet.shape,inlet.rotation).includes("W");
 if(!sourceConnected)return {wet:new Set(),drains:new Set(),sourceConnected:false,cisternReached:false,pressure:0,pressureReady:false};
 const result=walkNetwork(s),pressure=result.cisternReached&&!result.drains.size?4:0;
 return {...result,sourceConnected,cisternReached:result.cisternReached,pressure,pressureReady:pressure>=3};
}
function traceBranch(s,side){
 const north=side==="north",start=north?{r:2,c:3}:{r:4,c:3},entry=north?"S":"N";
 const first=cellAt(s,start.r,start.c);
 if(!first||!ports(first.shape,first.rotation).includes(entry))return {ok:false,wet:new Set()};
 const q=[first],seen=new Set(),wet=new Set(),bed=STAGE_ONE.beds.find(x=>x.id===side+"-bed");
 while(q.length){
  const cell=q.shift(),k=key(cell.r,cell.c);if(seen.has(k))continue;seen.add(k);wet.add(cell.id);
  for(const d of ports(cell.shape,cell.rotation)){
   const [dr,dc]=DELTA[d],nr=cell.r+dr,nc=cell.c+dc;
   if(nr===bed.r&&nc===bed.c)return {ok:true,wet,bed:bed.id};
   const next=cellAt(s,nr,nc);
   if(!next||next.shape==="block"||next.shape==="drain")continue;
   if(!ports(next.shape,next.rotation).includes(OPPOSITE[d]))continue;
   q.push(next);
  }
 }
 return {ok:false,wet};
}
export function branchStatus(s,side){return (side==="north"||side==="south")&&traceBranch(s,side).ok;}
export function getFlowState(s){
 const intake=inspectIntake(s),wet=new Set(intake.wet);
 if(intake.cisternReached&&s.cisternFill>0&&s.sluiceOpen&&intake.pressureReady){
  const route=traceBranch(s,s.selector);if(route.ok)for(const id of route.wet)wet.add(id);
 }
 return {...intake,wet,activeBed:s.sluiceOpen?s.selector:null};
}
export function rotatePipe(s,id){const p=s.cells.find(x=>x.id===id);if(p&&!p.fixed&&SHAPES[p.shape])p.rotation=(p.rotation+1)%4;return s;}
export function sealLeak(s){s.leakSealed=true;s.lastMessage="The damaged branch is sealed. Water can now be stored instead of escaping.";return s;}
export function toggleSelector(s){s.selector=s.selector==="north"?"south":"north";s.lastMessage="The selector now directs the sluice toward the "+s.selector+" orchard.";return s;}
export function openSluice(s){const v=inspectIntake(s);if(!v.pressureReady||s.cisternFill<3)return {ok:false,message:"The sluice is held shut. The cistern needs pressure first."};s.sluiceOpen=!s.sluiceOpen;s.lastMessage=s.sluiceOpen?"Pressure releases the stone sluice. Choose an orchard branch.":"The sluice is closed.";return {ok:true,state:s};}
export function runIrrigationCycle(s){
 const v=inspectIntake(s);
 if(!v.sourceConnected||!v.cisternReached){s.lastMessage="The cistern is not connected to the spring. Check the intake and junction.";return {ok:false,state:s};}
 if(v.drains.size){s.lastMessage="Water is escaping through the damaged branch. Seal the broken pipe before filling the cistern.";return {ok:false,state:s};}
 s.cisternFill=Math.min(4,s.cisternFill+2);
 if(s.cisternFill<3){s.lastMessage="The cistern is filling. It needs more stored water to release the sluice.";return {ok:true,state:s};}
 if(!s.sluiceOpen){s.lastMessage="The cistern has enough pressure. Tap the sluice at the cistern to open it.";return {ok:true,state:s};}
 const route=traceBranch(s,s.selector);
 if(!route.ok){s.lastMessage="The "+s.selector+" irrigation channel is broken. The water cannot reach that bed.";return {ok:false,state:s};}
 s.beds[route.bed]=true;
 const complete=s.beds["north-bed"]&&s.beds["south-bed"];
 s.lastMessage=complete?"Both orchard beds are alive again. The waterworks are restored.":s.selector+" bed watered. Turn the selector at the junction to feed the other bed.";
 return {ok:true,complete,route,state:s};
}

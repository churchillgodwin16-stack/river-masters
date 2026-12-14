// Echo Water — Stage One: deterministic, port-to-port water simulation.
export const DIRS = ["N", "E", "S", "W"];
export const DELTA = { N: [-1,0], E: [0,1], S: [1,0], W: [0,-1] };
export const OPPOSITE = { N:"S", E:"W", S:"N", W:"E" };
const SHAPES = {
  straight:["E","W"], elbow:["N","E"], tee:["N","E","W"], cross:["N","E","S","W"]
};
const key=(r,c)=>r+","+c;
export const STAGE_ONE = {
  id:"orchard-waterworks", rows:7, cols:7,
  source:{r:3,c:0,outlet:"E"},
  cistern:{r:3,c:3,capacity:4,pressureRequired:3},
  beds:[{id:"north-bed",r:1,c:6},{id:"south-bed",r:5,c:6}],
  cells:[
    {id:"intake",r:3,c:1,shape:"straight",rotation:0},
    {id:"junction",r:3,c:2,shape:"tee",rotation:0},
    {id:"north-riser",r:2,c:3,shape:"straight",rotation:1},
    {id:"north-elbow",r:1,c:3,shape:"elbow",rotation:1},
    {id:"north-run-a",r:1,c:4,shape:"straight",rotation:0},
    {id:"north-run-b",r:1,c:5,shape:"straight",rotation:0},
    {id:"south-riser",r:4,c:3,shape:"straight",rotation:1},
    {id:"south-elbow",r:5,c:3,shape:"elbow",rotation:0},
    {id:"south-run-a",r:5,c:4,shape:"straight",rotation:0},
    {id:"south-run-b",r:5,c:5,shape:"straight",rotation:0},
    {id:"leak",r:2,c:2,shape:"drain",fixed:true},
    {id:"rock",r:2,c:1,shape:"block",fixed:true}
  ]
};
export function ports(shape,rotation=0){
  const base=SHAPES[shape]||[];
  return base.map(d=>DIRS[(DIRS.indexOf(d)+rotation+4)%4]);
}
export function createState(){
  return {
    cells:STAGE_ONE.cells.map(x=>({...x})),
    leakSealed:false, selector:"north", sluiceOpen:false,
    cisternFill:0, beds:{"north-bed":false,"south-bed":false},
    lastMessage:"THE SPRING IS RUNNING. RESTORE THE ORCHARD WATERWORKS."
  };
}
function cellAt(state,r,c){return state.cells.find(x=>x.r===r&&x.c===c);}
function connectedCells(state,start,options={}){
  const queue=[start], seen=new Set(), wet=new Set(), drains=new Set();
  while(queue.length){
    const p=queue.shift(), k=key(p.r,p.c);
    if(seen.has(k)) continue;
    seen.add(k);
    if(p.kind==="cistern"){ wet.add("cistern"); continue; }
    const cell=cellAt(state,p.r,p.c);
    if(!cell||cell.shape==="block") continue;
    if(cell.shape==="drain"){ if(!state.leakSealed) drains.add(cell.id); continue; }
    wet.add(cell.id);
    for(const d of ports(cell.shape,cell.rotation)){
      const [dr,dc]=DELTA[d], nr=p.r+dr, nc=p.c+dc;
      if(nr===STAGE_ONE.cistern.r&&nc===STAGE_ONE.cistern.c){
        if(options.allowCistern!==false) queue.push({r:nr,c:nc,kind:"cistern"});
        continue;
      }
      const next=cellAt(state,nr,nc);
      if(!next) continue;
      if(next.shape==="drain"){
        if(d==="N"&&!state.leakSealed) drains.add(next.id);
        continue;
      }
      if(next.shape==="block"||!ports(next.shape,next.rotation).includes(OPPOSITE[d])) continue;
      queue.push({r:nr,c:nc});
    }
  }
  return {wet,drains};
}
export function inspectIntake(state){
  const inlet=cellAt(state,3,1);
  const sourceConnected=!!inlet&&ports(inlet.shape,inlet.rotation).includes("W");
  if(!sourceConnected) return {wet:new Set(),drains:new Set(),sourceConnected:false,cisternReached:false,pressure:0,pressureReady:false};
  const result=connectedCells(state,{r:3,c:1});
  const cisternReached=result.wet.has("cistern");
  const pressure=cisternReached?(result.drains.size===0&&state.leakSealed?4:1):0;
  return {...result,sourceConnected,cisternReached,pressure,pressureReady:pressure>=STAGE_ONE.cistern.pressureRequired};
}
export function rotatePipe(state,id){
  const cell=state.cells.find(x=>x.id===id);
  if(cell&&!cell.fixed&&SHAPES[cell.shape]) cell.rotation=(cell.rotation+1)%4;
  return state;
}
export function sealLeak(state){state.leakSealed=true;return state;}
export function toggleSelector(state){state.selector=state.selector==="north"?"south":"north";return state;}
export function openSluice(state){
  if(!inspectIntake(state).pressureReady||state.cisternFill<STAGE_ONE.cistern.pressureRequired)
    return {ok:false,reason:"PRESSURE_NOT_READY",message:"THE CISTERN NEEDS WATER, A SEALED LEAK AND FULL PRESSURE."};
  state.sluiceOpen=!state.sluiceOpen;
  return {ok:true,state};
}
export function branchStatus(state,side){
  const start=side==="north"?{r:2,c:3}:{r:4,c:3};
  // Trace outward from the cistern through only the selected branch's first riser.
  const riser=cellAt(state,start.r,start.c);
  if(!riser||!ports(riser.shape,riser.rotation).includes(side==="north"?"S":"N")) return false;
  const path=connectedCells(state,{r:start.r,c:start.c});
  const terminal=cellAt(state,side==="north"?1:5,5);
  return path.wet.has((side==="north"?"north":"south")+"-run-b") &&
    path.wet.has((side==="north"?"north":"south")+"-run-a") &&
    !!terminal && ports(terminal.shape,terminal.rotation).includes("E");
}
export function runIrrigationCycle(state){
  const intake=inspectIntake(state);
  if(!intake.sourceConnected||!intake.cisternReached){
    state.lastMessage="THE CISTERN IS DRY. WATER CANNOT REACH IT THROUGH MATCHING PIPE JOINTS.";
    return {ok:false,intake,state};
  }
  if(!state.leakSealed||intake.drains.size){
    state.lastMessage="WATER IS ESCAPING THROUGH THE DAMAGED BRANCH. SEAL THE LEAK.";
    return {ok:false,intake,state};
  }
  state.cisternFill=Math.min(STAGE_ONE.cistern.capacity,state.cisternFill+2);
  if(state.cisternFill<STAGE_ONE.cistern.pressureRequired){
    state.lastMessage="THE CISTERN IS FILLING. RUN ANOTHER INTAKE CYCLE.";
    return {ok:true,intake,state};
  }
  if(!state.sluiceOpen){
    state.lastMessage="PRESSURE IS READY. OPEN THE SLUICE.";
    return {ok:true,intake,state};
  }
  const side=state.selector;
  if(!branchStatus(state,side)){
    state.lastMessage=side.toUpperCase()+" IRRIGATION LINE IS MISALIGNED. CHECK THE PIPE JOINTS.";
    return {ok:false,intake,state};
  }
  state.beds[side+"-bed"]=true;
  const complete=state.beds["north-bed"]&&state.beds["south-bed"];
  state.lastMessage=complete?"BOTH ORCHARD BEDS ARE WATERED. THE GARDEN IS RESTORED.":side.toUpperCase()+" BED WATERED. SWITCH THE SELECTOR TO THE OTHER BED.";
  return {ok:true,complete,intake,state};
}

// Echo Water — Stage One: deterministic port-to-port water network.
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
function walkNetwork(state,start){
  const queue=[start],seen=new Set(),wet=new Set(),drains=new Set(),cisternReached=false;
  let reached=false;
  while(queue.length){
    const p=queue.shift(),k=key(p.r,p.c);
    if(seen.has(k))continue;
    seen.add(k);
    if(p.kind==="cistern"){reached=true;continue;}
    const cell=cellAt(state,p.r,p.c);
    if(!cell||cell.shape==="block")continue;
    if(cell.shape==="drain"){if(!state.leakSealed)drains.add(cell.id);continue;}
    wet.add(cell.id);
    for(const d of ports(cell.shape,cell.rotation)){
      const [dr,dc]=DELTA[d],nr=p.r+dr,nc=p.c+dc;
      if(nr===STAGE_ONE.cistern.r&&nc===STAGE_ONE.cistern.c){
        queue.push({r:nr,c:nc,kind:"cistern"});continue;
      }
      const next=cellAt(state,nr,nc);
      if(!next)continue;
      if(next.shape==="drain"){if(!state.leakSealed)drains.add(next.id);continue;}
      if(next.shape==="block"||!ports(next.shape,next.rotation).includes(OPPOSITE[d]))continue;
      queue.push({r:nr,c:nc});
    }
  }
  return {wet,drains,cisternReached:reached};
}
export function inspectIntake(state){
  const inlet=cellAt(state,3,1);
  const sourceConnected=!!inlet&&ports(inlet.shape,inlet.rotation).includes(OPPOSITE[STAGE_ONE.source.outlet]);
  if(!sourceConnected)return {wet:new Set(),drains:new Set(),sourceConnected:false,cisternReached:false,pressure:0,pressureReady:false};
  const result=walkNetwork(state,{r:3,c:1});
  const pressure=result.cisternReached&&result.drains.size===0?4:0;
  return {...result,sourceConnected,cisternReached:result.cisternReached,pressure,pressureReady:pressure>=STAGE_ONE.cistern.pressureRequired};
}
function traceBranch(state,side){
  const north=side==="north",start=north?{r:2,c:3}:{r:4,c:3};
  const entryDirection=north?"S":"N";
  const first=cellAt(state,start.r,start.c);
  if(!first||first.shape==="block"||!ports(first.shape,first.rotation).includes(entryDirection))return {ok:false,wet:new Set()};
  const queue=[first],seen=new Set(),wet=new Set();
  const bed=STAGE_ONE.beds.find(x=>x.id===side+"-bed");
  while(queue.length){
    const cell=queue.shift(),k=key(cell.r,cell.c);
    if(seen.has(k))continue;seen.add(k);wet.add(cell.id);
    for(const d of ports(cell.shape,cell.rotation)){
      const [dr,dc]=DELTA[d],nr=cell.r+dr,nc=cell.c+dc;
      if(nr===bed.r&&nc===bed.c)return {ok:true,wet,bed:bed.id};
      const next=cellAt(state,nr,nc);
      if(!next||next.shape==="block"||next.shape==="drain")continue;
      if(!ports(next.shape,next.rotation).includes(OPPOSITE[d]))continue;
      queue.push(next);
    }
  }
  return {ok:false,wet};
}
export function branchStatus(state,side){
  return (side==="north"||side==="south")&&traceBranch(state,side).ok;
}
export function getFlowState(state){
  const intake=inspectIntake(state),wet=new Set(intake.wet);
  if(intake.cisternReached&&state.cisternFill>0&&state.sluiceOpen&&intake.pressureReady){
    const route=traceBranch(state,state.selector);
    if(route.ok)for(const id of route.wet)wet.add(id);
  }
  return {...intake,wet,activeBed:state.sluiceOpen?state.selector:null};
}
export function rotatePipe(state,id){
  const cell=state.cells.find(x=>x.id===id);
  if(cell&&!cell.fixed&&SHAPES[cell.shape])cell.rotation=(cell.rotation+1)%4;
  return state;
}
export function sealLeak(state){state.leakSealed=true;return state;}
export function toggleSelector(state){state.selector=state.selector==="north"?"south":"north";return state;}
export function openSluice(state){
  const intake=inspectIntake(state);
  if(!intake.pressureReady||state.cisternFill<STAGE_ONE.cistern.pressureRequired)
    return {ok:false,reason:"PRESSURE_NOT_READY",message:"THE CISTERN NEEDS WATER, A SEALED LEAK AND FULL PRESSURE."};
  state.sluiceOpen=!state.sluiceOpen;
  return {ok:true,state};
}
export function runIrrigationCycle(state){
  const intake=inspectIntake(state);
  if(!intake.sourceConnected||!intake.cisternReached){
    state.lastMessage="THE CISTERN IS DRY. WATER CANNOT REACH IT THROUGH MATCHING PIPE JOINTS.";
    return {ok:false,intake,state};
  }
  if(intake.drains.size){
    state.lastMessage="LEAK DETECTED. WATER IS ESCAPING BEFORE THE CISTERN CAN BUILD PRESSURE.";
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
  const side=state.selector,route=traceBranch(state,side);
  if(!route.ok){
    state.lastMessage=side.toUpperCase()+" IRRIGATION LINE IS DISCONNECTED. CHECK EVERY PIPE JOINT.";
    return {ok:false,intake,state};
  }
  state.beds[route.bed]=true;
  const complete=state.beds["north-bed"]&&state.beds["south-bed"];
  state.lastMessage=complete?"BOTH ORCHARD BEDS ARE WATERED. THE GARDEN IS RESTORED.":side.toUpperCase()+" BED WATERED. SWITCH THE SELECTOR TO THE OTHER BED.";
  return {ok:true,complete,intake,route,state};
}

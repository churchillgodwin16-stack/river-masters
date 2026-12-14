export const STAGES=[
 {id:1,name:"THE KING",animal:"Lion",rows:4,cols:4,previewSeconds:8,timeLimitSeconds:150,moveLimit:26},
 {id:2,name:"MARBLE PALACE",animal:"Palace",rows:4,cols:5,previewSeconds:7,timeLimitSeconds:180,moveLimit:32},
 {id:3,name:"PORTRAIT STUDY",animal:"Portrait",rows:5,cols:5,previewSeconds:6,timeLimitSeconds:210,moveLimit:40},
 {id:4,name:"THE CHESS ROOM",animal:"Chess",rows:5,cols:6,previewSeconds:5,timeLimitSeconds:240,moveLimit:48},
 {id:5,name:"CITY AT NIGHT",animal:"City",rows:6,cols:6,previewSeconds:4,timeLimitSeconds:270,moveLimit:58}
];
export const STAGE_ONE=STAGES[0];
export function createState(stage=STAGE_ONE){const count=stage.rows*stage.cols;return {stage,board:Array(count).fill(null),tray:shuffle(Array.from({length:count},(_,i)=>i)),selected:null,moves:0,started:false,complete:false,seconds:0};}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function selectPiece(s,id){if(s.complete||s.board.includes(id))return s;s.selected=s.selected===id?null:id;return s;}
export function placePiece(s,slot){if(s.complete||s.selected===null||slot<0||slot>=s.board.length||s.board[slot]!==null)return {ok:false,state:s};const id=s.selected;s.board[slot]=id;s.tray=s.tray.filter(x=>x!==id);s.selected=null;s.moves++;s.complete=s.board.every((piece,index)=>piece===index);return {ok:true,correct:id===slot,complete:s.complete,state:s};}
export function returnPiece(s,slot){if(s.complete||s.board[slot]===null)return s;const id=s.board[slot];s.board[slot]=null;s.tray.push(id);s.moves++;return s;}
export function startStage(s){s.started=true;return s;}

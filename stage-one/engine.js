export const STAGE_ONE={id:"lion-reconstruction",rows:4,cols:4,pieceCount:16,previewSeconds:8};
export function createState(){return {board:Array(16).fill(null),tray:shuffle(Array.from({length:16},(_,i)=>i)),selected:null,moves:0,started:false,complete:false,seconds:0};}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function selectPiece(s,id){if(s.complete||s.board.includes(id))return s;s.selected=s.selected===id?null:id;return s;}
export function placePiece(s,slot){if(s.complete||s.selected===null||s.board[slot]!==null)return {ok:false,state:s};const id=s.selected;s.board[slot]=id;s.tray=s.tray.filter(x=>x!==id);s.selected=null;s.moves++;s.complete=s.board.every((piece,index)=>piece===index);return {ok:true,correct:id===slot,complete:s.complete,state:s};}
export function returnPiece(s,slot){if(s.complete||s.board[slot]===null)return s;const id=s.board[slot];s.board[slot]=null;s.tray.push(id);s.moves++;return s;}
export function startStage(s){s.started=true;return s;}

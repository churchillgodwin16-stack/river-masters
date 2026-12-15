(()=>{"use strict";
const KEY="puzo-world-rewards-v1";
function read(){try{return JSON.parse(localStorage.getItem(KEY))||{points:0,totalWins:0,events:0,achievements:[],games:{}}}catch{return{points:0,totalWins:0,events:0,achievements:[],games:{}}}}
let data=read();
const css=`
#pwRewardLayer{position:fixed;inset:0;z-index:12000;pointer-events:none;overflow:hidden}
.pwRewardToast{position:absolute;left:50%;top:25%;transform:translate(-50%,12px) scale(.88);min-width:190px;max-width:min(88vw,360px);padding:13px 19px;border:1px solid #ffe7a8aa;border-radius:16px;background:linear-gradient(135deg,#102b45f2,#49306af2 58%,#8b5425f2);color:#fff6dc;text-align:center;font:1000 12px/1.35 system-ui,sans-serif;letter-spacing:.12em;text-shadow:0 2px 7px #000;box-shadow:0 0 30px #75dcff66,0 12px 32px #0008;opacity:0;animation:pwRewardIn 1.55s ease-out forwards}
.pwRewardToast small{display:block;margin-top:4px;font-size:9px;letter-spacing:.1em;color:#ffe29a}
.pwRewardSpark{position:absolute;width:7px;height:7px;border-radius:50%;left:var(--x);top:var(--y);background:var(--c);box-shadow:0 0 10px 3px var(--c);animation:pwSpark .9s ease-out forwards}
@keyframes pwRewardIn{0%{opacity:0;transform:translate(-50%,14px) scale(.84)}14%,76%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-18px) scale(.97)}}
@keyframes pwSpark{0%{opacity:0;transform:translate(0,0) scale(.4)}18%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(0)}}
@media(prefers-reduced-motion:reduce){.pwRewardToast,.pwRewardSpark{animation-duration:.01ms!important}}
`;
const style=document.createElement("style");style.textContent=css;document.head.append(style);
let layer=null;
function getLayer(){if(layer&&layer.isConnected)return layer;layer=document.getElementById("pwRewardLayer");if(!layer){layer=document.createElement("div");layer.id="pwRewardLayer";layer.setAttribute("aria-hidden","true");document.body.append(layer)}return layer}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}}
function award(game,type,points,title,detail=""){
 points=Math.max(0,Math.floor(Number(points)||0));data.points+=points;data.events++;
 const g=data.games[game]||(data.games[game]={wins:0,actions:0});g.actions++;
 if(type==="stage_complete"){g.wins++;data.totalWins++}
 const earned=[];
 const checks=[["first-win",data.totalWins>=1,"FIRST VICTORY"],["puzzle-explorer",data.totalWins>=5,"PUZZLE EXPLORER"],["spark-collector",data.points>=250,"SPARK COLLECTOR"],["four-worlds",["falling","sliding","word-search","jigsaw"].every(k=>data.games[k]&&data.games[k].wins>0),"FOUR-WORLD MASTER"]];
 for(const [id,ok,label] of checks)if(ok&&!data.achievements.includes(id)){data.achievements.push(id);earned.push(label)}
 persist();
 const root=getLayer(),toast=document.createElement("div");toast.className="pwRewardToast";
 toast.textContent=(points?"✦ +"+points+" POINTS · ":"✦ ")+(title||"NICE WORK");
 const small=document.createElement("small");small.textContent=(detail?detail+" · ":"")+"TOTAL "+data.points+" POINTS";toast.append(small);root.append(toast);setTimeout(()=>toast.remove(),1650);
 for(let i=0;i<Math.min(18,7+Math.floor(points/12));i++){const p=document.createElement("i");p.className="pwRewardSpark";p.style.setProperty("--x",(50+(Math.random()-.5)*26)+"vw");p.style.setProperty("--y",(34+(Math.random()-.5)*16)+"vh");p.style.setProperty("--dx",((Math.random()-.5)*150)+"px");p.style.setProperty("--dy",(-30-Math.random()*115)+"px");p.style.setProperty("--c",["#8df6ff","#ffe18b","#ff83d5","#a5ff9b"][i%4]);root.append(p);setTimeout(()=>p.remove(),950)}
 if(earned.length){setTimeout(()=>award("system","achievement",0,"ACHIEVEMENT UNLOCKED",earned[0]),420)}
 try{if(navigator.vibrate)navigator.vibrate(type==="stage_complete"?[18,24,38]:12)}catch{}
 return data.points;
}
function collectPicture(game,id,name,image){data.collections=data.collections||{};const key=game+":"+id;if(data.collections[key])return false;data.collections[key]={game,id,name,image,completedAt:new Date().toISOString()};persist();return true}
function record(game,key,value,mode="min"){const g=data.games[game]||(data.games[game]={wins:0,actions:0});g.records=g.records||{};const old=g.records[key];if(old===undefined||(mode==="max"?value>old:value<old)){g.records[key]=value;persist();return true}return false}
function stats(){return JSON.parse(JSON.stringify(data))}
function openHall(){const root=getLayer();let hall=document.getElementById("pwHall");if(hall)hall.remove();hall=document.createElement("div");hall.id="pwHall";hall.className="pw-hall";hall.innerHTML='<section class="pw-hall-card" role="dialog" aria-modal="true" aria-label="Puzo Hall of Achievement"><div class="pw-hall-head"><span>PUZZLE WORLD · YOUR LEGACY</span><button class="pw-hall-close" type="button" aria-label="Close">×</button></div><h2>PUZO LEGEND</h2><div class="pw-hall-sub">Your achievements, personal records and completed picture collection.</div><div class="pw-hall-stats"><div class="pw-hall-stat"><b data-hall-points>0</b><small>POINTS</small></div><div class="pw-hall-stat"><b data-hall-wins>0</b><small>VICTORIES</small></div><div class="pw-hall-stat"><b data-hall-pictures>0</b><small>PICTURES OWNED</small></div></div><div class="pw-hall-section"><h3>ACHIEVEMENTS</h3><div class="pw-hall-badges" data-hall-badges></div></div><div class="pw-hall-section"><h3>MY COMPLETED PICTURES</h3><div class="pw-hall-pictures" data-hall-gallery></div></div><p class="pw-hall-note">Your completed pictures are recorded on this device for now. Google sign-in and secure account syncing across devices are a separate upcoming implementation step.</p></section>';root.append(hall);const close=()=>hall.remove();hall.querySelector(".pw-hall-close").addEventListener("click",close);hall.addEventListener("click",e=>{if(e.target===hall)close()});const wins=Object.values(data.games||{}).reduce((n,g)=>n+(g.wins||0),0),pictures=Object.values(data.collections||{});hall.querySelector("[data-hall-points]").textContent=data.points||0;hall.querySelector("[data-hall-wins]").textContent=wins;hall.querySelector("[data-hall-pictures]").textContent=pictures.length;const badges=hall.querySelector("[data-hall-badges]");const names={"first-win":"FIRST VICTORY","puzzle-explorer":"PUZZLE EXPLORER","spark-collector":"SPARK COLLECTOR","four-worlds":"FOUR-WORLD MASTER"};const earned=(data.achievements||[]).filter(x=>names[x]);badges.innerHTML=earned.length?earned.map(x=>'<span class="pw-hall-badge">✦ '+names[x]+'</span>').join(""):'<div class="pw-hall-empty">Your first trophies will appear here as you play and complete challenges.</div>';const gallery=hall.querySelector("[data-hall-gallery]");gallery.innerHTML=pictures.length?pictures.slice().reverse().map(p=>'<article class="pw-hall-picture"><img loading="lazy" src="'+String(p.image||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'" alt=""><span>'+String(p.name||"Completed picture").replace(/</g,"&lt;").replace(/>/g,"&gt;")+'</span></article>').join(""):'<div class="pw-hall-empty">Completed pictures will be kept here permanently as your collection grows.</div>';return hall}
document.addEventListener("click",event=>{if(event.target.closest("[data-puzo-hall]"))openHall()});
window.PuzoRewards={award,record,stats,collectPicture,openHall};
})();
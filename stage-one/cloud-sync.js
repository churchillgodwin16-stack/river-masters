(()=>{"use strict";
const SUPABASE_URL="https://kaijibmvrocstvwgaghe.supabase.co";
const SUPABASE_KEY="sb_publishable_FGO5exufPOwa9ik7k9LezQ_HSBsbyYs";
const REWARD_KEY="puzo-world-rewards-v1";
const GAME_KEYS=["falling","sliding","word-search","jigsaw"];
let client=null,user=null,syncing=false,queued=false;
const css=`
.pw-cloud{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:700 11px system-ui,sans-serif}
.pw-cloud button{border:1px solid #d9a85c;border-radius:22px;padding:8px 13px;background:#fff;color:#4b3b29;font-weight:850;font-size:10px}
.pw-cloud .pw-cloud-status{color:#8a7892;font-size:9px;font-weight:700}
.pw-auth-backdrop{position:fixed;inset:0;z-index:15000;background:#151020a8;backdrop-filter:blur(8px);display:grid;place-items:center;padding:18px}
.pw-auth-card{width:min(100%,390px);padding:23px;border-radius:20px;background:#fff;color:#25263a;box-shadow:0 22px 70px #0005}
.pw-auth-card h2{margin:0 0 7px;font:900 23px system-ui}.pw-auth-card p{font-size:12px;color:#73788b;line-height:1.5}
.pw-auth-card label{display:block;margin:12px 0 5px;font-size:10px;font-weight:850;color:#5d6272}
.pw-auth-card input{width:100%;padding:12px;border:1px solid #ddd8e5;border-radius:10px;font:14px system-ui}
.pw-auth-actions{display:grid;gap:8px;margin-top:15px}.pw-auth-actions button{padding:12px;border:0;border-radius:12px;background:#28213b;color:white;font-weight:850}
.pw-auth-actions button.alt{background:#f3edf8;color:#463b55}.pw-auth-error{min-height:18px;color:#b23b52;font-size:11px;margin-top:8px}
`;
const style=document.createElement("style");style.textContent=css;document.head.append(style);
function mount(){if(document.querySelector(".pw-cloud"))return;const header=document.querySelector(".top");if(!header)return;const root=document.createElement("div");root.className="pw-cloud";root.innerHTML='<span class="pw-cloud-status" aria-live="polite">Progress saved on this device</span><button type="button">SIGN IN / SYNC</button>';header.append(root);root.querySelector("button").onclick=()=>user?signOut():showAuth();status("Progress saved on this device")}
function status(s){const el=document.querySelector(".pw-cloud-status");if(el)el.textContent=s}
function showAuth(){const old=document.querySelector(".pw-auth-backdrop");if(old)old.remove();const box=document.createElement("div");box.className="pw-auth-backdrop";box.innerHTML='<section class="pw-auth-card" role="dialog" aria-modal="true"><h2>Save your Puzzle Word progress</h2><p>Sign in to keep your achievements, game progress and completed picture collection available across devices.</p><label for="pwEmail">EMAIL ADDRESS</label><input id="pwEmail" type="email" autocomplete="email" placeholder="you@example.com"><label for="pwPassword">PASSWORD</label><input id="pwPassword" type="password" autocomplete="current-password" placeholder="At least 6 characters"><div class="pw-auth-actions"><button type="button" data-google>CONTINUE WITH GOOGLE</button><button type="button" data-login>SIGN IN WITH EMAIL</button><button type="button" class="alt" data-signup>CREATE EMAIL ACCOUNT</button><button type="button" class="alt" data-close>CANCEL</button></div><div class="pw-auth-error" role="alert"></div></section>';document.body.append(box);const error=box.querySelector(".pw-auth-error"),email=box.querySelector("#pwEmail"),password=box.querySelector("#pwPassword");box.querySelector("[data-close]").onclick=()=>box.remove();box.addEventListener("click",e=>{if(e.target===box)box.remove()});box.querySelector("[data-google]").onclick=async()=>{error.textContent="Opening Google sign-in…";const {error:e}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.href}});if(e)error.textContent=e.message};box.querySelector("[data-login]").onclick=async()=>{error.textContent="";const {error:e}=await client.auth.signInWithPassword({email:email.value.trim(),password:password.value});if(e)error.textContent=e.message;else box.remove()};box.querySelector("[data-signup]").onclick=async()=>{error.textContent="";const {error:e}=await client.auth.signUp({email:email.value.trim(),password:password.value,options:{emailRedirectTo:location.href}});if(e)error.textContent=e.message;else error.textContent="Account created. Check your email if confirmation is required, then sign in."}}
function localState(){const out={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("puzo-"))out[k]=localStorage.getItem(k)}return out}
function restoreState(state){for(const [k,v] of Object.entries(state||{})){if(k.startsWith("puzo-")&&localStorage.getItem(k)===null)localStorage.setItem(k,v)}}
function gameName(k){return ({falling:"falling_block",sliding:"sliding_puzzle","word-search":"word_search",jigsaw:"jigsaw_puzzle"})[k]}
async function pushAll(){if(!user||syncing)return;syncing=true;status("Syncing your progress…");try{
 const raw=localStorage.getItem(REWARD_KEY),data=raw?JSON.parse(raw):{points:0,totalWins:0,events:0,achievements:[],games:{},collections:{},daily:{}};
 const state=localState();
 const progress=await client.from("player_game_progress").upsert(GAME_KEYS.map(k=>({user_id:user.id,game_key:gameName(k),progress_key:"device_state",progress_data:{local_state:state},updated_at:new Date().toISOString()})),{onConflict:"user_id,game_key,progress_key"});
 if(progress.error)throw progress.error;
 const stats=await client.from("player_game_stats").upsert(GAME_KEYS.map(k=>({user_id:user.id,game_key:gameName(k),wins:(data.games?.[k]?.wins||0),best_score:Number(data.games?.[k]?.records?.["highest-score"]||0),total_score:Number(data.games?.[k]?.points||0),updated_at:new Date().toISOString()})),{onConflict:"user_id,game_key"});if(stats.error)throw stats.error;
 const achievements=(data.achievements||[]).map(key=>({user_id:user.id,achievement_key:key,details:{source:"puzzle_word"}}));if(achievements.length){const r=await client.from("player_achievements").upsert(achievements,{onConflict:"user_id,achievement_key"});if(r.error)throw r.error}
 const pictures=Object.values(data.collections||{}).map(p=>({user_id:user.id,content_key:p.game+":"+p.id,game_key:p.game==="jigsaw"?"jigsaw_puzzle":"sliding_puzzle",title_snapshot:p.name||"Completed picture",image_url_snapshot:p.image||null,completed_at:p.completedAt||new Date().toISOString()}));if(pictures.length){const r=await client.from("player_picture_collection").upsert(pictures,{onConflict:"user_id,content_key"});if(r.error)throw r.error}
 const daily=[];for(const [date,items] of Object.entries(data.daily||{}))for(const [game,item] of Object.entries(items||{}))if(item.claimed)daily.push({user_id:user.id,challenge_date:date,game_key:gameName(game),challenge_key:"daily_"+game,points_awarded:75});if(daily.length){const r=await client.from("daily_challenge_completions").upsert(daily,{onConflict:"user_id,challenge_date,game_key,challenge_key"});if(r.error)throw r.error}
 status("Cloud sync complete · "+(user.email||"Google account"));
 }catch(e){console.error("Puzzle Word cloud sync:",e);status("Sync issue · local progress is safe")}finally{syncing=false}}
async function pullAll(){if(!user)return;status("Loading saved progress…");const [p,g,a,c,d]=await Promise.all([
 client.from("player_game_progress").select("progress_data").eq("user_id",user.id),
 client.from("player_game_stats").select("game_key,wins,best_score,total_score").eq("user_id",user.id),
 client.from("player_achievements").select("achievement_key,game_key,details,earned_at").eq("user_id",user.id),
 client.from("player_picture_collection").select("content_key,game_key,title_snapshot,image_url_snapshot,completed_at").eq("user_id",user.id),
 client.from("daily_challenge_completions").select("challenge_date,game_key,challenge_key,points_awarded,completed_at").eq("user_id",user.id)
]);for(const r of [p,g,a,c,d])if(r.error)throw r.error;
 const cloudState={};for(const row of p.data||[])Object.assign(cloudState,row.progress_data?.local_state||{});restoreState(cloudState);
 const localRaw=localStorage.getItem(REWARD_KEY),local=localRaw?JSON.parse(localRaw):{points:0,totalWins:0,events:0,achievements:[],games:{},collections:{},daily:{}};
 let savedCloudRewards={};try{savedCloudRewards=cloudState[REWARD_KEY]?JSON.parse(cloudState[REWARD_KEY]):{}}catch{}\n const remote={...savedCloudRewards,points:savedCloudRewards.points||0,totalWins:savedCloudRewards.totalWins||0,events:savedCloudRewards.events||0,achievements:[...new Set([...(savedCloudRewards.achievements||[]),...(a.data||[]).map(x=>x.achievement_key)])],games:{...(savedCloudRewards.games||{})},collections:{...(savedCloudRewards.collections||{})},daily:{...(savedCloudRewards.daily||{})}};
 for(const row of g.data||[]){const k=({"falling_block":"falling","sliding_puzzle":"sliding","word_search":"word-search","jigsaw_puzzle":"jigsaw"})[row.game_key];if(k)remote.games[k]={wins:row.wins,actions:0,records:{"highest-score":row.best_score}}}
 for(const row of c.data||[]){const game=row.game_key==="jigsaw_puzzle"?"jigsaw":"sliding",id=row.content_key.split(":").slice(1).join(":");remote.collections[row.content_key]={game,id,name:row.title_snapshot,image:row.image_url_snapshot,completedAt:row.completed_at}}
 for(const row of d.data||[]){const k=({"falling_block":"falling","sliding_puzzle":"sliding_puzzle","word_search":"word-search","jigsaw_puzzle":"jigsaw"})[row.game_key];if(!k)continue;const day=row.challenge_date;remote.daily[day]=remote.daily[day]||{};remote.daily[day][k]={progress:1,claimed:true}}
 window.PuzoRewards?.importData(remote);
 await pushAll();
}
async function onAuth(session){user=session?.user||null;if(user){mount();const {error}=await client.from("player_profiles").upsert({user_id:user.id,display_name:user.user_metadata?.full_name||user.email?.split("@")[0]||"Player",updated_at:new Date().toISOString()},{onConflict:"user_id"});if(error)console.error(error);try{await pullAll()}catch(e){console.error(e);status("Signed in · cloud restore needs attention")}}else{status("Progress saved on this device")}}
async function signOut(){await client.auth.signOut();user=null;status("Signed out · device progress retained")}
function schedule(){if(!user||queued)return;queued=true;setTimeout(()=>{queued=false;pushAll()},900)}
async function init(){try{if(!window.supabase?.createClient){status("Cloud service could not load");return}client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);mount();const {data:{session}}=await client.auth.getSession();await onAuth(session);client.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>onAuth(session),0)});window.addEventListener("puzzleword:data-changed",schedule);window.addEventListener("storage",schedule);status(user?"Cloud account ready":"Progress saved on this device")}catch(e){console.error(e);status("Cloud connection unavailable · local saving continues")}}
const lib=document.createElement("script");lib.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";lib.onload=init;lib.onerror=()=>status("Cloud library unavailable · local saving continues");document.head.append(lib);
})();
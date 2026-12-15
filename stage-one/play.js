function showView(id){document.querySelectorAll(".view").forEach(view=>view.classList.toggle("active",view.id===id));}
function fmt(value){const n=Math.max(0,Number(value)||0);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
const $=id=>document.getElementById(id);
let featuredTimer=null,featuredIndex=0,featuredFrame=0,featuredCollectionIndex=0;

const makePoster=(title,subtitle,symbol,colors=["#173c58","#438da0"])=>{const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient></defs><rect width="900" height="900" fill="url(#g)"/><circle cx="720" cy="170" r="280" fill="#fff" opacity=".1"/><text x="450" y="420" text-anchor="middle" font-size="240" font-family="Arial,sans-serif" font-weight="700" fill="#fff">'+symbol+'</text><text x="450" y="650" text-anchor="middle" font-size="64" font-family="Arial,sans-serif" font-weight="700" fill="#fff">'+title+'</text><text x="450" y="725" text-anchor="middle" font-size="32" font-family="Arial,sans-serif" fill="#e6eef4">'+subtitle+'</text></svg>';return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg);};
const stageSet=(items,time=480,moves=160)=>items.map((x,i)=>({id:i+1,name:x.name,image:x.image||makePoster(x.name,x.subtitle||"SLIDING WORLDS",x.symbol||"✦",x.colors),time:x.time||time,moves:x.moves||moves}));
const ANIMAL_STAGES=[
{id:1,name:"The King",image:"https://images.unsplash.com/photo-1711976219702-83c9fe83b07f?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=90&w=2000",time:600,moves:200},
{id:2,name:"Kingfisher Detail",image:"https://www.sony.eu/alphauniverse/assets/2020/11/petar-sabol-sony-alpha-7RM4-close-up-of-a-kingfisher-with-an-orange-breast-and-piercing-black-eyes-scaled.jpg",time:600,moves:180},
{id:3,name:"Butterfly’s Eye",image:"https://cdn.fstoppers.com/styles/xlarge/s3/media/2021/09/29/nando-rf100mm-butterfly-04.jpg?itok=b_MDNtTE",time:600,moves:180},
{id:4,name:"Koi Convergence",image:"https://www.maff.go.jp/j/pr/aff/category/img/thumb/category_308.jpg",time:600,moves:180},
{id:5,name:"Bear Portrait",image:makePoster("BEAR PORTRAIT","WILDLIFE COLLECTION","🐻",["#283b35","#78916b"]),time:540,moves:160},
{id:6,name:"Clownfish Garden",image:"https://miro.medium.com/v2/resize%3Afit%3A1400/0%2A3Nwq47q3t8BxiMzq.jpg",time:540,moves:160},
{id:7,name:"Fox in Detail",image:"https://live.staticflickr.com/3635/3509571483_fe949ce06d_b.jpg",time:540,moves:160},
{id:8,name:"Jellyfish Veil",image:"https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Parumbrosa_polylobata_01.jpg/1280px-Parumbrosa_polylobata_01.jpg",time:540,moves:160},
{id:9,name:"Rhinoceros Portrait",image:makePoster("RHINOCEROS","WILDLIFE COLLECTION","🦏",["#34424b","#8b9ba2"]),time:480,moves:160},
{id:10,name:"Giraffe Portrait",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Giraffe_in_profile.jpg?width=1800",time:480,moves:160},
{id:11,name:"Ostrich Close-Up",image:"https://commons.wikimedia.org/wiki/Special:FilePath/OSTRICH_CLOSE_UP.jpg?width=1800",time:480,moves:160},
{id:12,name:"Peacock Display",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Peacock_with_an_open_tail.jpg?width=1800",time:480,moves:160},
{id:13,name:"Zebra Close-Up",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Zebra_Close-up.jpg?width=1800",time:420,moves:160},
{id:14,name:"Leopard Face",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Leopard_face.jpg?width=1800",time:420,moves:160},
{id:15,name:"Elephant Portrait",image:"https://commons.wikimedia.org/wiki/Special:FilePath/El%C3%A9phant_portrait.jpg?width=1800",time:420,moves:160},
{id:16,name:"Tiger Close-Up",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Tiger_close_up.jpg?width=1800",time:420,moves:160},
{id:17,name:"Flamingo Portrait",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Flamingo_portrait.jpg?width=1800",time:420,moves:160}];
const ADULT_STAGES=stageSet([
{name:"Clockwork Maze",image:"https://images.pexels.com/photos/2535386/pexels-photo-2535386.jpeg?auto=compress&dpr=1&h=750&w=1260",time:540},
{name:"Glass Architecture",image:"https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=2000&q=90"},
{name:"Precision Engineering",image:"https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1400&q=85"},
{name:"Classic Motoring",image:"https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85"},
{name:"Chess Strategy",image:"https://images.unsplash.com/photo-1586165368502-1bad197a6461?auto=format&fit=crop&w=1400&q=85"},
{name:"Modern Sculpture",image:"https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1400&q=85"},
{name:"Mechanical Design",image:"https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1400&q=85"},
{name:"Ocean Exploration",image:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1400&q=85"},
{name:"Fine Timepiece",image:"https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1400&q=85"},
{name:"City at Night",image:"https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=85"},
{name:"Aviation Detail",image:"https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1400&q=85"},
{name:"Architectural Lines",image:"https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1400&q=85"},
{name:"Luxury Interior",image:"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85"},
{name:"Bridge Engineering",image:"https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=85"},
{name:"Classic Camera",image:"https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=85"},
{name:"Sailing Craft",image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85"},
{name:"Modern Industrial Design",image:"https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1400&q=85"}
],480,160);
const makeIllustratedPoster=(glyph,title,main,extras,colors=["#193b5a","#438f9c"])=>{const extra=extras.map((icon,i)=>{const x=500+(i%2)*155,y=260+Math.floor(i/2)*150;return '<circle cx="'+x+'" cy="'+y+'" r="57" fill="#fff" opacity=".13"/><text x="'+x+'" y="'+(y+23)+'" text-anchor="middle" font-size="83" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">'+icon+'</text>'}).join("");const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient><radialGradient id="halo"><stop stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="900" height="900" rx="42" fill="url(#bg)"/><circle cx="690" cy="370" r="390" fill="url(#halo)"/><path d="M0 730Q210 630 430 760T900 710V900H0Z" fill="#071b2b" opacity=".25"/><text x="58" y="95" font-size="35" font-family="Arial,sans-serif" font-weight="900" letter-spacing="7" fill="#e8f8ff">PICTURE LEARNING</text><text x="70" y="530" font-size="390" font-family="Arial,sans-serif" font-weight="1000" fill="#fff" stroke="#15334b" stroke-width="8" paint-order="stroke">'+glyph+'</text><circle cx="665" cy="430" r="178" fill="#fff" opacity=".12"/><text x="665" y="500" text-anchor="middle" font-size="210" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">'+main+'</text>'+extra+'<rect x="45" y="770" width="810" height="90" rx="24" fill="#061a2b" opacity=".58"/><text x="450" y="828" text-anchor="middle" font-size="48" font-family="Arial,sans-serif" font-weight="900" letter-spacing="2" fill="#fff">'+title.toUpperCase()+'</text></svg>';return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg)};
const makeCountPoster=(number,word,object,colors)=>{const icons=Array.from({length:number},(_,i)=>{const cols=number>12?5:number>6?4:3,rows=Math.ceil(number/cols),x=450+(i%cols-(cols-1)/2)*125,y=475+(Math.floor(i/cols)-(rows-1)/2)*112;return '<circle cx="'+x+'" cy="'+y+'" r="43" fill="#fff" opacity=".14"/><text x="'+x+'" y="'+(y+24)+'" text-anchor="middle" font-size="67" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">'+object+'</text>'}).join("");const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="n" x2="1" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient></defs><rect width="900" height="900" rx="42" fill="url(#n)"/><circle cx="450" cy="390" r="360" fill="#fff" opacity=".08"/><text x="450" y="115" text-anchor="middle" font-size="39" font-family="Arial,sans-serif" font-weight="900" letter-spacing="7" fill="#f4f7ff">COUNT AND LEARN</text><text x="450" y="345" text-anchor="middle" font-size="235" font-family="Arial,sans-serif" font-weight="1000" fill="#fff" stroke="#24334a" stroke-width="8" paint-order="stroke">'+number+'</text>'+icons+'<rect x="55" y="770" width="790" height="85" rx="22" fill="#101b31" opacity=".68"/><text x="450" y="825" text-anchor="middle" font-size="42" font-family="Arial,sans-serif" font-weight="900" fill="#fff">'+word+' · '+object+'</text></svg>';return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg)};
const alphabetData=[
["Astronaut","🧑‍🚀",["🚀","🪐"],["#18345d","#477e9d"]],["Boat","⛵",["⚓","🌊"],["#174b70","#3ca5b2"]],["Castle","🏰",["🛡️","👑"],["#49315f","#a06e91"]],["Drum","🥁",["🎵","🎺"],["#593b2d","#bd8351"]],["Eagle","🦅",["🪶","⛰️"],["#244b42","#8b9d67"]],["Fire Engine","🚒",["🚨","🧯"],["#752e35","#d56a43"]],["Guitar","🎸",["🎼","🎤"],["#3c315f","#a16c9a"]],["Helicopter","🚁",["☁️","🛬"],["#31516b","#78a6b7"]],["Igloo","🛖",["❄️","🐻‍❄️"],["#3b5875","#a7d1df"]],["Jet","🛩️",["🧭","☁️"],["#34465e","#829db7"]],["Kite","🪁",["🎈","🌤️"],["#814b70","#e1a45d"]],["Lighthouse","🗼",["🌊","⛵"],["#31566a","#70a8a4"]],["Microscope","🔬",["🧪","🧬"],["#284b55","#76a6a0"]],["Nest","🪺",["🐣","🌳"],["#40563c","#a0a96c"]],["Octopus","🐙",["🐚","🪸"],["#553d71","#c17e9d"]],["Planet","🪐",["🌌","🌟"],["#292e63","#7565a7"]],["Quilt","🧵",["🪡","🧶"],["#62405e","#c18aab"]],["Rocket","🚀",["🌙","⭐"],["#34456e","#9b6db1"]],["Ship","🚢",["⚓","🌊"],["#234c68","#579eaa"]],["Train","🚆",["🚦","🛤️"],["#4a3f56","#b07859"]],["Umbrella","☂️",["🌧️","👢"],["#38577a","#6c9ac1"]],["Violin","🎻",["🎼","🎹"],["#64402f","#bb8052"]],["Windmill","🏡",["🌾","☀️"],["#446044","#9cac68"]],["Xylophone","🎼",["🥁","🎵"],["#5c3e70","#b47db6"]],["Yacht","🛥️",["⚓","🌅"],["#31536f","#72a9ad"]],["Zebra","🦓",["🌿","🌳"],["#34404b","#8999a2"]]
];
const ALPHABET_STAGES=stageSet(alphabetData.map((item,i)=>{const letter=String.fromCharCode(65+i);return {name:"Letter "+letter+" · "+item[0],subtitle:letter+" FOR "+item[0].toUpperCase(),symbol:letter+" "+item[1],image:makeIllustratedPoster(letter,item[0],item[1],item[2],item[3])}}),600,180);
const numberData=[["ONE","🚀"],["TWO","⛵"],["THREE","⭐"],["FOUR","📚"],["FIVE","🌼"],["SIX","⚽"],["SEVEN","🐟"],["EIGHT","🪁"],["NINE","🍃"],["TEN","🎈"],["ELEVEN","🐚"],["TWELVE","🚗"],["THIRTEEN","🎵"],["FOURTEEN","🦋"],["FIFTEEN","💎"],["SIXTEEN","✏️"],["SEVENTEEN","🌙"],["EIGHTEEN","🔵"],["NINETEEN","🧩"],["TWENTY","🧱"]];
const numberPalettes=[["#28365e","#6577aa"],["#1e5268","#54a4ae"],["#51416e","#a17bc2"],["#42566d","#8b9eb3"],["#476343","#9eb66d"],["#4a3967","#a477ad"],["#28566b","#63a3b3"],["#654b77","#c28fb8"],["#3d624b","#9ebd7c"],["#74533d","#d49b62"]];
const NUMBER_STAGES=stageSet(numberData.map((item,i)=>({name:"Number "+(i+1),subtitle:item[0]+" "+item[1],symbol:String(i+1),image:makeCountPoster(i+1,item[0],item[1],numberPalettes[i%numberPalettes.length])})),600,180);
const fruitData=[["Apple","🍎"],["Banana","🍌"],["Orange","🍊"],["Strawberry","🍓"],["Grapes","🍇"],["Watermelon","🍉"],["Pineapple","🍍"],["Mango","🥭"],["Pear","🍐"],["Peach","🍑"],["Cherry","🍒"],["Lemon","🍋"],["Blueberry","🫐"],["Coconut","🥥"],["Papaya","🍈"],["Kiwi","🥝"],["Pomegranate","❤️"]];
const makeFruitPoster=(name,symbol,index)=>{const companions=fruitData.filter((_,i)=>i!==index).map(x=>x[1]);const picks=[symbol,...companions.slice(index,index+5)];const positions=[[260,340],[470,280],[650,360],[330,550],[550,570],[720,540]];const icons=picks.map((icon,i)=>{const [x,y]=positions[i];return '<circle cx="'+x+'" cy="'+y+'" r="105" fill="#fff" opacity=".12"/><text x="'+x+'" y="'+(y+45)+'" text-anchor="middle" font-size="145" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">'+icon+'</text>'}).join("");const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="f" x2="1" y2="1"><stop stop-color="#234d3e"/><stop offset="1" stop-color="#8fae62"/></linearGradient></defs><rect width="900" height="900" rx="42" fill="url(#f)"/><circle cx="450" cy="420" r="390" fill="#f8ffdf" opacity=".1"/><text x="450" y="105" text-anchor="middle" font-size="39" font-family="Arial,sans-serif" font-weight="900" letter-spacing="7" fill="#fff">FRUIT GARDEN</text>'+icons+'<rect x="55" y="770" width="790" height="85" rx="22" fill="#17372b" opacity=".75"/><text x="450" y="825" text-anchor="middle" font-size="45" font-family="Arial,sans-serif" font-weight="900" fill="#fff">'+name.toUpperCase()+' &amp; MORE FRUITS</text></svg>';return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg)};
const FRUIT_STAGES=stageSet(fruitData.map((item,i)=>({name:item[0]+" Fruit Family",subtitle:"FRUIT COLLECTION",symbol:item[1],image:makeFruitPoster(item[0],item[1],i)})),540,170);
const COLLECTIONS=[{id:"adults",name:"Adults",stages:ADULT_STAGES},{id:"animals",name:"Animals",stages:ANIMAL_STAGES},{id:"alphabets",name:"Alphabets",stages:ALPHABET_STAGES},{id:"numbers",name:"Numbers",stages:NUMBER_STAGES},{id:"fruits",name:"Fruits",stages:FRUIT_STAGES}];
let activeCollectionId="adults";
let ACTIVE_SLIDE_STAGES=COLLECTIONS.find(collection=>collection.id===activeCollectionId).stages.map(stage=>({...stage,collectionId:activeCollectionId,collectionName:"Adults"}));
function setActiveSlideCollection(id){const collection=COLLECTIONS.find(item=>item.id===id);if(!collection)return;activeCollectionId=id;ACTIVE_SLIDE_STAGES=collection.stages.map(stage=>({...stage,collectionId:collection.id,collectionName:collection.name}));slideIndex=0;}
let slideIndex=0,slideTiles=[],slideMoves=0,slideSeconds=0,slideClock=null,slideActive=false,slideImage="",showTileNumbers=true;
const SLIDE_SIZE=3;
function getUnlockedThrough(){return ACTIVE_SLIDE_STAGES.length;}
function unlockNextSlideStage(){/* Every collection stage stays open during development. */}
function stopSlideClock(){clearInterval(slideClock);slideClock=null;}
function getBest(stage){try{const key="puzo-sliding-best-v4-"+stage.collectionId+"-"+stage.id;const legacy=stage.collectionId==="animals"?(localStorage.getItem("puzo-sliding-best-v3-animals-"+stage.id)||localStorage.getItem("puzo-sliding-best-v2-"+stage.id)):"—";return localStorage.getItem(key)||legacy||"—";}catch{return "—";}}
function setBest(stage,moves){try{const key="puzo-sliding-best-v4-"+stage.collectionId+"-"+stage.id,old=Number(localStorage.getItem(key)||0);if(!old||moves<old)localStorage.setItem(key,String(moves));}catch{}}
function openSliding(index){
 document.body.classList.remove("sliding-immersive");
 if(index>=getUnlockedThrough())return;
 stopSlideClock();slideActive=false;slideIndex=Math.max(0,Math.min(getUnlockedThrough()-1,index));
 const stage=ACTIVE_SLIDE_STAGES[slideIndex];slideImage=stage.image;$("slideReference").src=stage.image;$("slideReference").alt="Reference picture: "+stage.name;
 slideTiles=Array.from({length:SLIDE_SIZE*SLIDE_SIZE},(_,i)=>i);
 slideMoves=stage.moves;slideSeconds=stage.time;
 $("slideTime").textContent=fmt(slideSeconds);
 $("slideTitle").textContent=stage.name.toUpperCase();
 $("slideStage").textContent=String(stage.id).padStart(2,"0");
 $("slideTime").textContent=fmt(slideSeconds);$("slideMoves").textContent=slideMoves;
 $("slideBest").textContent=getBest(stage);
 $("slidePickerTitle").textContent=stage.collectionName.toUpperCase()+" · CHOOSE A PICTURE";$("slidePickerCount").textContent=ACTIVE_SLIDE_STAGES.length+" STAGES";$("slideCollection").value=activeCollectionId;
 $("slideBoard").style.gridTemplateColumns="repeat(3,minmax(0,1fr))";
 $("slideBoard").style.gridTemplateRows="repeat(3,minmax(0,1fr))";
 $("slideBoard").style.aspectRatio="1";
 $("slideStart").textContent="START";$("slideStart").disabled=false;
 $("slideMessage").textContent="";
 renderSlideStages();renderSlideBoard();showView("slidingView");
}
function renderSlideStages(){
 const rail=$("slideStages");rail.innerHTML="";
 ACTIVE_SLIDE_STAGES.forEach((stage,index)=>{
  const card=document.createElement("button");card.type="button";
  const locked=false;
  card.className="slide-picture-card"+(index===slideIndex?" active":"")+(locked?" locked":"");
  card.disabled=locked;
  card.setAttribute("aria-label","Choose "+stage.collectionName+" picture "+stage.id+": "+stage.name);
  const image=document.createElement("img");image.loading="lazy";image.src=stage.image;image.alt="";
  const line=document.createElement("div");line.className="slide-card-line";
  const number=document.createElement("span");number.className="slide-card-no";number.textContent="STAGE "+String(stage.id).padStart(2,"0");
  const status=document.createElement("span");status.className="slide-card-status";status.textContent=index===slideIndex?"SELECTED":"OPEN";
  const category=document.createElement("span");category.className="slide-card-category";category.textContent=stage.collectionName;
  const name=document.createElement("strong");name.textContent=stage.name;
  line.append(number,status);card.append(image,category,line,name);
  if(!locked)card.addEventListener("click",()=>openSliding(index));
  rail.append(card);
 });
}
function createSlideArrangement(){
 const count=SLIDE_SIZE*SLIDE_SIZE;
 const solved=Array.from({length:count-1},(_,i)=>i);solved.push(null);
 const neighbours=position=>{
  const row=Math.floor(position/SLIDE_SIZE),col=position%SLIDE_SIZE,options=[];
  if(row>0)options.push(position-SLIDE_SIZE);
  if(row<SLIDE_SIZE-1)options.push(position+SLIDE_SIZE);
  if(col>0)options.push(position-1);
  if(col<SLIDE_SIZE-1)options.push(position+1);
  return options;
 };
 // Every stage keeps the same eight picture tiles and one empty space.
 // Stage 1 is a gentle first success: only four legal slides, with ten minutes to learn.
 // Later pictures increase gradually. No reverse move is allowed immediately.
 const stageNumber=ACTIVE_SLIDE_STAGES[slideIndex].id;
 const scrambleSteps=4+(stageNumber-1)*2;
 const minimumDisplaced=Math.min(7,2+Math.floor((stageNumber-1)/2));
 let best=solved;
 for(let attempt=0;attempt<100;attempt++){
  const candidate=solved.slice();let blank=count-1,previous=-1;
  for(let step=0;step<scrambleSteps;step++){
   const choices=neighbours(blank).filter(position=>position!==previous);
   const next=choices[Math.floor(Math.random()*choices.length)];
   [candidate[blank],candidate[next]]=[candidate[next],candidate[blank]];
   previous=blank;blank=next;
  }
  best=candidate;
  const displaced=candidate.reduce((total,tile,index)=>total+(tile!==null&&tile!==index?1:0),0);
  if(displaced>=minimumDisplaced)break;
 }
 slideTiles=best;
}
function renderSlideBoard(){
 const board=$("slideBoard");board.innerHTML="";
 board.style.gridTemplateColumns="repeat(3,minmax(0,1fr))";
 board.style.gridTemplateRows="repeat(3,minmax(0,1fr))";
 board.style.aspectRatio="1";
 slideTiles.forEach((tile,position)=>{
  const button=document.createElement("button");
  button.type="button";button.className="slide-tile"+(tile===null?" slide-empty":(!slideActive?" preview-tile":""));
  button.disabled=!slideActive||tile===null;
  if(tile!==null){
   const row=Math.floor(tile/SLIDE_SIZE),col=tile%SLIDE_SIZE;
   button.style.backgroundImage='url("'+slideImage+'")';
   button.style.backgroundSize="300% 300%";
   button.style.backgroundPosition=(col*50)+"% "+(row*50)+"%";
   button.setAttribute("aria-label","Move picture tile "+(tile+1));
   if(showTileNumbers){const badge=document.createElement("span");badge.className="tile-number";badge.textContent=String(tile+1);button.append(badge);}
   button.addEventListener("click",()=>moveSlideTile(position));
  }else button.setAttribute("aria-label","Empty space");
  board.append(button);
 });
}
function moveSlideTile(position){
 if(!slideActive)return;
 const blank=slideTiles.indexOf(null);
 const adjacent=Math.abs(Math.floor(position/SLIDE_SIZE)-Math.floor(blank/SLIDE_SIZE))+Math.abs(position%SLIDE_SIZE-blank%SLIDE_SIZE)===1;
 if(!adjacent)return;
 [slideTiles[position],slideTiles[blank]]=[slideTiles[blank],slideTiles[position]];
 slideMoves--;renderSlideBoard();$("slideMoves").textContent=slideMoves;
 if(slideTiles[SLIDE_SIZE*SLIDE_SIZE-1]===null&&slideTiles.slice(0,-1).every((tile,index)=>tile===index)){finishSliding(true,"complete");return;}
 if(slideMoves<=0){finishSliding(false,"moves");return;}
}
function startSliding(){
 if(slideActive)return;
 document.body.classList.add("sliding-immersive");
 createSlideArrangement();const stage=ACTIVE_SLIDE_STAGES[slideIndex];
 slideMoves=stage.moves;slideSeconds=stage.time;slideActive=true;
 $("slideStart").textContent="RESTART";
 $("slideStart").setAttribute("aria-label","Return to picture categories");
 $("slideMessage").textContent="";
 renderSlideBoard();$("slideMoves").textContent=slideMoves;$("slideTime").textContent=fmt(slideSeconds);
 stopSlideClock();
 slideClock=setInterval(()=>{
  slideSeconds=Math.max(0,slideSeconds-1);$("slideTime").textContent=fmt(slideSeconds);
  if(slideSeconds<=0)finishSliding(false,"time");
 },1000);
}
function finishSliding(won,reason){
 slideActive=false;stopSlideClock();renderSlideBoard();
 $("complete").classList.remove("hidden");
 const resultImage=$("resultImage");
 if(won){
  document.body.classList.remove("sliding-immersive");
  resultImage.src=slideImage;resultImage.alt="Completed picture: "+ACTIVE_SLIDE_STAGES[slideIndex].name;resultImage.classList.remove("hidden");
  const used=ACTIVE_SLIDE_STAGES[slideIndex].moves-slideMoves;setBest(ACTIVE_SLIDE_STAGES[slideIndex],used);
  unlockNextSlideStage(slideIndex);renderSlideStages();
  $("slideBest").textContent=getBest(ACTIVE_SLIDE_STAGES[slideIndex]);
  $("modalEyebrow").textContent="SLIDING PUZZLE · "+ACTIVE_SLIDE_STAGES[slideIndex].collectionName.toUpperCase()+" COMPLETE";
  $("modalTitle").textContent="Congratulations!";
  $("resultText").textContent="You successfully restored "+ACTIVE_SLIDE_STAGES[slideIndex].name+" in "+used+" moves. "+(slideIndex+1<getUnlockedThrough()?"The next picture is now ready to play!" :"You have completed this collection.");
  $("modalAction").textContent=slideIndex+1<getUnlockedThrough()?"UNLOCKED · NEXT STAGE":"BACK TO PUZZLE WORLD";
  $("modalAction").onclick=()=>{
   $("complete").classList.add("hidden");
   if(slideIndex+1<getUnlockedThrough())openSliding(slideIndex+1);
   else {renderFeaturedDemo();showView("homeView");}
  };
 }else{
  document.body.classList.remove("sliding-immersive");
  $("resultImage").classList.add("hidden");$("resultImage").removeAttribute("src");
  $("modalEyebrow").textContent="SLIDING WORLDS";
  $("modalTitle").textContent=reason==="moves"?"No moves left":"Time is up";
  $("resultText").textContent="The picture is not restored yet. Try the puzzle again.";
  $("modalAction").textContent="TRY AGAIN";
  $("modalAction").onclick=()=>{$("complete").classList.add("hidden");openSliding(slideIndex);startSliding();};
 }
}

/* The Explore feature rotates a complete, readable gameplay sample across all four core games.
   It advances only after the current game's instruction and action sequence has finished. */
const FEATURED_GAMES=[
 {key:"falling",name:"Falling Block Puzzle",kicker:"GAMEPLAY SAMPLE · JEWEL BLOCKS",description:"Move and rotate glowing jewel shapes as they fall. Complete full lines and keep the board clear.",steps:["WATCH THE NEXT JEWEL SHAPE","MOVE AND ROTATE IT","CLEAR A COMPLETE LINE"]},
 {key:"sliding",name:"Sliding Puzzle",kicker:"GAMEPLAY SAMPLE · SLIDING PUZZLE",description:"Move neighbouring picture tiles into the empty space and rebuild the complete picture.",steps:["SLIDE A NEIGHBOURING TILE","THE EMPTY SPACE GUIDES EACH MOVE","RESTORE THE COMPLETE PICTURE"]},
 {key:"word",name:"Word Search Puzzle",kicker:"GAMEPLAY SAMPLE · WORD DISCOVERY",description:"Trace hidden words with your finger across, down and diagonally. Found words stay highlighted.",steps:["SCAN THE LETTER GRID","TRACE A HIDDEN WORD","FIND EVERY WORD IN THE LIST"]},
 {key:"jigsaw",name:"Jigsaw Puzzle",kicker:"GAMEPLAY SAMPLE · PICTURE ASSEMBLY",description:"Pick up loose picture pieces and fit their interlocking edges into matching spaces.",steps:["PICK UP A SHAPED PIECE","MATCH ITS EDGES TO THE BOARD","ASSEMBLE THE FULL PICTURE"]}
];
function renderFeaturedDemo(){
 const game=FEATURED_GAMES[featuredIndex],root=$("featureDemo");
 if(!root)return;
 const status=$("featureDemoStatus");
 const featuredCollection=COLLECTIONS.find(item=>item.id==="animals");
 const featuredStage=featuredCollection.stages.find(stage=>stage.name==="Kingfisher Detail")||featuredCollection.stages[0];
 const lion=featuredStage.image;
 const tigerImage="https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=1200&q=90";
 const rotationImage="https://commons.wikimedia.org/wiki/Special:FilePath/Rubiks_cube.jpg?width=1200";
 $("featuredGame").dataset.game=game.key;
 $("featuredKicker").textContent=game.kicker;
 $("featuredTitle").textContent=game.name;
 $("featuredDescription").textContent=game.description;
 $("featuredGame").setAttribute("aria-label","Play featured game: "+game.name);
 clearInterval(featuredTimer);clearTimeout(featuredTimer);featuredFrame=0;
 if(game.key==="sliding"){
  root.innerHTML='<div class="feature-demo-caption">ANIMALS · KINGFISHER DETAIL</div><div class="lion-demo-scene" id="lionDemoScene"><img class="lion-demo-whole" src="'+lion+'" alt="Complete Stage 1 lion picture"><div class="lion-demo-grid" id="lionDemoGrid"></div></div><div class="feature-demo-progress"><span id="lionDemoProgress"></span></div>';
  const scene=$("lionDemoScene"),grid=$("lionDemoGrid"),progress=$("lionDemoProgress");
  const states=[
   [0,1,2,3,4,5,6,7,null],
   [0,1,2,3,4,5,6,null,7],
   [0,1,2,3,4,5,6,7,null],
   [0,1,2,3,4,5,null,6,7],
   [0,1,2,3,4,null,5,6,7],
   [0,1,2,3,null,4,5,6,7],
   [0,1,2,null,3,4,5,6,7],
   [0,1,null,2,3,4,5,6,7],
   [0,null,1,2,3,4,5,6,7],
   [0,1,2,3,4,5,6,null,7],
   [0,1,2,3,4,5,6,7,null]
  ];
  let tick=0;
  function draw(state){
   grid.innerHTML="";
   state.forEach(tile=>{
    const el=document.createElement("div");
    el.className="lion-demo-tile"+(tile===null?" empty":"");
    if(tile!==null){
     const row=Math.floor(tile/3),col=tile%3;
     el.style.backgroundImage='url("'+lion+'")';
     el.style.backgroundSize="300% 300%";
     el.style.backgroundPosition=(col*50)+"% "+(row*50)+"%";
    }
    grid.append(el);
   });
  }
  function step(){
   tick++;
   if(tick===1){scene.classList.remove("is-split");status.textContent="THE COMPLETE "+featuredStage.name.toUpperCase()+" PICTURE";}
   else if(tick===3){draw(states[0]);scene.classList.add("is-split");status.textContent="ANIMAL PICTURE DIVIDES INTO EIGHT TILES";}
   else if(tick>=4&&tick<=14){draw(states[Math.min(states.length-1,tick-4)]);status.textContent="SLIDE A NEIGHBOURING PICTURE TILE INTO THE EMPTY SPACE";}
   else if(tick===15){scene.classList.remove("is-split");status.textContent="KINGFISHER PICTURE IS RESTORED";}
   else if(tick>=18){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);return;}
   progress.style.width=Math.min(100,tick/15*100)+"%";
  }
  step();featuredTimer=setInterval(step,900);
 }else if(game.key==="jigsaw"){
  root.innerHTML='<div class="feature-demo-caption">JIGSAW PUZZLE · PICK AND PLACE</div><div class="jigsaw-mini" id="jigsawMini"></div><div class="feature-demo-progress"><span id="jigsawProgress"></span></div>';
  const mini=$("jigsawMini"),progress=$("jigsawProgress"),image=tigerImage;let tick=0;
  for(let i=0;i<9;i++){const cell=document.createElement("span");cell.className="jigsaw-demo-piece";cell.style.backgroundImage='url("'+image+'")';cell.style.backgroundSize="300% 300%";cell.style.backgroundPosition=((i%3)*50)+"% "+(Math.floor(i/3)*50)+"%";mini.append(cell);}
  function step(){tick++;const cells=Array.from(mini.children);cells.forEach((c,i)=>c.classList.toggle("placed",i<Math.min(9,tick)));status.textContent=tick<9?"PICK UP AND PLACE EACH PICTURE PIECE":"THE COMPLETE PICTURE IS ASSEMBLED";progress.style.width=(Math.min(9,tick)/9*100)+"%";if(tick>=11){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);}}
  step();featuredTimer=setInterval(step,650);
 }else if(game.key==="word"){
  root.innerHTML='<div class="feature-demo-caption">WORD SEARCH · WHITE LETTER BOARD</div><div class="word-mini" id="wordMini"><span>W</span><span>O</span><span>R</span><span>D</span><span>S</span><span>E</span><span>A</span><span>R</span><span>C</span><span>H</span><span>A</span><span>P</span><span>P</span><span>L</span><span>E</span><span>M</span><span>T</span><span>I</span><span>G</span><span>E</span><span>R</span><span>F</span><span>R</span><span>U</span><span>I</span><span>T</span><span>S</span><span>N</span><span>U</span><span>M</span><span>B</span><span>E</span><span>R</span><span>S</span><span>A</span><span>W</span></div><div class="feature-demo-progress"><span id="wordProgress"></span></div>';
  const cells=Array.from($("wordMini").children),progress=$("wordProgress");let tick=0;
  function step(){tick++;cells.forEach((c,i)=>c.classList.toggle("found",i<Math.min(5,tick)));status.textContent=tick<5?"LOOK FOR WORDS ACROSS, DOWN OR DIAGONALLY":"WORD FOUND · KEEP SEARCHING";progress.style.width=(Math.min(5,tick)/5*100)+"%";if(tick>=7){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);}}
  step();featuredTimer=setInterval(step,700);
 }else if(game.key==="falling"){
  root.innerHTML='<div class="feature-demo-caption">FALLING BLOCK · GLOWING JEWEL FIELD</div><div class="falling-scene"><div class="falling-demo-title">FALLING BLOCKS PUZZLE</div><div class="falling-mini" id="fallingMini"></div></div><div class="feature-demo-progress"><span id="fallingProgress"></span></div>';
  const mini=$("fallingMini"),progress=$("fallingProgress"),cols=10,rows=7;let tick=0;
  const cells=[];for(let i=0;i<cols*rows;i++){const cell=document.createElement("span");mini.append(cell);cells.push(cell)}
  const settled=[[50,"red"],[51,"cyan"],[52,"cyan"],[53,"cyan"],[56,"purple"],[57,"purple"],[58,"purple"],[59,"purple"],[60,"red"],[61,"cyan"],[62,"green"],[63,"purple"],[66,"blue"],[67,"blue"],[68,"blue"],[69,"purple"]];
  function draw(){
   cells.forEach(c=>c.className="");settled.forEach(([i,color])=>{cells[i].className="gem "+color});
   const row=Math.min(3,tick%5),shape=[[row,4],[row,5],[row+1,5],[row+2,5]];
   shape.forEach(([r,c])=>{if(r<rows){const cell=cells[r*cols+c];cell.className="gem gold falling-piece"}});
  }
  function step(){tick++;draw();status.textContent=tick<5?"WATCH THE SPARKLING SHAPE FALL THROUGH THE PURPLE GRID":"FIT THE JEWELS TOGETHER AND COMPLETE A LINE";progress.style.width=(Math.min(6,tick)/6*100)+"%";if(tick>=7){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);}}
  draw();step();featuredTimer=setInterval(step,700);
 }else if(game.key==="rotation"){
  root.innerHTML='<div class="feature-demo-caption">ROTATION LAB · STAGE 01</div><div class="rotation-demo" id="rotationDemo"><div class="rotation-photo-grid" id="rotationPhotoGrid"></div><div class="rotation-demo-hint">TAP A FRAGMENT · TURN 90°</div></div><div class="feature-demo-progress"><span id="rotationDemoProgress"></span></div>';
  const grid=$("rotationPhotoGrid"),progress=$("rotationDemoProgress");
  const positions=[0,1,2,3,4,5,6,7,8];
  positions.forEach((v,i)=>{const cell=document.createElement("div");cell.className="rotation-photo-tile";cell.style.backgroundImage='url("'+rotationImage+'")';cell.style.backgroundSize="300% 300%";cell.style.backgroundPosition=((v%3)*50)+"% "+(Math.floor(v/3)*50)+"%";grid.append(cell);});
  let step=0;
  function turn(){
   const cells=Array.from(grid.children);cells.forEach(c=>c.classList.remove("turned"));
   const target=cells[[1,5,7,2,4,0,8,3][step%8]];target.classList.add("turned");
   status.textContent=step<3?"A FRAGMENT IS TURNED SIDEWAYS":step<6?"ROTATE EACH FRAGMENT 90° CLOCKWISE":"RESTORE THE FULL UPRIGHT PICTURE";
   progress.style.width=((step+1)/10*100)+"%";step++;
   if(step===10){cells.forEach(c=>c.classList.remove("turned"));clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);}
  }
  turn();featuredTimer=setInterval(turn,850);
 }else{
  root.innerHTML='<div class="feature-demo-caption">SHAPE LOGIC · FIND THE MISSING PIECE</div><div class="shape-demo"><div class="shape-demo-pattern" id="shapeDemoPattern"><span>●</span><span>◆</span><span>▲</span><span>◆</span><span>▲</span><span>●</span><span>▲</span><span>●</span><span class="missing" id="shapeMissing">?</span></div><div class="shape-demo-choices" id="shapeDemoChoices"><span>●</span><span>◆</span><span>▲</span><span>⬟</span></div></div><div class="feature-demo-progress"><span id="shapeDemoProgress"></span></div>';
  const missing=$("shapeMissing"),choices=Array.from($("shapeDemoChoices").children),progress=$("shapeDemoProgress");
  let step=0;
  function solve(){
   choices.forEach(c=>c.classList.remove("chosen"));choices[step%choices.length].classList.add("chosen");
   status.textContent=step<3?"STUDY THE SHAPES AND COLOUR PATTERN":step<6?"CHOOSE THE SHAPE THAT COMPLETES THE RULE":"THE MISSING SHAPE IS REVEALED";
   if(step>=7){missing.textContent="◆";missing.classList.add("solved");choices[1].classList.add("chosen");}
   if(step>=9){missing.textContent="✓";}
   progress.style.width=((step+1)/11*100)+"%";step++;
   if(step===11){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1200);}
  }
  solve();featuredTimer=setInterval(solve,850);
 }
}

/* The Explore game rail moves gently on its own, and pauses whenever a player touches or swipes it. */
let gameRailMotionTimer=null,gameRailResumeTimer=null;
function startGameRailMotion(){
 const rail=document.getElementById("gameGallery");if(!rail)return;
 const pause=()=>{clearInterval(gameRailMotionTimer);clearTimeout(gameRailResumeTimer)};
 const resume=()=>{pause();gameRailResumeTimer=setTimeout(()=>{gameRailMotionTimer=setInterval(()=>{
  const max=rail.scrollWidth-rail.clientWidth;if(max<=8)return;
  const next=rail.scrollLeft+rail.clientWidth*.78;
  rail.scrollTo({left:next>=max-8?0:next,behavior:"smooth"});
 },5500)},4200)};
 rail.addEventListener("pointerdown",pause);rail.addEventListener("pointerup",resume);rail.addEventListener("pointercancel",resume);
 rail.addEventListener("touchstart",pause,{passive:true});rail.addEventListener("touchend",resume,{passive:true});
 rail.addEventListener("mouseenter",pause);rail.addEventListener("mouseleave",resume);resume();
}

function nextFeatured(){featuredIndex=(featuredIndex+1)%FEATURED_GAMES.length;renderFeaturedDemo();}
function launchGame(game){
 if(game==="sliding"){openSliding(0);return;}
 if(game==="jigsaw"){window.location.assign("./jigsaw.html");return;}
 if(game==="word"){window.location.assign("./word-search.html");return;}
 if(game==="falling"){window.location.assign("./falling-block.html");return;}
 if(game==="rotation"){window.location.assign("./rotation-lab.html");return;}
 if(game==="shape"){window.location.assign("./shape-logic.html");return;}
}
const slideCollection=$("slideCollection");
slideCollection.addEventListener("change",()=>{setActiveSlideCollection(slideCollection.value);openSliding(0);});
const gameRail=$("gameGallery");
gameRail.addEventListener("click",event=>{
 const card=event.target.closest("[data-game]");if(!card)return;
 const game=card.getAttribute("data-game");if(game)launchGame(game);
});
$("featuredGame").addEventListener("click",()=>launchGame($("featuredGame").dataset.game||"sliding"));
$("slideExit").addEventListener("click",()=>{document.body.classList.remove("sliding-immersive");stopSlideClock();slideActive=false;$("complete").classList.add("hidden");showView("homeView");});
$("slideNumbersToggle").addEventListener("click",()=>{showTileNumbers=!showTileNumbers;$("slideNumbersToggle").textContent="TILE NUMBERS: "+(showTileNumbers?"ON":"OFF");$("slideNumbersToggle").setAttribute("aria-pressed",String(showTileNumbers));renderSlideBoard();});
$("slideStart").addEventListener("click",()=>{
 if(slideActive){
  /* Leave the current puzzle and return to the picture-category rail. */
  document.body.classList.remove("sliding-immersive");
  stopSlideClock();slideActive=false;
  $("complete").classList.add("hidden");
  openSliding(slideIndex);
  return;
 }
 startSliding();
});
$("modalAction").addEventListener("click",()=>{});
$("complete").addEventListener("click",event=>{if(event.target.id==="complete")$("complete").classList.add("hidden");});
function renderFallingCardArt(){
 const art=document.querySelector(".falling-art");if(!art)return;
 const cells=Array(60).fill("");
 const put=(r,c,color)=>{if(r>=0&&r<6&&c>=0&&c<10)cells[r*10+c]=color};
 [[0,3,"red"],[0,4,"cyan"],[0,5,"cyan"],[0,6,"cyan"],[0,8,"purple"],[0,9,"purple"],[1,0,"red"],[1,2,"cyan"],[1,3,"cyan"],[1,7,"purple"],[1,8,"purple"],[1,9,"purple"],[2,0,"red"],[2,2,"cyan"],[2,4,"green"],[2,6,"blue"],[2,7,"blue"],[2,8,"blue"],[2,9,"purple"],[3,0,"red"],[3,1,"green"],[3,2,"green"],[3,3,"green"],[3,4,"purple"],[3,6,"blue"],[3,7,"blue"],[3,8,"blue"],[3,9,"purple"]].forEach(([r,c,color])=>put(r,c,color));
 [[1,4],[1,5],[2,5],[3,5]].forEach(([r,c])=>put(r,c,"gold"));
 art.innerHTML="";
 cells.forEach(color=>{const cell=document.createElement("i");if(color)cell.className="gem "+color;art.append(cell)});
}
renderFeaturedDemo();
renderFallingCardArt();
startGameRailMotion();
showView("homeView");

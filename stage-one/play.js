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
const OBJECT_ART={
astronaut:'<circle cx="50" cy="27" r="23" fill="#e8f4ff"/><rect x="29" y="48" width="42" height="42" rx="15" fill="#d7e4ef"/><rect x="35" y="14" width="30" height="23" rx="11" fill="#4ca8c8"/><path d="M29 59L12 78L30 82M71 59L88 78L70 82" fill="none" stroke="#e8f4ff" stroke-width="9"/><path d="M42 90L35 99M58 90L65 99" stroke="#ffb65c" stroke-width="7"/>',
rocket:'<path d="M50 5Q82 34 66 78L50 91L34 78Q18 34 50 5Z" fill="#e7edf8"/><circle cx="50" cy="43" r="11" fill="#36b8d3"/><path d="M34 66L13 85L37 82M66 66L87 85L63 82" fill="#f05d57"/><path d="M43 88L50 100L57 88" fill="#ffb83e"/>',
planet:'<circle cx="50" cy="50" r="30" fill="#8b74cf"/><ellipse cx="50" cy="50" rx="48" ry="15" fill="none" stroke="#f0c77c" stroke-width="9" transform="rotate(-22 50 50)"/><path d="M28 34Q42 25 52 37M62 60Q75 53 78 65" fill="none" stroke="#c6b6ff" stroke-width="7"/>',
boat:'<path d="M10 67H91L75 88H28Z" fill="#d97d49"/><path d="M48 13V65H18Q30 34 48 13Z" fill="#fff1cf"/><path d="M54 20V64H83Q73 36 54 20Z" fill="#77d2e4"/><path d="M8 92Q28 84 48 92T91 92" fill="none" stroke="#4ed1e2" stroke-width="6"/>',
anchor:'<path d="M50 15V80M29 34H71M18 63Q20 91 50 91Q80 91 82 63M18 63L8 73M82 63L92 73" fill="none" stroke="#e6eaf0" stroke-width="9"/><circle cx="50" cy="15" r="10" fill="#e8bd67"/>',
castle:'<rect x="17" y="45" width="66" height="47" rx="3" fill="#d6b6e5"/><rect x="9" y="24" width="23" height="68" fill="#9b7ab9"/><rect x="68" y="24" width="23" height="68" fill="#9b7ab9"/><path d="M9 24L20 7L32 24M68 24L80 7L91 24" fill="#f0c67c"/><path d="M42 92V66Q50 52 58 66V92" fill="#46577e"/>',
drum:'<ellipse cx="50" cy="24" rx="34" ry="13" fill="#f5d38a"/><path d="M16 24V76Q50 96 84 76V24" fill="#c66d4a"/><ellipse cx="50" cy="76" rx="34" ry="13" fill="#8c4b3d"/><path d="M18 25L82 75M82 25L18 75" stroke="#f8d99b" stroke-width="4"/>',
eagle:'<path d="M50 43Q20 5 3 24Q16 62 43 65L50 56L57 65Q84 62 97 24Q80 5 50 43Z" fill="#b7834e"/><ellipse cx="50" cy="57" rx="14" ry="24" fill="#f0dfbd"/><circle cx="50" cy="31" r="13" fill="#8b5b38"/><path d="M60 31L81 39L61 43Z" fill="#f2c04e"/><circle cx="55" cy="28" r="3" fill="#172331"/>',
firetruck:'<rect x="8" y="38" width="84" height="43" rx="8" fill="#e84e4d"/><path d="M61 38V18H82L94 38" fill="#ffcf77"/><rect x="67" y="23" width="14" height="12" fill="#8bd5e7"/><circle cx="28" cy="82" r="11" fill="#26364b"/><circle cx="76" cy="82" r="11" fill="#26364b"/><path d="M14 31H67M27 22H59" stroke="#ffe6a8" stroke-width="6"/>',
guitar:'<path d="M40 40Q18 23 13 48Q7 72 31 78Q45 83 50 64Q55 83 69 78Q93 72 87 48Q82 23 60 40L54 10H46Z" fill="#c9854e"/><rect x="44" y="5" width="12" height="48" rx="4" fill="#f2d69c"/><circle cx="50" cy="59" r="9" fill="#48344a"/><path d="M50 8V68" stroke="#fff0c7" stroke-width="2"/>',
helicopter:'<ellipse cx="48" cy="55" rx="30" ry="18" fill="#6bc0c8"/><path d="M75 51L95 37L98 43L76 60M48 35V18M13 18H83M38 73L31 88M59 73L67 88" stroke="#e8edf2" stroke-width="6" fill="none"/><circle cx="43" cy="52" r="8" fill="#d8f4ff"/>',
igloo:'<path d="M8 82A42 42 0 0 1 92 82Z" fill="#d7eff8"/><path d="M50 40V82M12 61H88M25 43H75" stroke="#8db7cf" stroke-width="4"/><path d="M58 82V64Q73 57 82 82" fill="#466b8b"/>',
jet:'<path d="M50 4L62 42L94 61L91 69L61 62L58 91L71 98L69 100L50 92L31 100L29 98L42 91L39 62L9 69L6 61L38 42Z" fill="#dce9f4"/><path d="M50 16V85" stroke="#77b8d1" stroke-width="4"/>',
kite:'<path d="M50 5L91 48L50 91L9 48Z" fill="#e76a8b" stroke="#fff0c8" stroke-width="4"/><path d="M50 5V91M9 48H91" stroke="#fff0c8" stroke-width="3"/><path d="M50 91Q28 102 49 110Q72 118 52 126" fill="none" stroke="#f0c46f" stroke-width="4"/>',
lighthouse:'<path d="M33 34H67L76 94H24Z" fill="#f3e8d5"/><rect x="34" y="18" width="32" height="18" fill="#e8a34f"/><path d="M28 18L50 5L72 18Z" fill="#d75c4f"/><rect x="42" y="54" width="16" height="18" fill="#6cb9d1"/><path d="M8 27L29 36M92 27L71 36" stroke="#f8d77e" stroke-width="6"/>',
microscope:'<path d="M38 10L60 10L68 48L54 53Z" fill="#75c4cf"/><path d="M58 48Q80 60 69 80H37Q20 73 29 58" fill="none" stroke="#e7edf2" stroke-width="10"/><path d="M28 88H83M48 79V90" stroke="#e7edf2" stroke-width="8"/><circle cx="38" cy="19" r="8" fill="#f4c76e"/>',
nest:'<path d="M8 64Q50 38 92 64L80 88Q50 100 20 88Z" fill="#a66d45"/><path d="M12 65L85 82M20 55L78 91M18 83L82 61" stroke="#e0b47b" stroke-width="5"/><ellipse cx="38" cy="54" rx="11" ry="15" fill="#f4e6c7"/><ellipse cx="61" cy="53" rx="11" ry="15" fill="#f4e6c7"/><circle cx="50" cy="48" r="12" fill="#f2d68d"/>',
octopus:'<circle cx="50" cy="39" r="29" fill="#d66c9b"/><path d="M27 57Q4 66 15 91Q31 98 35 73M39 63Q27 86 45 98M61 63Q77 87 63 98M73 57Q98 66 86 91" fill="none" stroke="#d66c9b" stroke-width="11" stroke-linecap="round"/><circle cx="40" cy="40" r="4" fill="#fff"/><circle cx="60" cy="40" r="4" fill="#fff"/>',
planetRing:'<circle cx="50" cy="50" r="30" fill="#6ca8cf"/><ellipse cx="50" cy="50" rx="48" ry="14" fill="none" stroke="#e8c477" stroke-width="9" transform="rotate(-25 50 50)"/>',
quilt:'<rect x="9" y="9" width="82" height="82" rx="6" fill="#e7d8ef"/><path d="M50 9V91M9 50H91" stroke="#fff" stroke-width="5"/><path d="M9 9L50 50L91 9L50 91Z" fill="#d77994" opacity=".8"/><circle cx="50" cy="50" r="10" fill="#f3c46c"/>',
ship:'<path d="M7 68H93L76 89H27Z" fill="#b86b48"/><rect x="37" y="47" width="28" height="20" fill="#e9e2d2"/><path d="M47 10V47H15Q25 23 47 10Z" fill="#fff0d0"/><path d="M54 18V47H83Q73 28 54 18Z" fill="#77c7da"/>',
train:'<rect x="15" y="28" width="70" height="51" rx="9" fill="#e06a4e"/><rect x="24" y="38" width="22" height="17" fill="#9fe0e8"/><rect x="54" y="38" width="22" height="17" fill="#9fe0e8"/><circle cx="31" cy="82" r="10" fill="#28354a"/><circle cx="70" cy="82" r="10" fill="#28354a"/><path d="M50 10V28M39 10H61" stroke="#f1d18b" stroke-width="6"/>',
umbrella:'<path d="M6 52A44 44 0 0 1 94 52Q83 40 72 52Q61 40 50 52Q39 40 28 52Q17 40 6 52Z" fill="#e56e8a"/><path d="M50 52V88Q50 100 64 94" fill="none" stroke="#f2e8d5" stroke-width="7"/>',
violin:'<path d="M43 12Q24 26 40 42Q20 55 35 76Q50 94 65 76Q80 55 60 42Q76 26 57 12Z" fill="#b97545"/><rect x="46" y="5" width="8" height="55" fill="#e8c98f"/><path d="M20 12L80 92" stroke="#f0e5d0" stroke-width="4"/>',
windmill:'<path d="M39 48H61L70 95H30Z" fill="#ead8b7"/><circle cx="50" cy="38" r="8" fill="#e5b65e"/><path d="M50 38L50 2Q63 10 57 34M50 38L86 54Q75 65 54 45M50 38L14 54Q25 65 46 45M50 38L50 74Q37 65 43 43" fill="#f2d18a"/>',
xylophone:'<path d="M10 25H90V37H10ZM15 42H85V54H15ZM20 59H80V71H20ZM25 76H75V88H25Z" fill="#e4a65e"/><path d="M18 25V88M82 25V88" stroke="#f7e6c5" stroke-width="4"/>',
yacht:'<path d="M8 70H92L75 89H28Z" fill="#d27b4b"/><path d="M50 8V67H18Q30 28 50 8Z" fill="#fff0d2"/><path d="M56 20V67H82Q73 35 56 20Z" fill="#73c8db"/>',
zebra:'<ellipse cx="52" cy="56" rx="29" ry="36" fill="#f2f2eb"/><path d="M31 30L40 43L29 53L43 62L31 77M52 22L60 39L48 50L64 60L51 88M71 35L61 48L77 60L64 73" stroke="#263341" stroke-width="7" fill="none"/><path d="M35 22L26 5L44 16M67 22L79 5L59 16" fill="#f2f2eb" stroke="#263341" stroke-width="4"/><circle cx="42" cy="49" r="3" fill="#172331"/><circle cx="63" cy="49" r="3" fill="#172331"/>',
apple:'<path d="M50 28Q22 10 13 42Q7 80 50 94Q93 80 87 42Q78 10 50 28Z" fill="#e64e50"/><path d="M50 28Q49 11 60 3" stroke="#6a4931" stroke-width="7" fill="none"/><path d="M57 17Q79 2 84 20Q69 34 57 17Z" fill="#79bd59"/>',
banana:'<path d="M13 27Q35 72 79 47Q72 82 42 87Q10 80 5 35Z" fill="#f3d24e" stroke="#d9a93c" stroke-width="4"/><path d="M12 28L6 20M79 48L89 45" stroke="#76502d" stroke-width="7"/>',
orange:'<circle cx="50" cy="54" r="38" fill="#f59a36"/><path d="M50 16Q61 4 76 13Q67 28 50 25Z" fill="#6cae4d"/><circle cx="39" cy="42" r="4" fill="#ffd17a" opacity=".7"/>',
strawberry:'<path d="M15 30Q50 4 85 30Q82 70 50 96Q18 70 15 30Z" fill="#e94c64"/><path d="M50 27Q34 7 19 17M50 27Q65 5 82 17" stroke="#75bd58" stroke-width="9" fill="none"/><g fill="#ffd879"><circle cx="35" cy="43" r="3"/><circle cx="59" cy="42" r="3"/><circle cx="45" cy="62" r="3"/><circle cx="68" cy="62" r="3"/><circle cx="34" cy="73" r="3"/></g>',
grapes:'<g fill="#8d65bd"><circle cx="36" cy="34" r="17"/><circle cx="62" cy="34" r="17"/><circle cx="24" cy="59" r="17"/><circle cx="50" cy="60" r="17"/><circle cx="76" cy="59" r="17"/><circle cx="38" cy="83" r="16"/><circle cx="63" cy="83" r="16"/></g><path d="M49 20Q47 7 64 5" stroke="#78b65a" stroke-width="7" fill="none"/>',
watermelon:'<path d="M8 35A43 43 0 0 0 92 35Z" fill="#e95b62"/><path d="M8 35A43 43 0 0 0 92 35" fill="none" stroke="#65a85b" stroke-width="12"/><g fill="#28364a"><ellipse cx="37" cy="53" rx="3" ry="6"/><ellipse cx="58" cy="63" rx="3" ry="6"/><ellipse cx="72" cy="47" rx="3" ry="6"/></g>',
pineapple:'<path d="M50 25L26 8L40 31L18 24L38 42L62 42L82 24L60 31L74 8Z" fill="#69b85b"/><path d="M50 28Q85 28 82 69Q78 96 50 95Q22 96 18 69Q15 28 50 28Z" fill="#e7b94d"/><path d="M25 45L75 79M25 65L67 90M75 45L25 79M75 65L33 90" stroke="#b77d36" stroke-width="4"/>',
mango:'<path d="M20 76Q7 36 45 16Q83 2 89 43Q91 82 51 92Q31 95 20 76Z" fill="#f1a64c"/><path d="M51 19Q60 2 80 8Q71 27 51 19Z" fill="#6db65b"/>',
pear:'<path d="M49 7Q63 22 57 39Q91 61 77 85Q62 103 27 86Q8 69 40 39Q35 20 49 7Z" fill="#a9c95b"/><path d="M50 13L56 2" stroke="#795438" stroke-width="6"/>',
peach:'<path d="M50 23Q13 5 11 48Q7 88 50 92Q93 88 89 48Q87 5 50 23Z" fill="#f49a79"/><path d="M50 24Q42 53 50 91" stroke="#e36f62" stroke-width="4" fill="none"/><path d="M50 24Q64 7 79 15" stroke="#70b35b" stroke-width="6" fill="none"/>',
cherry:'<circle cx="33" cy="68" r="22" fill="#d93d58"/><circle cx="70" cy="70" r="22" fill="#d93d58"/><path d="M33 48Q38 7 65 16Q77 19 70 48" stroke="#6cae58" stroke-width="6" fill="none"/>',
lemon:'<path d="M8 50Q25 12 50 22Q75 12 92 50Q75 88 50 78Q25 88 8 50Z" fill="#f4d44e"/><path d="M12 50L4 42M88 50L96 42" stroke="#d8a63d" stroke-width="6"/>',
blueberry:'<circle cx="50" cy="55" r="35" fill="#496eae"/><path d="M50 20L57 31L69 27L66 40L78 47L65 53L66 67L53 61L42 69L40 55L27 50L39 42L36 30L48 34Z" fill="#7795ce"/>',
coconut:'<circle cx="50" cy="53" r="42" fill="#8a5739"/><circle cx="50" cy="53" r="31" fill="#f4eee0"/><circle cx="39" cy="42" r="4" fill="#6d4734"/><circle cx="60" cy="42" r="4" fill="#6d4734"/>',
papaya:'<path d="M18 78Q4 48 33 15Q61 -1 84 26Q98 55 64 88Q35 105 18 78Z" fill="#e99b48"/><ellipse cx="54" cy="53" rx="15" ry="25" fill="#f4d18a"/><g fill="#413246"><circle cx="50" cy="41" r="3"/><circle cx="59" cy="51" r="3"/><circle cx="48" cy="61" r="3"/></g>',
kiwi:'<circle cx="50" cy="52" r="40" fill="#8c5b3d"/><circle cx="50" cy="52" r="30" fill="#9acb64"/><circle cx="50" cy="52" r="9" fill="#f5efcf"/><g fill="#27374b"><circle cx="50" cy="31" r="2"/><circle cx="67" cy="43" r="2"/><circle cx="64" cy="65" r="2"/><circle cx="36" cy="67" r="2"/><circle cx="32" cy="43" r="2"/></g>',
pomegranate:'<path d="M50 14L59 4L67 17L82 13L77 30Q92 47 82 74Q68 98 50 92Q32 98 18 74Q8 47 23 30L18 13L34 17L41 4Z" fill="#b92f48"/><path d="M50 42Q74 35 72 61Q68 82 50 82Q32 82 28 61Q26 35 50 42Z" fill="#f2b2a2"/><g fill="#b92f48"><circle cx="42" cy="55" r="4"/><circle cx="57" cy="54" r="4"/><circle cx="49" cy="68" r="4"/></g>'
};
const objectSvg=(kind,x,y,size)=>'<g transform="translate('+(x-size/2)+' '+(y-size/2)+') scale('+(size/100)+')" stroke="#fff4df" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+(OBJECT_ART[kind]||OBJECT_ART.planet)+'</g>';
const makeIllustratedPoster=(glyph,title,main,extras,colors=["#193b5a","#438f9c"])=>{const extra=extras.map((kind,i)=>{const x=520+i*155,y=220;return '<circle cx="'+x+'" cy="'+y+'" r="60" fill="#fff" opacity=".12"/>'+objectSvg(kind,x,y,105)}).join("");const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient><radialGradient id="halo"><stop stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="900" height="900" rx="42" fill="url(#bg)"/><circle cx="690" cy="370" r="390" fill="url(#halo)"/><path d="M0 730Q210 630 430 760T900 710V900H0Z" fill="#071b2b" opacity=".25"/><text x="58" y="95" font-size="35" font-family="Arial,sans-serif" font-weight="900" letter-spacing="7" fill="#e8f8ff">PICTURE LEARNING</text><text x="70" y="530" font-size="390" font-family="Arial,sans-serif" font-weight="1000" fill="#fff" stroke="#15334b" stroke-width="8" paint-order="stroke">'+glyph+'</text><circle cx="665" cy="430" r="178" fill="#fff" opacity=".12"/>'+objectSvg(main,665,430,245)+extra+'<rect x="45" y="770" width="810" height="90" rx="24" fill="#061a2b" opacity=".58"/><text x="450" y="828" text-anchor="middle" font-size="48" font-family="Arial,sans-serif" font-weight="900" letter-spacing="2" fill="#fff">'+title.toUpperCase()+'</text></svg>';return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg)};
const makeCountPoster=(number,word,object,colors)=>{const icons=Array.from({length:number},(_,i)=>{const cols=number>12?5:number>6?4:3,rows=Math.ceil(number/cols),x=450+(i%cols-(cols-1)/2)*125,y=475+(Math.floor(i/cols)-(rows-1)/2)*112;return '<circle cx="'+x+'" cy="'+y+'" r="43" fill="#fff" opacity=".14"/>'+objectSvg(object,x,y,66)}).join("");const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="n" x2="1" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient></defs><rect width="900" height="900" rx="42" fill="url(#n)"/><circle cx="450" cy="390" r="360" fill="#fff" opacity=".08"/><text x="450" y="115" text-anchor="middle" font-size="39" font-family="Arial,sans-serif" font-weight="900" letter-spacing="7" fill="#f4f7ff">COUNT AND LEARN</text><text x="450" y="270" text-anchor="middle" font-size="180" font-family="Arial,sans-serif" font-weight="1000" fill="#fff" stroke="#24334a" stroke-width="8" paint-order="stroke">'+number+'</text>'+icons+'<rect x="55" y="770" width="790" height="85" rx="22" fill="#101b31" opacity=".68"/><text x="450" y="825" text-anchor="middle" font-size="42" font-family="Arial,sans-serif" font-weight="900" fill="#fff">'+word+' · '+object.toUpperCase()+'</text></svg>';return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg)};
const alphabetData=[
["Astronaut","astronaut",["rocket","planet"],["#18345d","#477e9d"]],["Boat","boat",["anchor","ship"],["#174b70","#3ca5b2"]],["Castle","castle",["quilt","planet"],["#49315f","#a06e91"]],["Drum","drum",["guitar","train"],["#593b2d","#bd8351"]],["Eagle","eagle",["nest","planet"],["#244b42","#8b9d67"]],["Fire Engine","firetruck",["rocket","train"],["#752e35","#d56a43"]],["Guitar","guitar",["violin","drum"],["#3c315f","#a16c9a"]],["Helicopter","helicopter",["jet","rocket"],["#31516b","#78a6b7"]],["Igloo","igloo",["eagle","nest"],["#3b5875","#a7d1df"]],["Jet","jet",["rocket","planet"],["#34465e","#829db7"]],["Kite","kite",["umbrella","planet"],["#814b70","#e1a45d"]],["Lighthouse","lighthouse",["boat","ship"],["#31566a","#70a8a4"]],["Microscope","microscope",["planet","quilt"],["#284b55","#76a6a0"]],["Nest","nest",["eagle","zebra"],["#40563c","#a0a96c"]],["Octopus","octopus",["ship","planet"],["#553d71","#c17e9d"]],["Planet","planetRing",["rocket","jet"],["#292e63","#7565a7"]],["Quilt","quilt",["drum","guitar"],["#62405e","#c18aab"]],["Rocket","rocket",["planet","jet"],["#34456e","#9b6db1"]],["Ship","ship",["boat","lighthouse"],["#234c68","#579eaa"]],["Train","train",["firetruck","boat"],["#4a3f56","#b07859"]],["Umbrella","umbrella",["kite","boat"],["#38577a","#6c9ac1"]],["Violin","violin",["guitar","drum"],["#64402f","#bb8052"]],["Windmill","windmill",["nest","boat"],["#446044","#9cac68"]],["Xylophone","xylophone",["drum","violin"],["#5c3e70","#b47db6"]],["Yacht","yacht",["anchor","ship"],["#31536f","#72a9ad"]],["Zebra","zebra",["eagle","nest"],["#34404b","#8999a2"]]
];
const ALPHABET_STAGES=stageSet(alphabetData.map((item,i)=>{const letter=String.fromCharCode(65+i);return {name:"Letter "+letter+" · "+item[0],subtitle:letter+" FOR "+item[0].toUpperCase(),symbol:letter+" · "+item[0],image:makeIllustratedPoster(letter,item[0],item[1],item[2],item[3])}}),600,180);
const numberData=[["ONE","rocket"],["TWO","boat"],["THREE","planet"],["FOUR","book"],["FIVE","flower"],["SIX","ball"],["SEVEN","fish"],["EIGHT","kite"],["NINE","leaf"],["TEN","balloon"],["ELEVEN","shell"],["TWELVE","car"],["THIRTEEN","note"],["FOURTEEN","butterfly"],["FIFTEEN","gem"],["SIXTEEN","pencil"],["SEVENTEEN","moon"],["EIGHTEEN","button"],["NINETEEN","puzzle"],["TWENTY","cube"]];
OBJECT_ART.book='<rect x="12" y="16" width="76" height="70" rx="7" fill="#e7e1d1"/><path d="M50 20V86M20 31H43M58 31H80" stroke="#7397b4" stroke-width="5"/>';
OBJECT_ART.flower='<path d="M50 42V94" stroke="#72b75b" stroke-width="7"/><circle cx="50" cy="27" r="13" fill="#f3bf54"/><circle cx="27" cy="40" r="14" fill="#e9789a"/><circle cx="73" cy="40" r="14" fill="#e9789a"/><circle cx="37" cy="62" r="14" fill="#e9789a"/><circle cx="63" cy="62" r="14" fill="#e9789a"/>';
OBJECT_ART.ball='<circle cx="50" cy="50" r="42" fill="#4e9ad0"/><path d="M13 50Q50 12 87 50Q50 88 13 50Z" fill="none" stroke="#fff" stroke-width="5"/><path d="M50 8V92" stroke="#fff" stroke-width="4"/>';
OBJECT_ART.fish='<path d="M8 50Q45 5 80 50Q45 95 8 50Z" fill="#68c8d3"/><path d="M78 50L98 30V70Z" fill="#efad55"/><circle cx="34" cy="43" r="4" fill="#24334a"/>';
OBJECT_ART.leaf='<path d="M10 82Q12 10 90 12Q87 83 10 82Z" fill="#78b95c"/><path d="M12 82L78 23" stroke="#e4efc7" stroke-width="5"/>';
OBJECT_ART.balloon='<ellipse cx="50" cy="39" rx="28" ry="35" fill="#e66d8b"/><path d="M50 74L44 82L56 82Z" fill="#e66d8b"/><path d="M50 82Q40 91 52 100" stroke="#f5e4ca" stroke-width="3" fill="none"/>';
OBJECT_ART.shell='<path d="M12 82Q10 23 50 12Q90 23 88 82Z" fill="#e8b68b"/><path d="M50 15V82M28 24L38 82M72 24L62 82M12 82H88" stroke="#fff0d5" stroke-width="4"/>';
OBJECT_ART.car='<rect x="12" y="40" width="76" height="35" rx="12" fill="#e36b56"/><path d="M27 40L39 22H67L79 40" fill="#83c8d7"/><circle cx="30" cy="78" r="10" fill="#27384c"/><circle cx="72" cy="78" r="10" fill="#27384c"/>';
OBJECT_ART.note='<path d="M61 15V72Q58 90 32 84Q13 78 28 65Q40 55 53 63V27L83 19V35L61 42" fill="#f1c56b"/>';
OBJECT_ART.butterfly='<path d="M50 48Q5 0 12 53Q20 82 48 60Q95 4 88 53Q80 82 52 60Z" fill="#d987c0"/><path d="M50 42V79" stroke="#26384c" stroke-width="7"/>';
OBJECT_ART.gem='<path d="M18 25L37 8H70L88 25L50 92Z" fill="#68c8db"/><path d="M18 25H88M37 8L50 92M70 8L50 92" stroke="#e8f8ff" stroke-width="4"/>';
OBJECT_ART.pencil='<path d="M28 82L18 90L22 72L75 12L89 25Z" fill="#f0c45d"/><path d="M75 12L89 25" stroke="#e8e4d7" stroke-width="7"/>';
OBJECT_ART.moon='<path d="M75 12Q23 18 28 58Q35 91 77 83Q40 111 14 75Q-1 40 30 13Q54 -3 75 12Z" fill="#f2d37b"/>';
OBJECT_ART.button='<circle cx="50" cy="50" r="40" fill="#e07c83"/><circle cx="38" cy="38" r="6" fill="#fff"/><circle cx="62" cy="38" r="6" fill="#fff"/><circle cx="38" cy="62" r="6" fill="#fff"/><circle cx="62" cy="62" r="6" fill="#fff"/>';
OBJECT_ART.puzzle='<rect x="10" y="10" width="80" height="80" rx="8" fill="#a27bc5"/><path d="M50 10V38Q70 27 70 48Q70 68 50 58V90M10 50H37Q27 30 48 30Q68 30 58 50H90" fill="none" stroke="#fff0d4" stroke-width="6"/>';
OBJECT_ART.cube='<path d="M50 7L90 29V73L50 95L10 73V29Z" fill="#6dbb82"/><path d="M50 7V51L90 29M50 51L10 29M50 51V95" stroke="#e9f4db" stroke-width="4"/>';
const numberPalettes=[["#28365e","#6577aa"],["#1e5268","#54a4ae"],["#51416e","#a17bc2"],["#42566d","#8b9eb3"],["#476343","#9eb66d"],["#4a3967","#a477ad"],["#28566b","#63a3b3"],["#654b77","#c28fb8"],["#3d624b","#9ebd7c"],["#74533d","#d49b62"]];
const NUMBER_STAGES=stageSet(numberData.map((item,i)=>({name:"Number "+(i+1),subtitle:item[0]+" "+item[1].toUpperCase(),symbol:String(i+1),image:makeCountPoster(i+1,item[0],item[1],numberPalettes[i%numberPalettes.length])})),600,180);
const fruitData=[["Apple","apple"],["Banana","banana"],["Orange","orange"],["Strawberry","strawberry"],["Grapes","grapes"],["Watermelon","watermelon"],["Pineapple","pineapple"],["Mango","mango"],["Pear","pear"],["Peach","peach"],["Cherry","cherry"],["Lemon","lemon"],["Blueberry","blueberry"],["Coconut","coconut"],["Papaya","papaya"],["Kiwi","kiwi"],["Pomegranate","pomegranate"]];
const makeFruitPoster=(name,kind,index)=>{const companions=fruitData.filter((_,i)=>i!==index);const picks=[kind,...companions.slice(index).concat(companions.slice(0,index)).slice(0,5).map(x=>x[1])];const positions=[[260,340],[470,280],[650,360],[330,550],[550,570],[720,540]];const icons=picks.map((item,i)=>{const [x,y]=positions[i];return '<circle cx="'+x+'" cy="'+y+'" r="105" fill="#fff" opacity=".12"/>'+objectSvg(item,x,y,170)}).join("");const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="f" x2="1" y2="1"><stop stop-color="#234d3e"/><stop offset="1" stop-color="#8fae62"/></linearGradient></defs><rect width="900" height="900" rx="42" fill="url(#f)"/><circle cx="450" cy="420" r="390" fill="#f8ffdf" opacity=".1"/><text x="450" y="105" text-anchor="middle" font-size="39" font-family="Arial,sans-serif" font-weight="900" letter-spacing="7" fill="#fff">FRUIT GARDEN</text>'+icons+'<rect x="55" y="770" width="790" height="85" rx="22" fill="#17372b" opacity=".75"/><text x="450" y="825" text-anchor="middle" font-size="45" font-family="Arial,sans-serif" font-weight="900" fill="#fff">'+name.toUpperCase()+' &amp; MORE FRUITS</text></svg>';return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg)};
const FRUIT_STAGES=stageSet(fruitData.map((item,i)=>({name:item[0]+" Fruit Family",subtitle:"FRUIT COLLECTION",symbol:item[0],image:makeFruitPoster(item[0],item[1],i)})),540,170);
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
function setBest(stage,moves){try{const key="puzo-sliding-best-v4-"+stage.collectionId+"-"+stage.id,old=Number(localStorage.getItem(key)||0);if(!old||moves<old){localStorage.setItem(key,String(moves));window.dispatchEvent(new CustomEvent("puzzleword:data-changed"));}}catch{}}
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
 const scrambleSteps=5+(stageNumber-1)*3;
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
 {key:"jigsaw",name:"Jigsaw Puzzle",kicker:"GAMEPLAY SAMPLE · PICTURE ASSEMBLY",description:"Pick up loose picture pieces and fit their interlocking edges into matching spaces.",steps:["PICK UP A SHAPED PIECE","MATCH ITS EDGES TO THE BOARD","ASSEMBLE THE FULL PICTURE"]},
 {key:"rotation",name:"Rotation Lab",kicker:"GAMEPLAY SAMPLE · PICTURE ROTATION",description:"Restore a complete picture by turning each fragment through precise 90-degree steps. Every tile matters.",steps:["STUDY THE COMPLETE PICTURE","TURN MISALIGNED FRAGMENTS","RESTORE EVERY TILE"]},
 {key:"fruit-match",name:"Fruit Match",kicker:"FOOD COLLECTION · STAGE PUZZLE",description:"Swap adjacent fruit to make matches.",steps:["STUDY THE FRUIT BOARD","MAKE SMART MOVES","COMPLETE THE STAGE"]},
{key:"fruit-sort",name:"Fruit Sort",kicker:"FOOD COLLECTION · STAGE PUZZLE",description:"Sort fruit into matching crates.",steps:["STUDY THE FRUIT BOARD","MAKE SMART MOVES","COMPLETE THE STAGE"]},
{key:"fruit-triple-match",name:"Fruit Triple Match",kicker:"FOOD COLLECTION · STAGE PUZZLE",description:"Clear sets of three matching fruit tiles.",steps:["STUDY THE FRUIT BOARD","MAKE SMART MOVES","COMPLETE THE STAGE"]},
{key:"juicy-factory",name:"Juicy Factory",kicker:"FOOD COLLECTION · STAGE PUZZLE",description:"Route fruit through a juice production line.",steps:["STUDY THE FRUIT BOARD","MAKE SMART MOVES","COMPLETE THE STAGE"]},
{key:"fruit-harvest",name:"Fruit Harvest",kicker:"FOOD COLLECTION · STAGE PUZZLE",description:"Harvest target fruit from the orchard.",steps:["STUDY THE FRUIT BOARD","MAKE SMART MOVES","COMPLETE THE STAGE"]},
{key:"pack-and-basket",name:"Pack and Basket",kicker:"FOOD COLLECTION · STAGE PUZZLE",description:"Fit fruit shapes into the basket.",steps:["STUDY THE FRUIT BOARD","MAKE SMART MOVES","COMPLETE THE STAGE"]},
 {key:"shape",name:"Shape Logic",kicker:"GAMEPLAY SAMPLE · VISUAL REASONING",description:"Read shape, colour, symmetry and rotation rules in a visual matrix, then choose the one missing piece.",steps:["STUDY THE MATRIX","COMPARE SHAPES AND COLOURS","SOLVE THE MISSING PIECE"]}
];
function renderFeaturedDemo(){
 const game=FEATURED_GAMES[featuredIndex],root=$("featureDemo");
 if(!root)return;
 const status=$("featureDemoStatus");
 const featuredCollection=COLLECTIONS.find(item=>item.id==="animals");
 const featuredStage=featuredCollection.stages.find(stage=>stage.name==="Kingfisher Detail")||featuredCollection.stages[0];
 const lion=featuredStage.image;
 const tigerImage="https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=1200&q=90";
 const rotationImage="./assets/rotation-lab-cover.svg";
 $("featuredGame").dataset.game=game.key;
 $("featuredKicker").textContent=game.kicker;
 $("featuredTitle").textContent=game.name;
 $("featuredDescription").textContent=game.description;
 $("featuredGame").setAttribute("aria-label","Play featured game: "+game.name);
 clearInterval(featuredTimer);clearTimeout(featuredTimer);featuredFrame=0;
 if(["fruit-match","fruit-sort","fruit-triple-match","juicy-factory","fruit-harvest","pack-and-basket"].includes(game.key)){root.innerHTML='<div class="fruit-feature-art"><span>🍓</span><span>🍊</span><span>🍇</span><span>🍍</span><span>🍐</span></div>';if(status)status.textContent="FOOD COLLECTION · SIX GAMES";return;}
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
  const letters=["TIGERSA","BXXXXXP","IAPPLEX","RXXXXXX","DFROGXX","XXXXXXX","SNAKEXX"].join("").split("");
  const words=[{name:"TIGER",color:"#f06b91",cls:"tiger",x1:0,y1:0,x2:4,y2:0},{name:"APPLE",color:"#20b994",cls:"apple",x1:1,y1:2,x2:5,y2:2},{name:"BIRD",color:"#568de8",cls:"bird",x1:0,y1:1,x2:0,y2:4},{name:"FROG",color:"#d89b35",cls:"frog",x1:1,y1:4,x2:4,y2:4}];
  root.innerHTML='<div class="feature-demo-caption">WORD SEARCH · FIND THE HIDDEN WORDS</div><div class="word-showcase"><div class="word-showcase-board" id="wordShowcaseBoard"></div><div class="word-showcase-list"><strong>FIND THESE WORDS</strong><small>Trace across, down and diagonally.</small>'+words.map((w,i)=>'<span class="word-target" data-word="'+i+'" style="--word-color:'+w.color+'">'+w.name+'</span>').join("")+'</div><div class="word-showcase-foot"><span>LETTER GRID · STAGE 03</span><span id="wordFoundCount">0 / 4 FOUND</span></div></div>';
  const board=$("wordShowcaseBoard"),targets=Array.from(root.querySelectorAll(".word-target")),foundCount=$("wordFoundCount");
  const fillerLetters="MONARCHSELPUS";let fillerIndex=0;letters.forEach(letter=>{const cell=document.createElement("span");cell.textContent=letter==="X"?fillerLetters[fillerIndex++%fillerLetters.length]:letter;board.append(cell);});
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 700 700");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");
  words.forEach((w,i)=>{const line=document.createElementNS("http://www.w3.org/2000/svg","line");line.setAttribute("x1",String(50+w.x1*100));line.setAttribute("y1",String(50+w.y1*100));line.setAttribute("x2",String(50+w.x2*100));line.setAttribute("y2",String(50+w.y2*100));line.setAttribute("pathLength","1");line.setAttribute("class","trace "+w.cls);line.style.animationDelay=(i*.9)+"s";svg.append(line);});
  board.append(svg);let tick=0;
  function step(){const count=Math.min(words.length,Math.floor(tick/2)+1);targets.forEach((target,i)=>target.classList.toggle("found",i<count));foundCount.textContent=count+" / "+words.length+" FOUND";status.textContent=tick<2?"SCAN THE LETTER GRID FOR HIDDEN WORDS":tick<5?"FOLLOW THE COLOURED LINES TO EACH WORD":"FOUND WORDS STAY MARKED WHILE YOU SEARCH";tick++;if(tick>=8){clearInterval(featuredTimer);featuredTimer=setTimeout(nextFeatured,1700);}}
  step();featuredTimer=setInterval(step,900);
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
 if(["fruit-match","fruit-sort","fruit-triple-match","juicy-factory","fruit-harvest","pack-and-basket"].includes(game)){window.location.assign("./fruit-games.html?game="+game);return;}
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

renderFeaturedDemo();
startGameRailMotion();
showView("homeView");

/* Puzzle World cross-game rewards: gentle feedback for meaningful sliding progress. */
let puzoSlideCombo=0;
const puzoOriginalStartSliding=startSliding;
startSliding=function(){puzoSlideCombo=0;puzoOriginalStartSliding();};
const puzoOriginalMoveSlideTile=moveSlideTile;
moveSlideTile=function(position){
 const before=slideTiles.reduce((n,tile,i)=>n+(tile===i?1:0),0),wasActive=slideActive;
 puzoOriginalMoveSlideTile(position);
 if(!wasActive)return;
 const after=slideTiles.reduce((n,tile,i)=>n+(tile===i?1:0),0);
 if(after>before){puzoSlideCombo++;PuzoRewards.award("sliding","tile_fit",5,"PERFECT TILE PLACEMENT",puzoSlideCombo+" IN A ROW");if(puzoSlideCombo%3===0)PuzoRewards.award("sliding","placement_streak",15,"SLIDE STREAK BONUS","THREE PERFECT PLACEMENTS");}
 else if(after===before)puzoSlideCombo=0;
};
const puzoOriginalFinishSliding=finishSliding;
finishSliding=function(won,reason){
 if(won){const stage=ACTIVE_SLIDE_STAGES[slideIndex],used=stage.moves-slideMoves;PuzoRewards.collectPicture("sliding",stage.collectionId+"-"+stage.id,stage.name,stage.image);PuzoRewards.dailyProgress("sliding",1);PuzoRewards.record("sliding",stage.collectionId+"-"+stage.id,used,"min");PuzoRewards.award("sliding","stage_complete",100,"PICTURE RESTORED",stage.collectionName+" · STAGE "+stage.id);}
 puzoOriginalFinishSliding(won,reason);
};

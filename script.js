(() => {
function showSafeWaterFallback(reason){
  const old=document.getElementById('engine-error');
  if(old)return;
  const panel=document.createElement('div');
  panel.id='engine-error';
  Object.assign(panel.style,{position:'fixed',inset:'0',zIndex:'20',display:'grid',placeItems:'center',padding:'28px',background:'rgba(3,12,20,.92)',color:'#fff',font:'600 14px system-ui',textAlign:'center'});
  panel.innerHTML='<div style="max-width:340px"><div style="font-size:24px;font-weight:900;letter-spacing:2px">3D ENGINE ERROR</div><p style="line-height:1.6;color:#c4d9e5">The 3D river scene could not start. This is an engine/rendering problem, not the game experience.</p><small style="color:#8faab8;overflow-wrap:anywhere"></small></div>';
  panel.querySelector('small').textContent=String(reason||'Unknown startup error');
  document.body.appendChild(panel);
};
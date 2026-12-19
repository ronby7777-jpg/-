'use strict';
// Keyboard input never captures the desktop pointer.
const pointerAim={x:640,y:360,active:false};
function updatePointerAim(){if(player?.skill!==10||!pointerAim.active)return;const dx=pointerAim.x-player.x,dy=pointerAim.y-player.y,n=Math.hypot(dx,dy);if(n>2)player.face={x:dx/n,y:dy/n};}
function pageShortcut(e){return (e.ctrlKey||e.metaKey)&&['KeyW','KeyR','KeyT','KeyN','KeyL','KeyD','KeyS','KeyP','KeyF','Tab','Equal','Minus','Digit0','PageUp','PageDown','F4',...Array.from({length:9},(_,i)=>'Digit'+(i+1))].includes(e.code)||e.altKey&&['ArrowLeft','ArrowRight','F4','Home'].includes(e.code)||['F5','BrowserBack','BrowserForward','BrowserHome','Backspace'].includes(e.code);}
window.addEventListener('keydown',e=>{
 const active=!!player&&!['menu','settings','bind','win','dead'].includes(state);
 if(active&&pageShortcut(e)){e.preventDefault();e.stopPropagation?.();return;}
 if(state==='bind'){e.preventDefault();if(e.ctrlKey||e.altKey||e.metaKey||['ControlLeft','ControlRight','AltLeft','AltRight','MetaLeft','MetaRight'].includes(e.code))return;window.onBind(e);return;}
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(state==='play'&&document.activeElement?.closest?.('#debug')){keys={};return;}
 if(state==='choice'||state==='stageclear'){if(e.code==='Space'||e.code==='Enter'||e.code===binding.attack)e.preventDefault();return;}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)&&state==='play')e.preventDefault();
 keys[e.code]=true;if(e.repeat)return;
 if(e.code==='Escape'){if(state==='play')pause();else if(state==='pause'){state='play';ui('')}else if(state==='settings')menu();return;}
 if(state==='play'){SOUND.init();if(e.code===binding.attack)attackPress("keyboard");if(e.code===binding.dash)dash();if(e.code===binding.skill)skill();}
 else if(e.code===binding.attack){e.preventDefault();if(document.activeElement?.tagName==='BUTTON')document.activeElement.click();else panel.querySelector('button')?.click();}
 else if([binding.left,binding.up,binding.right,binding.down].includes(e.code)){const b=[...panel.querySelectorAll('button:not(:disabled)')],i=b.indexOf(document.activeElement),delta=[binding.left,binding.up].includes(e.code)?-1:1;b[(i+delta+b.length)%b.length]?.focus();}
});
function aimPointerEvent(e){const b=canvas.getBoundingClientRect();pointerAim.x=(e.clientX-b.left)*1280/b.width;pointerAim.y=(e.clientY-b.top)*720/b.height;pointerAim.active=true;updatePointerAim();}
canvas.addEventListener('pointermove',aimPointerEvent);
canvas.addEventListener('pointerdown',e=>{if(e.button!==0||state!=='play')return;e.preventDefault();aimPointerEvent(e);SOUND.init();attackPress("pointer");});
window.addEventListener('beforeunload',e=>{if(player&&!['menu','win','dead'].includes(state)){e.preventDefault();e.returnValue='';}});
window.addEventListener('keyup',e=>{delete keys[e.code];if(e.code===binding.attack)attackRelease('keyboard');});window.addEventListener('pointerup',e=>{if(e.button===0)attackRelease('pointer');});window.addEventListener('blur',()=>{keys={};if(player)player.slingHold=null;pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

function attackPress(source){
 if(player.weapon!==7||region===6){attack();return;}
 if(!player.slingHold&&player.cd<=0)player.slingHold={source,start:clock};
}
function attackRelease(source){
 const hold=player?.slingHold;if(hold?.source!==source)return;
 player.slingHold=null;
 if(state==='play'&&player.weapon===7)attack(Math.min(5,clock-hold.start));
}

'use strict';
/* Canvas-only art and scene timelines. No pointer locking, desktop APIs or timers. */
const presentation = {scene:null, lastTime:null, time:0, motes:[], location:-1, wasMoving:false};
const presentationPreviousEnter=enter, presentationPreviousRender=render,
 presentationPreviousComplete=complete, presentationPreviousSprite=sprite,
 presentationPreviousDamage=damage;

function presentationDirection(entity) {
  if(entity.attackLock>0&&Number.isFinite(entity.attackFacing)){const a=entity.attackFacing;return Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)<0?'left':'right'):(Math.sin(a)<0?'up':'down');}
  const f=entity.face || (player ? {x:player.x-entity.x,y:player.y-entity.y} : {x:0,y:1});
  return Math.abs(f.x)>Math.abs(f.y) ? (f.x<0?'left':'right') : (f.y<0?'up':'down');
}
function presentationHuman(x,y,color,direction='down',stride=0,scale=1,hat='#263e48',playerLook=false) {
  const box=(dx,dy,w,h,c)=>rect(x+dx*scale,y+dy*scale,w*scale,h*scale,c);
  box(-12,14,24,4,'#122c3555');
  box(-8,9+stride,6,10,'#223a49');box(2,9-stride,6,10,'#223a49');
  box(-9,-8,18,21,color);box(-12,-4,4,15,'#e3b68c');box(9,-4,4,15,'#e3b68c');
  box(-8,-24,16,16,'#e3b68c');box(-9,-25,18,6,hat);
  if(direction==='up') {box(-9,-20,18,10,hat);if(playerLook){box(-6,-4,12,15,'#d4ab68');box(-4,-2,8,7,'#ba935a')}}
  else if(direction==='down') {box(-5,-16,3,3,'#233944');box(3,-16,3,3,'#233944');box(-1,-10,4,2,'#b07465')}
  else {const sign=direction==='left'?-1:1;box(sign<0?-7:4,-16,3,3,'#233944');box(sign<0?-10:8,-13,3,4,'#e3b68c');box(sign<0?6:-10,-20,4,11,hat)}
  if(playerLook){box(-6,-27,10,3,hat);box(-3,-28,5,2,hat);if(direction==='down')box(-5,-20,4,3,hat);}
}
function presentationWeapon(x,y,type,direction,phase=0,scale=1) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const angle={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[direction];
  ctx.rotate(angle+(type===6?phase*Math.PI*2:phase?Math.sin(phase*Math.PI)*.8:0));
  if(type===0){rect(8,-2,26,3,'#d2b27a');rect(28,-13,5,26,'#e2b56d');rect(23,-10,5,20,'#e6c482')}
  else if(type===3){rect(8,-2,12,4,'#886b4e');rect(18,-4,20,8,'#d1ae76')}
  else if(type===4){rect(8,-2,8,4,'#79604f');rect(16,-4,23,8,'#d4e2dc');rect(20,-7,16,3,'#ebf0d7')}
  else if(type===6){rect(10,-7,19,14,'#865c42');rect(15,-10,8,3,'#c6a271');rect(18,-1,3,3,'#d5bd70')}
  else if(type===7){rect(12,-9,3,18,'#ae8d5c');rect(15,-10,9,3,'#ae8d5c');rect(15,7,9,3,'#ae8d5c');rect(22,-7,1,14,'#d5d9bc')}
  else {rect(8,-4,type===1?16:27,7,type===2?'#d5aa78':'#526c72');rect(10,2,5,7,'#3a464c');if(type===2)circle(31,0,5,'#ebc89a')}
  ctx.restore();
}
function presentationLion(x,y,size=1,dual=false,hit=false) {
  const b=(dx,dy,w,h,c)=>rect(x+dx*size,y+dy*size,w*size,h*size,hit?'#fff0c5':c);
  b(-17,13,34,5,'#1f384844');b(-12,-8,24,23,'#a4aa8e');b(-18,-25,36,24,'#a4aa8e');
  b(-20,-31,8,10,'#c8c7a3');b(12,-31,8,10,'#c8c7a3');b(-13,-18,7,7,'#f2e6b5');b(6,-18,7,7,'#f2e6b5');
  b(-10,-16,4,4,'#34474a');b(8,-16,4,4,'#34474a');b(-10,-7,20,5,'#4e6259');b(-8,-6,4,3,'#e9dfba');b(4,-6,4,3,'#e9dfba');
  b(-12,14,8,6,'#7a897c');b(4,14,8,6,'#7a897c');b(-4,-1,8,8,'#ceaa69');
  if(dual){b(-25,-1,8,4,'#7f5e48');b(-29,-21,7,23,'#d6e2d5');b(17,-1,8,4,'#7f5e48');b(23,-21,7,23,'#d6e2d5')}
}
function drawPresentationActor(e,kind=e.kind||'player',atTime=presentation.time) {
  const x=Math.round(e.x),y=Math.round(e.y),direction=presentationDirection(e);
  const moving=kind==='player'?presentation.wasMoving:!e.stun&&!e.attackLock;
  const stride=moving?Math.round(Math.sin(atTime*10+x*.03)*2):0;
  const hit=e.glow>0;
  if(kind==='player') {presentationHuman(x,y,hit?'#fff0c5':'#7bc3a6',direction,stride,1,'#304e52',true);presentationWeapon(x,y+1,player?.weapon||0,direction,attackFx>0?1-attackFx/.16:0);return}
  if(kind==='garbage'){rect(x-10,y-7,16,14,hit?'#fff0c5':'#d6d6b9');rect(x+3,y-2,10,9,'#81aaa4');rect(x-8,y-6,5,3,'#9eaaa0');return}if(kind==='chicken') {rect(x-14,y-4,26,17,hit?'#fff0c5':'#e9e8d4');rect(x-8,y-10,12,9,'#f2efdf');rect(x+8,y-10,10,14,'#eeeadb');rect(x+11,y-15,5,5,'#bd6356');rect(x+18,y-5,6,4,'#d9af60');rect(x+13,y-8,3,3,'#35454a');rect(x-8,y+13,3,5+stride,'#bb9157');rect(x+6,y+13,3,5-stride,'#bb9157');return}
  if(kind==='kite'){const wing=8+Math.round(Math.sin(atTime*9)*5);rect(x-8,y-12,16,23,hit?'#e7e9d0':'#303e49');rect(x-30,y-wing,24,8,'#414d55');rect(x+6,y-wing,24,8,'#414d55');rect(x-4,y-19,10,10,'#ccd1bd');rect(x+6,y-16,6,4,'#d1ac66');rect(x+1,y-17,3,3,'#293640');return}
  if(kind==='mosquito'){const size=e.type||0;rect(x-18-size*3,y-12+stride,16,5,'#d7e4d0');rect(x+2,y-12-stride,16+size*3,5,'#d7e4d0');rect(x-4-size,y-15-size,8+size*2,18+size*3,hit?'#fff0c5':'#58505d');rect(x-1,y+3+size*2,2,10,'#312d39');return}
  if(kind==='turkey'){for(let i=0;i<5;i++)rect(x-24+i*9,y-22-Math.abs(2-i)*3,8,28,i%2?'#b8794f':'#8c5949');rect(x-12,y-9,24,25,hit?'#fff0c5':'#8c5b45');rect(x+7,y-26,10,24,'#bd7860');rect(x+11,y-29,9,9,'#dcaa77');rect(x+18,y-25,6,3,'#e4c17d');rect(x+10,y-19,4,9,'#b24e49');return}
  if(kind==='lotus'){rect(x-18,y-8,36,25,hit?'#fff0c5':'#7d9791');rect(x-13,y-24,26,18,'#9ba89b');rect(x-10,y-18,5,4,'#324f50');rect(x+5,y-18,5,4,'#324f50');for(let i=-1;i<=1;i++)rect(x+i*10-6,y-35+Math.abs(i)*5,12,12,'#b69bb9');rect(x-3,y-28,6,6,'#ead695');return}
  if(kind==='lion'||kind==='cannon-lion'){presentationLion(x,y,.8,false,hit);if(kind==='cannon-lion'){rect(x+14,y+3,23,12,'#566c66');rect(x+19,y-8,9,21,'#2d4e50');circle(x+15,y+17,6,'#334845');circle(x+34,y+17,6,'#334845')}return}
  const palettes={engineer:'#86aeb1',veteran:'#5d8292',tourist:'#caa965','police-gun':'#586f92','police-baton':'#586f92',pistol:'#34434d',rifle:'#34434d',shotgun:'#34434d',machete:'#34434d',grenade:'#34434d',iron:'#9eafaa',dutch:'#a47254'};
  presentationHuman(x,y,hit?'#fff0c5':palettes[kind]||'#9b6970',direction,stride,kind==='iron'?1.2:1,kind==='dutch'?'#c7aa7c':'#2c3e48');
  if(kind.startsWith('police')){rect(x-12,y-26,24,4,'#7891ab');rect(x-3,y-25,6,5,'#d9c680');rect(x+3,y-3,4,5,'#e4cf88')}
  if(kind==='engineer'||kind==='veteran'){rect(x-8,y-17,7,4,'#354c5b');rect(x+1,y-17,7,4,'#354c5b');rect(x-1,y-16,2,1,'#354c5b');rect(x+10,y-4,18,3,'#d8d0aa')}
  if(['rifle','shotgun'].includes(kind))presentationWeapon(x,y,5,direction);
  if(['pistol','police-gun'].includes(kind))presentationWeapon(x,y,1,direction);
  if(['machete','dutch'].includes(kind))presentationWeapon(x,y,4,direction);
  if(kind==='police-baton')presentationWeapon(x,y,3,direction,e.attackLock>0?(e.attackLock<.22?.7:.2):0);
  if(kind==='grenade')circle(x+15,y,6,'#839263');
  if(kind==='tourist'){rect(x-6,y-27,10,3,'#2c3e48');rect(x+2,y-20,4,3,'#2c3e48');rect(x+11,y-6,7,11,'#c5d6bd')}
  
}
function presentationBoss(index,e,t=presentation.time,assembly=1) {
  const x=e.x,y=e.y-(index===0&&e.action?.kind==='stomp'?Math.sin(clamp(1-e.action.t/2,0,1)*Math.PI)*90:0),hit=e.glow>0,ink=hit?'#fff0c5':null;
  if(index===0){const off=(1-assembly)*160;rect(x-45-off,y-65,90,58,ink||'#b97f5b');rect(x-25,y-108-off,50,40,ink||'#7d9c91');rect(x-19,y-96-off,12,7,'#e7d498');rect(x+8,y-96-off,12,7,'#e7d498');rect(x-78-off,y-45,30,60,ink||'#64958f');rect(x+48+off,y-45,30,60,ink||'#64958f');rect(x-40,y-5,30,53,ink||'#4e6b76');rect(x+10,y-5,30,53,ink||'#4e6b76');for(let i=0;i<6;i++)rect(x-38+i*13-off,y-58,3,43,'#d1ab78');return}
  if(index===1){rect(x-75,y-35,25,62,'#659d94');rect(x+50,y-35,25,62,'#659d94');for(let i=0;i<9;i++){const w=140-i*7,top=y-i*65-65;rect(x-w/2,top,w,65,ink||'#518e88');for(let j=8;j<w-5;j+=14)rect(x-w/2+j,top+6,5,47,'#86b9aa');rect(x-w/2-5,top+53,w+10,7,'#c1d9c0')}rect(x-3,y-625,6,40,'#c6d8bc');rect(x-25,y+5,20,23,'#4d7778');rect(x+5,y+5,20,23,'#4d7778');return}
  if(index===2){circle(x,y,55,ink||'#bc946e');circle(x-9,y-10,44,'#dcb98a');rect(x-22,y-14,10,8,'#6d594b');rect(x+12,y-14,10,8,'#6d594b');rect(x-12,y+12,24,5,e.blow>0?'#77533e':'#ac7c59');if(e.blow>0){for(let i=0;i<3;i++)rect(x-60-i*17,y+7+Math.sin(t*10+i)*5,12,3,'#d7e2cb')}return}
  if(index===3){rect(x-39,y-24,78,43,ink||'#354c53');rect(x-18,y-48,38,30,'#60766f');rect(x-11,y-43,23,15,'#c8bc8c');rect(x+24,y-44,10,22,'#3c5058');rect(x-41,y+15,82,8,'#ad7257');for(let i=0;i<3;i++){circle(x-25+i*25,y+23,10,'#293b46');circle(x-25+i*25,y+23,4,'#aebba8')}for(let i=0;i<3;i++)circle(x+28-i*10,y-55-i*14-(t*12)%14,8+i*3,'#dce3d044');return}
  if(index===4){presentationHuman(x,y,ink||'#293b46',presentationDirection(e),Math.round(Math.sin(t*6)*2),2.2,'#1c2d37');rect(x-16,y-37,32,7,'#24353b');rect(x-14,y-9,28,7,'#d1b77a');presentationWeapon(x+16,y+3,3,'right',e.t<.4?.5:0,1.7);if(e.hot>0){rect(x-16,y-26,9,6,'#cd755c');rect(x+7,y-26,9,6,'#cd755c')}return}
  if(index===5){circle(x,y,48,ink||'#f3cd7e');for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.1;rect(x+Math.cos(a)*64-4,y+Math.sin(a)*64-4,8,8,'#f5d78f')}return}
  if(index===7){const p=riverEscapePose(e);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);presentationHuman(0,0,ink||'#e9e2c4','down',0,2,'#c7ad86');rect(-16,-49,32,17,'#dfbd96');rect(-18,-36,36,7,'#172a33');rect(26,-60,5,73,'#b99965');rect(31,-60,35,26,'#d0b86f');circle(49,-47,8,'#364e50');ctx.restore();return}
  if(index===8){for(let i=4;i>=0;i--){const dy=i*22;rect(x-28+Math.sin(t*2+i)*5,y+dy-35,42,26,ink||'#2c4650')}rect(x-48,y-53,62,45,ink||'#2a414c');rect(x-61,y-25,26,15,'#48616b');rect(x-54,y-43,12,6,'#e3c682');rect(x-35,y-67,8,17,'#bcc7b0');rect(x-5,y-68,8,18,'#bcc7b0');rect(x-65,y-16,12,5,'#d7d9bf');return}
  if(index===9){presentationLion(x,y,2,true,!!ink);if(e.boost>0){rect(x+42,y-15,13,29,'#a9baa3');rect(x+45,y-23,7,10,'#dbc99c')}return}
}

sprite=function(x,y,color,size=1,face=1) {
  if(player&&x===player.x&&y===player.y&&size===1){drawPresentationActor(player,'player');return}
  if(boss&&x===boss.x&&y===boss.y&&size===3){presentationBoss(region,boss);return}
  const entity=enemies.find(e=>e.x===x&&e.y===y);
  if(entity){drawPresentationActor(entity);return}
  presentationPreviousSprite(x,y,color,size,face);
};
damage=function(e,n=1,...args){const hp=e?.hp;presentationPreviousDamage(e,n,...args);if(e&&e.hp<hp)presentation.motes.push({x:e.x,y:e.y,age:0,life:player.weapon===6&&args[0]==='melee'?.55:e.hp<=0?.55:.16,death:e.hp<=0,money:player.weapon===6&&args[0]==='melee'})};

const presentationCaptions=[
 ['雨港的家門，旅程的起點。','港邊的貨櫃，開始自行組裝……'],
 ['穿越車陣，朝城市最高處前進。','抬頭一看，台北 101 站了起來。'],
 ['租一顆貢丸，跟著風出發！','巨大的貢丸從後方滾了過來！'],
 ['「護照呢？」哨音從山路另一頭傳來。','DT561 駛出車庫，鐵道環繞整座園區。'],
 ['東泉的香氣裡，藏著街頭的危機。','8+9 們讓開了一條路。'],
 ['沿著山徑，走向阿里山車站。','小火車進站，登上祝山線。'],
 ['安平的空氣很甜，先準備一瓶水。',''],
 ['愛河的陽光燦爛，陰影是旅途的朋友。','愛河旅人，悠閒地揮了揮手。'],
 ['左側是山，右側是海；先留意腳下。','海面中央，浪花忽然分開。'],
 ['搭船上岸，最後一站是金門。','雙刀出鞘，風獅爺守住最後的路口。']
];
function presentationScene(regionIndex,bossScene,waveIndex) {
  return {kind:'entrance',region:regionIndex,boss:bossScene,wave:waveIndex,age:0,
    duration:bossScene?(regionIndex===5?5:3.6):(waveIndex===0?3:1.2),active:true};
}
function presentationPanel(ending=false) {
  panel.style.background='transparent';panel.style.justifyContent='flex-end';
  panel.style.alignItems=ending?'flex-start':'center';panel.style.padding=ending?'32px':'24px';
}
function presentationRestorePanel(){panel.style.background='';panel.style.justifyContent='';panel.style.alignItems='';panel.style.padding=''}
function presentationSkip(){const s=presentation.scene;if(!s)return;if(s.kind==='wipe'){finishSceneWipe();return;}s.age=s.duration;s.active=false;
  if(s.kind==='sunrise-view'){presentation.scene={...s,kind:'descent',age:0,duration:4,active:true};return;}if(s.kind==='descent'){const resume=s.resume;presentation.scene=null;presentationRestorePanel();state='play';resume();return;}
  if(s.kind==='ending'){ui('');presentationPanel(true);button('返回選單',()=>{presentation.scene=null;presentationRestorePanel();menu()})}
  else if(state==='transition'){presentationRestorePanel();ui(`<small>第 ${region+1} 站 / 10</small><h1>${D.regions[region][0]}</h1><p>${boss?D.regions[region][1]:'第 '+(wave+1)+' 波'}</p>`);button('出發',()=>{presentation.scene=null;state='play';ui('')})}
}
enter=function(){beginSceneWipe()};
complete=function(){if(state==='play'&&region===5&&boss){state='transition';keys={};presentation.scene={kind:'sunrise-view',region:5,age:0,duration:3.2,active:true,resume:()=>presentationPreviousComplete()};ui('');presentationPanel();button('略過演出',presentationSkip);SOUND.cue('victory');return;}const ending=state==='play'&&region===9&&!!boss&&mode==='story';presentationPreviousComplete();if(ending&&state==='win'){presentation.scene={kind:'ending',region:9,age:0,duration:7,active:true};ui('');presentationPanel(true);button('略過演出',presentationSkip)}};
function presentationStep(dt){dt=clamp(dt,0,.05);if(document.hidden)return;presentation.time+=dt;if(state==='play'){for(const p of presentation.motes)p.age+=dt;presentation.motes=presentation.motes.filter(p=>p.age<p.life)}
 const s=presentation.scene;if(!s?.active)return;if(((s.kind==='entrance'||s.kind==='wipe'||s.kind==='descent'||s.kind==='sunrise-view')&&state!=='transition')||(s.kind==='ending'&&state!=='win')){s.active=false;return}s.age=Math.min(s.duration,s.age+dt);if(s.kind==='wipe'&&s.age>=.7&&!s.loaded)loadWipeScene(s);if(s.age>=s.duration){if(s.kind==='wipe'&&(wave===0||boss)){presentation.scene=presentationScene(region,!!boss,wave);ui('');presentationPanel();button('略過演出',presentationSkip);}else presentationSkip();}
}
function presentationBoat(x,y,t){rect(x-90,y,180,15,'#d4bc8b');rect(x-70,y+15,140,18,'#496d78');rect(x-30,y-40,80,40,'#d9d7bb');rect(x-20,y-29,16,14,'#53818a');rect(x+7,y-29,16,14,'#53818a');rect(x+34,y-29,10,14,'#53818a');rect(x-5,y-65,5,25,'#c3ac7a');for(let i=0;i<4;i++)rect(x-120-i*25,y+34+Math.sin(t*6+i)*3,18,3,'#b9d4c2')}
function drawEntranceBackdrop(t){
 baseBackdrop(t);drawLandmarks(t);
 if(region===7&&!boss){rect(0,200,1280,425,'#417e90');for(let y=225;y<625;y+=32)for(let x=-55;x<1280;x+=103)rect(x+(t*16+y)%54,y,36,3,'#86babb');rect(0,187,1280,13,'#adab8d');}
 if(region===1){rect(0,265,1280,260,'#36434c');for(let x=0;x<1280;x+=75)rect(x,397,38,4,'#e4c980');rect(0,525,1280,100,'#92948c');rect(0,526,1280,6,'#d8c9aa');}
 if(region===3&&boss){rect(0,382,255,72,'#3a4549');rect(0,344,255,38,'#906853');for(let x=0;x<1280;x+=32)rect(x,426,12,22,'#705746');rect(0,429,1280,4,'#bdbbb0');rect(0,442,1280,4,'#bdbbb0');}
 if(region===5&&boss){for(let x=0;x<1280;x+=32)rect(x,460,12,20,'#77624c');rect(0,460,1280,4,'#bdbbb0');rect(0,475,1280,4,'#bdbbb0');}
}
function presentationEntrance(s){const u=clamp(s.age/s.duration,0,1),ease=u*u*(3-2*u),r=s.region;
 rect(0,180,1280,445,'#102c3538');rect(0,0,1280,28,'#122b35');rect(0,625,1280,95,'#122b35');
 text(`${D.regions[r][0]}  /  ${s.boss?D.regions[r][1]:'旅途記事'}`,42,60,22,'#f2d599');
 text(presentationCaptions[r][s.boss?1:0],180,665,24,'#f0e6c5');
 if(s.wave>0&&!s.boss){text(`第 ${s.wave+1} 波`,520,385,40,'#f4dfae');return}
 if(s.boss){
   if(r===5){for(let i=0;i<3;i++){rect(150+ease*850-i*100,420,85,42,'#af6a53');for(let j=0;j<3;j++)rect(160+ease*850-i*100+j*23,426,14,14,'#e1d0a3')}}
   else if(r===0)presentationBoss(0,{x:740,y:430,glow:0},presentation.time,ease);
   else if(r===1)presentationBoss(1,{x:740,y:540-ease*110,glow:0});
   else if(r===2){const x=1320-770*ease;
    for(let i=0;i<5;i++){const cx=650+i*121,age=(cx+74-x)/165;
     if(age<0){circle(cx,430,29,'#ac835e');circle(cx-4,425,23,'#dbb98a');rect(cx-11,415,9,4,'#f5d4a3');}
     else if(age<1){ctx.save();ctx.globalAlpha=1-age;for(let j=0;j<9;j++){const a=j*2.4;rect(cx+Math.cos(a)*age*86,430-Math.abs(Math.sin(a))*age*130+95*age*age,9+j%3*3,8,j%2?'#ebcc9f':'#a9805b');}ctx.restore();}
    }
    ctx.save();ctx.translate(x,414);ctx.rotate(-ease*12);presentationBoss(2,{x:0,y:0,glow:0});ctx.restore();}
   else if(r===3){const x=-80+ease*900;for(let i=1;i<=3;i++){const cx=x-88*i;rect(cx-40,394,80,34,'#596e68');for(let j=0;j<3;j++)rect(cx-30+j*22,399,16,12,'#c8c398');for(const dx of [-26,26])circle(cx+dx,431,9,'#323b40');}presentationBoss(3,{x,y:410,glow:0});}
   else if(r===8){seaSurface(presentation.time,550);ctx.save();ctx.translate(900,400);ctx.scale(.12+.88*ease,.12+.88*ease);presentationBoss(8,{x:0,y:0});ctx.restore();for(let i=0;i<8;i++){const a=i*Math.PI/4;rect(900+Math.cos(a)*100*ease,415+Math.sin(a)*36*ease,18,4,'#d4f1e6');}}
   else if(r===4){const cx=1180-400*Math.min(1,u*2);ctx.save();ctx.translate(cx,430);ctx.scale(2,2);drawVehicle({x:0,y:0,vx:-1,vy:0,vehicle:'sedan'});ctx.restore();if(u>.4){rect(cx-30,433,28,23,'#252d3c');presentationBoss(4,{x:cx-25-Math.max(0,u-.4)*145,y:435+Math.min(1,(u-.4)*3)*35});}}
   else presentationBoss(r,{x:950-ease*220,y:420,glow:0,t:2,hot:0,boost:0});
   if(r===2)circle(350,525,42,'#bf9e76');presentationHuman(350,500,'#7bc3a6','up',0,1.3,'#304e52',true);
 }else if(r===0){rect(170,260,180,235,'#a89073');rect(225,355,70,140,'#344e56');rect(290,355,5,140,'#c8b28a');rect(285,415,5,5,'#dfbf76');presentationHuman(260+ease*230,480,'#7bc3a6','right',Math.sin(u*24)*2,1.3,'#304e52',true)}
 else if(r===2){circle(360+ease*360,460,58,'#c9aa7d');presentationHuman(360+ease*360,440,'#7bc3a6','right',0,1.3,'#304e52',true);text('貢丸出租',140,320,25,'#f0dab0')}
 else if(r===3){circle(200,470,45,'#c5a77c');presentationHuman(300+ease*300,450,'#7bc3a6','right',Math.sin(u*25)*3,1.3,'#304e52',true);for(let i=0;i<3;i++)presentationHuman(100+ease*240-i*50,400+i*25,'#586f92','right',Math.sin(u*25)*2,1.2);text('護照呢？',150,310,24,'#f4db98')}
 else if(r===9){rect(0,360,1280,230,'#497d8b');rect(900,360,380,230,'#ab9a7e');const dock=Math.min(1,u/.76),boatX=180+650*dock;presentationBoat(boatX,450,presentation.time);presentationHuman(boatX+22+145*clamp((u-.76)/.24,0,1),430,'#7bc3a6','right',0,1.2,'#304e52',true)}
 else if(r===1){for(let i=0;i<4;i++)drawVehicle({x:((300+i*190+(i%2?-1:1)*u*360+1280)%1280),y:302+(i%2)*160,vx:i%2?-1:1,vy:0,vehicle:['bus','taxi','scooter','sedan'][i]});presentationHuman(150+ease*500,575,'#7bc3a6','right',Math.sin(u*24)*2,1.3,'#304e52',true);}else if(r===7){presentationBoat(220+ease*560,430,u);presentationHuman(250+ease*560,408,'#7bc3a6','right',0,1.3,'#304e52',true);}else {presentationHuman(220+ease*570,440,'#7bc3a6','right',Math.sin(u*28)*2,1.3,'#304e52',true);if(r===6){rect(840,400,25,42,'#a1cfcc');rect(845,390,15,10,'#c6dac6')}if(r===5){for(let i=0;i<7;i++)rect(i*180,500-i%2*15,120,8,'#cab58b')}if(r===8){for(let i=0;i<4;i++)rect(950+i*45,320+ease*120,24,24,'#7f8e85')}}
 const fade=u<.13?1-u/.13:u>.9?(u-.9)/.1:0;if(fade>0)rect(0,180,1280,445,`rgba(13,32,42,${fade*.7})`);
}
function presentationEnding(s){const t=Math.min(s.age,s.duration),lift=clamp((t-2.5)/2,0,1);
 rect(0,0,1280,720,'#243d43');rect(80,65,1120,525,'#8c6c52');for(let x=140;x<1200;x+=180){rect(x,100,100,200,'#284956');rect(x+7,110,86,80,'#567d80');rect(x+7,201,86,88,'#335666')}
 for(let x of [280,940]){rect(x,45,5,62,'#dbc18c');rect(x-18,100,42,50,'#c77652');rect(x-12,112,30,24,'#f1ca7b')}
 rect(390,460,510,30,'#c59d6e');rect(415,490,25,120,'#6c5448');rect(850,490,25,120,'#6c5448');
 presentationHuman(645,440,'#7bc3a6','down',0,3,'#304e52',true);
 rect(390,460,510,30,'#c59d6e');circle(520,460,35,'#dfdcc2');circle(520,458,25,'#b78757');rect(496,449,45,5,'#dfb774');circle(780,460,27,'#ddd6b4');circle(780,460,19,'#9b7951');
 // The raised bottle finishes at the traveller's mouth and remains there.
 ctx.save();ctx.translate(705-30*lift,433-119*lift);ctx.rotate(-lift*2.45);rect(-9,-34,18,40,'#aebf9a');rect(-5,-46,10,15,'#c5d4ad');rect(-8,-21,16,16,'#e4d4a5');ctx.restore();
 rect(702-30*lift,433-119*lift,15,11,'#dfb88e');
 if(lift>.95){const lipX=705-30*lift+46*Math.sin(-2.45*lift),lipY=433-119*lift-46*Math.cos(-2.45*lift);
 for(let y=lipY;y<358;y+=3)rect(lipX+Math.sin(t*14+y),y,4,4,'#d4f3ec');
 for(let i=0;i<6;i++){const f=(t*2+i/6)%1;rect(lipX+(i%2?1:-1)*f*20,356-14*Math.sin(f*Math.PI)+f*10,3,4,'#c8ede8');}}
 text('環島的最後一晚',90,650,22,'#d9c69d');
 if(t>4.5){text('感謝遊玩',800,230,60,'#ffe1a0');text('山海與街角，下次再見。',805,275,21,'#e2d5b0')}
 else text(t<2.5?'熱騰騰的晚餐，為旅程畫下句點。':'舉杯，敬這一趟環島。',360,600,26,'#f3dfb2');
}
function presentationMap(t){rect(0,0,1280,720,'#173e4e');for(let y=70;y<720;y+=65)for(let x=0;x<1280;x+=110)rect(x+(t*8)%110,y+Math.sin(t+x*.02)*4,48,3,'#739e9b25');
 const coast=[[730,120],[790,165],[775,235],[735,310],[690,385],[645,470],[585,560],[535,590],[505,550],[515,475],[550,390],[595,300],[640,230],[680,165]];
 ctx.beginPath();ctx.moveTo(...coast[0]);for(const p of coast.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fillStyle='#648b76';ctx.fill();for(let i=0;i<9;i++)rect(690-i*18,210+i*32,20,40,'#477461');
 const route=[...coast,coast[0]],part=(t*.45)%coast.length,i=Math.floor(part),f=part-i,a=route[i],b=route[i+1];circle(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,7,'#ed9c74');rect(365,405,24,18,'#7a957c');rect(395,445,17,14,'#7a957c');rect(250,255,26,21,'#7a957c')}
render=function(time){const dt=presentation.lastTime===null?0:Math.max(0,time-presentation.lastTime);presentation.lastTime=time;presentationStep(dt);
 presentation.wasMoving=!!(keys[binding.up]||keys[binding.down]||keys[binding.left]||keys[binding.right]);
 if(state==='menu'){presentationMap(presentation.time);return}
 const scene=presentation.scene;
 if(scene?.active&&state==='transition'){if(scene.kind==='entrance'||(scene.kind==='wipe'&&scene.loaded&&(wave===0||boss)))drawEntranceBackdrop(time);else if(scene.kind!=='wipe'||scene.loaded)backdrop(time);if(scene.kind==='sunrise-view')showSunrise(scene.age/scene.duration);else if(scene.kind==='descent')presentationDescent(scene);else if(scene.kind==='wipe')drawSceneWipe(scene);else presentationEntrance(scene);drawFeedbackCaption();return}
 presentationPreviousRender(time);
 if(scene?.kind==='ending'&&state==='win'){presentationEnding(scene);return}
 if(scene?.active&&state==='transition'){if(scene.kind==='sunrise-view')showSunrise(scene.age/scene.duration);else if(scene.kind==='descent')presentationDescent(scene);else presentationEntrance(scene);drawFeedbackCaption();return}
 if(!player||['settings','bind'].includes(state))return;
 // journey.js adds legacy colour accents; redraw actors to keep one coherent sprite.
 for(const e of enemies)drawPresentationActor(e);
 if(boss&&region===2)presentationBoss(region,boss);
 for(const p of presentation.motes){const k=p.age/p.life;for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;rect(p.x+Math.cos(a)*(8+k*26),p.y+Math.sin(a)*(8+k*26),p.death?5:3,p.death?5:3,p.money?'#efcf6c':p.death?'#d8c28a':'#f1e8be')}}
 drawReleaseFeedback(time);
 if(region===0&&boss&&state==='play'&&environment>0)rect(0,165,1280,480,'rgba(135,159,166,'+Math.pow(environment,1.5)+')');
 if(boss?.defenseTime>0)text(boss.defenseMessage,boss.x-30,boss.y-85,18,'#efda9f');
};

function presentationDescent(s){const u=clamp(s.age/s.duration,0,1);rect(0,0,1280,720,'#658d94');for(let i=0;i<6;i++){ctx.fillStyle=i%2?'#345e61':'#477777';ctx.beginPath();ctx.moveTo(i*250-150,560);ctx.lineTo(i*250+70,250+i%2*60);ctx.lineTo(i*250+330,560);ctx.fill();}for(let i=0;i<6;i++)rect(i*240+(s.age*14)%120,340+i%2*70,270,35,'#d9e5d9bb');const x=920-u*650,y=410+u*150;rect(x-150,y+25,340,8,'#c6b48e');for(let i=0;i<3;i++){rect(x-i*85,y-14,75,38,'#af6a53');for(let j=0;j<3;j++)rect(x-i*85+7+j*22,y-9,14,13,'#e4d5ab');circle(x-i*85+12,y+25,7,'#253f46');circle(x-i*85+61,y+25,7,'#253f46');}text('日出之後，帶著山上的光下山。',320,120,30,'#fff0c9');text('下一站：台南安平',485,620,24,'#fff0c9');}

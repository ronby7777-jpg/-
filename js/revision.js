'use strict';
let choiceReadyAt=0;
function showStageClear(next){state='stageclear';keys={};ui(`<small>${D.regions[region][0]} · ${boss?'強敵擊破':'第 '+(wave+1)+' 波'}</small><h1>通關了！</h1><p>稍作休息，選擇下一段旅程的強化。</p>`);const ready=performance.now()+650;button('用滑鼠選擇強化 →',()=>{if(performance.now()>=ready)choose(next)});}
function loadWipeScene(s){if(s.loaded)return;s.loaded=true;saveWaveStart();presentationPreviousEnter();presentation.location=region;presentation.motes=[];presentation.scene=s;state='transition';ui('');if(region===1&&!boss)makeStreetTraffic();}
function beginSceneWipe(){player.slingHold=null;const image=document.createElement('canvas');image.width=1280;image.height=720;image.getContext('2d').drawImage(canvas,0,0);presentationRestorePanel();presentation.scene={kind:'wipe',age:0,duration:1.6,active:true,loaded:false,image};state='transition';keys={};ui('');}
function drawSceneWipe(s){if(!s.loaded)ctx.drawImage(s.image,0,0);const reveal=s.age>=.85;const p=reveal?clamp((s.age-.85)/.65,0,1):clamp(s.age/.65,0,1);const edge=reveal?p*1480-180:p*1480;for(let x=0;x<1280;x+=4){const alpha=reveal?clamp((x-edge)/160,0,1):clamp((edge-x)/160,0,1);if(alpha)rect(x,0,4,720,`rgba(8,12,23,${alpha})`);}if(s.age>=.65&&s.age<.85)rect(0,0,1280,720,'#080c17');}
function finishSceneWipe(){const s=presentation.scene;if(!s)return;loadWipeScene(s);s.active=false;presentation.scene=null;presentationRestorePanel();ui(`<small>第 ${region+1} 站 / 10</small><h1>${D.regions[region][0]}</h1><p>${boss?D.regions[region][1]:'第 '+(wave+1)+' 波'}${region===1&&!boss?' · 多向車流，留意路口與機車':''}</p>`);button('出發',()=>{presentation.scene=null;state='play';keys={};ui('')});}
// Independent intersection flows; taxis turn and scooters weave.
function makeStreetTraffic(){regional.traffic=[];for(let x=330;x<WORLD.routeLengths[1]+500;x+=650)for(const direction of [-1,1])regional.traffic.push({x:x+direction*30,direction,t:rand(.2,1.4),axis:'v'});regional.traffic.push({x:0,axis:'h',direction:1,t:.3},{x:0,axis:'h',direction:-1,t:.9});}
const revisionEnter=enter;
enter=function(){revisionEnter();if(typeof presentation==='undefined'&&region===1&&!boss)makeStreetTraffic();};
northTraffic=function(dt){for(const lane of regional.traffic){if(lane.axis==='v'&&(lane.x<-80||lane.x>1360))continue;lane.t-=dt;if(lane.t>0)continue;lane.t=lane.axis==='v'?rand(1.6,2.7):rand(.7,1.2);const kind=pick(['sedan','sedan','taxi','bus','scooter','scooter']),vertical=lane.axis==='v',direction=lane.direction,speed=kind==='scooter'?rand(270,340):kind==='bus'?rand(125,165):rand(185,255);const x=vertical?lane.x:direction>0?-70:1350,y=vertical?(direction>0?130:680):(direction>0?365:435);shots.push({x,y,vx:vertical?0:direction*speed,vy:vertical?direction*speed:0,team:1,r:kind==='scooter'?10:kind==='bus'?24:18,life:12,hit:new Set(),car:true,carVertical:vertical,vehicle:kind,turn:kind==='taxi'&&vertical&&Math.random()<.5,cruise:speed,seed:rand(0,6),age:0});}}
const revisionProjectiles=updateProjectiles;
updateProjectiles=function(dt){for(const s of shots)if(s.car&&!s.crashed){s.age+=dt;s.bump=Math.max(0,(s.bump||0)-dt);if(s.turn&&Math.abs(s.y-400)<s.cruise*dt+8){s.turn=false;s.vx=(Math.random()<.5?-1:1)*s.cruise;s.vy=0;s.carVertical=false;}if(s.vehicle==='scooter'){if(s.carVertical)s.vx=Math.sin(s.age*4+s.seed)*35;else s.vy=Math.sin(s.age*4+s.seed)*25;}}resolveTrafficCrashes();revisionProjectiles(dt);};
const revisionBackdrop=backdrop;
backdrop=function(t){revisionBackdrop(t);if(region!==1||boss)return;rect(40,180,1200,445,'#334151');for(let y of [185,538]){rect(40,y,1200,82,'#7c8586');for(let row=0;row<3;row++){for(let x=40-((world.route?.offset||0)+row*24)%48;x<1240;x+=48)if(x>=40)rect(x,y+row*26,1,26,'#646e71');rect(40,y+row*26,1200,1,'#939b98');}rect(40,y+(y===185?78:0),1200,5,'#d9c19c');}for(let x=330-(world.route?.offset||0);x<1300;x+=650){if(x<-100)continue;rect(x-75,180,150,445,'#334151');for(let y of [190,226,549,585])rect(x-2,y,4,22,'#e9c866');for(let side of [-1,1])for(let j=0;j<7;j++)rect(x-66+j*19,side<0?275:510,11,20,'#cbd1c6');for(let y of [252,546]){rect(x+82,y-30,5,34,'#172333');rect(x+77,y-45,15,24,'#172333');circle(x+84,y-38,4,'#e9a852');}}for(let x=50-(world.route?.offset||0)%65;x<1210;x+=65){const center=((x+(world.route?.offset||0)-330+325)%650+650)%650-325;if(x>=40&&Math.abs(center+16)>96)rect(x,399,32,3,'#dfc478');}text('信義街區 · 注意轉彎計程車與穿梭機車',410,222,17,'#fff0c5');};
const checkpointKey='taiwan-trip-wave-v1';
function saveWaveStart(){
 if(mode==='practice'||new URLSearchParams(location.search).has('debug'))return;
 const {hp,max,weapon,skill,buffs,dash,skillcd}=player;
 try{localStorage.setItem(checkpointKey,JSON.stringify({mode,region,wave,total,hp,max,weapon,skill,buffs,dash,skillcd}));}catch{}
}
function readWaveStart(){
 try{const s=JSON.parse(localStorage.getItem(checkpointKey));
 if(!s||!['story','endless'].includes(s.mode)||!Number.isInteger(s.region)||!D.regions[s.region]||!Number.isInteger(s.wave)||s.wave<0||s.wave>D.regions[s.region][3]||!Array.isArray(s.buffs)||!s.buffs.every(x=>Number.isInteger(x)&&D.buffs[x])||!Number.isInteger(s.weapon)||!D.weapons[s.weapon]||!Number.isInteger(s.skill)||(s.skill!==-1&&!D.skills[s.skill])||!Number.isInteger(s.total)||s.total<0||![s.hp,s.max,s.dash,s.skillcd].every(Number.isFinite)||s.hp<=0||s.hp>s.max||s.max>14)return null;
 return s;}catch{return null;}
}
const checkpointMenu=menu;
menu=function(){checkpointMenu();const s=readWaveStart();if(!s)return;
 button('接續上次旅程 · '+D.regions[s.region][0],()=>{
 start(s.mode);region=s.region;wave=s.wave;total=s.total;
 for(const k of ['hp','max','weapon','skill','buffs','dash','skillcd'])player[k]=s[k];
 enter();});};
function clearWaveStart(){if(mode!=='practice'&&!new URLSearchParams(location.search).has('debug'))try{localStorage.removeItem(checkpointKey)}catch{}}
function practiceMenu(){
 state='practice-menu';ui('<h1>縣市練習</h1><p>選擇縣市，從第一波或頭目戰開始。</p><div class="practice-grid"></div>');
 const grid=panel.querySelector('.practice-grid');
 D.regions.forEach(([name,bossName],i)=>{
  const row=document.createElement('div');grid.append(row);
  const launch=w=>practiceSetup(i,w);
  row.append(button(name,()=>launch(0)));
  if(bossName)row.append(button('頭目',()=>launch(D.regions[i][3])));
 });
 button('返回',menu);
}
function resolveTrafficCrashes(){
 const cars=shots.filter(s=>s.car&&s.life>0&&!s.crashed&&!(s.bump>0));
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
  const a=cars[i],b=cars[j];if(a.crashed||b.crashed||a.bump>0||b.bump>0)continue;
  const bounds=s=>{const length=s.vehicle==='bus'?39:s.vehicle==='scooter'?20:28,width=s.vehicle==='scooter'?8:16;return s.carVertical?[width,length]:[length,width]};
  const [ax,ay]=bounds(a),[bx,by]=bounds(b);
  if(Math.abs(a.x-b.x)>=ax+bx||Math.abs(a.y-b.y)>=ay+by)continue;
  const mass={scooter:1,sedan:4,taxi:4,bus:12};const ma=mass[a.vehicle]||4,mb=mass[b.vehicle]||4;feedback.events.push({kind:'crash',x:(a.x+b.x)/2,y:(a.y+b.y)/2,t:.45,max:.45});const angle=Math.atan2(a.y-b.y,a.x-b.x)+rand(-.45,.45);
  [a,b].forEach((s,k)=>{const dir=angle+k*Math.PI;const ratio=k?ma/mb:mb/ma;if(ratio<.7){s.bump=.55;s.x+=Math.cos(dir)*6;s.y+=Math.sin(dir)*6;return;}const impulse=230*Math.sqrt(Math.min(4,ratio));s.crashed=true;s.spin=rand(4,8)*(k?-1:1);s.vx=Math.cos(dir)*impulse;s.vy=Math.sin(dir)*impulse;s.life=1;});
 }
}

function practiceSetup(city,stage){
 state='practice-menu';
 const title=D.regions[city][0]+' · '+(stage===0?'第一波':'頭目戰');
 ui('<h2>'+title+'</h2>');
 function launch(weapon,skill,buffs,skipRewards){
  start('practice');region=city;wave=stage;
  player.weapon=weapon;player.skill=skill;player.buffs=buffs.filter(id=>id!==0);
  if(buffs.includes(0)){player.max+=2;player.hp+=2;}
  player.skipPracticeRewards=skipRewards;
  enter();presentationSkip();panel.querySelector('button').click();
 }
 button('無強化直接開始',()=>launch(0,-1,[],true));
 button('自選強化',()=>{
  ui('<h2>'+title+'</h2><div class="practice-kit"></div>');
  const kit=panel.querySelector('.practice-kit');
  function select(label,options){
   const row=document.createElement('label'),field=document.createElement('select');
   row.append(label,field);for(const [id,name] of options)field.add(new Option(name,id));
   kit.append(row);return field;
  }
  const weapon=select('武器',D.weapons.map((name,id)=>[id,name]));
  const skill=select('技能',[[-1,'無技能'],...D.skills.map((name,id)=>[id,name])]);
  const list=document.createElement('fieldset');kit.append(list);
  const legend=document.createElement('legend');legend.textContent='增益（可複選）';list.append(legend);
  function check(parent,name){const row=document.createElement('label'),box=document.createElement('input');box.type='checkbox';row.append(box,name);parent.append(row);return box;}
  const buffs=D.buffs.map(name=>check(list,name));
  const skip=check(kit,'通關後直接進入下一波，略過強化');
  button('開始練習',()=>launch(+weapon.value,+skill.value,buffs.flatMap((b,i)=>b.checked?[i]:[]),skip.checked));
  button('返回',()=>practiceSetup(city,stage));
 });
 button('返回關卡選擇',practiceMenu);
}
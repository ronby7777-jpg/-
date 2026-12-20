'use strict';
/* Remaining regions: attacks carry their own warning geometry and timers. */
const journey = {effects:[], cats:[], syrup:[], clouds:[], burn:[], travel:0, chili:0, train:null, trainCars:[], sunset:null, cannons:[], elapsed:0};
const earlierEnter=enter, earlierUpdate=update, earlierEnemy=enemy,
 earlierBoss=bossAction, earlierBackdrop=backdrop, earlierRender=render,
 earlierDamage=damage, earlierShoot=shoot, earlierSkill=skill;

function elevation(x,y){return region===3 && !boss && x>800 && y<420 ? 1 : 0}
function angleTo(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}
function advance(e,target,speed,dt){const n=dist(e,target)||1;e.x=clamp(e.x+(target.x-e.x)/n*speed*dt,60,1220);e.y=clamp(e.y+(target.y-e.y)/n*speed*dt,200,605)}
function enemyDamage(source){return source===boss&&region===4&&boss.hot>0?4:2}
function aimBurst(e,count,spread,speed=240){const a=angleTo(e,player);for(let i=0;i<count;i++){const b=a+(count===1?0:(i/(count-1)-.5)*spread);shoot(e.x,e.y,Math.cos(b),Math.sin(b),1,{vx:Math.cos(b)*speed,vy:Math.sin(b)*speed,damage:enemyDamage(e.owner||e)})}}
function telegraph(shape,delay,onHit,life=.22){if(delay>0)SOUND.warn();journey.effects.push(Object.assign(shape,{wait:delay,life,onHit,done:false}))}
function insideShape(p,s,pad=0){
 if(s.shape==='sector'){let a=Math.atan2(p.y-s.y,p.x-s.x)-s.angle;a=Math.atan2(Math.sin(a),Math.cos(a));return dist(p,s)<=s.r+pad&&Math.abs(a)<=s.arc/2}
 if(s.shape==='line'){const dx=s.ex-s.x,dy=s.ey-s.y,n=dx*dx+dy*dy;const t=clamp(((p.x-s.x)*dx+(p.y-s.y)*dy)/(n||1),0,1);return Math.hypot(p.x-s.x-dx*t,p.y-s.y-dy*t)<=s.width/2+pad}
 if(s.shape==='rect')return p.x>=s.x-pad&&p.x<=s.x+s.w+pad&&p.y>=s.y-pad&&p.y<=s.y+s.h+pad;
 return dist(p,s)<=s.r+pad;
}
function blast(x,y,r,delay=1.4,opts={}){const shape={x,y,r,shape:'circle',...opts};telegraph(shape,delay,()=>{if(insideShape(player,shape))hurt(opts.damage||2);if(opts.friendlyFire)for(const e of enemies)if(insideShape(e,shape))e.hp-=1})}
function slash(e,r,arc,delay=.7,opts={}){e.attackLock=delay+.22;e.attackFacing=angleTo(e,player);const s={shape:'sector',owner:e,x:e.x,y:e.y,r,angle:angleTo(e,player),arc,...opts};telegraph(s,delay,()=>{if(e.hp<=0)return;if(insideShape(player,s)){const old=player.hp;hurt(opts.damage||enemyDamage(e));if(opts.burn&&player.hp<old)journey.burn.push({t:1})}},opts.burn?.45:.22)}
function lunge(e,delay=.7,damage=2){e.attackLock=delay+.22;e.attackFacing=angleTo(e,player);const target={x:player.x,y:player.y};const shape={shape:'line',owner:e,x:e.x,y:e.y,ex:target.x,ey:target.y,width:e.r*2};telegraph(shape,delay,()=>{if(e.hp<=0)return;if(e.kind==='lion'){e.leap={x:e.x,y:e.y,ex:clamp(target.x,65,1215),ey:clamp(target.y,205,600),elapsed:0,duration:.38,damage,hit:false};return;}if(insideShape(player,shape))hurt(damage);e.pounce={x:e.x,y:e.y,at:clock};e.x=clamp(target.x,65,1215);e.y=clamp(target.y,205,600)})}
function circleVolley(e,n=12){for(let i=0;i<n;i++){const a=i*Math.PI*2/n;shoot(e.x,e.y,Math.cos(a),Math.sin(a),1)}}

enter=function(){earlierEnter();Object.assign(journey,{effects:[],cats:[],syrup:[],clouds:[],burn:[],travel:0,chili:0,train:null,trainCars:[],sunset:null,cannons:[],elapsed:0});player.speedScale=1;
 if(region===3&&!boss)journey.cats=[{x:90,y:310,r:15,hp:1,t:4}];
 if(region===6){player.x=80;player.water=2;journey.syrup=Array.from({length:5},(_,i)=>({x:240+i*200,y:rand(250,570),r:35}));journey.clouds=Array.from({length:5},(_,i)=>({x:i*280,y:290+i%2*230,r:95}));if(Math.random()<.05)enemies.push({x:1200,y:400,r:16,hp:Infinity,kind:'dutch',managedAI:true,stun:0,t:1});}
 if(boss&&region===3)createTrain();
 if(boss&&region===4)boss.hot=0;
 if(boss&&region===7)boss.escape=null;
 if(boss&&region===9)boss.boost=0;
};
enemy=function(){earlierEnemy();const e=enemies[enemies.length-1];if(region>=3)e.managedAI=true;if(region===3){e.kind=Math.random()<.5?'police-gun':'police-baton'}
 if(region===4){e.kind=['pistol','rifle','shotgun','machete','grenade'][e.type];e.hp=Math.max(1,(e.type===3?3:2)-(has(12)?1:0))}
 if(region===5){e.kind=Math.random()<.1?'turkey':'mosquito';e.hp=Math.max(1,(e.kind==='turkey'?2:e.type+1)-(has(12)?1:0));e.r=e.kind==='turkey'?18:8+e.type*5;e.retreat=0}
 if(region===7)e.kind='iron';
 if(region===8)e.kind='lotus';
 if(region===9)e.kind=Math.random()<.6?'lion':'cannon-lion';
};
shoot=function(x,y,dx,dy,team=0,opts={}){earlierShoot(x,y,dx,dy,team,{height:elevation(x,y),...opts})};
damage=function(e,n=1,kind='melee'){if(region===6)return;if(e.neutral){if(has(2)||e.hp<=0)return;e.hp=0;const count=Math.floor(rand(5,9));for(let i=0;i<count;i++)enemy();return}earlierDamage(e.owner||e,n*(journey.chili>0?1.5:1),kind)};
skill=function(){if(player.skill===1&&region===3&&player.skillcd<=0){enemies=enemies.filter(e=>!e.kind?.startsWith('police'));player.skill=-1;return}earlierSkill()};

function southernEnemies(dt){for(const e of enemies){if(e.hp<=0||e.stun>0||e.queueTime>0)continue;e.t-=dt;
 switch(e.kind){
 case 'police-gun':if(dist(e,player)>220)advance(e,player,65,dt);if(e.t<=0){aimBurst(e,1,0);e.t=2}break;
 case 'police-baton':advance(e,player,80,dt);if(e.t<=0&&dist(e,player)<95){slash(e,75,Math.PI*.75);e.t=1.8}break;
 case 'pistol':case 'rifle':if(dist(e,player)>270)advance(e,player,65,dt);if(e.t<=0){aimBurst(e,e.kind==='rifle'?3:1,.14);e.t=e.kind==='rifle'?1.6:1.1}break;
 case 'shotgun':if(dist(e,player)>250)advance(e,player,55,dt);if(e.t<=0){slash(e,290,75*Math.PI/180,.9);e.t=2.6}break;
 case 'machete':advance(e,player,95,dt);if(e.t<=0&&dist(e,player)<95){slash(e,80,1.4,.6);e.t=1.4}break;
 case 'grenade':if(e.t<=0){blast(player.x,player.y,65,1.5,{friendlyFire:true});e.t=3}break;
 case 'mosquito':if(e.retreat>0){e.retreat-=dt;const n=dist(e,player)||1;e.x=clamp(e.x+(e.x-player.x)/n*90*dt,60,1220);e.y=clamp(e.y+(e.y-player.y)/n*90*dt,200,605)}else{advance(e,player,145-e.type*30,dt);if(dist(e,player)<26){hurt();e.retreat=1.4}}break;
 case 'turkey':advance(e,player,50,dt);if(e.t<=0){slash(e,200,50*Math.PI/180,1,{burn:true});e.t=3.3}break;
 case 'iron':advance(e,player,32,dt);if(dist(e,player)<e.r+12)hurt();break;
 case 'lotus':advance(e,player,60,dt);if(e.t<=0){if(Math.random()<.5)slash(e,110,.7,.9);else blast(e.x,e.y,95,1.2);e.t=2.7}break;
 case 'lion':if(e.leap){const l=e.leap,ax=e.x,ay=e.y;l.elapsed=Math.min(l.duration,l.elapsed+dt);const f=l.elapsed/l.duration;e.x=l.x+(l.ex-l.x)*f;e.y=l.y+(l.ey-l.y)*f;if(!l.hit&&segmentDistance(player.x,player.y,ax,ay,e.x,e.y)<e.r+12){hurt(l.damage);l.hit=true;}if(f>=1)e.leap=null;break;}if(e.t<=0){lunge(e,.8);e.t=2.1}break;
 case 'cannon-lion':if(e.t<=0){blast(player.x,player.y,55,1.5);e.t=2.5}break;
 case 'dutch':advance(e,player,105,dt);if(dist(e,player)<38&&e.t<=0){slash(e,55,1.4,.6);e.t=1.5}break;
 }
}}

function railPoint(t){t=((t%1)+1)%1;const x=110,y=230,w=1060,h=350,length=2*(w+h),s=t*length;if(s<w)return{x:x+s,y};if(s<w+h)return{x:x+w,y:y+s-w};if(s<2*w+h)return{x:x+w-(s-w-h),y:y+h};return{x,y:y+h-(s-2*w-h)}}
const TRAIN_OUTER=[{x:110,y:230},{x:1170,y:230},{x:1170,y:580},{x:110,y:580},{x:110,y:230}];
const TRAIN_INNER=[{x:110,y:230},{x:400,y:380},{x:880,y:380},{x:1170,y:230},{x:1170,y:580},{x:880,y:480},{x:400,y:480},{x:110,y:580},{x:110,y:230}];
function createTrain(){
 boss.x=110;boss.y=230;boss.r=30;
 const count=52,spacing=2820/count;
 const trail=Array.from({length:720},(_,i)=>railPoint(-i*5/2820));
 journey.train={route:TRAIN_OUTER,segment:1,trail,pending:false,warning:0,inner:false,spacing};
 journey.trainCars=Array.from({length:count-1},()=>({x:0,y:0,r:28,owner:boss,kind:'train-car',get hp(){return this.owner.hp}}));
 positionTrainCars();
}
function journeyCombatTargets(){return region===3&&boss?journey.trainCars:[]}
function trailPoint(distance){const trail=journey.train.trail;for(let i=1;i<trail.length;i++){const d=dist(trail[i-1],trail[i]);if(distance<=d){const f=distance/(d||1);return{x:trail[i-1].x+(trail[i].x-trail[i-1].x)*f,y:trail[i-1].y+(trail[i].y-trail[i-1].y)*f}}distance-=d}return trail[trail.length-1]}
function positionTrainCars(){if(!journey.train)return;journey.trainCars.forEach((car,i)=>Object.assign(car,trailPoint((i+1)*journey.train.spacing)))}
function updateTrain(dt){
 const train=journey.train;if(!train)return;
 if(train.warning>0){train.warning=Math.max(0,train.warning-dt);return}
 let step=145*dt;
 while(step>0){const dest=train.route[train.segment],distance=dist(boss,dest),move=Math.min(step,distance);if(distance>0){boss.x+=(dest.x-boss.x)/distance*move;boss.y+=(dest.y-boss.y)/distance*move}step-=move;
 if(distance<=move+.00001){train.segment++;if(train.segment>=train.route.length){train.segment=1;if(train.pending){train.pending=false;train.inner=true;train.route=TRAIN_INNER;train.warning=1.5;for(let i=1;i<TRAIN_INNER.length;i++){const a=TRAIN_INNER[i-1],b=TRAIN_INNER[i];telegraph({shape:'line',x:a.x,y:a.y,ex:b.x,ey:b.y,width:70},1.5,()=>{},.4)}step=0}else{train.inner=false;train.route=TRAIN_OUTER}}}else break;
 }
 if(dist(boss,train.trail[0])>=2){train.trail.unshift({x:boss.x,y:boss.y});let length=0,cut=train.trail.length;for(let i=1;i<train.trail.length;i++){length+=dist(train.trail[i-1],train.trail[i]);if(length>3400){cut=i+1;break}}train.trail.length=cut}
 positionTrainCars();if([boss,...journey.trainCars].some(e=>dist(e,player)<e.r+10))hurt();
}
function startSunGrid(variant){
 const diagonal=variant===1,coarse=variant===2,gap=coarse?240:140,width=coarse?32:16,offsetX=rand(0,gap),offsetY=rand(0,gap);
 journey.sunGrid=variant;
 // Lines are clipped by Canvas; the same line segments drive collision.
 for(let x=-500+offsetX;x<1600;x+=gap){const s=diagonal?{shape:'line',x,y:180,ex:x+445,ey:625,width}:{shape:'rect',x,y:180,w:width,h:445};telegraph(s,1.7,()=>{if(insideShape(player,s))hurt()})}
 for(let y=180+offsetY;y<625;y+=gap){const s={shape:'rect',x:40,y,w:1200,h:width};telegraph(s,1.7,()=>{if(insideShape(player,s))hurt()})}
}
function startSunClouds(){
 // One reachable refuge starts near the player. The warning and live zones share positions.
 const zones=[];
 const count=Math.floor(rand(3,6));
 for(let i=0;i<count;i++){
  const r=rand(50,82);
  zones.push({lobes:Math.floor(rand(3,7)),phase:rand(0,Math.PI*2),stretch:rand(.75,1.25),x:i?rand(145,1135):clamp(player.x,145,1135),y:i?rand(285,520):clamp(player.y,285,520),r,vx:pick([-1,1])*rand(18,40),vy:pick([-1,1])*rand(12,28)});
 }
 journey.sunset={warn:3,time:7,zones};
}
function sunrise(dt){
 boss.solarTimer=(boss.solarTimer??2)-dt;
 if(boss.solarTimer<=0){
  boss.solarTimer=rand(1.5,2.3);
  const center=rand(.4,Math.PI-.4);
  for(let i=-3;i<=3;i++){
   const angle=clamp(center+i*.13,.1,Math.PI-.1);
   shoot(640,60,Math.cos(angle),Math.sin(angle),1,{solar:true,r:5,vx:Math.cos(angle)*205,vy:Math.sin(angle)*205});
  }
 }
 if(clock>=120){complete();return}boss.t-=dt;
 if(boss.t<=0&&!journey.sunset&&!journey.effects.some(h=>h.wait>0||!h.done)){
  const clouds=boss.phase++%2;boss.t=clouds?11:4.5;
  if(clouds)startSunClouds();else startSunGrid(Math.floor(rand(0,3)));
 }
 const cloud=journey.sunset;
 if(cloud){cloud.warn-=dt;if(cloud.warn<=0){cloud.time-=dt;for(const z of cloud.zones){z.x+=z.vx*dt;z.y+=z.vy*dt;if(z.x<145||z.x>1135){z.x=clamp(z.x,145,1135);z.vx*=-1}if(z.y<285||z.y>520){z.y=clamp(z.y,285,520);z.vy*=-1}}if(!cloud.zones.some(z=>inCloudOpening(z,player)))hurt();if(cloud.time<=0){journey.sunset=null;boss.t=Math.max(boss.t,1)}}}
}
function teleportKick(){const actor=boss;const side=player.x<640?1:-1;const landing={x:clamp(player.x+side*58,70,1210),y:clamp(player.y,210,590)};const shape={shape:'circle',x:player.x,y:player.y,r:45};actor.actionLock=.65;telegraph({...shape,label:'踢擊'},.55,()=>{if(actor!==boss||actor.hp<=0)return;actor.x=landing.x;actor.y=landing.y;actor.grin=.6;if(insideShape(player,shape))hurt(enemyDamage(actor))})}
function tsunamiWarning(){
 const travel=Math.max(0,player.x-D.combat.tsunamiRefugeX)/playerMoveSpeed();
 const wait=Math.max(D.combat.tsunamiMinimumWarning,travel+D.combat.tsunamiReactionTime);
 const shape={shape:'rect',x:250,y:B.t,w:B.r-250,h:B.b-B.t,tsunami:true};
 telegraph(shape,wait,()=>{if(insideShape(player,shape))hurt();},1);
 // Leave a recovery window before another targeted water attack.
 boss.t=Math.max(boss.t,wait+1.2);return wait;
}
function startRiverEscape(side=Math.floor(rand(0,4))){
 const x=clamp(boss.x,100,1180),y=clamp(boss.y,240,565);
 const destinations=[{x:1180,y},{x:100,y},{x,y:565},{x,y:240}];
 const destination=destinations[side];boss.escape={...destination,side,t:1.5,duration:1.5,from:{x:boss.x,y:boss.y}};
 telegraph({shape:'circle',...destination,r:55,label:['從右側出現','從左側出現','從下方出現','從上方出現'][side]},1.5,()=>{});
}
bossAction=function(dt){if(!boss||region<3)return earlierBoss(dt);if(region===5){sunrise(dt);return}boss.stun=Math.max(0,boss.stun-dt);if(boss.stun)return;boss.glow=Math.max(0,(boss.glow||0)-dt);boss.t-=dt;
 if(region===3){updateTrain(dt);boss.volleyIn=(boss.volleyIn??2)-dt;if(boss.volleyIn<=0){aimBurst(pick(journey.trainCars),3,.8,200);boss.volleyIn=2.6;}if(boss.t<=0){boss.t=3;const phase=boss.phase++%3;if(phase===0)for(let i=0;i<4;i++)aimBurst(pick(journey.trainCars),3,.8,200);if(phase===1)for(let i=0;i<2;i++){enemy();const e=enemies[enemies.length-1],car=pick(journey.trainCars);e.x=car.x;e.y=car.y}if(phase===2&&!journey.train.inner)journey.train.pending=true}return}
 if(region===4){boss.hot=Math.max(0,boss.hot-dt);boss.actionLock=Math.max(0,(boss.actionLock||0)-dt);boss.grin=Math.max(0,(boss.grin||0)-dt);if(!boss.actionLock)advance(boss,player,55,dt);if(boss.t<=0){boss.t=2.4;const phase=boss.phase++%6;if(phase===0)aimBurst(boss,9,1.4,300);if(phase===1){if(dist(boss,player)<150)slash(boss,120,1.8,.65);else aimBurst(boss,3,.2,230)}if(phase===2)teleportKick();if(phase===3){boss.actionLock=2;for(let i=0;i<Math.floor(rand(4,7));i++){const x=rand(80,1200),y=rand(230,590),actor=boss;const s={shape:'circle',x,y,r:42};telegraph(s,1.7,()=>{if(insideShape(player,s))hurt(enemyDamage(actor))})}}if(phase===4){boss.hot=10;boss.t=1.5}if(phase===5)aimBurst(boss,3,.3,330)}return}
 if(region===7){if(boss.flip){const f=boss.flip;f.time=Math.min(.8,f.time+dt);const u=f.time/.8;boss.x=f.x+(f.toX-f.x)*u;boss.y=f.y+(f.toY-f.y)*u;if(u>=1)boss.flip=null;}else if(boss.escape){boss.escape.t-=dt;if(boss.escape.t<=0){boss.x=boss.escape.x;boss.y=boss.escape.y;boss.escape=null}}else{riverWalk(boss,dt);if(dist(boss,player)<boss.r+12)hurt();}if(boss.t<=0){boss.t=3;const phase=boss.phase++%6;if(phase===0||phase===4)riverMoneyVolley(boss);if(phase===1)circleVolley(boss,16);if(phase===2){slash(boss,155,1.9,.6);boss.flagAt=clock;}if(phase===3){const a=angleTo(boss,player)+Math.PI;boss.flip={time:0,x:boss.x,y:boss.y,toX:clamp(boss.x+120*Math.cos(a),95,1185),toY:clamp(boss.y+120*Math.sin(a),230,570)};}if(phase===5)startRiverEscape();}return}
 if(region===8){boss.x=1160+Math.sin(clock*.65)*24;boss.waterClock=(boss.waterClock||0)-dt;if(boss.waterClock<=0){boss.waterClock=1.9;aimBurst(boss,7,1.35,215);}boss.y=clamp(boss.y+Math.sin(clock*.8)*65*dt,240,570);if(boss.t<=0){boss.t=2.4;const phase=boss.phase++%4;if(phase===0){for(let i=-2;i<=2;i++)shoot(boss.x,boss.y,-1,i*.12,1)}if(phase===1){boss.summonAt=clock;for(let i=0;i<5;i++)blast(rand(160,1040),rand(220,590),40,3,{summoned:true});}if(phase===2){tsunamiWarning();}if(phase===3)for(let i=0;i<4;i++)blast(rand(180,1150),rand(230,580),65,1.7+i*.2)}return}
 if(region===9){boss.boost=Math.max(0,boss.boost-dt);advance(boss,player,70*(boss.boost?1.3:1),dt);if(boss.t<=0){boss.t=2;const phase=boss.phase++%4;if(phase===0||phase===2)lunge(boss,.65,4);if(phase===1&&!journey.cannons.length)createCannons();if(phase===3){boss.boost=15;aimBurst(boss,1,0,280)}}}
};

function createCannons(){journey.cannons=[];for(let side=0;side<4;side++)for(let i=0;i<4;i++){const x=side<2?200+i*280:side===2?55:1225,y=side<2?(side===0?195:610):250+i*100;journey.cannons.push({x,y,side,inner:i===1||i===2,t:1+(side*4+i)*.32,rounds:3,age:0,exit:0})}}
function cannonSafeSpot(proposed){const threats=journey.effects.filter(h=>!h.done&&h.wait<2.5);for(let y=240;y<600;y+=60)for(let x=100;x<1220;x+=60){const p={x,y};if(dist(p,player)>260)continue;if(!insideShape(p,proposed,24)&&!threats.some(s=>insideShape(p,s,24)))return p}return null}
function updateEffects(dt){for(const e of [...enemies,...(boss?[boss]:[])])if(!(e.stun>0))e.attackLock=Math.max(0,(e.attackLock||0)-dt);for(const h of journey.effects){if(h.owner?.hp<=0){h.life=0;continue;}if(h.owner?.stun>0)continue;h.wait-=dt;if(h.wait<=0){if(!h.done){h.done=true;h.onHit()}h.life-=dt}}journey.effects=journey.effects.filter(h=>h.life>0);for(const b of journey.burn){b.t-=dt;if(b.t<=0){hurt(1,true);b.done=true}}journey.burn=journey.burn.filter(b=>!b.done);
 for(const c of journey.cannons){c.age+=dt;c.recoil=Math.max(0,(c.recoil||0)-dt);c.t-=dt;if(c.rounds&&c.t<=0){const x=c.inner?player.x:rand(90,1190),y=c.inner?player.y:rand(230,580);const proposed={shape:'circle',x,y,r:40};if(!cannonSafeSpot(proposed)){c.t=.3;continue}c.rounds--;c.t=3.8;c.targetX=x;c.targetY=y;c.recoil=.22;SOUND.cue('cannon');blast(x,y,40,1.8)}if(!c.rounds){c.exit+=dt}}journey.cannons=journey.cannons.filter(c=>c.exit<2.5);
}
update=function(dt){if(state!=='play')return;journey.elapsed+=dt;journey.chili=Math.max(0,journey.chili-dt);player.speedScale=journey.chili?1.2:1;
 if(region===6){updateAnpingClouds(dt);if(clock+dt>=90){loseInAnping();return;}}
 const startX=player.x;const oldEnvironment=environment;
 if(region>=3)southernEnemies(dt);
 if(region===3){for(const cat of journey.cats){cat.x+=dt*45;cat.t-=dt;if(cat.x>1250)cat.hp=0}journey.cats=journey.cats.filter(c=>c.hp>0);
 for(const s of shots)if(s.height<elevation(s.x,s.y))s.life=0;
 }
 // Pickups are resolved before generic healing, so sauce never restores HP.
 for(const f of foods)if(f.sauce&&dist(f,player)<27){journey.chili=3;f.life=0}foods=foods.filter(f=>f.life>0);
 earlierUpdate(dt);if(state!=='play')return;
 updateEffects(dt);if(state!=='play')return;
 if(region===4&&!boss&&Math.floor((journey.elapsed-dt)/9)!==Math.floor(journey.elapsed/9))foods.push({x:rand(100,1180),y:rand(230,580),life:12,sauce:true});
 if(region===6){const cloud=journey.clouds.some(c=>dist(c,player)<c.r);environment=cloud&&!player.wet?oldEnvironment+dt:0;if(environment>=4+(has(6)?1:0)){hurt();environment=0}if(state==="play"&&dist(player,world.maze.exit)<24)complete()}
};

function drawShape(s,color){ctx.fillStyle=color;ctx.strokeStyle=color;if(s.shape==='rect')rect(s.x,s.y,s.w,s.h,color);else if(s.shape==='sector'){ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.arc(s.x,s.y,s.r,s.angle-s.arc/2,s.angle+s.arc/2);ctx.closePath();ctx.fill()}else if(s.shape==='line'){ctx.lineWidth=s.width;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.ex,s.ey);ctx.stroke();ctx.lineWidth=1}else circle(s.x,s.y,s.r,color)}
backdrop=function(t){earlierBackdrop(t);
 if(region===3){if(boss){for(const path of [TRAIN_OUTER,TRAIN_INNER]){for(const width of [12,4]){ctx.strokeStyle=width===12?'#c4b591':'#384b49';ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(path[0].x,path[0].y);for(const p of path.slice(1))ctx.lineTo(p.x,p.y);ctx.stroke()}}ctx.lineWidth=1;for(const p of journey.trainCars){rect(p.x-25,p.y-20,50,40,'#52616b');circle(p.x-13,p.y+18,6,'#25313a');circle(p.x+13,p.y+18,6,'#25313a')}}for(const c of journey.cats){rect(c.x-14,c.y-9,28,18,'#d4b57f');rect(c.x-9,c.y-6,4,4,'#4c443c');rect(c.x+5,c.y-2,4,4,'#4c443c');text('石虎',c.x-15,c.y-20,13)}}
 if(region===5&&!boss){rect(40,350,1200,80,'#9b8870');text('阿里山山徑 · 第 '+(wave+1)+' 段',470,230,20)}
 if(region===6){drawAnpingMaze()}
};
function drawJourneyEffects(t){
 ctx.save();ctx.beginPath();ctx.rect(B.l,B.t,B.r-B.l,B.b-B.t);ctx.clip();for(const h of journey.effects){drawShape(h,h.wait>0?'#ffd17a66':'#f77d5cbb');if(h.burn){if(h.wait>0){ctx.strokeStyle='#ffbb50';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.arc(h.x,h.y,h.r,h.angle-h.arc/2,h.angle+h.arc/2);ctx.closePath();ctx.stroke();}
 else{for(let i=0;i<40;i++){const f=((i*17)%41+1)/42,a=h.angle+Math.sin(i*8+t*18)*h.arc*.48,r=h.r*Math.sqrt(f);pixelEllipse(h.x+r*Math.cos(a),h.y+r*Math.sin(a),12,6,i%3?'#ff922d':'#ffe184');}}}else if(h.tsunami&&h.wait<=0){const front=h.x+(h.w*(1-clamp((1-h.life)*4,0,1)));rect(front,h.y,1240-front,h.h,'#427f9dda');for(let yy=h.y;yy<h.y+h.h;yy+=16){const xx=front+Math.sin(yy*.06+t*12)*9;rect(xx,yy,20,15,'#b7e5df');rect(xx+22,yy,26,5,'#71bfce');}}else if(h.summoned&&h.wait>0){ctx.strokeStyle='#87d4d7';ctx.beginPath();ctx.moveTo(boss.x,boss.y-30);ctx.lineTo(h.x,h.y-75);ctx.stroke();rect(h.x-12,h.y-18-20*h.wait,23,20,'#77868a');}else if(h.wait>0&&!boss)text('!',h.x,h.y,18)}ctx.restore();
 const cloud=journey.sunset;if(cloud){rect(40,180,1200,445,cloud.warn>0?'#e8eee74a':'#e8eee7aa');for(const z of cloud.zones){drawCloudOpening(z);}}
 for(const c of journey.cannons)drawCannon(c);
};
render=function(t){earlierRender(t);if(!player||state==='menu'||state==='settings'||state==='bind')return; if(boss&&region===4){if(boss.hot)text('東泉加持 '+Math.ceil(boss.hot)+'s',boss.x-55,boss.y-90,17,'#ffb39b');if(boss.grin)text('哈！',boss.x-18,boss.y-68,20);if(boss.actionLock>1)text('哈哈哈',boss.x-35,boss.y-68,18)}if(boss&&region===9&&boss.boost)text('高粱 '+Math.ceil(boss.boost)+'s',boss.x-40,boss.y-90,17);if(journey.chili)text('東泉：速度 +20% 傷害 +50%',30,140,17);for(const f of foods)if(f.sauce){rect(f.x-8,f.y-14,16,28,'#bc4d3d');text('辣',f.x-8,f.y+5,15)}
};

function riverMoneyVolley(e){const pattern=(e.moneyPattern||0)%2;e.moneyPattern=pattern+1;if(pattern===0)aimBurst(e,7,Math.PI/3,180);else{const a=angleTo(e,player);for(let i=0;i<6;i++)shoot(e.x,e.y,Math.cos(a),Math.sin(a),1,{vx:Math.cos(a)*180,vy:Math.sin(a)*180,delay:i*.12});}}

function cloudEdge(zone,angle){
 return zone.r*(1+.16*Math.sin(angle*zone.lobes+zone.phase)+.07*Math.cos(angle*3-zone.phase));
}
function inCloudOpening(zone,actor){
 const dx=(actor.x-zone.x)/zone.stretch,dy=actor.y-zone.y;
 return Math.hypot(dx,dy)+10<cloudEdge(zone,Math.atan2(dy,dx));
}
function drawCloudOpening(zone){
 ctx.beginPath();
 for(let i=0;i<=64;i++){
  const a=i*Math.PI/32,r=cloudEdge(zone,a);
  const x=zone.x+Math.cos(a)*r*zone.stretch,y=zone.y+Math.sin(a)*r;
  if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 ctx.closePath();ctx.fillStyle='#31586dd9';ctx.fill();ctx.strokeStyle='#c0d9d8';ctx.lineWidth=2;ctx.stroke();
}
function riverWalk(actor,dt){
 if(!actor.walkMode){actor.walkMode='approach';actor.walkTimer=rand(10,20);}
 actor.walkTimer-=dt;
 if(actor.walkTimer<=0){actor.walkMode=Math.random()<.5?'approach':'wander';actor.walkTimer=rand(10,20);actor.wanderTo=null;}
 if(actor.walkMode==='approach'){advance(actor,player,33,dt);return;}
 if(!actor.wanderTo||dist(actor,actor.wanderTo)<12)actor.wanderTo={x:rand(120,1160),y:rand(255,550)};
 advance(actor,actor.wanderTo,22,dt);
}

'use strict';
/* Remaining regions: attacks carry their own warning geometry and timers. */
const journey = {effects:[], cats:[], syrup:[], clouds:[], burn:[], travel:0, chili:0, train:0, sunset:null, cannons:[], elapsed:0};
const earlierEnter=enter, earlierUpdate=update, earlierEnemy=enemy,
 earlierBoss=bossAction, earlierBackdrop=backdrop, earlierRender=render,
 earlierDamage=damage, earlierShoot=shoot, earlierSkill=skill;

function elevation(x,y){return region===3 && !boss && x>800 && y<420 ? 1 : 0}
function angleTo(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}
function advance(e,target,speed,dt){const n=dist(e,target)||1;e.x=clamp(e.x+(target.x-e.x)/n*speed*dt,60,1220);e.y=clamp(e.y+(target.y-e.y)/n*speed*dt,200,605)}
function aimBurst(e,count,spread,speed=240){const a=angleTo(e,player);for(let i=0;i<count;i++){const b=a+(count===1?0:(i/(count-1)-.5)*spread);shoot(e.x,e.y,Math.cos(b),Math.sin(b),1,{vx:Math.cos(b)*speed,vy:Math.sin(b)*speed})}}
function telegraph(shape,delay,onHit,life=.22){journey.effects.push({...shape,wait:delay,life,onHit,done:false})}
function insideShape(p,s,pad=0){
 if(s.shape==='sector'){let a=Math.atan2(p.y-s.y,p.x-s.x)-s.angle;a=Math.atan2(Math.sin(a),Math.cos(a));return dist(p,s)<=s.r+pad&&Math.abs(a)<=s.arc/2}
 if(s.shape==='line'){const dx=s.ex-s.x,dy=s.ey-s.y,n=dx*dx+dy*dy;const t=clamp(((p.x-s.x)*dx+(p.y-s.y)*dy)/(n||1),0,1);return Math.hypot(p.x-s.x-dx*t,p.y-s.y-dy*t)<=s.width/2+pad}
 if(s.shape==='rect')return p.x>=s.x-pad&&p.x<=s.x+s.w+pad&&p.y>=s.y-pad&&p.y<=s.y+s.h+pad;
 return dist(p,s)<=s.r+pad;
}
function blast(x,y,r,delay=1.4,opts={}){const shape={x,y,r,shape:'circle',...opts};telegraph(shape,delay,()=>{if(insideShape(player,shape))hurt(opts.damage||2);if(opts.friendlyFire)for(const e of enemies)if(insideShape(e,shape))e.hp-=1})}
function slash(e,r,arc,delay=.7,opts={}){const s={shape:'sector',x:e.x,y:e.y,r,angle:angleTo(e,player),arc,...opts};telegraph(s,delay,()=>{if(insideShape(player,s)){const old=player.hp;hurt(opts.damage||2);if(opts.burn&&player.hp<old)journey.burn.push({t:1})}})}
function lunge(e,delay=.7,damage=2){const target={x:player.x,y:player.y};const shape={shape:'line',x:e.x,y:e.y,ex:target.x,ey:target.y,width:e.r*2};telegraph(shape,delay,()=>{if(e.hp<=0)return;if(insideShape(player,shape))hurt(damage);e.x=clamp(target.x,65,1215);e.y=clamp(target.y,205,600)})}
function circleVolley(e,n=12){for(let i=0;i<n;i++){const a=i*Math.PI*2/n;shoot(e.x,e.y,Math.cos(a),Math.sin(a),1)}}

enter=function(){earlierEnter();Object.assign(journey,{effects:[],cats:[],syrup:[],clouds:[],burn:[],travel:0,chili:0,train:0,sunset:null,cannons:[],elapsed:0});player.speedScale=1;
 if(region===3&&!boss)journey.cats=[{x:90,y:310,r:15,hp:1,t:4}];
 if(region===6){player.x=80;player.water=2;journey.syrup=Array.from({length:5},(_,i)=>({x:240+i*200,y:rand(250,570),r:35}));journey.clouds=Array.from({length:5},(_,i)=>({x:i*280,y:290+i%2*230,r:95}));if(Math.random()<.05)enemies.push({x:1200,y:400,r:16,hp:Infinity,kind:'dutch',stun:0,t:1});}
 if(boss&&region===3){boss.rail=0;boss.x=120;boss.y=230;boss.r=38}
 if(boss&&region===4)boss.hot=0;
 if(boss&&region===7)boss.escape=null;
 if(boss&&region===9)boss.boost=0;
};
enemy=function(){earlierEnemy();const e=enemies[enemies.length-1];if(region===3){e.kind=Math.random()<.5?'police-gun':'police-baton'}
 if(region===4){e.kind=['pistol','rifle','shotgun','machete','grenade'][e.type];e.hp=Math.max(1,(e.type===3?3:2)-(has(12)?1:0))}
 if(region===5){e.kind=Math.random()<.1?'turkey':'mosquito';e.hp=Math.max(1,(e.kind==='turkey'?2:e.type+1)-(has(12)?1:0));e.r=e.kind==='turkey'?18:8+e.type*5;e.retreat=0}
 if(region===7)e.kind='iron';
 if(region===8)e.kind='lotus';
 if(region===9)e.kind=Math.random()<.6?'lion':'cannon-lion';
};
shoot=function(x,y,dx,dy,team=0,opts={}){earlierShoot(x,y,dx,dy,team,{height:elevation(x,y),...opts})};
damage=function(e,n=1){if(region===6)return;if(e.neutral){if(has(2))return;e.hp=0;for(let i=0;i<Math.floor(rand(5,9));i++)enemy();return}earlierDamage(e,n*(journey.chili>0?1.5:1))};
skill=function(){if(player.skill===1&&region===3&&player.skillcd<=0){enemies=enemies.filter(e=>!e.kind?.startsWith('police'));player.skill=-1;return}earlierSkill()};

function southernEnemies(dt){for(const e of enemies){if(e.hp<=0||e.stun>0)continue;e.t-=dt;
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
 case 'lion':if(e.t<=0){lunge(e,.8);e.t=2.1}break;
 case 'cannon-lion':if(e.t<=0){blast(player.x,player.y,55,1.5);e.t=2.5}break;
 case 'dutch':advance(e,player,105,dt);if(dist(e,player)<38&&e.t<=0){slash(e,55,1.4,.6);e.t=1.5}break;
 }
}}

function railPoint(t){t=((t%1)+1)%1;const x=110,y=230,w=1060,h=350,length=2*(w+h),s=t*length;if(s<w)return{x:x+s,y};if(s<w+h)return{x:x+w,y:y+s-w};if(s<2*w+h)return{x:x+w-(s-w-h),y:y+h};return{x,y:y+h-(s-2*w-h)}}
function sunrise(dt){if(clock>=120){complete();return}boss.t-=dt;if(boss.t<=0){const clouds=boss.phase++%2;boss.t=clouds?11:5;
 if(!clouds){const gap=pick([150,190,230]);const offset=rand(0,gap);for(let x=50+offset;x<1240;x+=gap){const s={shape:'rect',x,y:180,w:25,h:445};telegraph(s,1.7,()=>{if(insideShape(player,s))hurt()})}for(let y=220;y<625;y+=gap){const s={shape:'rect',x:40,y,w:1200,h:25};telegraph(s,1.7,()=>{if(insideShape(player,s))hurt()})}}
 else{journey.sunset={warn:3,time:7,phase:rand(0,6),zones:[{x:300,y:360,r:83},{x:880,y:440,r:83}]}}}
 const c=journey.sunset;if(c){c.warn-=dt;if(c.warn<=0){c.time-=dt;c.phase+=dt*.3;c.zones[0].x=300+Math.sin(c.phase)*150;c.zones[0].y=360+Math.cos(c.phase)*70;c.zones[1].x=880-Math.sin(c.phase)*150;c.zones[1].y=440-Math.cos(c.phase)*70;if(!c.zones.some(z=>dist(z,player)<z.r-12))hurt();if(c.time<=0)journey.sunset=null}}
}
bossAction=function(dt){if(!boss||region<3)return earlierBoss(dt);if(region===5){sunrise(dt);return}boss.stun=Math.max(0,boss.stun-dt);if(boss.stun)return;boss.glow=Math.max(0,(boss.glow||0)-dt);boss.t-=dt;
 if(region===3){boss.rail+=dt*.045;const p=railPoint(boss.rail);if(!boss.cross){boss.x=p.x;boss.y=p.y}if(boss.cross){boss.cross-=dt;advance(boss,boss.destination,260,dt);if(dist(boss,player)<50)hurt()}if(boss.t<=0){boss.t=3;const phase=boss.phase++%3;if(phase===0)aimBurst(boss,7,1.8,200);if(phase===1)for(let i=0;i<2;i++)enemy();if(phase===2){const target={x:player.x,y:player.y};telegraph({shape:'line',x:boss.x,y:boss.y,ex:target.x,ey:target.y,width:85},1.5,()=>{boss.cross=2;boss.destination=target})}}return}
 if(region===4){boss.hot=Math.max(0,boss.hot-dt);advance(boss,player,55,dt);if(boss.t<=0){boss.t=2.4;const phase=boss.phase++%6;const dmg=boss.hot?4:2;if(phase===0)aimBurst(boss,9,1.4,300);if(phase===1)slash(boss,120,1.8,.65,{damage:dmg});if(phase===2)lunge(boss,.5,dmg);if(phase===3)for(let i=0;i<5;i++)blast(rand(80,1200),rand(230,590),42,1.7,{damage:dmg});if(phase===4){boss.hot=10;boss.t=1.5}if(phase===5)aimBurst(boss,3,.3,330)}return}
 if(region===7){if(boss.escape){boss.escape.t-=dt;if(boss.escape.t<=0){boss.x=boss.escape.x;boss.y=boss.escape.y;boss.escape=null}}else advance(boss,player,25,dt);if(boss.t<=0){boss.t=3;const phase=boss.phase++%4;if(phase===0)aimBurst(boss,7,Math.PI/3,180);if(phase===1)circleVolley(boss,12);if(phase===2)slash(boss,110,1.7,1);if(phase===3){const x=boss.x<640?1180:100,y=clamp(boss.y,230,570);boss.escape={x,y,t:1.5};telegraph({shape:'circle',x,y,r:55},1.5,()=>{})}}return}
 if(region===8){boss.y=clamp(boss.y+Math.sin(clock*.8)*65*dt,240,570);if(boss.t<=0){boss.t=3.5;const phase=boss.phase++%4;if(phase===0){for(let i=-2;i<=2;i++)shoot(boss.x,boss.y,-1,i*.12,1)}if(phase===1)for(let i=0;i<5;i++)blast(rand(70,1210),rand(220,590),40,3);if(phase===2){const s={shape:'rect',x:250,y:180,w:990,h:445};telegraph(s,3,()=>{if(insideShape(player,s))hurt()})}if(phase===3)for(let i=0;i<4;i++)blast(rand(100,1150),rand(230,580),65,1.7+i*.2)}return}
 if(region===9){boss.boost=Math.max(0,boss.boost-dt);advance(boss,player,70*(boss.boost?1.3:1),dt);if(boss.t<=0){boss.t=2;const phase=boss.phase++%4;if(phase===0||phase===2)lunge(boss,.65,4);if(phase===1){journey.cannons=[];for(let side=0;side<4;side++)for(let i=0;i<4;i++){const x=side<2?200+i*280:side===2?55:1225,y=side<2?(side===0?195:610):250+i*100;journey.cannons.push({x,y,side,inner:i===1||i===2,t:1+(side*4+i)*.18,rounds:3,life:13})}}if(phase===3){boss.boost=15;aimBurst(boss,1,0,280)}}}
};

function updateEffects(dt){for(const h of journey.effects){h.wait-=dt;if(h.wait<=0){if(!h.done){h.done=true;h.onHit()}h.life-=dt}}journey.effects=journey.effects.filter(h=>h.life>0);for(const b of journey.burn){b.t-=dt;if(b.t<=0){hurt(1,true);b.done=true}}journey.burn=journey.burn.filter(b=>!b.done);
 for(const c of journey.cannons){c.life-=dt;c.t-=dt;if(c.rounds&&c.t<=0){c.rounds--;c.t=2.5;blast(c.inner?player.x:rand(90,1190),c.inner?player.y:rand(230,580),40,1.6)}}journey.cannons=journey.cannons.filter(c=>c.life>0);
}
update=function(dt){if(state!=='play')return;journey.elapsed+=dt;journey.chili=Math.max(0,journey.chili-dt);player.speedScale=journey.chili?1.2:1;
 if(region===6){if(journey.syrup.some(s=>dist(s,player)<s.r))player.speedScale=.3;progress=0;for(const c of journey.clouds){c.x+=dt*16;if(c.x>1360)c.x=-100}}
 const startX=player.x;const oldEnvironment=environment;
 if(region>=3){southernEnemies(dt);for(const e of enemies)e.stun=Math.max(e.stun||0,dt+.001)}
 if(region===3){for(const cat of journey.cats){cat.x+=dt*45;cat.t-=dt;if(cat.x>1250)cat.hp=0;if(cat.hp>0){if(!has(2)){for(const s of shots)if(!s.team&&dist(s,cat)<cat.r+s.r){cat.neutral=true;damage(cat);s.life=0;break}if(attackFx>0&&[0,3,4,6].includes(player.weapon)&&dist(player,cat)<90){cat.neutral=true;damage(cat)}}}}journey.cats=journey.cats.filter(c=>c.hp>0);
 for(const s of shots)if(s.height<elevation(s.x,s.y))s.life=0;
 }
 // Pickups are resolved before generic healing, so sauce never restores HP.
 for(const f of foods)if(f.sauce&&dist(f,player)<27){journey.chili=3;f.life=0}foods=foods.filter(f=>f.life>0);
 earlierUpdate(dt);if(state!=='play')return;
 for(const e of enemies)if(region>=3)e.stun=Math.max(0,e.stun-.001);
 updateEffects(dt);if(state!=='play')return;
 if(region===4&&!boss&&Math.floor((journey.elapsed-dt)/9)!==Math.floor(journey.elapsed/9))foods.push({x:rand(100,1180),y:rand(230,580),life:12,sauce:true});
 if(region===6){journey.travel+=Math.max(0,player.x-startX);if(player.x>1170){player.x=80;journey.travel+=70}progress=24*Math.min(1,journey.travel/2400);const cloud=journey.clouds.some(c=>dist(c,player)<c.r);environment=cloud&&!player.wet?oldEnvironment+dt:0;if(environment>=4+(has(6)?1:0)){hurt();environment=0}if(journey.travel>=2400)complete()}
};

function drawShape(s,color){ctx.fillStyle=color;ctx.strokeStyle=color;if(s.shape==='rect')rect(s.x,s.y,s.w,s.h,color);else if(s.shape==='sector'){ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.arc(s.x,s.y,s.r,s.angle-s.arc/2,s.angle+s.arc/2);ctx.closePath();ctx.fill()}else if(s.shape==='line'){ctx.lineWidth=s.width;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.ex,s.ey);ctx.stroke();ctx.lineWidth=1}else circle(s.x,s.y,s.r,color)}
backdrop=function(t){earlierBackdrop(t);
 if(region===3){if(boss){ctx.strokeStyle='#c4b591';ctx.lineWidth=12;ctx.strokeRect(110,230,1060,350);ctx.lineWidth=4;ctx.strokeStyle='#384b49';ctx.strokeRect(110,230,1060,350);ctx.beginPath();ctx.moveTo(110,230);ctx.lineTo(1170,580);ctx.moveTo(1170,230);ctx.lineTo(110,580);ctx.stroke();ctx.lineWidth=1;for(let i=1;i<8;i++){const p=railPoint(boss.rail-i*.018);rect(p.x-24,p.y-16,48,32,'#52616b');circle(p.x-13,p.y+18,6,'#25313a');circle(p.x+13,p.y+18,6,'#25313a')}}else{rect(800,180,440,240,'#9b9b79');for(let i=0;i<8;i++)rect(760+i*7,360+i*7,40,4,'#d3c2a0');text('坡道 ↑ 高地',830,400,16)}for(const c of journey.cats){rect(c.x-14,c.y-9,28,18,'#d4b57f');rect(c.x-9,c.y-6,4,4,'#4c443c');rect(c.x+5,c.y-2,4,4,'#4c443c');text('石虎',c.x-15,c.y-20,13)}}
 if(region===5&&!boss){rect(40,350,1200,80,'#9b8870');text('阿里山山徑 · 第 '+(wave+1)+' 段',470,230,20)}
 if(region===6){for(const s of journey.syrup)circle(s.x,s.y,s.r,'#ab795b99');for(const c of journey.clouds)circle(c.x,c.y,c.r,'#fff2ea70');text('向右前進 · 水瓶可喝兩次',440,230,19)}
 for(const h of journey.effects){drawShape(h,h.wait>0?'#ffd17a66':'#f77d5cbb');if(h.wait>0)text('!',h.x,h.y,18)}
 const cloud=journey.sunset;if(cloud){rect(40,180,1200,445,cloud.warn>0?'#e8eee74a':'#e8eee7aa');for(const z of cloud.zones){circle(z.x,z.y,z.r,'#31586dd9');text('安全區',z.x-28,z.y+5,17,'#fff2c4')}text(cloud.warn>0?'雲海即將覆蓋':'跟隨安全區移動',500,225,20)}
 for(const c of journey.cannons){circle(c.x,c.y,17,'#6e8177');rect(c.x-5,c.y-25,10,24,'#253f48');text(String(c.rounds),c.x-4,c.y+6,13)}
};
render=function(t){earlierRender(t);if(!player||state==='menu'||state==='settings'||state==='bind')return;for(const e of enemies){if(e.kind==='mosquito'){rect(e.x-14,e.y-16,28,3,'#d9e1d0');rect(e.x-2,e.y-20,4,22,'#403c4b')}if(e.kind==='turkey'){circle(e.x,e.y,17,'#975640');rect(e.x-10,e.y-25,20,12,'#d48057')}if(e.kind==='iron')rect(e.x-18,e.y-23,36,35,'#96acac');if(e.kind==='lotus'){circle(e.x,e.y-15,15,'#af91b1');circle(e.x,e.y-15,5,'#e5d496')}if(e.kind?.includes('lion')){rect(e.x-15,e.y-22,30,24,'#a7a58c');rect(e.x-10,e.y-18,5,5,'#273a40');rect(e.x+5,e.y-18,5,5,'#273a40')}}
 if(boss&&region===4&&boss.hot)text('東泉加持 '+Math.ceil(boss.hot)+'s',boss.x-55,boss.y-90,17,'#ffb39b');if(boss&&region===7){rect(boss.x-25,boss.y-55,50,9,'#18262c');if(boss.escape)text('翻越 →',boss.escape.x-25,boss.escape.y-65,18)}if(boss&&region===9&&boss.boost)text('高粱 '+Math.ceil(boss.boost)+'s',boss.x-40,boss.y-90,17);if(journey.chili)text('東泉：速度 +20% 傷害 +50%',30,140,17);for(const f of foods)if(f.sauce){rect(f.x-8,f.y-14,16,28,'#bc4d3d');text('辣',f.x-8,f.y+5,15)}
};

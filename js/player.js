'use strict';
// Player damage, attacks, skills and dash rules.
function heal(n){player.hp=Math.min(player.max,player.hp+n)}
function hurt(n=D.rules.damage,bypass=false){if(invincible||player.shieldGrace>0||(!bypass&&player.immune>0))return;if(player.shield){player.shield=0;player.shieldGrace=D.rules.invulnerability;player.immune=Math.max(player.immune,player.shieldGrace);SOUND.cue('shield');return}if(has(5)&&Math.random()<.2)return;player.hp=Math.max(0,player.hp-n);player.immune=D.rules.invulnerability;flash=.18;SOUND.cue('hit');if(player.hp<=0){if(player.skill===3){player.hp=2;player.skill=-1}else{state='dead';clearWaveStart();ui(`<h1>旅程暫歇</h1><p>${D.regions[region][0]} · 已完成 ${total} 波</p>`);button('重新出發',()=>mode==='practice'?practiceMenu():start(mode));button('返回選單',menu)}}}
function damage(e,n=1,kind='melee'){
 if(!e||e.hp<=0||region===6)return;
 if(e===boss&&region===5)return;
 if(e===boss&&region===4&&kind!=='area'&&Math.random()<(kind==='melee'?.5:.3)){e.defenseMessage=kind==='melee'?'格擋':'閃避';e.defenseTime=.5;e.glow=.15;return}
 e.hp-=n;e.glow=.1;SOUND.play(240,.04);
}
function shoot(x,y,dx,dy,team=0,opts={}){shots.push({x,y,vx:dx*380,vy:dy*380,r:5,team,life:5,hit:new Set(),...opts})}
function attack(chargeSeconds=0){
 if(region===6){if(player.water){player.water--;player.wet=3;environment=0;SOUND.cue('water')}return}
 const w=player.weapon;if(w!==1&&player.cd>0)return;
 player.cd=D.combat.weaponCooldowns[w];attackFx=D.combat.attackAnimation;SOUND.weapon(w);
 updatePointerAim();const f=player.face;if(w===6)feedback.events.push({kind:"cash",x:player.x,y:player.y,t:.6,max:.6});
 if([0,3,4,6].includes(w)){
  const reach=meleeReach(w),seen=new Set();
  const inArc=e=>dist(e,player)<reach+(e.r||0)&&!traceWorld(player.x,player.y,e.x,e.y,1).blocked&&(w===6||(e.x-player.x)*f.x+(e.y-player.y)*f.y>=0);
  for(const e of combatTargets()){const owner=targetOwner(e);if(!seen.has(owner)&&inArc(e)){seen.add(owner);damage(e,1,'melee')}}
  if(w===0||w===3)for(const s of shots)if(s.team&&!s.car&&s.life>0&&inArc(s)){if(w===0)s.life=0;else{s.team=0;s.vx*=-1;s.vy*=-1;s.damage=undefined;s.hit=new Set()}}
  if(w===4&&Math.random()<.5)shoot(player.x,player.y,f.x,f.y,0,{explosive:true,maxDistance:285});
 }else for(let i=0;i<(w===5?3:1);i++)shoot(player.x,player.y,f.x,f.y,0,{delay:i*.07,explosive:w===2,pierce:w===5,bounce:w===7?1:0,...(w===7?{pellet:true,fullCharge:chargeSeconds>=5,r:5+3*clamp(chargeSeconds,0,5)}:{})});
}
function dash(extra=false){let cd=extra?'skillcd':'dash';if(player[cd]>0||player.slip>0)return;let dx=(keys[binding.right]?1:0)-(keys[binding.left]?1:0),dy=(keys[binding.down]?1:0)-(keys[binding.up]?1:0);if(!dx&&!dy){dx=player.face.x;dy=player.face.y}let n=Math.hypot(dx,dy);dx/=n;dy/=n;if(region===2){let options=platforms.filter(p=>dist(p,player)>75&&(p.x-player.x)*dx+(p.y-player.y)*dy>0).sort((a,b)=>(dist(a,player)-((a.x-player.x)*dx+(a.y-player.y)*dy))-(dist(b,player)-((b.x-player.x)*dx+(b.y-player.y)*dy)));if(!options.length)return;player.x=options[0].x;player.y=options[0].y}else{const p=traceWorld(player.x,player.y,clamp(player.x+dx*D.rules.dashDistance,B.l+12,region===8&&boss?1058:B.r-12),clamp(player.y+dy*D.rules.dashDistance,B.t+12,B.b-12));player.x=p.x;player.y=p.y}player.still=0;player[cd]=Math.max(1,(extra?D.skillCD[0]:D.rules.dashCooldown)-(has(7)?2:0)-(extra&&has(13)?3:0));player.immune=Math.max(D.rules.dashImmunity,player.immune);SOUND.cue('dash')}
function skill(){let s=player.skill;if(s<0||player.skillcd>0)return;if(s===0){dash(true);return}if(s===3||s===5||s===10)return;if(region===6&&[7,8].includes(s))return;if(s===1){if(region!==3)return;enemies=[];player.skill=-1}else if(s===2){for(let e of [...enemies,...(boss&&region!==5?[boss]:[])])e.stun=2}else if(s===4)shots=shots.filter(s=>!s.team);else if(s===6)enemies.filter(e=>!e.neutral).forEach((e,i)=>{const target=walkablePosition(player.x+100+i*24,player.y-80,e.r||14);e.queueTarget=target;e.queueTime=2});else if(s===7)for(let a=0;a<8;a++)for(let j=0;j<3;j++)shoot(player.x,player.y,Math.cos(a*Math.PI/4),Math.sin(a*Math.PI/4),0,{delay:j*.1});else if(s===8)for(let i=0;i<4;i++){let e=pick(enemies)||boss;if(e)hazards.push({x:e.x,y:e.y,r:70,t:1,life:.3,friendly:true,tetrapod:true})}else if(s===9)heal(2);player.skillcd=Math.max(1,D.skillCD[s]-(has(13)?3:0));SOUND.play(800)}

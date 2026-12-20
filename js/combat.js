'use strict';

function playerMoveSpeed(){return Math.max(60,D.combat.moveSpeed*(1+(has(9)?.5:0)-(has(12)?.2:0)+(player.skill===5?.2:0)+(player.speedScale>1?.2:0))*(player.speedScale<1?player.speedScale:1));}
function meleeReach(weapon=player.weapon){return (D.combat.meleeReach[weapon]||0)*(has(8)?1.5:1);}

// Shared targets keep train cars, neutral animals and normal enemies on one hit path.
function combatTargets(includeNeutral=true) {
 const targets=[...enemies,...(boss?[boss]:[])];
 if(typeof journeyCombatTargets==='function')targets.push(...journeyCombatTargets());
 if(includeNeutral&&typeof journey!=='undefined')targets.push(...journey.cats.filter(e=>e.hp>0).map(e=>{e.neutral=true;return e}));
 return targets.filter(e=>e.hp>0&&!(e===boss&&region===7&&e.escape));
}
function targetOwner(target){return target.owner||target}
function segmentDistance(x,y,ax,ay,bx,by) {
 const dx=bx-ax,dy=by-ay;
 const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);
 return Math.hypot(x-ax-dx*t,y-ay-dy*t);
}
function safeDrop(x,y,extra={}) {
 x=clamp(x,B.l+18,B.r-18);y=clamp(y,B.t+18,B.b-18);
 if(region===2){const p=platforms.filter(p=>!p.disabled).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!p)return;x=p.x;y=p.y}
 foods.push({x,y,life:15,...extra});
}
function explodeShot(s,exclude=null) {
 if(s.exploded)return;s.exploded=true;s.life=0;
 if(s.team){if(dist(player,s)<=92)hurt(s.damage||2);warning(s.x,s.y,80,0,{applied:true});return;}
 const hit=new Set();
 for(const e of combatTargets()){const owner=targetOwner(e);if(owner!==exclude&&!hit.has(owner)&&dist(e,s)<=80+(e.r||0)){hit.add(owner);damage(e,s.power||1,'area')}}
 warning(s.x,s.y,80,0,{friendly:true,applied:true});
}
function updateProjectiles(dt) {
 for(const s of shots){
  if(s.life<=0)continue;
  if(s.delay>0){s.delay-=dt;continue}
  const ax=s.x,ay=s.y;s.life-=dt;
  const speed=Math.hypot(s.vx,s.vy),travel=s.explosive?Math.min(speed*dt,Math.max(0,(s.maxDistance??260)-(s.distance||0))):speed*dt;
  s.x+=s.vx/(speed||1)*travel;s.y+=s.vy/(speed||1)*travel;
  let boundaryX=false,boundaryY=false;
  if(!s.car&&!s.solar){const dx=s.x-ax,dy=s.y-ay;
   const tx=dx>0?(B.r-ax)/dx:dx<0?(B.l-ax)/dx:Infinity,ty=dy>0?(B.b-ay)/dy:dy<0?(B.t-ay)/dy:Infinity;
   const ratio=Math.max(0,Math.min(1,tx,ty));if(ratio<1){boundaryX=tx<=ty;boundaryY=ty<=tx;s.x=ax+dx*ratio;s.y=ay+dy*ratio;}
  }
  if(s.visualOnly){if(boundaryX||boundaryY)s.life=0;continue;}
  const wall=s.car?null:traceWorld(ax,ay,s.x,s.y,s.r||5,s.height||0);
  if(wall?.blocked){s.x=wall.x;s.y=wall.y;}
  const distance=Math.hypot(s.x-ax,s.y-ay);s.distance=(s.distance||0)+distance;s.northDistance=(s.northDistance||0)+distance;
  if(region===2&&typeof northWindAt==='function'&&s.northDistance>55)s.vx+=northWindAt(clock)*100*dt;
  const levelTarget=e=>s.explosive||(s.height||0)+.001>=elevation(e.x,e.y);
  if(s.team){
   const radius=(s.r||5)+12;
   if(levelTarget(player)&&segmentDistance(player.x,player.y,ax,ay,s.x,s.y)<radius){if(s.explosive)explodeShot(s);else hurt(s.damage||2);if(!s.car)s.life=0}
  }else{
  const candidates=combatTargets().filter(e=>levelTarget(e)&&!s.hit.has(targetOwner(e))&&segmentDistance(e.x,e.y,ax,ay,s.x,s.y)<(s.r||5)+(e.r||14)).sort((a,b)=>Math.hypot(a.x-ax,a.y-ay)-Math.hypot(b.x-ax,b.y-ay));
  for(const e of candidates){
   if(s.fullCharge){
    const owner=targetOwner(e);
    s.x=e.x;s.y=e.y;
    for(let hit=0;hit<5&&owner.hp>0;hit++)damage(e,s.power||1,'projectile');
    explodeShot(s,owner);
    break;
   }
   if(s.explosive){s.x=e.x;s.y=e.y;explodeShot(s);break}
   s.hit.add(targetOwner(e));damage(e,s.power||1,'projectile');
   if(!s.pierce){s.life=0;break}
  }
  }
  if(s.exploded)continue;
  if(wall?.blocked||boundaryX||boundaryY||s.life<=0||s.explosive&&s.distance>=(s.maxDistance??260)-.01){
   if(s.explosive){explodeShot(s);continue;}
   if(s.life>0&&s.bounce>0&&!wall?.heightBlocked){
    const nx=wall?.blocked?wall.normalX:boundaryX,ny=wall?.blocked?wall.normalY:boundaryY;
    if(nx||!ny)s.vx*=-1;if(ny)s.vy*=-1;s.bounce--;
   }else if(s.fullCharge&&!s.team)explodeShot(s);else s.life=0;
  }
 }
}
function availableBuffs(){return D.buffs.map((_,i)=>i).filter(i=>(i===0?player.max<14:!has(i))&&(i!==11||(region===7&&wave===2&&Math.random()<.03)))}
function applyBuff(id){
 if(id===0){if(player.max>=14)return false;player.max=Math.min(14,player.max+2);heal(2);return true}
 if(has(id))return false;
 player.buffs.push(id);
 if(id===12){const seen=new Set();for(const target of combatTargets(false)){const e=targetOwner(target);if(e===boss&&region===5||seen.has(e))continue;seen.add(e);e.hp=Math.max(1,e.hp-1);if(e.max)e.max=Math.max(1,e.max-1)}}
 return true;
}
function equipSkill(id){player.skill=id;player.skillcd=0}
function chooseUpgrade(kind,id,next){if(state!=='choice'||id<0||performance.now()<choiceReadyAt)return;if(kind===0)applyBuff(id);else if(kind===1)player.weapon=id;else equipSkill(id);SOUND.play(880);next()}

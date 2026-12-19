/* Test-only driver, injected by a harness. Never loaded by index.html.
 * It uses movement, attacks and real card callbacks. It never calls complete(),
 * edits enemy HP, or changes player coordinates. Invincibility is an explicit
 * diagnostic option, not evidence of normal difficulty or human completion.
 */
window.CAMPAIGN={
 begin(mode='story',loops=1,diagnostic=true){
  start(mode);invincible=diagnostic;
  this.result={mode,loops,diagnostic,stages:[],attacks:0,seconds:0,peak:{enemies:0,shots:0,hazards:0,effects:0,motes:0},finished:false};
  this.goal=loops*33;this.previous=-1;this.stageTime=0;this.corner=null;return this.result;
 },
 tick(count=500){
  const result=this.result;
  for(let frame=0;frame<count&&!result.finished&&!result.failure;frame++){
   if(state==='dead'){result.failure='Player died at '+region+':'+wave;break;}
   if(state==='win'||total>=this.goal){result.finished=true;result.total=total;result.finalState=state;result.hp=player.hp;result.weapon=player.weapon;result.invincible=invincible;break;}
   if(state==='transition'){presentationSkip();if(state==='transition')panel.querySelector('button')?.click();continue;}
   if(state==='stageclear'){panel.querySelector('button')?.click();continue;} if(state==='choice'){const cards=Array.from(panel.querySelector('.cards').children);(cards[0].disabled?cards[2]:cards[0]).click();continue;}
   if(state!=='play'){result.failure='Unexpected state '+state;break;}
   if(this.previous!==total){this.previous=total;this.stageTime=0;this.corner=null;result.stages.push({total,region,wave,boss:!!boss,hp:player.hp,weapon:player.weapon});}
   this.stageTime+=.05;result.seconds+=.05;
   if(this.stageTime>240){result.failure='Stage timeout '+region+':'+wave;result.stalled={player:{x:player.x,y:player.y},boss:boss?{x:boss.x,y:boss.y,hp:boss.hp}:null,enemies:enemies.map(e=>({kind:e.kind,x:e.x,y:e.y,hp:e.hp})),remaining,route:world.route};break;}
   keys={};
   let target=combatTargets(false).filter(e=>!(e===boss&&region===5)).sort((a,b)=>dist(a,player)-dist(b,player))[0];
   if(region===6){if(player.water&&player.wet<.2&&environment>1)attack();target={x:B.r+200,y:405};}
   else if(world.route&&!target)target={x:B.r+200,y:470};
   if(target){
    const dx=target.x-player.x,dy=target.y-player.y,d=Math.hypot(dx,dy),facing=dx*player.face.x+dy*player.face.y;
    const reachable=!traceWorld(player.x,player.y,target.x,target.y,1).blocked;
    const desired=target.hp?Math.max(45,(target.r||14)+35):0;
    if(d>desired||facing<0||!reachable){const goal=target.hp&&d<25?{x:player.x-dx/(d||1)*60,y:player.y-dy/(d||1)*60}:target;const waypoint=terrainWaypoint(player,goal,12);
     const mx=waypoint.x-player.x,my=waypoint.y-player.y;
     if(waypoint!==goal&&dist(waypoint,player)<80&&!this.corner)this.corner={x:Math.abs(mx)>2?Math.sign(mx):0,y:Math.abs(my)>2?Math.sign(my):0,time:.3};
     if(Math.abs(mx)>3)keys[mx>0?binding.right:binding.left]=true;
     if(Math.abs(my)>3)keys[my>0?binding.down:binding.up]=true;
    }
    if(region!==6&&target.hp&&d<meleeReach()+(target.r||14)&&facing>=0&&player.cd<=0&&reachable){attack();result.attacks++;}
   }
   if(this.corner){keys={};if(this.corner.x)keys[this.corner.x>0?binding.right:binding.left]=true;if(this.corner.y)keys[this.corner.y>0?binding.down:binding.up]=true;this.corner.time-=.05;if(this.corner.time<=0)this.corner=null;}
   if(!result.diagnostic)this.steer(target);
   if(player.skill===9&&player.hp<=player.max-2)skill();
   update(.05);presentationStep(.05);
   if(frame%20===0)render(presentation.time);
   for(const [key,value]of Object.entries({enemies:enemies.length,shots:shots.length,hazards:hazards.length,effects:journey.effects.length,motes:presentation.motes.length}))result.peak[key]=Math.max(result.peak[key],value);
   if(!Number.isFinite(player.x)||!Number.isFinite(player.y)||player.hp>player.max){result.failure='Invalid player state';break;}
  }
  return{finished:result.finished,failure:result.failure,total,region,wave,clock,seconds:result.seconds};
 },
 risk(p,horizon){
  let cost=0;
  for(const s of shots)if(s.team&&s.life>0&&!(s.delay>horizon)&&segmentDistance(p.x,p.y,s.x,s.y,s.x+s.vx*horizon,s.y+s.vy*horizon)<(s.r||5)+20)cost+=700;
  for(const h of hazards)if(!h.friendly&&!h.applied&&h.t<horizon+.15){const shape=h.w?{...h,shape:'rect'}:{...h,shape:'circle'};if(insideShape(p,shape,18))cost+=1200;}
  for(const h of journey.effects)if(!h.done&&h.wait<horizon+.25&&!(h.owner?.stun>0)&&insideShape(p,h,18)){const depth=h.shape==='line'?h.width/2+18-segmentDistance(p.x,p.y,h.x,h.y,h.ex,h.ey):h.shape==='circle'?h.r+18-dist(p,h):0;cost+=1200+Math.max(0,depth)*25;}
  for(const h of regional.sweeps)if(!h.done&&h.wait<horizon+.15&&h.owner.hp>0&&!h.owner.stun&&insideShape(p,{...h,shape:'sector'},12))cost+=1200;
  for(const e of enemies){if(['chicken','iron','mosquito'].includes(e.kind)&&dist(e,p)<(e.r||14)+25)cost+=500;
   if(e.kind==='kite'&&(e.charge||e.t<horizon)&&segmentDistance(p.x,p.y,e.x,e.y,e.target.x,e.target.y)<NORTH.kiteRadius+18)cost+=900;
  }
  if(boss&&region===2){const w=boss.chargeWarning;if(w&&w.t<horizon+.25&&insideShape(p,{...w,shape:'line'},12))cost+=1200;
   const proximity=segmentDistance(p.x,p.y,boss.x,boss.y,boss.x+boss.vx*horizon,boss.y+boss.vy*horizon);if(proximity<boss.r+22)cost+=900+(boss.r+22-proximity)*40;
  }
  if(boss&&region===3&&[boss,...journey.trainCars].some(c=>dist(c,p)<c.r+20))cost+=900;
  if(journey.sunset&&journey.sunset.warn<horizon&&!journey.sunset.zones.some(z=>Math.hypot(z.x+z.vx*horizon-p.x,z.y+z.vy*horizon-p.y)<z.r-20))cost+=1200;
  if(region===7&&environment>3&&!(p.x<205||p.x>1075||p.x>540&&p.x<720))cost+=160;
  if(region===6&&!player.wet&&environment>2&&journey.clouds.some(c=>dist(c,p)<c.r+10))cost+=400;
  return cost;
 },
 steer(target){
  let goal=target||player,desired=target?.hp?Math.max(45,(target.r||14)+35):0;
  const tsunami=journey.effects.some(h=>!h.done&&h.label?.startsWith('海嘯'));
  if(region===8&&tsunami){goal={x:200,y:player.y};desired=0;}
  if(journey.sunset){goal=journey.sunset.zones.slice().sort((a,b)=>dist(a,player)-dist(b,player))[0];desired=15;}
  const food=foods.filter(f=>region!==6&&f.life>0&&!f.sauce&&!f.water&&player.hp<player.max-1).sort((a,b)=>dist(a,player)-dist(b,player))[0];
  if(food&&!tsunami&&!journey.sunset){goal=food;desired=0;}
  if(region===7&&environment>3&&!food){const x=[120,620,1150].sort((a,b)=>Math.abs(a-player.x)-Math.abs(b-player.x))[0];goal={x,y:player.y};desired=0;}
  const waypoint=terrainWaypoint(player,goal,12);if(waypoint!==goal){goal=waypoint;desired=0;}
  const directions=[{x:0,y:0},...northDirections];let best,score=Infinity;
  for(const v of directions){const speed=playerMoveSpeed(),lookahead=region===2?.12:.35,p={x:clamp(player.x+v.x*speed*lookahead,B.l+12,B.r-12),y:clamp(player.y+v.y*speed*lookahead,B.t+12,B.b-12)};
   if(traceWorld(player.x,player.y,p.x,p.y,12).blocked)continue;
   if(region===2&&!platforms.some(q=>!q.disabled&&dist(q,p)<q.r-12))continue;
   const halfway={x:(p.x+player.x)/2,y:(p.y+player.y)/2};
   const next={x:clamp(player.x+v.x*speed*.06,B.l+12,B.r-12),y:clamp(player.y+v.y*speed*.06,B.t+12,B.b-12)};
   let value=this.risk(p,.45)+this.risk(halfway,.15)*.5+Math.max(0,dist(next,goal)-desired)/4;
   if(boss&&[4,9].includes(region))value+=Math.max(0,90-dist(next,boss))*5;
   if(!v.x&&!v.y)value-=.05;
   if(target?.hp&&dist(p,target)<meleeReach()+(target.r||14)){const face=v.x||v.y?(Math.abs(v.x)>Math.abs(v.y)?{x:Math.sign(v.x),y:0}:{x:0,y:Math.sign(v.y)}):player.face;if((target.x-p.x)*face.x+(target.y-p.y)*face.y<0)value+=30;}
   if(value<score){score=value;best=v;}
  }
  keys={};if(best){if(Math.abs(best.x)>.1)keys[best.x>0?binding.right:binding.left]=true;if(Math.abs(best.y)>.1)keys[best.y>0?binding.down:binding.up]=true;}
  const currentRisk=this.risk(player,.45);
  if(currentRisk>500&&(player.dash===0||player.skill===0&&player.skillcd===0)&&player.slip===0){let escape,escapeScore=score;
   for(const v of northDirections){let p;if(region===2)p=northDashTarget(player,v.x,v.y);else p=traceWorld(player.x,player.y,clamp(player.x+v.x*170,B.l+12,B.r-12),clamp(player.y+v.y*170,B.t+12,B.b-12),12);if(!p)continue;const value=this.risk(p,.4)+dist(p,goal)/4;if(value+100<escapeScore){escapeScore=value;escape=v;}}
   if(escape){keys={};if(Math.abs(escape.x)>.1)keys[escape.x>0?binding.right:binding.left]=true;if(Math.abs(escape.y)>.1)keys[escape.y>0?binding.down:binding.up]=true;dash(player.dash>0);}
  }
  if(player.skillcd===0&&((player.skill===2&&currentRisk>100)||(player.skill===4&&shots.filter(s=>s.team).length>5)||([7,8].includes(player.skill)&&combatTargets(false).length)))skill();
 }
};

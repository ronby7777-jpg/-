'use strict';
// Northern region simulation. Managed enemies are never moved by generic AI.
const NORTH = Object.freeze(DATA.north);
const regional={puddles:[],dryers:[],timer:0,travel:0,lastX:0,wind:0,
  sweeps:[],traffic:[],puddleTick:0};
const baseEnter=enter,baseUpdate=update,baseEnemy=enemy,baseBoss=bossAction,
  baseBackdrop=backdrop,baseDash=dash;
const northDirections=Array.from({length:8},(_,i)=>({x:Math.cos(i*Math.PI/4),y:Math.sin(i*Math.PI/4)}));

function northDashTarget(origin,dx,dy,list=platforms){
  const length=Math.hypot(dx,dy);if(!length)return null;
  dx/=length;dy/=length;
  return list.filter(p=>!p.disabled&&dist(p,origin)>80&&dist(p,origin)<=NORTH.dashRange&&
    ((p.x-origin.x)*dx+(p.y-origin.y)*dy)/dist(p,origin)>NORTH.dashCone)
    .sort((a,b)=>dist(a,origin)-dist(b,origin))[0]||null;
}
function northPlatformGraphConnected(list){
  const active=list.filter(p=>!p.disabled);if(!active.length)return false;
  // Use the actual directional landing selection, not merely distance edges.
  for(const origin of active){const seen=new Set([origin]),queue=[origin];
    while(queue.length){const p=queue.shift();for(const d of northDirections){
      const next=northDashTarget(p,d.x,d.y,active);if(next&&!seen.has(next)){seen.add(next);queue.push(next)}
    }}if(seen.size!==active.length)return false;
  }return true;
}
function northCreatePlatforms(){
  for(let attempt=0;attempt<60;attempt++){
    const list=[{x:110,y:420,r:NORTH.platformRadius,disabled:0},
      {x:300+rand(-15,15),y:420+rand(-15,15),r:NORTH.platformRadius,disabled:0}];
    for(let tries=0;list.length<12&&tries<600;tries++){
      const p={x:rand(150,1165),y:rand(245,560),r:NORTH.platformRadius,disabled:0};
      if(list.some(q=>dist(p,q)<132)||!list.some(q=>dist(p,q)<275))continue;
      list.push(p);
    }
    if(list.length>=9&&northPlatformGraphConnected(list))return list;
  }
  // A bounded random walk fallback is checked with the same real landing graph.
  const list=Array.from({length:10},(_,i)=>({x:110+i%5*245,
    y:300+Math.floor(i/5)*230+rand(-8,8),r:NORTH.platformRadius,disabled:0}));
  if(!northPlatformGraphConnected(list))throw Error('Invalid platform fallback');
  return list;
}
function northCanDisablePlatform(p,list=platforms){
  const active=list.filter(q=>q!==p&&!q.disabled);
  return active.length>=2&&northPlatformGraphConnected(active);
}
function northPointToSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y;
  const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);
}
function northWindAt(t){return [-1,0,1,0][Math.floor(t/NORTH.windPeriod)%4]}
function northNewPuddle(){
  let p;for(let tries=0;tries<30;tries++){
    p={x:rand(85,1195),y:rand(225,585),r:26,lock:0,life:NORTH.puddleLifetime,occupied:false};
    if(dist(p,player)>65&&!regional.puddles.some(q=>dist(p,q)<60))break;
  }if(dist(p,player)>50)regional.puddles.push(p);
}
enter=function(){
  baseEnter();Object.assign(regional,{timer:0,travel:0,lastX:player.x,puddles:[],dryers:[],
    sweeps:[],traffic:[],puddleTick:NORTH.puddleInterval});
  if(region===0){for(let i=0;i<7;i++)northNewPuddle();
    regional.dryers=[{x:rand(80,270),y:rand(260,550)},{x:rand(1010,1200),y:rand(260,550)}];
  }
  if(region===1&&!boss){player.x=80;player.y=420;regional.lastX=80;
    regional.traffic=Array.from({length:5},(_,i)=>({x:260+i*190,direction:i%2?1:-1,t:.7+i*.24}));
  }
  if(region===2){platforms=northCreatePlatforms();player.x=platforms[0].x;player.y=platforms[0].y;}
  if(boss){boss.action=null;boss.vx=130;boss.vy=55;boss.timer=0;boss.dockTime=2;boss.charging=false;boss.chargeCooldown=0;boss.chargeWarning=null;}
};
dash=function(extra=false){
  if(region!==2)return baseDash(extra);
  const field=extra?'skillcd':'dash';if(player[field]>0||player.slip>0)return;
  let dx=Number(!!keys[binding.right])-Number(!!keys[binding.left]);
  let dy=Number(!!keys[binding.down])-Number(!!keys[binding.up]);
  if(!dx&&!dy){dx=player.face.x;dy=player.face.y;}
  const target=northDashTarget(player,dx,dy);if(!target)return;
  player.x=target.x;player.y=target.y;player.still=0;player.immune=Math.max(.3,player.immune);
  player[field]=Math.max(1,(extra?D.skillCD[0]:D.rules.dashCooldown)-(has(7)?2:0)-(extra&&has(13)?3:0));SOUND.cue('dash');
};
function northAimKite(e){
  e.origin={x:e.x,y:e.y};e.target={x:clamp(player.x,60,1220),y:clamp(player.y,200,605)};
  e.t=1.5;e.charge=0;
}
enemy=function(){
  baseEnemy();const e=enemies[enemies.length-1];
  if(region<=2)e.managedAI=true;
  if(region===0){e.kind=Math.random()<.5?'chicken':'kite';e.angle=rand(0,Math.PI*2);
    e.hp=1;if(e.kind==='kite')northAimKite(e);else e.t=rand(1,3);
  }
  if(region===2){e.kind=Math.random()<.2?'veteran':'engineer';
    e.hp=Math.max(1,(e.kind==='veteran'?2:1)-(has(12)?1:0));e.t=2;e.phase=0;
  }
  if(region===1&&boss){e.kind='tourist';e.hp=1;e.x=clamp(boss.x+rand(-80,80),60,1220);e.y=boss.y+65;}
};
function fireAt(e,speed=230,extra={}){const n=dist(e,player)||1;
  shoot(e.x,e.y,(player.x-e.x)/n,(player.y-e.y)/n,1,
    {vx:(player.x-e.x)/n*speed,vy:(player.y-e.y)/n*speed,...extra});
}
function northSweep(e){
  regional.sweeps.push({owner:e,x:e.x,y:e.y,angle:Math.atan2(player.y-e.y,player.x-e.x),
    arc:Math.PI*.75,r:150,wait:.9,life:.25,done:false});
}
function northUpdateSweeps(dt){
  for(const s of regional.sweeps){
    if(s.owner.hp<=0){s.life=0;continue;}
    if(s.owner.stun>0)continue;s.wait-=dt;
    if(s.wait<=0){if(!s.done){s.done=true;let a=Math.atan2(player.y-s.y,player.x-s.x)-s.angle;
      a=Math.atan2(Math.sin(a),Math.cos(a));
      if(dist(player,s)<=s.r&&Math.abs(a)<=s.arc/2)hurt();
    }s.life-=dt;}
  }regional.sweeps=regional.sweeps.filter(s=>s.life>0);
}
function regionEnemies(dt){
  for(const e of enemies){if(e.hp<=0||e.stun>0||e.queueTime>0)continue;
    if(e.kind==='garbage'){e.expires-=dt;if(e.expires<=0)e.hp=0;
      if(dist(e,player)<e.r+12)hurt();continue;
    }
    e.t-=dt;
    if(region===0&&e.kind==='chicken'){
      e.x=clamp(e.x+Math.cos(e.angle)*85*dt,60,1220);
      e.y=clamp(e.y+Math.sin(e.angle)*85*dt,200,605);
      if(e.t<=0){e.angle=rand(0,Math.PI*2);e.t=rand(.5,2);}
      if(dist(e,player)<25)hurt(1);
    }else if(region===0&&e.kind==='kite'){
      if(e.charge>0){const before={x:e.x,y:e.y};const remainingDistance=dist(e,e.target);
        const step=Math.min(NORTH.kiteSpeed*dt,remainingDistance);
        if(remainingDistance>0){e.x+=(e.target.x-e.x)/remainingDistance*step;e.y+=(e.target.y-e.y)/remainingDistance*step;}
        if(northPointToSegment(player,before,e)<=NORTH.kiteRadius)hurt();
        if(step>=remainingDistance){e.x=e.target.x;e.y=e.target.y;northAimKite(e);}
      }else if(e.t<=0){e.charge=1;}
    }else if(region===2){
      const sweeping=regional.sweeps.some(s=>s.owner===e&&s.wait>0);
      const n=dist(e,player)||1;
      // Enemy boats approach and hold at an umbrella-reachable distance.
      if(!sweeping&&!e.crash&&n>65){const step=Math.min(75*dt,n-65);e.x+=(player.x-e.x)/n*step;e.y+=(player.y-e.y)/n*step;}
      if(e.t<=0&&!e.crash&&!sweeping){e.t=3;
        if(e.kind==='veteran'){
          const p=platforms.find(p=>!p.disabled&&dist(p,player)<p.r);
          if(n<=110&&p&&northCanDisablePlatform(p)&&!enemies.some(other=>other.crash)){
            e.crash={p,t:1.5,from:{x:e.x,y:e.y}};e.t=99;
          }else e.t=.7;
        }else if(e.phase++%2)northSweep(e);else fireAt(e,190);
      }
    }else if(region===1&&e.kind==='tourist'){
      if(dist(e,player)>170){const n=dist(e,player);e.x+=(player.x-e.x)/n*45*dt;e.y+=(player.y-e.y)/n*45*dt;}
      if(e.t<=0){e.t=2.6;fireAt(e,170,{garbage:true,northGarbageTTL:.9,r:8});}
    }
    if(e.crash){e.crash.t-=dt;if(e.crash.t<=.3&&e.crash.from){const f=clamp(1-e.crash.t/.3,0,1);e.x=e.crash.from.x+(e.crash.p.x-e.crash.from.x)*f;e.y=e.crash.from.y+(e.crash.p.y-e.crash.from.y)*f;}if(e.crash.t<=0){const p=e.crash.p;
      // Re-check at impact; simultaneous removals can never split the graph.
      if(northCanDisablePlatform(p)){p.disabled=10;
        if(dist(p,player)<p.r){hurt();const safe=platforms.filter(q=>!q.disabled).sort((a,b)=>dist(a,player)-dist(b,player))[0];player.x=safe.x;player.y=safe.y;player.still=0;}
      }e.hp=0;e.noDrop=true;e.crash=null;
    }}
  }
}
function northUpdateProjectiles(dt){
  for(const s of shots){if(s.life<=0||s.delay>0)continue;
    if(s.garbage&&s.team&&s.northGarbageTTL!=null){s.northGarbageTTL-=dt;
      if(s.northGarbageTTL<=0){s.life=0;enemies.push({kind:'garbage',x:clamp(s.x,60,1220),
        y:clamp(s.y,200,605),r:12,hp:1,stun:0,glow:0,t:0,managedAI:true,noDrop:true,expires:18});}
    }
    if(s.car&&(s.y<100||s.y>700||s.x< -100||s.x>1380))s.life=0;
  }
}
function northTraffic(dt){
  const phase=clock%NORTH.trafficCycle;
  for(const lane of regional.traffic){lane.t-=dt;
    if(lane.t<=0){lane.t=NORTH.trafficInterval;
      if(phase<NORTH.trafficOpen){shots.push({x:lane.x,y:lane.direction>0?155:650,
        vx:0,vy:lane.direction*240,team:1,r:20,life:3,hit:new Set(),car:true,carVertical:true});}
    }
  }
}
function northAdvanceMeatball(dt){
  // Between edge-to-edge charges, guide the boss beside a reachable platform.
  boss.dockTime-=dt;
  if(!boss.charging&&boss.dockTime<=0){const p=platforms.filter(p=>!p.disabled).sort((a,b)=>dist(a,player)-dist(b,player))[0];
    const target={x:clamp(p.x+(p.x<640?95:-95),100,1180),y:p.y};
    const n=dist(boss,target)||1;boss.vx=(target.x-boss.x)/n*100;boss.vy=(target.y-boss.y)/n*100;
    if(n<18){boss.dockTime=2;boss.vx=0;boss.vy=25;}
  }
  boss.x+=boss.vx*dt;boss.y+=boss.vy*dt;
  if(boss.x<100||boss.x>1180){boss.vx*=-1;boss.x=clamp(boss.x,100,1180);boss.charging=false;}
  if(boss.y<230||boss.y>580){boss.vy*=-1;boss.y=clamp(boss.y,230,580);boss.charging=false;}
  if(dist(boss,player)<boss.r+12)hurt();
}
function northChargePlan(){
 const n=dist(boss,player)||1,dx=(player.x-boss.x)/n,dy=(player.y-boss.y)/n;
 const tx=dx>0?(1180-boss.x)/dx:dx<0?(100-boss.x)/dx:Infinity,ty=dy>0?(580-boss.y)/dy:dy<0?(230-boss.y)/dy:Infinity,length=Math.max(0,Math.min(tx,ty));
 const plan={x:boss.x,y:boss.y,ex:boss.x+dx*length,ey:boss.y+dy*length,dx,dy,t:NORTH.chargeWarning,width:(boss.r+12)*2};
 // A connected graph alone does not guarantee a refuge from this particular line.
 // Reposition before charging if every available first dash lands on the path.
 const refuge=northDirections.map(d=>northDashTarget(player,d.x,d.y)).find(p=>p&&northPointToSegment(p,boss,{x:plan.ex,y:plan.ey})>boss.r+24);
 return refuge?{...plan,refuge:{x:refuge.x,y:refuge.y}}:null;
}
bossAction=function(dt){
  if(!boss||region>2)return baseBoss(dt);
  boss.stun=Math.max(0,boss.stun-dt);if(boss.stun)return;
  boss.glow=Math.max(0,(boss.glow||0)-dt);boss.blow=Math.max(0,(boss.blow||0)-dt);boss.t-=dt;
  if(region===2){
    boss.chargeCooldown=Math.max(0,(boss.chargeCooldown||0)-dt);
    if(boss.chargeWarning){const w=boss.chargeWarning;w.t-=dt;
      if(w.t<=0){boss.vx=w.dx*NORTH.chargeSpeed;boss.vy=w.dy*NORTH.chargeSpeed;boss.charging=true;boss.chargeWarning=null;}
      return;
    }
    northAdvanceMeatball(dt);
    if(boss.t<=0&&!boss.charging){boss.t=2.2;
      if(boss.chargeCooldown<=0){const plan=northChargePlan();
        if(!plan){boss.t=.5;boss.dockTime=1;boss.vx=Math.sign(player.x-boss.x)*70;boss.vy=player.y>400?-90:90;return;}
        boss.chargeWarning=plan;
        boss.chargeCooldown=NORTH.chargeInterval;boss.vx=boss.vy=0;SOUND.warn();
      }else{for(const s of shots)if(!s.team&&dist(s,boss)<260){s.team=1;s.vx*=-1;s.vy*=-1;s.life=Math.min(s.life,2);}boss.blow=1;}
    }return;
  }
  if(region===0&&!boss.action){advance(boss,player,24,dt);if(dist(boss,player)<boss.r+12)hurt();}
  if(boss.action){const action=boss.action;if(action.kind==='stomp'&&action.t>1){action.x=player.x;action.y=player.y;}boss.action.t-=dt;if(action.kind==='stomp'&&action.t<=1&&!action.locked){action.locked=true;warning(action.x,action.y,70,Math.max(.01,action.t));}if(boss.action.t<=0){
    if(boss.action.kind==='stomp'){boss.x=boss.action.x;boss.y=boss.action.y;boss.landed=clock;}
    if(boss.action.kind==='cake'&&Math.random()<.25)foods.push({x:boss.action.x,y:boss.action.y,life:15,half:true});
    boss.action=null;
  }return;}
  if(boss.t>0)return;const phase=boss.phase++%4;boss.t=3;
  if(region===0){if(phase%2===0){boss.action={kind:'stomp',x:player.x,y:player.y,t:2,locked:false};}
    else fireAt(boss,225,{bounce:2,r:28,container:true});
  }else{
    if(phase===0)northFireworks();
    if(phase===1)warning(40+Math.floor(rand(0,3))*400,180,0,2.5,{w:400,h:445,damage:4});
    if(phase===2)for(let i=0;i<3;i++)enemy();
    if(phase===3){const top=Math.random()<.5;warning(40,top?180:402.5,0,2,{w:1200,h:222.5});boss.action={kind:'cake',t:2.5,x:rand(100,1180),y:top?290:510};}
  }
};
update=function(dt){
  if(region>2)return baseUpdate(dt);if(state!=='play')return;
  for(const p of platforms)if(p.disabled)p.disabled=Math.max(0,p.disabled-dt);
  if(region===0){regional.puddleTick-=dt;
    for(const p of regional.puddles){p.life-=dt;p.lock=Math.max(0,p.lock-dt);
      if(dist(p,player)>p.r+14)p.occupied=false;
      if(!p.lock&&!p.occupied&&dist(p,player)<p.r){player.slip=1.5;p.lock=3;p.occupied=true;}
    }regional.puddles=regional.puddles.filter(p=>p.life>0);
    if(regional.puddleTick<=0){regional.puddleTick=NORTH.puddleInterval;if(regional.puddles.length<10)northNewPuddle();}
  }
  const oldEnv=environment;const beforeX=player.x;
  regionEnemies(dt);if(state!=='play')return;northUpdateSweeps(dt);if(state!=='play')return;
  northUpdateProjectiles(dt);
  if(region===1&&!boss){progress=0;northTraffic(dt);}
  baseUpdate(dt);if(state!=='play')return;
  if(region===1&&!boss){routeAdvance();
    progress=24*Math.min(1,regional.travel/WORLD.routeLengths[1]);if(regional.travel>=WORLD.routeLengths[1]){complete();return;}
  }
  if(region===0&&boss){const dry=regional.dryers.some(d=>dist(d,player)<95);
    environment=clamp(oldEnv+dt*(dry?-.2:1/(12+(has(6)?1:0))),0,1);
  }
  if(region===2){const p=platforms.find(p=>p.disabled&&dist(p,player)<p.r);
    if(p){const safe=platforms.filter(q=>!q.disabled).sort((a,b)=>dist(a,player)-dist(b,player))[0];player.x=safe.x;player.y=safe.y;player.still=0;}
  }
};
backdrop=function(t){
  baseBackdrop(t);
  if(region===0){for(const p of regional.puddles){circle(p.x,p.y,p.r,'#83bdce65');rect(p.x-12,p.y-4,18,2,'#d3e9df80');}
    if(boss)for(const d of regional.dryers){circle(d.x,d.y,95,'#c9e3bf20');rect(d.x-18,d.y-25,36,50,'#d2ddd0');rect(d.x-12,d.y-14,24,12,'#437374');text('除濕',d.x-19,d.y+42,14);}
  }
  if(region===1&&!boss){for(const lane of regional.traffic){rect(lane.x-40,180,80,445,'#3e515c');
      for(let y=190;y<625;y+=55)rect(lane.x,y,3,24,'#ddcf96');}
    text(clock%NORTH.trafficCycle<NORTH.trafficOpen?'注意車流 · 等候空檔':'車流暫歇 · 向右前進',430,225,20);
  }
  if(region===2){for(const p of platforms)if(p.disabled){circle(p.x,p.y,p.r,'#254958');text(Math.ceil(p.disabled)+'秒',p.x-18,p.y,16);}
    for(const e of enemies)circle(e.x,e.y+14,27,'#876c53');
    const wind=northWindAt(clock);text('風向：'+(wind>0?'→ 強風':wind<0?'← 強風':'無風'),30,140,18);
  }
  for(const e of enemies){
    if(e.kind==='kite'&&!e.charge){ctx.strokeStyle='#ffc97855';ctx.lineWidth=NORTH.kiteRadius*2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.origin.x,e.origin.y);ctx.lineTo(e.target.x,e.target.y);ctx.stroke();ctx.lineWidth=1;ctx.lineCap='butt';text(Math.max(0,e.t).toFixed(1),e.x,e.y-30,14);}
    if(e.crash){circle(e.crash.p.x,e.crash.p.y,e.crash.p.r,'#efb06a65');text('撞擊 '+e.crash.t.toFixed(1),e.crash.p.x-30,e.crash.p.y,15);}
  }
  for(const s of regional.sweeps){ctx.fillStyle=s.wait>0?'#f9d79055':'#e9c57cb0';ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.arc(s.x,s.y,s.r,s.angle-s.arc/2,s.angle+s.arc/2);ctx.closePath();ctx.fill();}
  if(boss?.action?.kind==='stomp')circle(boss.action.x,boss.action.y,70,'#192e3a66');
  if(boss&&region===2&&boss.blow>0)text('吹氣！',boss.x-30,boss.y-70,20);
};

function northFireworks(){for(let i=0;i<5;i++){const target={x:i===4?B.r+180:rand(90,1190),y:rand(230,580)},wait=1.2+i*.25,origin={x:boss.x,y:Math.max(B.t+15,boss.y-60)};shoot(origin.x,origin.y,0,0,1,{vx:(target.x-origin.x)/wait,vy:(target.y-origin.y)/wait,life:wait,visualOnly:true,firework:true,r:4});if(target.x<B.r)hazards.push({x:target.x,y:target.y,r:70,t:wait,life:.65,firework:true,palette:i%3});}}

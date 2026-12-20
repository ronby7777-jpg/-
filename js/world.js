'use strict';

// Physical terrain and finite routes share one coordinate system. The camera
// translates entities, warnings and their hit shapes together, never the player alone.
const WORLD = Object.freeze(DATA.routes);
const world = {solids:[],route:null,foodTime:10,navigation:new Map()};
function blockedAt(x,y,r=12,height=-1){
 return world.solids.some(s=>height<(s.height??Infinity)&&Math.hypot(x-clamp(x,s.x,s.x+s.w),y-clamp(y,s.y,s.y+s.h))<r);
}
function traceWorld(ax,ay,bx,by,r=12,height=-1){
 const steps=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/3));let x=ax,y=ay;
 for(let i=1;i<=steps;i++){const nx=ax+(bx-ax)*i/steps,ny=ay+(by-ay)*i/steps;
  if(blockedAt(nx,ny,r,height))return{x,y,blocked:true,normalX:blockedAt(nx,y,r,height),normalY:blockedAt(x,ny,r,height)};
  if(height>=0&&region===3&&!boss&&elevation(nx,ny)>height+.001)return{x,y,blocked:true,heightBlocked:true};x=nx;y=ny;
 }return{x,y,blocked:false};
}
function moveEntity(e,dx,dy,r=12){
 const offset=world.route?.offset||0;
 const left=e===player?B.l+r:B.l+r-offset,right=e===player?B.r-r:B.r-r+(world.route?world.route.maxOffset-offset:0);
 let p=traceWorld(e.x,e.y,clamp(e.x+dx,left,e===player&&region===8&&boss?1070-r:right),e.y,r);e.x=p.x;
 p=traceWorld(e.x,e.y,e.x,clamp(e.y+dy,B.t+r,B.b-r),r);e.y=p.y;
}
function walkablePosition(x,y,r=18){
 x=clamp(x,B.l+r,B.r-r);y=clamp(y,B.t+r,B.b-r);
 if(!blockedAt(x,y,r))return{x,y};
 for(let d=12;d<1250;d+=12)for(let a=0;a<16;a++){const nx=clamp(x+Math.cos(a*Math.PI/8)*d,B.l+r,B.r-r),ny=clamp(y+Math.sin(a*Math.PI/8)*d,B.t+r,B.b-r);if(!blockedAt(nx,ny,r))return{x:nx,y:ny};}
 return{x:80,y:470};
}
function shiftRouteCamera(delta){
 if(!delta)return;
 const objects=new Set([player,...enemies,...shots,...foods,...hazards,...journey.effects,...journey.cats,...journey.syrup,...journey.clouds,...regional.traffic,...feedback.events]);
 for(const e of objects){e.x-=delta;if(Number.isFinite(e.ex))e.ex-=delta;if(e.queueTarget&&!objects.has(e.queueTarget)){objects.add(e.queueTarget);}}
 for(const wall of world.solids)wall.x-=delta;for(const hill of world.hills||[])hill.x-=delta;world.navigation.clear();world.route.offset+=delta;
}
function routeAdvance(){
 const route=world.route;if(!route)return;
 let next=route.offset;
 if(region===5){
  if(player.x>=1180)next=Math.min(route.maxOffset,next+1090);
  else if(player.x<=70)next=Math.max(0,Math.floor((next-1)/1090)*1090);
 }else next=clamp(route.offset+player.x-WORLD.cameraX,0,route.maxOffset);
 shiftRouteCamera(next-route.offset);
 route.distance=clamp(player.x+route.offset-WORLD.startX,0,route.length);
 if(region===1)regional.travel=route.distance;
 if(region===6)journey.travel=route.distance;
 progress=24*route.distance/route.length;
}
const worldEnter=enter;
enter=function(){world.solids=[];world.route=null;world.foodTime=D.rules.foodInterval;world.navigation.clear();worldEnter();Object.assign(player,{slip:0,wet:0,still:0,shieldGrace:0});if(region!==6)player.water=0;
 world.hills=[];if(!boss&&[3,5].includes(region))buildHills();
 if(region===6)buildAnpingMaze();
 if(!boss&&WORLD.routeLengths[region]){
  const length=WORLD.routeLengths[region];world.route={length,distance:0,offset:0,maxOffset:length-(WORLD.finishX-WORLD.startX)};
  player.x=WORLD.startX;player.y=region===5?390:470;
  if(region===1)regional.traffic=Array.from({length:13},(_,i)=>({x:260+i*190,direction:i%2?1:-1,t:.7+i%5*.24}));
  if(region===6){journey.syrup=Array.from({length:10},(_,i)=>({x:240+i*230,y:rand(250,570),r:35}));journey.clouds=Array.from({length:10},(_,i)=>({x:160+i*260,y:290+i%2*230,r:95}));}
 }
};
elevation=function(x,y){for(const h of world.hills||[])if(x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h)return clamp((x-h.x)/h.ramp,0,1);return 0;};
function terrainWaypoint(e,target,r){
 if(!traceWorld(e.x,e.y,target.x,target.y,r).blocked)return target;
 let graph=world.navigation.get(r);
 if(!graph){const points=[];
  for(const s of world.solids.filter(w=>w.x+w.w>=B.l-80&&w.x<=B.r+80))for(const x of [s.x-r-3,s.x+s.w+r+3])for(const y of [s.y-r-3,s.y+s.h+r+3])
   if(x>=B.l+r&&x<=B.r-r&&y>=B.t+r&&y<=B.b-r&&!blockedAt(x,y,r))points.push({x,y});
  graph=points.map(p=>({p,links:points.map((q,j)=>!traceWorld(p.x,p.y,q.x,q.y,r).blocked?{j,d:dist(p,q)}:null).filter(Boolean)}));world.navigation.set(r,graph);
 }
 const costs=graph.map(({p})=>traceWorld(p.x,p.y,target.x,target.y,r).blocked?Infinity:dist(p,target)),visited=new Set();
 for(let n=0;n<graph.length;n++){let best=-1;for(let i=0;i<graph.length;i++)if(!visited.has(i)&&(best<0||costs[i]<costs[best]))best=i;
  if(best<0||!Number.isFinite(costs[best]))break;visited.add(best);
  for(const link of graph[best].links)costs[link.j]=Math.min(costs[link.j],costs[best]+link.d);
 }
 let result=e,best=Infinity;
 graph.forEach(({p},i)=>{const score=dist(e,p)+costs[i];if(score<best&&!traceWorld(e.x,e.y,p.x,p.y,r).blocked){best=score;result=p;}});
 return result;
}
advance=function(e,target,speed,dt){
 if(e.attackLock>0)return;
 const waypoint=region===6&&e.kind==="dutch"?anpingWaypoint(e,target):terrainWaypoint(e,target,e.r||14);
 const n=dist(e,waypoint)||1,step=Math.min(n,speed*dt);moveEntity(e,(waypoint.x-e.x)/n*step,(waypoint.y-e.y)/n*step,e.r||14);
};
const worldDrop=safeDrop,worldEnemy=enemy;
safeDrop=function(x,y,extra={}){const p=walkablePosition(x,y);worldDrop(p.x,p.y,extra);};
enemy=function(){worldEnemy();const e=enemies[enemies.length-1];Object.assign(e,walkablePosition(e.x,e.y,e.r||14));};
const worldUpdate=update;
update=function(dt){if(state!=='play')return;worldUpdate(dt);if(state!=='play')return;
 if(region===5&&!boss){routeAdvance();if(world.route.distance>=world.route.length||(!remaining&&!enemies.length)){complete();return;}}
 world.foodTime-=dt;
 if(world.foodTime<=0){world.foodTime=rand(35,50);if(Math.random()<.5&&foods.filter(f=>!f.water&&!f.sauce).length<1)safeDrop(player.x+rand(-220,220),player.y+rand(-150,150));}
};
const worldBackdrop=backdrop;
backdrop=function(t){worldBackdrop(t);
 if(world.hills?.length)drawHills();
 if(world.route){const route=world.route,offset=route.offset;
  if(region===5){for(let x=-offset%180;x<1280;x+=180){rect(x,354,74,4,'#ddc69b');rect(x+60,420,90,4,'#746550');}}
  const finish=WORLD.startX+route.length-offset;
  if(finish<1250){rect(finish,240,6,345,'#efd997');text(region===5?(wave===2?'小火車車站':'下一段山路'):region===1?'台北 101':'離開糖雲',finish-140,270,19);}
 }
};
const worldRender=render;
render=function(t){worldRender(t);if(!player||['menu','settings','bind'].includes(state)||!world.route)return;
 const route=world.route,label=region===5?'山路 '+(wave+1)+'/3':region===1?'前往 101':'穿越台南';
 rect(388,116,505,43,'#173a45df');text(label+' · '+Math.round(route.distance)+' / '+route.length,405,140,16);
 rect(398,149,480,5,'#34565d');rect(398,149,480*route.distance/route.length,5,'#e6d299');
 
};

function buildHills(){
 const count=region===3?2:7;
 for(let i=0;i<count;i++){
  const x=(region===3?240+i*490:330+i*490)+rand(-60,55),y=region===5?(i%2?460:205):rand(215,390),w=rand(185,270),h=region===5?rand(68,105):rand(80,135),ramp=rand(65,96);
  world.hills.push({x,y,w,h,ramp});
  for(const sy of [y,y+h-8])world.solids.push({x:x+ramp,y:sy,w:w-ramp,h:8,height:1});
  world.solids.push({x:x+w-8,y,w:8,h,height:1});
 }
}
function drawHills(){for(const h of world.hills){
 if(h.x+h.w<40||h.x>1240)continue;
 for(let k=0;k<h.w;k+=6){const rise=Math.min(1,k/h.ramp),lift=Math.round(rise*18);
 rect(h.x+k,h.y+lift,6,h.h,'#675f4d');rect(h.x+k,h.y,6,h.h-3,'rgb('+Math.round(105+rise*36)+','+Math.round(118+rise*29)+',91)');
 if(k%24===0)rect(h.x+k,h.y+h.h-3,5,lift+4,'#988766');if(k<h.ramp&&k%18===0)rect(h.x+k,h.y+8,3,h.h-15,'#c5b78d');}
 }}

function buildAnpingMaze(){
 const cols=16,rows=7,cells=Array.from({length:cols*rows},(_,i)=>({x:77.5+i%cols*75,y:212+Math.floor(i/cols)*63.5,links:[],depth:-1}));
 const stack=[0];cells[0].depth=0;
 while(stack.length){
  const i=stack[stack.length-1],c=cells[i];
  const options=[i-cols,i+cols,...(i%cols?[i-1]:[]),...(i%cols<cols-1?[i+1]:[])].filter(j=>cells[j]?.depth===-1);
  if(!options.length){stack.pop();continue;}
  const j=pick(options);cells[j].depth=c.depth+1;c.links.push(j);cells[j].links.push(i);stack.push(j);
 }
 cells.forEach((c,i)=>{
  if(i%cols<cols-1&&!c.links.includes(i+1))world.solids.push({x:c.x+33.5,y:c.y-32,w:8,h:64});
  if(i<cols*(rows-1)&&!c.links.includes(i+cols))world.solids.push({x:c.x-37.5,y:c.y+27.75,w:75,h:8});
 });
 world.maze={cells,exit:cells.reduce((a,b)=>a.depth>b.depth?a:b),cloudTime:0,waterTime:15};
 player.x=cells[0].x;player.y=cells[0].y;journey.clouds=[];
 for(let i=0;i<25;i++)spawnSugarCloud(rand(5,12));
 for(const e of enemies)Object.assign(e,{x:cells.at(-1).x,y:cells.at(-1).y});
}
function spawnSugarCloud(life){
 const candidates=Array.from({length:7},()=>pick(world.maze.cells));const clearance=p=>journey.clouds.reduce((d,c)=>Math.min(d,dist(p,c)),Infinity);const c=candidates.reduce((a,b)=>clearance(a)>=clearance(b)?a:b);journey.clouds.push({x:c.x+rand(-20,20),y:c.y,r:rand(48,78),life,drift:rand(-8,8)});
}
function updateAnpingClouds(dt){
 const maze=world.maze;maze.cloudTime-=dt;maze.waterTime-=dt;
 if(maze.cloudTime<=0){spawnSugarCloud(12);maze.cloudTime=.45;}
 if(maze.waterTime<=0){maze.waterTime=rand(18,25);if(Math.random()<.55){const c=pick(maze.cells);safeDrop(c.x,c.y,{water:true,life:18});}}
 for(const c of journey.clouds){c.life-=dt;c.x+=c.drift*dt;}
 journey.clouds=journey.clouds.filter(c=>c.life>0);
}
function drawAnpingMaze(){
 if(!world.maze)return;
 rect(40,180,1200,445,'#c4ac8c');
 for(const w of world.solids){
  rect(w.x,w.y+2,w.w,w.h,'#815949');rect(w.x,w.y,w.w,w.h-3,'#ad6951');
  if(w.w>w.h){for(let x=w.x+8;x<w.x+w.w;x+=16)rect(x,w.y,2,6,'#cc9270');}
  else for(let y=w.y+8;y<w.y+w.h;y+=12)rect(w.x,y,w.w,2,'#cc9270');
 }
 if(enemies.some(e=>e.kind==='dutch'))text('強敵現身 · '+D.regions[6][1],860,145,18,'#ffe2a6');
 const gate=world.maze.exit;rect(gate.x-21,gate.y-17,42,32,'#365444');text('出口',gate.x-18,gate.y+5,16,'#fff6cf');
 ctx.save();ctx.beginPath();ctx.rect(40,180,1200,445);ctx.clip();
 for(const c of journey.clouds){ctx.globalAlpha=Math.min(.48,c.life*.4);circle(c.x,c.y,c.r*.72,'#fff1ed');circle(c.x-c.r*.46,c.y+3,c.r*.51,'#ffe6e9');circle(c.x+c.r*.42,c.y+6,c.r*.54,'#fff5ef');}ctx.restore();
 rect(456,112,368,43,'#243d42');text('安平古堡迷宮　剩餘 '+Math.max(0,Math.ceil(90-clock))+' 秒',480,141,21,'#ffe6ad');
}
function loseInAnping(){
 state='lost';keys={};if(mode==='story')clearWaveStart();
 ui('<svg viewBox="0 0 480 180" role="img" aria-label="安平老街裡，旅人疑惑地拿著倒過來的地圖" style="width:min(480px,75vw);max-height:24vh;background:#394854"><path fill="#a66950" d="M0 64h480v94H0z"/><path fill="#d89f72" d="M0 58h120v9H0zm154 0h148v9H154zm182 0h144v9H336z"/><path fill="#513d40" d="M24 83h48v75H24zm320 0h55v75h-55z"/><text x="150" y="50" fill="#ffe6af" font-size="22">安 平 老 街</text><path fill="#75ac94" d="M195 115h45v60h-45z"/><path fill="#edc398" d="M197 81h39v36h-39z"/><path fill="#343d47" d="M194 77h42v12h-42zm6 17h9v3h-9zm20 2h9v3h-9z"/><g transform="translate(249 144) rotate(168)"><path fill="#eddbac" d="M-35-21l24 3 23-5 24 4v39l-24-4-23 6-24-4z"/><path fill="none" stroke="#69969c" stroke-width="3" d="M-30 8l22-10 16 5 24-11"/><text x="-27" y="0" font-size="12">北↑</text></g><text x="244" y="91" fill="#ffdc88" font-size="32">？</text></svg><h1>迷失結局</h1><p>繞回同一間老店時，你才發現手上的地圖拿反了。</p>');
 if(mode==='practice')button('重新練習台南',()=>practiceSetup(6,0));
 button('返回選單',menu);
}

function anpingWaypoint(e,target){
 const cells=world.maze.cells;
 const index=p=>clamp(Math.floor((p.x-40)/75),0,15)+16*clamp(Math.floor((p.y-180)/63.5),0,6);
 const from=index(e),to=index(target);
 if(from===to)return target;
 const queue=[to],next=new Map([[to,to]]);
 for(let j=0;j<queue.length&&!next.has(from);j++)for(const n of cells[queue[j]].links){
  if(!next.has(n)){next.set(n,queue[j]);queue.push(n);}
 }
 const dest=cells[next.get(from)];
 return traceWorld(e.x,e.y,dest.x,dest.y,e.r).blocked?cells[from]:dest;
}

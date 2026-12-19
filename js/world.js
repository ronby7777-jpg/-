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
 const objects=new Set([player,...enemies,...shots,...foods,...hazards,...journey.effects,...journey.cats,...journey.syrup,...journey.clouds,...regional.traffic]);
 for(const e of objects){e.x-=delta;if(Number.isFinite(e.ex))e.ex-=delta;if(e.queueTarget&&!objects.has(e.queueTarget)){objects.add(e.queueTarget);}}
 for(const wall of world.solids)wall.x-=delta;for(const hill of world.hills||[])hill.x-=delta;world.navigation.clear();world.route.offset+=delta;
}
function routeAdvance(){
 const route=world.route;if(!route)return;
 const next=clamp(route.offset+player.x-WORLD.cameraX,0,route.maxOffset);
 shiftRouteCamera(next-route.offset);
 route.distance=clamp(player.x+route.offset-WORLD.startX,0,route.length);
 if(region===1)regional.travel=route.distance;
 if(region===6)journey.travel=route.distance;
 progress=24*route.distance/route.length;
}
const worldEnter=enter;
enter=function(){world.solids=[];world.route=null;world.foodTime=D.rules.foodInterval;world.navigation.clear();worldEnter();Object.assign(player,{slip:0,wet:0,still:0});if(region!==6)player.water=0;
 world.hills=[];if(!boss&&[3,5].includes(region))buildHills();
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
 const waypoint=terrainWaypoint(e,target,e.r||14);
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

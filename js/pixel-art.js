'use strict';
// Original 24×32 traveller artwork. Pixels share a 2px grid and a fixed ramp.
const travellerPixels=[
'........................','........................','.........oooooo.........','.......oohhhhhhoo.......','......ohHHHHHHhho.......','.....ohHLLLLHHHhho......','.....ohHHHHHHHHHho......','....ookkkkkkkkkkkko.....','...okKKKKKKKKKKKKKko....','....oooossssssoooo......','......osSSSSSSso........','......osSeSSeSso........','......osSSnSSSso........','.......osSmmSso.........','........osssso..........','......oooccccooo........','.....ocCCcbbcCCco.......','....ocCCCcbbcCCCco......','....osocCcbbcCcoso......','....osocCcbbcCcoso......','....osocCCccCCcoso......','.....oocCccccCcoo.......','......ocCccccCco........','......ocCCCCCCco........','.......okkkkkko.........','.......oppppppo.........','.......opPppPpo.........','.......opPoopPo.........','.......opPoopPo.........','......obBboobBbo........','......obBboobBbo........','.......ooo..ooo.........'];
const pixelCache=new Map();
function characterFrame(color,hat,direction,frame,hero){const key=[color,hat,direction,frame,hero].join('/');if(pixelCache.has(key))return pixelCache.get(key);const c=document.createElement('canvas');c.width=24;c.height=34;const g=c.getContext('2d'),p={o:'#172333',h:hero?'#86603d':hat,H:hero?'#c49454':hat,L:hero?'#ebc67f':'#6c7f91',k:'#342b36',K:hero?'#ad6949':'#344459',s:'#aa715b',S:'#edbc8c',e:'#182c3c',n:'#cc9571',m:'#804d4b',c:'#284e54',C:color,b:'#d4af6d',p:'#24354e',P:'#455975',B:'#89684d'};
for(let y=0;y<32;y++)for(let x=0;x<24;x++){let ch=travellerPixels[y][x];if(!ch||ch==='.')continue;
 if(direction==='up'&&y>=9&&y<=14)ch=y<13?'h':'s';
 if(direction==='up'&&y>=16&&y<=23&&x>=8&&x<=15)ch=x===8||x===15||y===16||y===23?'h':'b';
 if((direction==='left'||direction==='right')&&y>=10&&y<=13){if(ch==='e')ch=(direction==='left'?x<12:x>12)?'e':'S';}
 let px=x,py=y;if(y>=26){const step=frame===1?1:frame===3?-1:0;py+=x<12?step:-step;}else if(y>=17&&y<=21&&(x<7||x>16))py+=frame===1?(x<12?-1:1):frame===3?(x<12?1:-1):0;
 if((direction==='left'||direction==='right')&&y>=15&&x>6&&x<18)px=8+Math.floor((x-7)*.72);
 g.fillStyle=p[ch];g.fillRect(px,py,1,1);
}pixelCache.set(key,c);return c;}
const originalTraveller=typeof presentationHuman==='function'?presentationHuman:null;if(originalTraveller)presentationHuman=function(x,y,color,direction='down',stride=0,scale=1,hat='#263e48',hero=false){if(hero){ctx.save();ctx.translate(x,y);if(player?.slip>0&&state==="play"){const f=1-player.slip/1.5;ctx.translate(0,9*Math.sin(Math.PI*f));ctx.rotate(-1.25*Math.sin(Math.PI*f));}else ctx.translate(0,-Math.abs(stride)*.7);originalTraveller(0,0,color,direction,stride,scale,hat,true);ctx.restore();return;}if(region!==4){originalTraveller(x,y,color,direction,stride,scale,hat,false);return;}const frame=Math.abs(stride)<.4?0:stride>0?1:3,c=characterFrame(color,hat,direction,frame,hero);rect(x-17*scale,y+14*scale,34*scale,6*scale,'#0e182c55');ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(x-24*scale),Math.round(y-47*scale),48*scale,68*scale);};
function pixelEllipse(x,y,rx,ry,color){for(let row=-ry;row<=ry;row+=2){const half=Math.sqrt(Math.max(0,1-row*row/(ry*ry)))*rx;rect(x-Math.floor(half/2)*2,y+row,Math.floor(half/2)*4,2,color);}}
function drawVehicle(s){ctx.save();ctx.translate(Math.round(s.x),Math.round(s.y));ctx.rotate(Math.atan2(s.vy,s.vx)+Math.PI/2+(s.crashed?s.spin*(1-s.life):0));const bike=s.vehicle==='scooter',bus=s.vehicle==='bus',length=bus?78:bike?38:56,w=bike?16:32;
rect(-w/2-3,-length/2+5,w+6,length,'#111c2944');
if(bike){rect(-4,-22,8,44,'#142333');rect(-7,-13,14,29,'#a5484c');rect(-5,-12,10,15,'#e7846a');rect(-12,-10,24,4,'#152333');pixelEllipse(0,0,8,9,'#26394b');pixelEllipse(0,-4,7,6,'#e4d5b5');rect(-6,-8,12,4,'#405669');rect(-4,-20,8,3,'#fff0b4');}
else{rect(-w/2-3,-length/2+10,5,12,'#111d2d');rect(w/2-2,-length/2+10,5,12,'#111d2d');rect(-w/2-3,length/2-17,5,12,'#111d2d');rect(w/2-2,length/2-17,5,12,'#111d2d');const c=s.vehicle==='taxi'?'#e3b750':bus?'#578d8c':'#a45758',light=s.vehicle==='taxi'?'#ffe084':bus?'#9ec7b9':'#dc8b78';rect(-w/2,-length/2,w,length,'#1b293b');rect(-w/2+2,-length/2+3,w-4,length-6,c);rect(-w/2+4,-length/2+4,w-8,8,light);rect(-w/2+4,-length/2+15,w-8,bus?43:23,'#233b53');rect(-w/2+6,-length/2+16,w-12,6,'#8bb3bf');rect(-w/2+6,-length/2+24,w-12,bus?24:10,c);rect(-w/2+3,-length/2+1,7,3,'#fff2c0');rect(w/2-10,-length/2+1,7,3,'#fff2c0');rect(-w/2+3,length/2-5,6,3,'#f78572');rect(w/2-9,length/2-5,6,3,'#f78572');if(s.vehicle==='taxi')rect(-6,-3,12,5,'#fff0b7');if(bus)for(let y=-20;y<26;y+=12)rect(-12,y,24,2,'#b9d6cb');}ctx.restore();}
function drawTypedProjectile(s,t){if(s.car){drawVehicle(s);return;}ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));
if(s.waterJet){for(let i=0;i<4;i++){const y=Math.round(Math.sin(t*24+i)*2);rect(-24+i*6,y-2,7,4,'#5ebedb');rect(-24+i*6,y-2,5,1,'#c1f6ff');}pixelEllipse(2,0,7,4,'#76d6ee');rect(1,-3,5,2,'#e0fcff');}else if(s.solar){rect(-24,-2,28,4,'#ffbd51');rect(1,-5,6,10,'#fff1a1');rect(7,-2,5,4,'#fffada');}else if(s.container){rect(-35,-20,70,40,'#452f35');rect(-32,-17,64,34,'#ab6347');for(let x=-28;x<29;x+=8)rect(x,-15,3,30,'#df9b65');rect(27,-18,3,36,'#eed1a1');}else if(s.garbage){ctx.rotate(t*5);rect(-9,-5,18,10,'#213147');rect(-7,-4,14,8,'#d5dec9');rect(-6,-3,6,6,'#7baa9a');rect(5,-3,4,7,'#aa7962');}
else if(s.firework){for(let i=1;i<7;i++)rect(-i*6,-1+(i%2)*2,4,2,i<3?'#ffe49b':'#d87b52');rect(-5,-4,11,8,'#ce645c');rect(-3,-4,3,8,'#f2cf83');rect(6,-2,4,4,'#fff3bb');}
else if(s.team&&region===0){rect(-14,-10,28,20,'#493c44');rect(-12,-8,24,16,'#b17a52');for(let x=-9;x<12;x+=6)rect(x,-7,2,14,'#e0b77b');}
else if(s.team&&region===7){rect(-10,-6,20,12,'#cfbd79');rect(-8,-4,16,8,'#78a188');rect(-3,-3,6,6,'#dbcf96');}
else if(s.team&&region===8){pixelEllipse(0,0,11,5,'#479caf');rect(-6,-3,10,2,'#b0ebda');rect(-16,-1,8,2,'#77c3ce');}
else if(s.explosive){pixelEllipse(0,0,10,10,'#765b4b');pixelEllipse(-1,-2,8,7,'#d8b583');rect(-5,-5,5,3,'#f6d9a1');}
else if(s.pellet){pixelEllipse(0,0,s.r,s.r,'#7d8993');rect(-s.r*.6,-s.r*.6,s.r*.8,s.r*.4,'#d8e3d4');}
else{rect(-10,-2,13,4,s.team?'#dd9866':'#e8cf86');rect(1,-2,5,4,'#fff3be');}ctx.restore();}
function drawFireworkBurst(h){const u=clamp(1-h.life/.65,0,1),colors=[['#ffdb7d','#e8667e'],['#a4f3e2','#58abbc'],['#d3b4ff','#bc75b4']][h.palette||0];ctx.save();ctx.globalAlpha=1-u*.8;for(let i=0;i<32;i++){const a=i*Math.PI/16,r=h.r*(.2+.8*Math.sqrt(u));for(let k=0;k<4;k++){const d=r-k*5;rect(h.x+Math.cos(a)*d-2,h.y+Math.sin(a)*d-2,4,4,k<2?colors[0]:colors[1]);}}pixelEllipse(h.x,h.y,8*(1-u),8*(1-u),'#fff3c6');ctx.restore();}
const artBackdrop=backdrop;
backdrop=function(t){artBackdrop(t);if(region===1&&!boss)return;
 // Small staggered tiles, cracks, pebbles and curb depth unify the ground plane.
ctx.save();ctx.beginPath();ctx.rect(40,190,1200,435);ctx.clip();
if(![2,6].includes(region)){for(let y=205;y<625;y+=28)for(let x=40+(y%56?14:0);x<1240;x+=56){const n=(x*13+y*7)%19;rect(x,y,52,1,'#121f3328');rect(x,y,1,25,'#121f3328');if(n<4){rect(x+9,y+8,8,2,'#d0c4a324');rect(x+15,y+10,3,2,'#192a3d33');}}}
for(let x=60;x<1240;x+=86){const y=607+(x%3)*3;if([3,5,7,8,9].includes(region)){rect(x,y,2,9,'#234a42');rect(x-3,y+3,2,5,'#66866a');rect(x+4,y+1,2,7,'#8aa172');}else{rect(x,y,13,3,'#263a4c');rect(x+2,y,5,1,'#a5aaa0');}}
ctx.restore();
// Tiled shopfronts and foliage at the panorama edge keep battle space readable.
if([0,1,4,6,7,9].includes(region)){for(const x of [50,170,980,1100]){rect(x+7,107,100,54,'#172838');rect(x,96,100,61,region===6?'#b88a6c':'#758b85');rect(x-4,90,108,13,'#3a414c');for(let i=0;i<12;i++){rect(x+i*8,91,6,4,'#b77660');rect(x+i*8,97,6,3,'#865849');}rect(x+12,112,28,38,'#263e50');rect(x+16,116,20,17,'#d8b97b');rect(x+55,112,32,30,'#304b5c');rect(x+59,115,24,12,'#90adb1');rect(x+69,112,3,30,'#cfb68a');rect(x+10,149,80,5,'#c6b79a');}}
else for(const x of [80,200,1030,1170]){rect(x-5,115,10,46,'#674f49');for(let row=0;row<4;row++){const w=58-row*11;pixelEllipse(x,125-row*13,w/2,14,row%2?'#49766a':'#365e5c');rect(x-w/3,121-row*13,w/3,2,'#80a078');}}
};
let titleMapCache=null;
if(typeof presentationMap==='function')presentationMap=function(t){if(titleMapCache){ctx.drawImage(titleMapCache,0,0);return;}rect(0,0,1280,720,'#14283e');for(let y=20;y<720;y+=24)for(let x=0;x<1280;x+=40)rect(x+((y/24)%2)*12,y,19,1,'#426b7b22');
// Geographic silhouette: north-east tip, broad western plains, steep east coast, Hengchun tail.
const outline=[[811,98],[838,115],[853,131],[839,155],[826,176],[818,204],[811,235],[800,266],[793,301],[781,334],[769,371],[755,408],[736,444],[716,478],[695,510],[677,538],[670,564],[657,591],[647,605],[635,586],[626,566],[606,548],[591,522],[581,490],[583,459],[591,426],[604,390],[622,351],[641,314],[658,276],[679,243],[702,208],[721,181],[745,157],[771,139],[791,119]];
ctx.save();ctx.beginPath();ctx.moveTo(...outline[0]);for(const p of outline.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fillStyle='#c3b483';ctx.fill();ctx.clip();for(let y=100;y<610;y+=4)for(let x=575;x<855;x+=4){const ridge=780-(y-140)*.27,d=Math.abs(x-ridge),noise=((x*7+y*11)%23)/23;rect(x,y,4,4,d<13?'#456a59':d<30?'#64846b':d<55?'#91a276':noise>.6?'#b3b584':'#a2ad7c');}ctx.restore();ctx.strokeStyle='#d6c596';ctx.lineWidth=3;ctx.stroke();
for(const [x,y,label]of [[804,135,'基隆'],[780,160,'臺北'],[683,288,'新竹'],[635,386,'臺中'],[602,480,'臺南'],[638,542,'高雄'],[785,326,'花蓮']]){rect(x-3,y-3,6,6,'#ffe1a1');text(label,x+12,y+4,14,'#dfd9b4');}rect(462,338,13,10,'#9faa7a');rect(478,356,8,9,'#b8b582');text('澎湖',431,387,14);rect(348,255,18,11,'#a9ac7b');text('金門',332,243,14);text('山海之間・一路向前',690,660,20,'#b5c8bf');titleMapCache=document.createElement('canvas');titleMapCache.width=1280;titleMapCache.height=720;titleMapCache.getContext('2d').drawImage(canvas,0,0);};
function drawCash(e,k){
 for(let i=0;i<15;i++){
  const a=i*2.4,r=12+105*k,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r*.65-42*Math.sin(k*Math.PI);
  ctx.save();ctx.translate(x,y);ctx.rotate(a+k*6);ctx.globalAlpha=Math.min(1,(1-k)*4);
  if(i%3===0){pixelEllipse(0,0,5,5,'#e9ba54');rect(-1,-3,2,6,'#fff09a');}
  else{rect(-9,-5,18,10,'#365b45');rect(-8,-4,16,8,'#b8da91');rect(-3,-3,6,6,'#629467');}
  ctx.restore();
 }
}
function drawFallingBlock(h){
 const height=180*Math.max(0,h.t)*(2-Math.max(0,h.t));
 const x=h.x,y=h.y-height;pixelEllipse(x,h.y,24,7,'#20334266');
 ctx.save();ctx.translate(x,y);ctx.rotate(-.18+Math.max(0,h.t)*1.2);
 for(const [a,c] of [[-.4,'#596d78'],[1.5,'#a7b6b3'],[3.3,'#789098'],[4.7,'#c2cebf']]){
 ctx.save();ctx.rotate(a);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-4,1);ctx.lineTo(-10,-24);ctx.lineTo(4,-28);ctx.lineTo(7,-5);ctx.closePath();ctx.fill();ctx.restore();
 }ctx.restore();
}
const animateActorBase=typeof drawPresentationActor==='function'?drawPresentationActor:null;
if(animateActorBase)drawPresentationActor=function(e,kind=e.kind||'player',t=presentation.time){
 if(kind==='player'||kind==='garbage'){animateActorBase(e,kind,t);return;}
 const walk=Math.sin(t*8+e.x*.03),motion=e.stun?0:walk;
 ctx.save();ctx.translate(0,-Math.abs(motion)*2);
 if(kind==='iron'){drawIronFigure(e,motion);}else if(region===4&&['pistol','rifle','shotgun','machete','grenade'].includes(kind)){drawStreetYouth(e,kind,motion);}else if(kind==='lion'&&e.leap){ctx.translate(0,-30*Math.sin(Math.PI*e.leap.elapsed/e.leap.duration));animateActorBase(e,kind,t);}else if(['engineer','veteran'].includes(kind)){
  const iron=kind==='iron',x=e.x,y=e.y,coat=iron?'#7397a5':kind==='veteran'?'#587782':'#8cbac3';
  originalTraveller(x,y,coat,presentationDirection(e),Math.round(motion*3),iron?1.15:1,iron?'#354f5d':'#393c42');
  if(iron){rect(x-9,y-21,19,4,'#b7c8cc');rect(x-5,y-4,10,6,'#d9ac65');}
  else{rect(x-9,y-19,7,5,'#263c4d');rect(x+1,y-19,7,5,'#263c4d');rect(x-2,y-18,3,2,'#263c4d');rect(x+2,y-6,5,7,'#f1e9bf');rect(x+11,y+2,11,13,'#425463');rect(x+13,y+3,7,8,'#92c9c5');}
 }else animateActorBase(e,kind,t);
 ctx.restore();
};
const animateBossBase=typeof presentationBoss==='function'?presentationBoss:null;
if(animateBossBase)presentationBoss=function(i,e,t=presentation.time,assembly=1){
 const x=e.x,y=e.y;ctx.save();
 if(i===4){
 const side=player&&player.x<x?-1:1,k=e.grin?Math.sin(Math.PI*clamp(e.grin/.6,0,1)):0;
 ctx.translate(x,y);ctx.scale(side,1);const step=Math.sin(t*7)*2;
 rect(-23,-47,46,60,'#182031');rect(-28,-42,12,51,'#293143');rect(16,-44,14,43,'#344053');
 rect(-14,-40,24,34,'#d8cfba');rect(-7,-39,7,24,'#a74948');rect(-17,-38,9,28,'#40455b');rect(6,-40,10,34,'#323a4a');rect(12,-24,9,3,'#dfb76c');
 rect(-16,-77,32,31,'#c19878');rect(-18,-79,36,11,'#262633');rect(-12,-83,28,6,'#42404a');rect(-14,-68,32,7,'#242839');rect(6,-54,12,3,'#765549');
 rect(-16,9,12,24+step,'#242b3c');rect(-18,29+step,17,7,'#121d2a');ctx.rotate(-k*1.5);rect(5,8,13,23,'#364054');rect(4,28,22,7,'#161f30');
 }else if(i===7){
 const p=riverEscapePose(e);ctx.translate(p.x,p.y);ctx.rotate(p.angle);
 pixelEllipse(0,-45,17,19,'#d5a582');rect(-14,-42,6,3,'#554a46');rect(5,-42,6,3,'#554a46');rect(-6,-32,12,3,'#a26b53');
 rect(-20,-26,40,43,'#477db0');rect(-8,-25,15,6,'#c1d3d9');rect(-1,-18,3,30,'#7196b8');rect(-26,-22,8,31,'#527ea4');rect(19,-21,9,29,'#527ea4');rect(-14,17,10,20,'#34465a');rect(4,17,10,20,'#34465a');
 const age=clock-e.flagAt;if(age>=0&&age<.86){const swing=clamp((age-.44)/.32,0,1);ctx.rotate(e.attackFacing-.95+1.9*swing);rect(8,-3,125,6,'#dfbf82');rect(87,-31,48,28,'#be594a');rect(95,-25,12,10,'#f4dd9e');rect(135,-30,13,18,'#ea8970');}
 }else{
 if(i===0&&clock-e.landed<.32){const f=1-(clock-e.landed)/.32;ctx.translate(x,y);ctx.scale(1+.2*f,1-.25*f);ctx.translate(-x,-y);pixelEllipse(x,y+40,60+30*(1-f),6,'#cad4c0aa');}
 if(i===9&&e.pounce&&clock-e.pounce.at<.22){const u=clamp((clock-e.pounce.at)/.22,0,1);ctx.translate((e.pounce.x-e.x)*(1-u),(e.pounce.y-e.y)*(1-u)-38*Math.sin(Math.PI*u));}if(i===9&&e.attackLock>0){const f=1-clamp((e.attackLock-.22)/.65,0,1);ctx.translate(Math.cos(e.attackFacing||0)*18*f,-22*Math.sin(Math.PI*f));}
 ctx.translate(0,Math.sin(t*3+i)*2);animateBossBase(i,e,t,assembly);
 }ctx.restore();
};
function seaSurface(t,left=1070){
 rect(left,165,1280-left,465,'#376c85');
 for(let y=180;y<620;y+=17)for(let x=left;x<1280;x+=42)rect(x+Math.sin(t*2+y)*6,y,16,3,'#79afbb');
}
const travelBackdrop=backdrop;
backdrop=function(t){travelBackdrop(t);if(region===8&&boss)seaSurface(t);};
function showSunrise(u){
 rect(0,0,1280,720,'#777591');rect(0,280,1280,390,'#daa477');
 circle(765,410-u*175,62,'#ffe39a');
 for(let i=0;i<8;i++)mountain(i*200-100,530,430,140+i%3*38,i%2?'#556d70':'#455e65');
 for(let i=0;i<12;i++)pixelEllipse(i*125,520+Math.sin(i+u)*22,105,27,'#d8dfd6');
 text('阿里山日出',100,636,32,'#ffedcb');
}

function drawIronFigure(e,m){
 const x=e.x,y=e.y,d=Math.round(m*3);
 pixelEllipse(x,y+17,18,5,'#24313a66');
 for(const side of [-1,1]){
 const leg=x+side*7;rect(leg-4,y+5,8,13,'#596b78');pixelEllipse(leg,y+12+side*d,5,5,'#acb8ba');rect(leg-4,y+15+side*d,9,7,'#687c88');
 const arm=x+side*17;pixelEllipse(arm,y-10,7,7,'#b6c4c6');rect(arm-3,y-6-side*d,7,15,'#657782');rect(arm-2,y-5-side*d,2,10,'#d3ded9');
 }
 pixelEllipse(x,y-4,13,16,'#7e919a');rect(x-8,y-11,5,15,'#c8d5d3');rect(x-7,y+4,16,3,'#495a68');
 pixelEllipse(x,y-28,11,12,'#92a3aa');rect(x-7,y-36,9,3,'#dfe6df');rect(x-7,y-29,14,4,'#37474e');rect(x-4,y-28,8,2,'#bbefdd');
}
function drawStreetYouth(e,kind,m){
 const x=e.x,y=e.y,side=player.x<x?-1:1,step=Math.round(m*3);
 const jacket={pistol:'#537477',rifle:'#524f6e',shotgun:'#975e47',machete:'#47576a',grenade:'#7d714d'}[kind];
 ctx.save();ctx.translate(x,y);ctx.scale(side,1);ctx.rotate(-.06);
 rect(-11,5,8,15+step,'#293143');rect(2,5,8,15-step,'#384153');
 rect(-13,16+step,12,5,'#e6dfc8');rect(1,16-step,14,5,'#e6dfc8');
 rect(-12,-13,24,23,jacket);rect(-4,-12,8,22,'#eae1ca');rect(-12,-12,3,16,'#b2b4aa');
 rect(-14,-10,6,15,'#c08d6c');rect(-14,-4,6,2,'#3c5960');rect(-13,-1,4,3,'#495f64');
 rect(-8,-29,17,17,'#daa583');rect(-10,-32,17,7,'#292a35');rect(-7,-35,16,5,'#33313c');rect(5,-36,8,5,'#463b3d');rect(-9,-25,4,6,'#79645e');rect(5,-24,4,2,'#372d32');
 rect(-4,-12,3,4,'#e4c36f');rect(-1,-9,5,2,'#eed58b');rect(4,-12,2,4,'#e4c36f');
 if(kind==='grenade')pixelEllipse(13,0,6,7,'#707e59');else presentationWeapon(6,1,kind==='machete'?4:kind==='pistol'?1:5,'right');
 ctx.restore();
}

const uncachedMountainBackdrop=backdrop;
backdrop=function(t){
 if(region!==5||boss||!world.route){uncachedMountainBackdrop(t);return;}
 const page=world.route;
 if(!page.image||page.imageOffset!==page.offset){
  uncachedMountainBackdrop(0);
  page.image=document.createElement('canvas');page.image.width=1280;page.image.height=720;
  page.image.getContext('2d').drawImage(canvas,0,0);page.imageOffset=page.offset;
 }else ctx.drawImage(page.image,0,0);
};

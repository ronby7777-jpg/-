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
if(typeof presentationHuman==='function')presentationHuman=function(x,y,color,direction='down',stride=0,scale=1,hat='#263e48',hero=false){const frame=Math.abs(stride)<.4?0:stride>0?1:3,c=characterFrame(color,hat,direction,frame,hero);rect(x-17*scale,y+14*scale,34*scale,6*scale,'#0e182c55');ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(x-24*scale),Math.round(y-47*scale),48*scale,68*scale);};
function pixelEllipse(x,y,rx,ry,color){for(let row=-ry;row<=ry;row+=2){const half=Math.sqrt(Math.max(0,1-row*row/(ry*ry)))*rx;rect(x-Math.floor(half/2)*2,y+row,Math.floor(half/2)*4,2,color);}}
function drawVehicle(s){ctx.save();ctx.translate(Math.round(s.x),Math.round(s.y));ctx.rotate(Math.atan2(s.vy,s.vx)+Math.PI/2);const bike=s.vehicle==='scooter',bus=s.vehicle==='bus',length=bus?78:bike?38:56,w=bike?16:32;
rect(-w/2-3,-length/2+5,w+6,length,'#111c2944');
if(bike){rect(-4,-22,8,44,'#142333');rect(-7,-13,14,29,'#a5484c');rect(-5,-12,10,15,'#e7846a');rect(-12,-10,24,4,'#152333');pixelEllipse(0,0,8,9,'#26394b');pixelEllipse(0,-4,7,6,'#e4d5b5');rect(-6,-8,12,4,'#405669');rect(-4,-20,8,3,'#fff0b4');}
else{rect(-w/2-3,-length/2+10,5,12,'#111d2d');rect(w/2-2,-length/2+10,5,12,'#111d2d');rect(-w/2-3,length/2-17,5,12,'#111d2d');rect(w/2-2,length/2-17,5,12,'#111d2d');const c=s.vehicle==='taxi'?'#e3b750':bus?'#578d8c':'#a45758',light=s.vehicle==='taxi'?'#ffe084':bus?'#9ec7b9':'#dc8b78';rect(-w/2,-length/2,w,length,'#1b293b');rect(-w/2+2,-length/2+3,w-4,length-6,c);rect(-w/2+4,-length/2+4,w-8,8,light);rect(-w/2+4,-length/2+15,w-8,bus?43:23,'#233b53');rect(-w/2+6,-length/2+16,w-12,6,'#8bb3bf');rect(-w/2+6,-length/2+24,w-12,bus?24:10,c);rect(-w/2+3,-length/2+1,7,3,'#fff2c0');rect(w/2-10,-length/2+1,7,3,'#fff2c0');rect(-w/2+3,length/2-5,6,3,'#f78572');rect(w/2-9,length/2-5,6,3,'#f78572');if(s.vehicle==='taxi')rect(-6,-3,12,5,'#fff0b7');if(bus)for(let y=-20;y<26;y+=12)rect(-12,y,24,2,'#b9d6cb');}ctx.restore();}
function drawTypedProjectile(s,t){if(s.car){drawVehicle(s);return;}ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));
if(s.garbage){ctx.rotate(t*5);rect(-9,-5,18,10,'#213147');rect(-7,-4,14,8,'#d5dec9');rect(-6,-3,6,6,'#7baa9a');rect(5,-3,4,7,'#aa7962');}
else if(s.firework){for(let i=1;i<7;i++)rect(-i*6,-1+(i%2)*2,4,2,i<3?'#ffe49b':'#d87b52');rect(-5,-4,11,8,'#ce645c');rect(-3,-4,3,8,'#f2cf83');rect(6,-2,4,4,'#fff3bb');}
else if(s.team&&region===0){rect(-14,-10,28,20,'#493c44');rect(-12,-8,24,16,'#b17a52');for(let x=-9;x<12;x+=6)rect(x,-7,2,14,'#e0b77b');}
else if(s.team&&region===7){rect(-10,-6,20,12,'#cfbd79');rect(-8,-4,16,8,'#78a188');rect(-3,-3,6,6,'#dbcf96');}
else if(s.team&&region===8){pixelEllipse(0,0,11,5,'#479caf');rect(-6,-3,10,2,'#b0ebda');rect(-16,-1,8,2,'#77c3ce');}
else if(s.explosive){pixelEllipse(0,0,10,10,'#765b4b');pixelEllipse(-1,-2,8,7,'#d8b583');rect(-5,-5,5,3,'#f6d9a1');}
else if(s.bounce&&!s.team){pixelEllipse(0,0,5,5,'#7d8993');rect(-3,-3,4,2,'#d8e3d4');}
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

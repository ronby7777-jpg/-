// Real Chromium integration checks. No desktop input, user profile or external packages.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),output=path.resolve(process.env.BROWSER_ARTIFACT_DIR||path.join(root,'.test-artifacts'));
fs.mkdirSync(output,{recursive:true});
const chromePath=process.env.CHROME_BIN||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>fs.existsSync(p));
if(!chromePath)throw Error('Set CHROME_BIN to an installed Chromium browser.');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const report={browser:null,tests:[],errors:[],console:[],issues:[],screenshots:[],limitations:['Headless browser: audio graph checked, audible quality not evaluated.','Encounter screenshots use debug region selection; not proof of normal-mode completion.']};
let proc,ws,server,sessionId,profilePath,serial=0,pageLoads=0;const pending=new Map();
function send(method,params={},browser=false){return new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},45000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params,...(!browser&&sessionId?{sessionId}:{})}));});}
async function evaluate(expression,userGesture=false){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
async function until(expression,timeout=10000){const start=Date.now();while(Date.now()-start<timeout){try{if(await evaluate(expression))return;}catch{}await delay(80);}throw Error('Condition timed out: '+expression);}
async function navigate(url){const previous=pageLoads;await send(url?'Page.navigate':'Page.reload',url?{url}:{});for(let i=0;i<125&&pageLoads===previous;i++)await delay(80);if(pageLoads===previous)throw Error('Page load event timed out');await until("document.readyState==='complete'&&typeof presentation!=='undefined'");}
async function click(label){await evaluate(`(()=>{const button=[...document.querySelectorAll('#panel button')].find(b=>b.textContent.includes(${JSON.stringify(label)}));if(!button)throw Error('Missing button');button.click();})()`,true);}
async function key(code,keyName,vk,hold=0){const p={code,key:keyName,windowsVirtualKeyCode:vk};await send('Input.dispatchKeyEvent',{type:'keyDown',...p});if(hold)await delay(hold);await send('Input.dispatchKeyEvent',{type:'keyUp',...p});}
async function screenshot(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));report.screenshots.push(name+'.png');}
async function test(name,fn){try{const detail=await fn();report.tests.push({name,passed:true,detail});console.log('PASS '+name);}catch(e){report.tests.push({name,passed:false,error:e.message});console.log('FAIL '+name+': '+e.message);throw e;}}
async function viewport(width,height){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await delay(100);}
async function main(){
 server=http.createServer((req,res)=>{let file;try{const url=new URL(req.url,'http://localhost');if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));}catch{res.writeHead(400);res.end();return;}
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(file)]||'application/octet-stream');res.end(data);});});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'island-headless-'));profilePath=profile;
 proc=spawn(chromePath,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync','--mute-audio','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
 let launchError;report.launchLog='';proc.on('error',e=>launchError=e);proc.stderr.on('data',data=>{report.launchLog=(report.launchLog+data).slice(-4000);});
 const portFile=path.join(profile,'DevToolsActivePort');let port;
 for(let i=0;i<100;i++){if(launchError)throw launchError;if(fs.existsSync(portFile)){port=fs.readFileSync(portFile,'utf8').split('\n')[0];break;}await delay(100);}
 if(!port)throw Error('Headless browser did not expose its test endpoint. Exit '+proc.exitCode+' '+report.launchLog);
 const version=await (await fetch('http://127.0.0.1:'+port+'/json/version')).json();report.browser=version.Browser;
 ws=new WebSocket(version.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
 ws.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.id){const p=pending.get(message.id);if(p){clearTimeout(p.timer);pending.delete(message.id);message.error?p.reject(Error(message.error.message)):p.resolve(message.result);}}else if(message.method==='Page.loadEventFired')pageLoads++;else if(message.method==='Runtime.exceptionThrown')report.errors.push(message.params.exceptionDetails);else if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error')report.console.push(message.params);else if(message.method==='Audits.issueAdded')report.issues.push(message.params.issue);});
 const target=await send('Target.createTarget',{url:'about:blank'},true);sessionId=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},true)).sessionId;
 await send('Page.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'{let seed=73129;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}'});await send('Runtime.enable');await send('Audits.enable');await viewport(1280,720);await navigate(origin);await until("typeof presentation!=='undefined'&&state==='menu'");

 await test('title and original pixel map render',async()=>{assert((await evaluate('document.title')).includes('臺島之旅'));await screenshot('v11-menu');});
 await test('wipe loads only under full black and has no gameplay actor',async()=>{await click('故事模式');await evaluate('window.requestAnimationFrame=()=>0');await delay(80);await evaluate('start("story");');assert.equal(await evaluate('presentation.scene.loaded'),false);await evaluate('for(let i=0;i<14;i++)presentationStep(.05);render(performance.now()/1000)');assert.equal(await evaluate('presentation.scene.loaded'),true);await screenshot('v11-wipe');await evaluate('presentationSkip()');await click('出發');await evaluate('render(performance.now()/1000)');await screenshot('v11-keelung');});
 await test('diagonal shots, mouse aim and left click use correct direction',async()=>{await evaluate('player.weapon=1;keys={KeyD:true,KeyW:true};update(.05);attack();keys={};');const s=await evaluate('shots.at(-1)');assert(s.vx>0&&s.vy<0);assert(Math.abs(s.vx+s.vy)<.001);await evaluate('player.skill=10;player.cd=0;');await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:950,y:280});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:950,y:280,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:950,y:280,button:'left',clickCount:1});const aim=await evaluate('({s:shots.at(-1),p:player})');assert(aim.s.vx>0&&aim.s.vy<0);assert(Math.abs(aim.s.vx/aim.s.vy-(950-aim.p.x)/(280-aim.p.y))<.01);});
 await test('cooldowns and contact damage match requested tuning',async()=>{const r=await evaluate('keys={};player.buffs=[];player.dash=0;dash();player.skillcd=0;dash(true);({dash:player.dash,extra:player.skillcd})');assert.equal(r.dash,3.5);assert.equal(r.extra,5);await evaluate('region=0;wave=3;enter();presentationSkip();state="play";player.x=boss.x;player.y=boss.y;player.immune=0;boss.t=10;bossAction(.05);');assert.equal(await evaluate('player.hp'),4);});
 await test('clear screen and mouse-only cards reject rapid attack keys',async()=>{await evaluate('state="play";region=0;wave=0;boss=null;complete();');assert.equal(await evaluate('state'),'stageclear');await key('Space',' ',32);assert.equal(await evaluate('state'),'stageclear');await delay(700);await click('用滑鼠');assert.equal(await evaluate('state'),'choice');await key('Space',' ',32);await key('Enter','Enter',13);assert.equal(await evaluate('state'),'choice');await screenshot('v11-upgrades');await delay(550);await evaluate('panel.querySelector(".cards button:not(:disabled)").click()');assert.equal(await evaluate('state'),'transition');});
 await test('street traffic has four directions and varied vehicles',async()=>{await evaluate('region=1;wave=0;enter();presentationSkip();state="play";invincible=true;for(let i=0;i<100;i++){northTraffic(.05);northUpdateProjectiles(.05);updateProjectiles(.05);}render(performance.now()/1000)');const cars=await evaluate('shots.filter(s=>s.car).map(s=>({kind:s.vehicle,vx:s.vx,vy:s.vy}))');assert(new Set(cars.map(s=>s.kind)).size>=3);assert(cars.some(s=>s.vx>0)&&cars.some(s=>s.vx<0)&&cars.some(s=>s.vy>0)&&cars.some(s=>s.vy<0));assert.equal(await evaluate('world.route.length'),7800);await screenshot('v11-taipei');});
 await test('fireworks use unmarked delayed bursts and trash remains trash in flight',async()=>{await evaluate('region=1;wave=1;enter();presentationSkip();state="play";northFireworks();render(performance.now()/1000)');assert(await evaluate('hazards.every(h=>h.firework)&&hazards.length===4'));await screenshot('v11-fireworks-flight');await evaluate('hazards.forEach(h=>{h.t=0;h.life=.35});shots=[];shoot(500,420,1,0,1,{garbage:true});render(performance.now()/1000)');await screenshot('v11-fireworks-burst');});
 await test('all ten regions and boss art render without errors',async()=>{for(let r=0;r<10;r++){await evaluate('region='+r+';wave=D.regions[region][3];enter();presentationSkip();state="play";invincible=true;for(let i=0;i<30;i++)update(.05);render(performance.now()/1000)');await screenshot('v11-region-'+r);}});
 await test('page shortcut guard cancels delivered shortcuts without system settings',async()=>{assert(await evaluate('state="play";(()=>{const e=new KeyboardEvent("keydown",{code:"KeyW",ctrlKey:true,cancelable:true});window.dispatchEvent(e);return e.defaultPrevented})()'));});
 await test('reload restores last wave and equipment',async()=>{
 await evaluate("region=4;wave=2;total=16;player.weapon=5;player.skill=10;enter();presentationSkip();state='play';");
 await evaluate("state='menu'");await navigate(origin);await click('接續上次旅程');await evaluate('presentationSkip()');
 assert.deepEqual(await evaluate('[region,wave,total,player.weapon,player.skill]'),[4,2,16,5,10]);
 });
 await test('practice selects Alishan boss without touching story save',async()=>{
 const prior=await evaluate('localStorage.getItem(checkpointKey)');await evaluate('menu()');await click('練習模式');
 assert.equal(await evaluate("document.querySelectorAll('.practice-grid>div').length"),10);
 await evaluate("document.querySelectorAll('.practice-grid>div')[5].lastChild.click();panel.querySelector('button').click();bossAction(2.1);startSunClouds();");
 assert.deepEqual(await evaluate('[mode,region,!!boss,shots.filter(s=>s.solar).length]'),['practice',5,true,7]);assert(await evaluate('journey.sunset.zones.length>=3'));assert.equal(await evaluate('localStorage.getItem(checkpointKey)'),prior);
 });
 await test('cars crash once and scatter apart',async()=>{
 assert(await evaluate("shots=[0,1].map(i=>({x:302+i,y:400,car:true,team:1,hit:new Set(),r:18,age:0,life:6,vehicle:'sedan',vx:100,vy:0}));resolveTrafficCrashes();shots.every(s=>s.crashed)&&shots[0].vx*shots[1].vx+shots[0].vy*shots[1].vy<0"));
 });
 await test('supplied local meme audio decodes',async()=>{
 assert(await evaluate("(async()=>{const ac=new OfflineAudioContext(1,44100,44100);const buf=await (await fetch(DATA.voices.cry.src)).arrayBuffer();return (await ac.decodeAudioData(buf)).duration>0})()"));
 });
 await test('Chiayi clears by either exit or final enemy and generates traversable slopes',async()=>{
 for(const exit of [true,false]){
 await evaluate("start('practice');region=5;wave=0;enter();presentationSkip();state='play';");
 assert(await evaluate('world.hills.length>2&&world.route.length>3000'));
 await evaluate(exit?"world.route.offset=world.route.maxOffset;player.x=WORLD.finishX;remaining=4;update(.01)":"remaining=0;enemies=[];update(.01)");
 assert.equal(await evaluate('state'),'stageclear');
 }
 });
 await test('boss victory shows sunrise then descent; bus stays on course after hitting scooter',async()=>{
 await evaluate("region=5;wave=3;enter();presentationSkip();state='play';complete()");
 assert.equal(await evaluate('presentation.scene.kind'),'sunrise-view');await evaluate('render(1);presentationSkip()');assert.equal(await evaluate('presentation.scene.kind'),'descent');
 assert(await evaluate("shots=['bus','scooter'].map((vehicle,i)=>({vehicle,x:300+i,y:400,car:true,team:1,life:3,vx:180,vy:0}));resolveTrafficCrashes();!shots[0].crashed&&shots[1].crashed&&Math.hypot(shots[1].vx,shots[1].vy)>300"));
 });
 await test('briefcase emits cash without a target and tetrapods animate before impact',async()=>{
 await evaluate("region=4;wave=0;enter();presentationSkip();state='play';player.weapon=6;attack();enemies=[{x:350,y:400,r:14,hp:5,kind:'pistol',t:2}];player.skill=8;skill();render(2)");
 assert(await evaluate("feedback.events.some(e=>e.kind==='cash')&&hazards.some(h=>h.tetrapod&&h.t>0)"));
 });
 await test('coast stops walking and both blinks while dragon remains reachable',async()=>{
 const a=await evaluate("start('practice');region=8;wave=1;enter();presentationSkip();state='play';player.x=1050;player.y=boss.y;keys={KeyD:true};moveEntity(player,120,0);dash();dash(true);[player.x,boss.x,dist(player,boss)<meleeReach(0)+boss.r]");
 assert.equal(a[0],1058);assert(a[1]>1070&&a[2]);
 });
 await test('ordinary lion crosses intermediate positions and hits on contact',async()=>{
 const a=await evaluate("region=9;wave=0;enter();presentationSkip();state='play';player.x=650;player.y=400;player.immune=0;invincible=false;enemies=[{kind:'lion',x:450,y:400,hp:2,r:14,t:9,managedAI:true}];lunge(enemies[0],.8);updateEffects(.81);const first=enemies[0].x,hp=player.hp;southernEnemies(.19);const middle=enemies[0].x;southernEnemies(.19);[first,middle,enemies[0].x,hp-player.hp]");
 assert.deepEqual(a,[450,550,650,2]);
 });
 await test('five-second sling cap persists through a real boundary bounce',async()=>{
 const a=await evaluate("state='play';player.weapon=7;player.cd=0;player.x=1200;player.y=400;player.face={x:1,y:0};player.skill=-1;shots=[];attackPress('keyboard');clock+=7;attackRelease('keyboard');const shot=shots[0];updateProjectiles(.2);[shot.r,shot.bounce,shot.pellet,shot.vx<0]");
 assert.deepEqual(a,[20,0,true,true]);
 });
 await test('entire Chiayi road can be walked with right input',async()=>{
 const a=await evaluate("region=5;wave=0;enter();presentationSkip();state='play';invincible=true;keys={KeyD:true};remaining=3;spawn=999;for(let i=0;i<550&&state==='play';i++)update(.05);[state,world.route.distance,world.hills.every(h=>h.y+h.h+20<350||h.y>430)]");
 assert.equal(a[0],'stageclear');assert(a[1]>=3900&&a[2]);
 });
 await test('river boss contact hurts and both movement states advance',async()=>{
 const a=await evaluate("region=7;wave=3;enter();presentationSkip();state='play';player.x=boss.x;player.y=boss.y;invincible=false;player.immune=0;const h=player.hp;bossAction(.05);boss.walkMode='wander';boss.walkTimer=11;boss.wanderTo={x:900,y:400};const bx=boss.x;bossAction(.1);[h-player.hp,boss.x>bx,boss.walkTimer<11]");
 assert.deepEqual(a,[2,true,true]);
 });
 await test('only a full sling delivers five hits and one nearby blast, including after bounce',async()=>{
 for(const [charge,bounce,hp,near] of [[4.99,false,9,10],[5,false,5,9],[5,true,5,9]]){
 const result=await evaluate("region=0;wave=0;enter();presentationSkip();state='play';player.weapon=7;player.cd=0;player.skill=-1;player.x="+(bounce?1210:640)+";player.y=400;player.face={x:1,y:0};shots=[];enemies=[];attack("+charge+");"+(bounce?"updateProjectiles(.2);":"")+"var dir= Math.sign(shots[0].vx);enemies=[{x:shots[0].x+dir*50,y:400,r:10,hp:10},{x:shots[0].x+dir*50,y:450,r:10,hp:10}];updateProjectiles(.2);updateProjectiles(.05);[enemies[0].hp,enemies[1].hp,hazards.filter(h=>h.applied).length]");
 assert.deepEqual(result,[hp,near,charge===5?1:0]);
 }
 });
 await test('practice loadout applies selected gear and can skip wave rewards',async()=>{
 await evaluate("practiceSetup(0,0);[...panel.querySelectorAll('button')].find(b=>b.textContent==='自選強化').click();const kit=panel.querySelector('.practice-kit');kit.querySelectorAll('select')[0].value='7';kit.querySelectorAll('select')[1].value='10';kit.querySelectorAll('input')[0].checked=true;kit.querySelectorAll('input')[9].checked=true;kit.querySelectorAll('input')[14].checked=true;[...panel.querySelectorAll('button')].find(b=>b.textContent==='開始練習').click();");
 assert.deepEqual(await evaluate('[state,player.weapon,player.skill,player.max,has(9)]'),['play',7,10,8,true]);
 await evaluate('complete()');assert.deepEqual(await evaluate('[state,wave,player.weapon]'),['play',1,7]);
 });
 await test('Anping maze passages admit the player, exit clears, timeout shows inverted map',async()=>{
 await evaluate("region=6;wave=0;enter();presentationSkip();state='play';invincible=true;render(performance.now()/1000)");
 assert(await evaluate("world.maze.cells.every(c=>c.depth>=0&&c.links.every(i=>!traceWorld(c.x,c.y,world.maze.cells[i].x,world.maze.cells[i].y,12).blocked))"));
 assert(await evaluate("world.maze.cells.length===112&&journey.clouds.length>=11&&!world.route"));
 await evaluate("Object.assign(player,{x:world.maze.exit.x,y:world.maze.exit.y});update(.01)");
 assert.notEqual(await evaluate("state"),"play");
 await evaluate("region=6;wave=0;enter();presentationSkip();state='play';clock=89.99;update(.02)");
 assert(await evaluate("state==='lost'&&!!panel.querySelector('svg')&&panel.textContent.includes('迷失結局')"));
 });
 await test('reward skip leaves equipment and buffs intact',async()=>{
 const unchanged=await evaluate("var before=JSON.stringify([player.weapon,player.skill,player.buffs]);var advanced=false;choose(()=>advanced=true);choiceReadyAt=0;[...panel.querySelectorAll('button')].find(b=>b.textContent.startsWith('不選擇')).click();advanced&&JSON.stringify([player.weapon,player.skill,player.buffs])===before");
 assert(unchanged);
 });
 await test('blade proc threshold, extended range and rare pistol rolls',async()=>{
 assert(await evaluate(`(()=>{
 region=0;wave=0;enter();presentationSkip();state='play';enemies=[];player.x=400;player.y=400;player.face={x:1,y:0};player.weapon=4;
 const random=Math.random;
 try{Math.random=()=>.5;shots=[];player.cd=0;attack();if(shots.length)return false;
 Math.random=()=>.4999;player.cd=0;attack();const shell=shots[0];updateProjectiles(.7);if(shell.exploded||shell.distance<=260)return false;
 updateProjectiles(.1);if(!shell.exploded||Math.abs(shell.distance-285)>.01)return false;
 Math.random=()=>.0199;if(rollRewardWeapon()!==1)return false;
 player.weapon=1;if(rollRewardWeapon()===1)return false;
 player.weapon=4;Math.random=()=>.02;return rollRewardWeapon()!==1;
 }finally{Math.random=random;}})()`));
 });
 await test('Dutch encounter spawns below five percent and pursues inside Anping maze',async()=>{
 assert(await evaluate(`(()=>{
 const random=Math.random;
 try{for(const roll of [.05,.0499]){
 Math.random=()=>roll;region=6;wave=0;enter();presentationSkip();state='play';
 const enemy=enemies.find(e=>e.kind==='dutch');
 if(roll===.05){if(enemy)return false;continue;}
 if(!enemy||blockedAt(enemy.x,enemy.y,enemy.r))return false;
 const x=enemy.x,y=enemy.y;update(.05);render(performance.now()/1000);
 if(Math.hypot(enemy.x-x,enemy.y-y)<1)return false;
 }return true;}finally{Math.random=random;}})()`));
 });
 await test('River boss scatters cash in every direction, swings flag, flips locally and uses edge escape',async()=>{
 assert(await evaluate(`(()=>{region=7;wave=3;enter();presentationSkip();state='play';boss.phase=1;boss.t=0;shots=[];bossAction(.01);
 if(shots.length!==16||new Set(shots.map(s=>Math.atan2(s.vy,s.vx))).size!==16)return false;
 boss.t=0;bossAction(.01);if(!journey.effects.some(h=>h.r===155)||boss.flagAt!==clock)return false;
 boss.t=0;bossAction(.01);bossAction(.4);if(!boss.flip||riverEscapePose(boss).y>=boss.y-60)return false;
 render(performance.now()/1000);bossAction(.41);boss.phase=5;boss.t=0;bossAction(.01);return !boss.flip&&!!boss.escape;})()`));
 });
 await test('shield break absorbs overlapping cars and grants grace against all damage',async()=>{
 assert(await evaluate(`(()=>{region=1;wave=0;enter();presentationSkip();state='play';invincible=false;player.immune=0;player.shield=1;const hp=player.hp;
 shots=[1,2].map(()=>({x:player.x,y:player.y,vx:1,vy:0,car:true,team:1,life:2,r:20,hit:new Set()}));updateProjectiles(.02);hurt(2,true);return !player.shield&&player.shieldGrace>0&&player.hp===hp;})()`));
 });
 await test('turkey attack is drawn live on cached mountain background',async()=>{
 const draws=await evaluate(`(()=>{region=5;wave=0;enter();presentationSkip();state='play';render(1);
 const turkey={x:500,y:400,hp:2,kind:'turkey'};slash(turkey,200,.87,1,{burn:true});let count=0;const original=drawShape;
 try{drawShape=(h,c)=>{if(h.burn)count++;original(h,c)};render(2);for(let i=0;i<21;i++)updateEffects(.05);render(3);return count;}finally{drawShape=original;}})()`);assert.equal(draws,2);
 });
 await test('Chiayi opening group and faster reinforcements stay within the wave budget',async()=>{
 const counts=await evaluate(`(()=>{region=5;wave=0;enter();presentationSkip();state='play';invincible=true;keys={};let first;
 for(let i=0;i<250;i++){update(.02);if(i===29)first=enemies.length;}
 return [first,enemies.filter(e=>e.hp>0&&e.x>=40&&e.x<=1240&&e.y>=180&&e.y<=625).length,remaining+enemies.length];})()`);
 assert.equal(counts[0],3);assert(counts[1]>=11);assert.equal(counts[2],20);
 });
 await test('browser console has no uncaught game errors',async()=>{assert.equal(report.errors.length,0,JSON.stringify(report.errors));assert.equal(report.console.length,0,JSON.stringify(report.console));return{issues:report.issues.length};});
}
main().catch(error=>{report.failure=error.stack;process.exitCode=1;console.error(error.stack);}).finally(async()=>{
 if(ws?.readyState===WebSocket.OPEN){try{await send('Browser.close',{},true);}catch{}ws.close();}
 for(let i=0;i<20&&proc&&proc.exitCode===null;i++)await delay(100);
 if(proc&&proc.exitCode===null)proc.kill();if(server)server.close();
 for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('Browser test ended'));}pending.clear();
 if(profilePath&&fs.existsSync(profilePath)){try{const resolved=fs.realpathSync(profilePath),tempRoot=fs.realpathSync(os.tmpdir());
  if(path.dirname(resolved).toLowerCase()!==tempRoot.toLowerCase()||!path.basename(resolved).startsWith('island-headless-'))throw Error('Unexpected test profile location');
  fs.rmSync(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:150});
 }catch{report.cleanupWarning='The isolated temporary test profile could not be removed.';}}
 if(!report.failure)delete report.launchLog;
 fs.writeFileSync(path.join(output,'browser-report.json'),JSON.stringify(report,null,2));console.log('Report: '+path.join(output,'browser-report.json'));
});

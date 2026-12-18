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
function send(method,params={},browser=false){return new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},15000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params,...(!browser&&sessionId?{sessionId}:{})}));});}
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
 proc=spawn(chromePath,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync','--mute-audio','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
 let launchError;report.launchLog='';proc.on('error',e=>launchError=e);proc.stderr.on('data',data=>{report.launchLog=(report.launchLog+data).slice(-4000);});
 const portFile=path.join(profile,'DevToolsActivePort');let port;
 for(let i=0;i<100;i++){if(launchError)throw launchError;if(fs.existsSync(portFile)){port=fs.readFileSync(portFile,'utf8').split('\n')[0];break;}await delay(100);}
 if(!port)throw Error('Headless browser did not expose its test endpoint. Exit '+proc.exitCode+' '+report.launchLog);
 const version=await (await fetch('http://127.0.0.1:'+port+'/json/version')).json();report.browser=version.Browser;
 ws=new WebSocket(version.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
 ws.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.id){const p=pending.get(message.id);if(p){clearTimeout(p.timer);pending.delete(message.id);message.error?p.reject(Error(message.error.message)):p.resolve(message.result);}}else if(message.method==='Page.loadEventFired')pageLoads++;else if(message.method==='Runtime.exceptionThrown')report.errors.push(message.params.exceptionDetails);else if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error')report.console.push(message.params);else if(message.method==='Audits.issueAdded')report.issues.push(message.params.issue);});
 const target=await send('Target.createTarget',{url:'about:blank'},true);sessionId=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},true)).sessionId;
 await send('Page.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'{let seed=73129;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}'});await send('Runtime.enable');await send('Audits.enable');await viewport(1280,720);await navigate(origin);await until("typeof presentation!=='undefined'&&state==='menu'");
 await test('real page loads every game module and the main menu',async()=>{assert.equal(await evaluate('document.querySelectorAll("#panel button").length'),3);assert.equal(await evaluate('SOUND.ctx'),null);await screenshot('01-menu');return{state:await evaluate('state')};});
 await test('trusted keyboard movement, attack, pause and resume',async()=>{await click('故事模式');await click('略過');await click('出發');const x=await evaluate('player.x');await key('KeyD','d',68,350);assert((await evaluate('player.x'))>x+30);await key('Space',' ',32);assert((await evaluate('player.cd'))>0);await key('Escape','Escape',27);const c=await evaluate('clock');await delay(250);assert.equal(await evaluate('clock'),c);await click('繼續');await until('clock>'+c);await screenshot('02-keelung');return await evaluate('({x:player.x,audio:SOUND.ctx?.state,hp:player.hp})');});
 await test('settings change, custom key and volumes survive a real reload',async()=>{await key('Escape','Escape',27);await click('返回選單');await click('確認返回');await click('設定');await evaluate(`document.querySelectorAll('#panel input')[0].value=.65;document.querySelectorAll('#panel input')[0].dispatchEvent(new Event('input'));document.querySelectorAll('#panel input')[1].value=.15;document.querySelectorAll('#panel input')[1].dispatchEvent(new Event('input'));`);await click('攻擊／確定');await key('KeyJ','j',74);assert.equal(await evaluate('binding.attack'),'KeyJ');await screenshot('03-settings');await navigate();await until("state==='menu'&&binding.attack==='KeyJ'");assert.equal(await evaluate('SOUND.master'),.65);assert.equal(await evaluate('SOUND.music'),.15);return await evaluate('JSON.parse(localStorage.getItem("island-settings"))');});
 await test('16:9 canvas and scrollable settings fit desktop viewports',async()=>{const sizes=[];for(const [width,height]of [[1280,720],[960,540],[800,450],[640,360]]){await viewport(width,height);await evaluate('settings()');const measurement=await evaluate(`(()=>{const m=document.querySelector('main').getBoundingClientRect(),p=document.querySelector('#panel');return{width:m.width,height:m.height,horizontalOverflow:p.scrollWidth>p.clientWidth+1,headingTop:p.querySelector('h2').getBoundingClientRect().top,panelTop:p.getBoundingClientRect().top};})()`);assert(Math.abs(measurement.width/measurement.height-16/9)<.01);assert(!measurement.horizontalOverflow,'horizontal settings overflow');assert(measurement.headingTop>=measurement.panelTop,'heading clipped');sizes.push({width,height,...measurement});}await screenshot('04-settings-small');return sizes;});
 await test('normal first wave clears using only keyboard and the starting umbrella',async()=>{
  await viewport(1280,720);await navigate(origin);await until("state==='menu'");await click('故事模式');await click('略過');await click('出發');
  const held=new Set(),map={KeyW:['w',87],KeyA:['a',65],KeyS:['s',83],KeyD:['d',68]};let inputs=0;const begin=Date.now();
  while(Date.now()-begin<60000){const scene=await evaluate('({state,total,player:{x:player.x,y:player.y,hp:player.hp,weapon:player.weapon,face:player.face},targets:enemies.filter(e=>e.hp>0).map(e=>({x:e.x,y:e.y,kind:e.kind})),attack:binding.attack,cd:player.cd})');
   if(scene.state!=='play'){assert.equal(scene.state,'choice','controller failed to survive');assert.equal(scene.total,1);break;}
   const target=scene.targets.sort((a,b)=>Math.hypot(a.x-scene.player.x,a.y-scene.player.y)-Math.hypot(b.x-scene.player.x,b.y-scene.player.y))[0],wanted=new Set();
   if(target){const dx=target.x-scene.player.x,dy=target.y-scene.player.y,distance=Math.hypot(dx,dy),facing=dx*scene.player.face.x+dy*scene.player.face.y;
    if(distance>65||facing<0){if(Math.abs(dx)>12)wanted.add(dx>0?'KeyD':'KeyA');if(Math.abs(dy)>12)wanted.add(dy>0?'KeyS':'KeyW');}
    if(distance<99&&scene.cd<=0){await key(scene.attack,scene.attack==='KeyJ'?'j':' ',scene.attack==='KeyJ'?74:32);inputs++;}
   }
   for(const code of Object.keys(map)){if(held.has(code)===wanted.has(code))continue;await send('Input.dispatchKeyEvent',{type:wanted.has(code)?'keyDown':'keyUp',code,key:map[code][0],windowsVirtualKeyCode:map[code][1]});if(wanted.has(code))held.add(code);else held.delete(code);inputs++;}
   await delay(50);
  }
  for(const code of held)await send('Input.dispatchKeyEvent',{type:'keyUp',code,key:map[code][0],windowsVirtualKeyCode:map[code][1]});
  const result=await evaluate('({state,total,hp:player.hp,weapon:player.weapon,invincible,rate})');assert.equal(result.state,'choice');assert.equal(result.weapon,0);assert.equal(result.invincible,false);assert.equal(result.rate,1);await screenshot('06-normal-wave-clear');return{...result,inputs,wallSeconds:(Date.now()-begin)/1000};
 });
 await viewport(1280,720);await navigate(origin+'/?debug=1');await until("state==='menu'&&!document.querySelector('#debug').hidden");
 await test('every region and boss updates and renders in actual Chromium',async()=>{const captures=[];for(let r=0;r<10;r++){for(const fight of [false,true]){if(fight&&r===6)continue;await evaluate(`start('story');region=${r};wave=${fight?'D.regions[region][3]':'0'};enter();presentationSkip();document.querySelector('#panel button').click();invincible=true;`);await delay(220);await evaluate(`for(let i=0;i<100;i++)if(state==='play')update(.05);render(performance.now()/1000)`);assert(await evaluate('Number.isFinite(player.x)&&Number.isFinite(player.y)'));const file=`region-${r+1}-${fight?'boss':'road'}`;await screenshot(file);captures.push({region:r,boss:fight,...await evaluate('({state,clock,enemies:enemies.length,shots:shots.length})')});}}return captures;});
 await test('upgrade cards fit a small viewport and selections advance',async()=>{await viewport(640,360);await evaluate(`start('story');presentationSkip();state='play';complete();`);await delay(80);const metrics=await evaluate(`(()=>{const p=document.querySelector('#panel'),buttons=[...p.querySelectorAll('.cards button')],pr=p.getBoundingClientRect();return{overflow:p.scrollWidth>p.clientWidth+1,buttons:buttons.map(b=>{const r=b.getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right};}),top:pr.top,bottom:pr.bottom};})()`);assert(!metrics.overflow,'cards overflow horizontally');assert(metrics.buttons.every(b=>b.top>=metrics.top&&b.bottom<=metrics.bottom),'cards clipped vertically');await screenshot('05-cards-small');await evaluate(`document.querySelector('.cards button:not(:disabled)').click()`);assert.equal(await evaluate('state'),'transition');return metrics;});
 await test('release scenes, icons and full collision overlays render and advance',async()=>{
  await viewport(1280,720);await evaluate(`start('story');region=5;wave=3;enter();presentationSkip();state='play';clock=120;complete();for(let i=0;i<40;i++)presentationStep(.05);render(presentation.time);`);assert.equal(await evaluate('presentation.scene.kind'),'descent');await screenshot('10-sunrise-descent');await click('略過演出');assert.equal(await evaluate('state'),'choice');assert.equal(await evaluate("document.querySelectorAll('.upgrade-icon').length"),3);
  const charge=await evaluate(`region=2;wave=3;enter();presentationSkip();document.querySelector('#panel button').click();invincible=true;hitboxes=true;for(let i=0;i<1000&&!boss.chargeWarning;i++)bossAction(.05);state='pause';render(presentation.time);!!boss.chargeWarning;`);assert(charge);await screenshot('11-charge-warning-and-collisions');await evaluate('hitboxes=false;');return{descent:true,icons:3,charge:true};
 });
 await test('offline audio renders all weapon signatures and cues without clipping',async()=>{
  const audio=await evaluate(`(async()=>{
   const fields=['ctx','masterBus','effectsBus','musicBus','activeTones','tone','master','effects','music'],saved=Object.fromEntries(fields.map(k=>[k,SOUND[k]]));let offset=0;
   try{const ctx=new OfflineAudioContext(1,24000*12,24000);SOUND.ctx=ctx;SOUND.activeTones=0;for(const bus of ['master','effects','music'])SOUND[bus+'Bus']=ctx.createGain();SOUND.effectsBus.connect(SOUND.masterBus);SOUND.musicBus.connect(SOUND.masterBus);SOUND.masterBus.connect(ctx.destination);SOUND.master=.5;SOUND.effects=.6;SOUND.music=.2;SOUND.tone=function(f,d,opts={}){saved.tone.call(this,f,d,{...opts,delay:(opts.delay||0)+offset});};for(let id=0;id<8;id++){offset=id;SOUND.weapon(id);}let i=8;for(const name of ['dash','hit','shield','revive','train','victory']){offset=i;i+=.6;SOUND.cue(name);}const buffer=await ctx.startRendering(),samples=buffer.getChannelData(0),data=new Uint8Array(44+samples.length*2),view=new DataView(data.buffer);const string=(p,s)=>{for(let j=0;j<s.length;j++)data[p+j]=s.charCodeAt(j);};string(0,'RIFF');view.setUint32(4,data.length-8,true);string(8,'WAVE');string(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,24000,true);view.setUint32(28,48000,true);view.setUint16(32,2,true);view.setUint16(34,16,true);string(36,'data');view.setUint32(40,samples.length*2,true);let peak=0,energy=0;const signatures=[];for(let j=0;j<samples.length;j++){const v=samples[j];peak=Math.max(peak,Math.abs(v));energy+=v*v;view.setInt16(44+j*2,Math.round(Math.max(-1,Math.min(1,v))*32767),true);}for(let id=0;id<8;id++){let sum=0;for(let j=id*24000;j<(id+1)*24000;j++)sum+=Math.abs(samples[j]);signatures.push(+sum.toFixed(4));}let binary='';for(let j=0;j<data.length;j+=8192)binary+=String.fromCharCode(...data.subarray(j,j+8192));return{peak,rms:Math.sqrt(energy/samples.length),signatures,wav:btoa(binary)};
   }finally{for(const k of fields)SOUND[k]=saved[k];SOUND.syncVolume();}
  })()`);
  fs.writeFileSync(path.join(output,'audio-preview.wav'),Buffer.from(audio.wav,'base64'));delete audio.wav;assert(audio.peak>.01&&audio.peak<.98);assert(audio.rms>.001);assert.equal(new Set(audio.signatures).size,8);return audio;
 });
 if(process.argv.includes('--campaign')){
  await viewport(1280,720);await evaluate(fs.readFileSync(path.join(__dirname,'campaign-controller.js'),'utf8'));
  // One clock owns the accelerated test. Keep normal gameplay physics at 50 ms
  // per step; suspend native RAF so CDP turnaround cannot add random extra steps.
  await evaluate('window.campaignSavedRAF=requestAnimationFrame;window.requestAnimationFrame=()=>0;');await delay(100);
  for(const [mode,loops]of [['story',1],['endless',3]])await test('normal-damage '+mode+' completes through movement, combat and real upgrade callbacks',async()=>{
   await evaluate(`Math.random=(()=>{let seed=73129;return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};})();SOUND.master=0;CAMPAIGN.begin('${mode}',${loops},false);`);
   let progress;
   for(let chunk=0;chunk<1000;chunk++){progress=await evaluate('CAMPAIGN.tick(500)');if(progress.finished||progress.failure)break;if(chunk%20===0)console.log('NORMAL STORY '+progress.total+' stages');}
   const result=await evaluate('CAMPAIGN.result');assert(result.finished,JSON.stringify({failure:result.failure,stages:result.stages.length,stalled:result.stalled}));assert.equal(result.total,33*loops);assert.equal(result.invincible,false);assert(result.hp>0);assert.equal(result.weapon,0);
   if(mode==='story'){await evaluate('for(let i=0;i<150;i++)presentationStep(.05);render(presentation.time);');await screenshot('09-normal-damage-story-ending');}else{assert.equal(await evaluate('state'),'choice');await evaluate('render(presentation.time);');await screenshot('12-normal-damage-endless-99');}return result;
  });
  for(const [mode,loops]of [['story',1],['endless',3]])await test(mode+' diagnostic campaign uses actual attacks and automatic wave conditions',async()=>{
   await evaluate(`Math.random=(()=>{let seed=73129;return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};})();SOUND.master=0;CAMPAIGN.begin('${mode}',${loops},true)`);
   let progress;
   for(let chunk=0;chunk<1000;chunk++){progress=await evaluate('CAMPAIGN.tick(500)');if(progress.finished||progress.failure)break;if(chunk%20===0)console.log('CAMPAIGN '+mode+' '+progress.total+' stages');}
   const result=await evaluate('CAMPAIGN.result');assert(result.finished,JSON.stringify(result));assert.equal(result.total,33*loops);assert.equal(result.weapon,0);assert(result.attacks>100);
   for(const stage of result.stages)if(stage.total%33===0)assert.equal(stage.region,0);
   assert(result.peak.enemies<100&&result.peak.shots<500&&result.peak.effects<200,'unbounded combat objects');
   if(mode==='story'){await evaluate(`for(let i=0;i<150;i++)presentationStep(.05);render(presentation.time);`);assert.equal(await evaluate('state'),'win');await screenshot('07-story-diagnostic-ending');}
   else{await evaluate(`const cards=Array.from(panel.querySelector('.cards').children);(cards[0].disabled?cards[2]:cards[0]).click();presentationSkip();document.querySelector('#panel button').click();render(presentation.time);`);assert.equal(await evaluate('region'),0);assert.equal(await evaluate('total'),99);assert.equal(await evaluate('state'),'play');await screenshot('08-endless-diagnostic-loop');}
   return result;
  });
  await evaluate('window.requestAnimationFrame=window.campaignSavedRAF;requestAnimationFrame(frame);');
  report.limitations.push('Normal-damage story and three-loop endless use an automated controller and fixed 50 ms updates with seed 73129. They choose offered buffs/skills; these are not no-upgrade runs or human difficulty reviews.');
  report.limitations.push('Diagnostic campaigns use invincibility and fixed time steps; they validate progression and object bounds, not normal-difficulty completion.');
 }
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

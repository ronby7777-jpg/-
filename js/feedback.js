'use strict';
const feedback={caption:'',captionTime:0,turkeyTime:0,events:[]};
function announce(id){feedback.caption=DATA.voices[id].text;feedback.captionTime=4;SOUND.say(id);}
function upgradeDescription(kind,id){
 if(id<0)return '此類別已沒有可取得的項目';
 if(kind===0)return DATA.buffDesc[id]+(id===0?'；最多七心':'；本輪永久生效');
 if(kind===1)return DATA.weaponDesc[id]+'。替換：'+DATA.weapons[player.weapon];
 const passive=[3,5,10].includes(id),once=id===1;
 return DATA.skillDesc[id]+(passive?'。被動效果':once?'。一次性':`。冷卻 ${Math.max(1,DATA.skillCD[id]-(has(13)?3:0))} 秒`)+'。替換：'+(player.skill<0?'空欄位':DATA.skills[player.skill]);
}
function drawLocalFood(f){
 const x=f.x,y=f.y;
 if(f.water){rect(x-7,y-12,14,24,'#8bdbe9');rect(x-4,y-16,8,5,'#eff9e8');text('水 ×2',x-20,y+29,12);return;}
 if(f.sauce)return;
 const bowls=[0,2,3,5,9].includes(region);
 if(bowls){rect(x-13,y-5,26,11,'#d9d7be');rect(x-10,y+6,20,5,'#677d79');rect(x-10,y-9,20,6,'#efe2b5');for(let i=0;i<3;i++)rect(x-8+i*6,y-7,4,3,region===2?'#e3c891':'#a56c4c');}
 else if(region===6){rect(x-1,y,2,16,'#b99863');for(let i=0;i<3;i++)circle(x-8+i*8,y-5-i%2*5,8,'#f3ccd0');}
 else if(region===7){rect(x-1,y-5,3,24,'#c6a371');rect(x-9,y-11,18,17,'#b78068');for(let i=0;i<3;i++)rect(x-10+i*7,y+5,3,8,'#b78068');}
 else if(region===8){circle(x,y,12,'#f0e6c6');rect(x-4,y-12,8,4,'#d3c4a7');}
 else {rect(x-11,y-10,22,20,region===4?'#cc9b53':'#dfbe72');for(let i=0;i<3;i++)rect(x-8+i*6,y-7,3,13,'#ad8249');}
 text(DATA.regions[region][6],x-42,y+29,12,'#fff0c4');
}
function cannonPose(c){const offset=c.age<1?(1-c.age)*85:c.exit>1.5?(c.exit-1.5)*85:0;
 const x=c.x+(c.side===2?-offset:c.side===3?offset:0),y=c.y+(c.side===0?-offset:c.side===1?offset:0);
 return{x,y,angle:Math.atan2((c.targetY??player.y)-c.y,(c.targetX??player.x)-c.x)};
}
function drawCannon(c){const p=cannonPose(c);ctx.save();ctx.translate(p.x,p.y);circle(0,0,17,'#6e8177');circle(-10,9,6,'#293f46');circle(10,9,6,'#293f46');ctx.rotate(p.angle);const recoil=(c.recoil||0)*22;rect(-recoil,-6,32,12,'#253f48');rect(25-recoil,-8,8,16,'#8a9b8c');if(c.recoil>.14)circle(40,0,10,'#ffd68a');ctx.restore();text(String(c.rounds),p.x-4,p.y+25,13);}
function drawPlayerAttack(){
 const weapon=player.weapon,r=meleeReach(weapon),angle=Math.atan2(player.face.y,player.face.x);
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(angle);
 if(r){const full=weapon===6;ctx.beginPath();if(!full)ctx.moveTo(0,0);ctx.arc(0,0,r,full?0:-Math.PI/2,full?Math.PI*2:Math.PI/2);ctx.closePath();ctx.fillStyle=full?'#e8c66a25':'#f2e7ba18';ctx.fill();ctx.strokeStyle=full?'#e8c66acc':'#f2e7bacc';ctx.lineWidth=3;ctx.stroke();}
 else{const reach=weapon===2?36:27;rect(reach,-3,12,6,weapon===2?'#dbb48b':'#fff0a6');rect(reach+8,-6,4,12,'#fff5c4');}
 ctx.restore();
}
function riverEscapePose(e){
 if(e.flip){const u=e.flip.time/.8;return{x:e.x,y:e.y-68*Math.sin(Math.PI*u),angle:(e.flip.toX<e.flip.x?-1:1)*2*Math.PI*u};}
 if(!e.escape)return{x:e.x,y:e.y,angle:0};
 const a=e.escape,elapsed=a.duration-a.t;
 const out=[{x:B.l-90,y:a.from.y},{x:B.r+90,y:a.from.y},{x:a.from.x,y:B.t-100},{x:a.from.x,y:B.b+100}][a.side];
 const incoming=[{x:B.r+90,y:a.y},{x:B.l-90,y:a.y},{x:a.x,y:B.b+100},{x:a.x,y:B.t-100}][a.side];
 const exiting=elapsed<.75,u=clamp(exiting?elapsed/.65:(elapsed-.85)/.65,0,1),f=u*u*(3-2*u);
 const from=exiting?a.from:incoming,to=exiting?out:a;
 return{x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f-Math.sin(u*Math.PI)*35,angle:(exiting?-f:1-f)*Math.PI*2};
}
const feedbackEnter=enter,feedbackEnemy=enemy,feedbackUpdate=update,feedbackRender=render,feedbackPause=pause,feedbackMenu=menu;
enter=function(){SOUND.stopVoice();feedback.caption='';feedback.captionTime=0;feedback.turkeyTime=0;feedback.events=[];feedbackEnter();if(region===3&&wave===0){SOUND.cue('whistle');announce('police');}if(region===5&&boss)SOUND.cue('train');};
enemy=function(){feedbackEnemy();const e=enemies[enemies.length-1];if(e.kind==='turkey'&&feedback.turkeyTime<=0){feedback.turkeyTime=10;SOUND.cue('turkey');announce('turkey');}};
pause=function(){if(player)player.slingHold=null;feedbackPause();if(state==='pause')SOUND.stopVoice();};
menu=function(){SOUND.stopVoice();feedbackMenu();};
update=function(dt){if(state!=='play')return;feedback.captionTime=Math.max(0,feedback.captionTime-dt);feedback.turkeyTime=Math.max(0,feedback.turkeyTime-dt);for(const e of feedback.events)e.t-=dt;feedback.events=feedback.events.filter(e=>e.t>0);feedbackUpdate(dt);};
function drawFeedbackCaption(){if(feedback.captionTime>0&&['play','transition'].includes(state)){rect(330,82,620,30,'#14333fe8');text(feedback.caption,350,103,17);}}
render=function(t){feedbackRender(t);drawFeedbackCaption();};

const feedbackDash=dash,feedbackHurt=hurt,feedbackSkill=skill;
dash=function(extra=false){const from={x:player.x,y:player.y};feedbackDash(extra);if(dist(from,player)>1)feedback.events.push({...from,ex:player.x,ey:player.y,t:.3,max:.3,kind:'dash'});};
hurt=function(...args){const hp=player.hp,shield=player.shield,revive=player.skill===3;feedbackHurt(...args);if(shield&&!player.shield)feedback.events.push({x:player.x,y:player.y,t:.5,max:.5,kind:'shield'});if(revive&&player.skill===-1){SOUND.cue('revive');feedback.events.push({x:player.x,y:player.y,t:1,max:1,kind:'revive'});}else if(hp>player.hp)feedback.events.push({x:player.x,y:player.y,t:.45,max:.45,kind:'hit'});};
skill=function(){const cd=player.skillcd,id=player.skill;feedbackSkill();if(player.skillcd>cd||id>=0&&player.skill===-1){SOUND.cue('skill');feedback.events.push({x:player.x,y:player.y,t:.5,max:.5,kind:'skill'});}};
function drawReleaseFeedback(){if(player.slingHold&&player.weapon===7){const f=clamp((clock-player.slingHold.start)/5,0,1);rect(player.x-16,player.y-37,32,4,'#273442');rect(player.x-16,player.y-37,32*f,4,'#f4ce73');}
 ctx.save();ctx.beginPath();ctx.rect(B.l,B.t,B.r-B.l,B.b-B.t);ctx.clip();
 const action=boss?.action;if(action?.kind==='stomp'&&action.t>1){circle(action.x,action.y,70,'#152b4680');}
 const w=boss?.chargeWarning;if(w){ctx.strokeStyle='#ffdf8bbb';ctx.lineWidth=w.width;ctx.beginPath();ctx.moveTo(w.x,w.y);ctx.lineTo(w.ex,w.ey);ctx.stroke();}
 for(const h of hazards){if(h.t>0||h.firework)continue;if(h.tetrapod)continue;if(h.friendly){rect(h.x-12,h.y-25,24,48,'#69d7bc');rect(h.x-25,h.y-12,50,24,'#9be6c6');}else if(h.w&&region===1){for(let x=h.x+40;x<h.x+h.w;x+=90){rect(x,h.y+h.h/2-15,28,30,'#d7ab72');rect(x+4,h.y+h.h/2-12,20,5,'#f5da91');}}else if(region===8){rect(h.x-20,h.y-20,40,40,'#84958d');rect(h.x-14,h.y-15,22,10,'#aab4a0');}}
 for(const h of journey.effects)if(h.wait<=0&&!h.owner&&region===4&&h.shape==='circle'){rect(h.x-11,h.y-28,22,54,'#8e95a3');rect(h.x-27,h.y-11,54,22,'#a6acb5');}
 for(const h of hazards)if(h.tetrapod)drawFallingBlock(h);for(const e of feedback.events){const k=1-e.t/e.max;if(e.kind==='crash'){for(let i=0;i<9;i++){const angle=i*2.4,r=6+k*40;rect(e.x+Math.cos(angle)*r,e.y+Math.sin(angle)*r,6-3*k,5,i%2?'#ffe69c':'#e98146');}if(k<.25)circle(e.x,e.y,13,'#fff5d5');continue;}if(e.kind==='cash'){drawCash(e,k);continue;}ctx.globalAlpha=1-k;if(e.kind==='dash'){ctx.strokeStyle='#a9e6d5';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.ex,e.ey);ctx.stroke();for(let i=0;i<4;i++){const f=(i+k)/4;ctx.globalAlpha=(1-k)*(.17+.1*i);presentationHuman(e.x+(e.ex-e.x)*f,e.y+(e.ey-e.y)*f,'#9be8d6',Math.abs(e.ex-e.x)>Math.abs(e.ey-e.y)?(e.ex>e.x?'right':'left'):(e.ey>e.y?'down':'up'),1,1,'#446a70',true);}}else{ctx.strokeStyle=e.kind==='hit'?'#f3b299':'#a7e9da';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,18+k*36,0,Math.PI*2);ctx.stroke();if(e.kind==='shield'||e.kind==='revive')text(e.kind==='shield'?'護盾破裂':'復活',e.x-36,e.y-42-k*12,16);}}ctx.globalAlpha=1;
 if(hitboxes){ctx.lineWidth=1;ctx.strokeStyle='#79f4e1';for(const e of [player,...combatTargets()]){ctx.beginPath();ctx.arc(e.x,e.y,e===player?12:e.r||14,0,Math.PI*2);ctx.stroke();}ctx.strokeStyle='#d5b3ff';for(const s of shots){ctx.beginPath();ctx.arc(s.x,s.y,(s.r||5)+(s.team?12:0),0,Math.PI*2);ctx.stroke();}for(const s of world.solids)ctx.strokeRect(s.x,s.y,s.w,s.h);for(const p of platforms)if(region===2){ctx.beginPath();ctx.arc(p.x,p.y,p.r-10,0,Math.PI*2);ctx.stroke();}}
 ctx.restore();
}

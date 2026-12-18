'use strict';
const feedback={caption:'',captionTime:0,turkeyTime:0};
function announce(id){feedback.caption=DATA.voices[id].text;feedback.captionTime=4;SOUND.say(id);}
function upgradeDescription(kind,id){
 if(id<0)return '此類別已沒有可取得的項目';
 if(kind===0)return DATA.buffDesc[id]+(id===0?'；最多七心':'；本輪永久生效');
 if(kind===1)return DATA.weaponDesc[id]+'。替換：'+DATA.weapons[player.weapon];
 const passive=[3,5].includes(id),once=id===1;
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
 text(DATA.regions[region][6]+(f.half?' · 半心':' · 一心'),x-42,y+29,12,'#fff0c4');
}
function cannonPose(c){const offset=c.age<1?(1-c.age)*85:c.exit>1.5?(c.exit-1.5)*85:0;
 const x=c.x+(c.side===2?-offset:c.side===3?offset:0),y=c.y+(c.side===0?-offset:c.side===1?offset:0);
 return{x,y,angle:Math.atan2((c.targetY??player.y)-c.y,(c.targetX??player.x)-c.x)};
}
function drawCannon(c){const p=cannonPose(c);ctx.save();ctx.translate(p.x,p.y);circle(0,0,17,'#6e8177');circle(-10,9,6,'#293f46');circle(10,9,6,'#293f46');ctx.rotate(p.angle);const recoil=(c.recoil||0)*22;rect(-recoil,-6,32,12,'#253f48');rect(25-recoil,-8,8,16,'#8a9b8c');if(c.recoil>.14)circle(40,0,10,'#ffd68a');ctx.restore();text(String(c.rounds),p.x-4,p.y+25,13);}
const feedbackEnter=enter,feedbackEnemy=enemy,feedbackUpdate=update,feedbackRender=render,feedbackPause=pause,feedbackMenu=menu;
enter=function(){SOUND.stopVoice();feedback.caption='';feedback.captionTime=0;feedback.turkeyTime=0;feedbackEnter();if(region===3&&wave===0){SOUND.cue('whistle');announce('police');}if(region===5&&boss)SOUND.cue('train');};
enemy=function(){feedbackEnemy();const e=enemies[enemies.length-1];if(e.kind==='turkey'&&feedback.turkeyTime<=0){feedback.turkeyTime=10;SOUND.cue('turkey');announce('turkey');}};
pause=function(){feedbackPause();if(state==='pause')SOUND.stopVoice();};
menu=function(){SOUND.stopVoice();feedbackMenu();};
update=function(dt){if(state!=='play')return;feedback.captionTime=Math.max(0,feedback.captionTime-dt);feedback.turkeyTime=Math.max(0,feedback.turkeyTime-dt);feedbackUpdate(dt);};
function drawFeedbackCaption(){if(feedback.captionTime>0&&['play','transition'].includes(state)){rect(330,82,620,30,'#14333fe8');text(feedback.caption,350,103,17);}}
render=function(t){feedbackRender(t);drawFeedbackCaption();};

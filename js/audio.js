'use strict';
// Page audio only: no system volume or device settings are changed.
window.SOUND={ctx:null,master:.4,effects:.6,music:.2,voices:null,voiceToken:0,activeTones:0,maxTones:96,
 init(){try{const Constructor=window.AudioContext||window.webkitAudioContext;if(!Constructor)return false;
  if(!this.ctx){this.ctx=new Constructor();this.masterBus=this.ctx.createGain();this.effectsBus=this.ctx.createGain();this.musicBus=this.ctx.createGain();this.effectsBus.connect(this.masterBus);this.musicBus.connect(this.masterBus);this.masterBus.connect(this.ctx.destination);this.syncVolume();}
  this.ctx.resume()?.catch(()=>{});return true;
 }catch{return false;}},
 syncVolume(){for(const k of ['master','effects','music'])if(this[k+'Bus'])this[k+'Bus'].gain.value=this[k];if(this.voices)this.voices.volume=this.master*this.effects;if(!this.master||!this.effects)this.stopVoice();},
 tone(f=440,d=.08,{wave='square',gain=.12,end=f,delay=0,bus='effects'}={}){
  if(!this.ctx||!this.master||!this[bus]||this.activeTones>=this.maxTones)return;
  this.activeTones++;const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();
  o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+d);
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(this[bus+'Bus']);let released=false;o.onended=()=>{if(released)return;released=true;this.activeTones=Math.max(0,this.activeTones-1);o.disconnect();g.disconnect();};o.start(t);o.stop(t+d+.01);
 },
 play(f=440,d=.08){this.tone(f,d);},
 weapon(id){
  const sounds=[
   [[620,.12,'triangle',180,.1]],[[170,.07,'square',65,.12]],
   [[150,.2,'sine',65,.2],[320,.08,'triangle',120,.08]],
   [[240,.15,'triangle',70,.18]],[[1250,.12,'sawtooth',420,.055]],
   [[210,.055,'square',80,.09,0],[210,.055,'square',80,.09,.07],[210,.055,'square',80,.09,.14]],
   [[880,.12,'sine',1320,.09],[1175,.12,'sine',1568,.07,.07]],
   [[420,.18,'triangle',1100,.1]]
  ];for(const [f,d,wave,end,gain,delay=0] of sounds[id]||[])this.tone(f,d,{wave,end,gain,delay});
 },
 warn(){if(this.ctx&&this.ctx.currentTime>=(this.warningAt??-Infinity)){this.warningAt=this.ctx.currentTime+.35;this.cue('warning');}},
 cue(name){const patterns={whistle:[[1350,.13],[1750,.22,.18]],train:[[330,.4],[440,.4,.08],[660,.3,.5]],warning:[[880,.08],[880,.08,.14]],cannon:[[95,.3]],turkey:[[260,.09],[390,.1,.11],[270,.12,.24]],dash:[[350,.17]],water:[[700,.12],[1100,.13,.1]],hit:[[140,.14]],shield:[[1100,.1],[550,.15,.06]],revive:[[440,.16],[660,.2,.12],[880,.3,.24]],victory:[[523,.2],[659,.2,.2],[784,.4,.4]],skill:[[660,.12],[990,.18,.1]]};for(const [f,d,delay=0] of patterns[name]||[])this.tone(f,d,{delay,wave:['cannon','hit'].includes(name)?'sawtooth':'sine',end:name==='dash'?1400:name==='cannon'?30:f,gain:.14});},
 stopVoice(){this.voiceToken++;if(this.voices){this.voices.pause();this.voices=null;}window.speechSynthesis?.cancel();},
 say(id){const line=DATA.voices[id];if(!line)return;this.stopVoice();if(!this.ctx||!this.master||!this.effects)return;
  const token=this.voiceToken,synthesize=()=>{if(id==='cry')return;if(token!==this.voiceToken||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;const voice=new window.SpeechSynthesisUtterance(line.text);voice.lang='zh-TW';voice.volume=this.master*this.effects;const voices=window.speechSynthesis.getVoices?.()||[];const taiwan=voices.filter(v=>/^zh[-_]TW/i.test(v.lang));voice.voice=taiwan.find(v=>/natural|neural|online|曉臻|雲哲/i.test(v.name))||taiwan[0]||null;voice.rate=id==='police'?.94:1.05;voice.pitch=id==='police'?.96:1;window.speechSynthesis.speak(voice);};
  if(line.src&&window.Audio){const audio=new window.Audio(line.src);this.voices=audio;audio.volume=this.master*this.effects;audio.onerror=synthesize;audio.play()?.catch(synthesize);}else synthesize();
 }
};
for(const name of ['master','effects','music']){let value=SOUND[name];Object.defineProperty(SOUND,name,{get:()=>value,set:v=>{if(Number.isFinite(+v)){value=Math.max(0,Math.min(1,+v));SOUND.syncVolume();}},enumerable:true});}

'use strict';
// Original pentatonic loop; no downloaded recordings or external audio assets.
SOUND.beat=0;SOUND.musicTime=0;
SOUND.tick=function(dt){if(!this.ctx||state!=='play')return;this.musicTime-=dt;if(this.musicTime>0)return;this.musicTime=.34;const notes=[0,4,7,9,7,4,2,4,0,4,7,12,9,7,4,2];const semitone=notes[this.beat++%notes.length];const t=this.ctx.currentTime;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='triangle';o.frequency.value=220*Math.pow(2,(semitone+region%3*2)/12);g.gain.setValueAtTime(this.master*this.music*.16,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+.32)};
const simulationWithJourney=update;
update=function(dt){simulationWithJourney(dt);SOUND.tick(dt)};

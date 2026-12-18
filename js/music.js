'use strict';
// Original pentatonic loop; no downloaded recordings or external audio assets.
SOUND.beat=0;SOUND.musicTime=0;
SOUND.tick=function(dt){if(!this.ctx||state!=='play')return;this.musicTime-=dt;if(this.musicTime>0)return;this.musicTime=.34;const notes=[0,4,7,9,7,4,2,4,0,4,7,12,9,7,4,2];const semitone=notes[this.beat++%notes.length];this.tone(220*Math.pow(2,(semitone+region%3*2)/12),.3,{wave:'triangle',gain:.16,bus:'music'});};
const simulationWithJourney=update;
update=function(dt){simulationWithJourney(dt);SOUND.tick(dt)};

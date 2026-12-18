'use strict';
// Boot after all region and presentation modules have registered.
function frame(t){let dt=Math.min(.05,(t-last)/1000||0);last=t;if(state==='play')update(dt*rate);render(t/1000);requestAnimationFrame(frame)}
menu();debug();requestAnimationFrame(frame);

'use strict';
// Original 8 x 8 pixel silhouettes; SVG remains crisp at any card size.
const ICONS={
 weapons:['183c7eff18181c00','007e7e1818000000','00187e7e18180000','060e1c3870600000','03070e1c38600000','007f7e1818000000','003c427e7e7e0000','4242241818180000'],
 buffs:['10107e4242423c00','003c7e66667e3c00','18183c7e7e183c00','007e4242423c0000','0018187e18180000','42667e7e7e7e4200','003c428181a5997e','007e5a7e7e242400','000e1c3870700000','0018183c3c3c3c00','003c7e7e3c000000','0042241818244200','0018183c42423c00','1018387e3c181000'],
 skills:['001824ff24180000','003c242c242c3c00','000c183c7e180000','00183c7e3c244200','040a142850a04000','0042241818244200','0000181818181800','8142241818244281','00183c7e3c244200','007e423c18000000','101054547c7c3800']
};
function iconPixels(kind,id){return ICONS[['buffs','weapons','skills'][kind]][id]||'0000000000000000';}
function upgradeIcon(kind,id){if(id<0)return '';const rows=iconPixels(kind,id).match(/../g),color=['#a7d7b0','#f0ca83','#9ed6e4'][kind];let pixels='';rows.forEach((row,y)=>{const n=parseInt(row,16);for(let x=0;x<8;x++)if(n&(128>>x))pixels+=`<rect x="${x}" y="${y}" width="1" height="1"/>`;});return `<svg class="upgrade-icon" viewBox="-1 -1 10 10" aria-hidden="true" shape-rendering="crispEdges" fill="${color}">${pixels}</svg>`;}
function drawBuffIcons(x,y){for(let n=0;n<player.buffs.length;n++){const i=player.buffs[n],rows=iconPixels(0,i).match(/../g);rect(x+n*20-2,y-2,19,19,'#102b35c9');rows.forEach((row,yy)=>{const bits=parseInt(row,16);for(let xx=0;xx<8;xx++)if(bits&(128>>xx))rect(x+n*20+xx*2,y+yy*2,2,2,'#bfe0b2');});}}

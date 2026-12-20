'use strict';
const previousScenery=backdrop;
function mountain(x,y,w,h,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.5,y-h);ctx.lineTo(x+w,y);ctx.closePath();ctx.fill()}
backdrop=function(t){previousScenery(t);drawLandmarks(t);};
function drawLandmarks(t){
 // Landmarks stay within the panorama, away from combat hitboxes.
 if(region===0){rect(330,120,590,40,'#315a70');for(let i=0;i<5;i++)rect(340+i*125,138+Math.sin(t+i)*3,65,3,'#86b3b8');rect(470,110,140,30,'#bc785c');rect(490,95,90,15,'#cfaa77');rect(530,66,8,32,'#e2d5ac');for(let x of [700,800]){rect(x,47,7,90,'#ba9b72');rect(x-45,47,90,6,'#ba9b72');rect(x+35,52,3,55,'#d5c09c')}}
 if(region===2){rect(420,65,185,95,'#bbccbf');rect(625,45,150,115,'#719d9c');for(let x=432;x<760;x+=24)for(let y=78;y<145;y+=22)rect(x,y,12,9,'#345962');text('SCIENCE PARK',448,59,14,'#e6dfbb')}
 if(region===3){mountain(330,162,420,130,'#476a59');mountain(620,162,380,100,'#64836a');rect(500,138,220,12,'#c7b292');for(let x=510;x<720;x+=35)rect(x,150,10,15,'#b19d7f')}
 if(region===4){rect(430,85,260,76,'#aa9b87');for(let i=0;i<8;i++)circle(450+i*30,125,14,'#4d5d69');rect(730,64,85,96,'#8c8c98');text('TAICHUNG',462,76,16,'#f1debc')}
 if(region===5){for(let i=0;i<6;i++)mountain(280+i*110,165,260,95+i%2*35,'#496f65');for(let i=0;i<8;i++)rect(330+i*75,135+Math.sin(t*.3+i)*5,120,13,'#d9e4d380');rect(520,130,130,25,'#b66e56');for(let i=0;i<5;i++)rect(530+i*22,135,14,9,'#f1d7a3')}
 if(region===6){rect(430,83,350,80,'#ad775e');for(let x=430;x<780;x+=35)rect(x,70,22,20,'#bf8a69');rect(565,55,80,110,'#d2af87');mountain(548,58,115,38,'#6b665a');rect(585,105,40,60,'#4a5755');for(let x=445;x<770;x+=45)rect(x,112,12,21,'#674e49')}
 if(region===7){rect(330,125,600,39,'#4b8e98');for(let i=0;i<8;i++)rect(350+i*72,145+Math.sin(t+i)*3,45,3,'#b8d2c1');ctx.strokeStyle='#d5c9a5';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(430,145);ctx.quadraticCurveTo(620,30,810,145);ctx.stroke();ctx.lineWidth=1;for(let x=470;x<800;x+=40)rect(x,105,4,40,'#e4d6ac')}
 if(region===8){rect(600,105,360,60,'#6fa8ad');mountain(300,165,420,150,'#5b7974');mountain(370,165,260,100,'#7d9180');for(let i=0;i<5;i++)rect(680+i*55,130+Math.sin(t+i)*4,42,3,'#c7ded1')}
 if(region===9){for(let x=380;x<900;x+=120){rect(x,110,100,55,'#ba9a79');mountain(x-8,112,116,38,'#945f4c');rect(x+37,132,26,33,'#575b54')}rect(600,70,35,66,'#9caa97');circle(617,62,23,'#b9baa2');rect(603,56,8,8,'#455a56');rect(623,56,8,8,'#455a56')}
};

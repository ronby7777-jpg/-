// Reproducible normal-damage campaigns. All upgrades use the offered cards.
const fs=require('node:fs'),path=require('node:path'),harness=require('./harness.cjs');
const driver=fs.readFileSync(path.join(__dirname,'campaign-controller.js'),'utf8'),records=[];
const cases=[...([73129,222,2026,17,42].map(seed=>({seed,mode:'story',loops:1}))),{seed:73129,mode:'endless',loops:3}];
for(const task of cases){const h=harness({presentation:true,seed:task.seed});h.run(driver);h.run(`CAMPAIGN.begin('${task.mode}',${task.loops},false)`);let progress;for(let i=0;i<2000;i++){progress=h.run('CAMPAIGN.tick(500)');if(progress.finished||progress.failure)break;}const result=h.run('CAMPAIGN.result');records.push({...task,...result});console.log(JSON.stringify({...task,...progress}));if(!result.finished)process.exitCode=1;}
const output=path.join(__dirname,'../.test-artifacts');fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'campaign-matrix.json'),JSON.stringify({method:'Normal damage; automated movement and attacks; offered buffs/skills; fixed 50 ms timestep; no HP edits, player teleports or direct complete() calls.',records},null,2));

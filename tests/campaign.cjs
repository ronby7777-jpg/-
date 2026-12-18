const fs=require('node:fs'),path=require('node:path'),harness=require('./harness.cjs');
const root=path.resolve(__dirname,'..'),output=path.join(root,'.test-artifacts');fs.mkdirSync(output,{recursive:true});
const records=[];
for(const [mode,loops]of [['story',1],['endless',3]]){
 const h=harness({presentation:true,seed:73129});h.run(fs.readFileSync(path.join(__dirname,'campaign-controller.js'),'utf8'));
 h.run(`CAMPAIGN.begin('${mode}',${loops},true)`);
 let state;
 for(let i=0;i<1000;i++){state=h.run('CAMPAIGN.tick(500)');if(state.finished||state.failure)break;}
 const result=h.run('CAMPAIGN.result');records.push(result);console.log(JSON.stringify({mode,...state,peak:result.peak,stalled:result.stalled}));
 if(!state.finished)process.exitCode=1;
}
fs.writeFileSync(path.join(output,'campaign-report.json'),JSON.stringify({method:'Simulated diagnostic run with invincibility; real attacks and wave conditions, no complete() or HP edits.',records},null,2));

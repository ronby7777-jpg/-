const {spawnSync}=require('node:child_process');const path=require('node:path');
for(const file of ['simulation.cjs','core.cjs','regional.cjs','world.cjs','feedback.cjs','acceptance.cjs','stability.cjs','release.cjs']){
 const result=spawnSync(process.execPath,[path.join(__dirname,file)],{stdio:'inherit',windowsHide:true});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1);
}
console.log('All test suites passed.');

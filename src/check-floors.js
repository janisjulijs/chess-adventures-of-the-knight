const fs=require('fs');eval(fs.readFileSync(__dirname+'/engine.js','utf8')+fs.readFileSync(__dirname+'/rooms.js','utf8')+';Object.assign(globalThis,{load,solve,ROOMS})');
console.log(ROOMS.length,ROOMS.map((r,i)=>{const z=solve(...load(r),60000);return z&&z.par===r.par?'ok':i+1+':'+(z&&z.par)}).join(' '));
ROOMS.forEach((r,i)=>{if(r.map.join('').includes('K'))console.log(i+1,'without key',!!solve(...load({...r,map:r.map.map(q=>q.replace('K','.'))})))})

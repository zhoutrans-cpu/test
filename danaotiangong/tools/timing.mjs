import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
const out='/tmp/claude-0/s/450472946501/scratchpad/tmp/script.bundle.mjs';
await build({ entryPoints:['/home/user/test/danaotiangong/src/script.js'], bundle:true, format:'esm', outfile:out, logLevel:'error' });
const { SHOTS, ACTS } = await import(pathToFileURL(out)+'?'+Date.now());
let T=0, zi=0; const act={};
for(const s of SHOTS){ let last=0; for(const l of s.lines){ if(l.at<last-0.01) console.log('重叠',s.id,l.text,l.at,last.toFixed(2)); last=l.at+l.dur+0.12; zi+=l.text.replace(/[^\u4e00-\u9fff]/g,'').length; } if(last>s.dur+0.1) console.log('超出',s.id,last.toFixed(2),s.dur); (act[s.act]??={n:0,d:0}); act[s.act].n++; act[s.act].d+=s.dur; T+=s.dur; }
console.log('总长',(T/60|0)+':'+(T%60).toFixed(1),'镜头',SHOTS.length,'字',zi); for(const a of ACTS) console.log(a.no,a.name,act[a.id].n,act[a.id].d);

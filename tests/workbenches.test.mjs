import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
const pin={"foleyshelf":{"app.js":"1739712c4d93b5e1b0e0e1347acd3ce6c57837f8e4e5fcfaf85b3f5adcba51f7","core.js":"9657b485e2368cfc0a19919b634149f90abd709f4a6e933c8f59a7803caddca9","index.html":"89dc944ebca171a0461b367e410a8238ff205eb32d56a4a42c1f7fff182afb16","LICENSE":"80e84604ad37169eadbb79913e94ec200267f8c8b505fbe9c50a8ca00ef195b5","README.md":"803ee32e1b39ca6b53841c6daa24d23ba40f11f9cb815f918f747780035942a1","style.css":"0628cb18c6190b7749d11d6a5f5a4bca9479f338e2fe097634f241d3ad9614c9","test.cjs":"ecf297e1e06e3e21e58b7c2d1945777d487d5c4fbf821bb9565f3964f0ab44c6"},"scriptcue":{"app.js":"a1b99e268ac739b3703e9f9a87ec981ff37bb0b08d709007a338e1174ccba1df","core.js":"4f74135749e80c7f8d9803dd40e07bca0aed734959f1b71e5fec3ee29b31a4cc","index.html":"5fda4bc1ad95fc206cf8209bcb39b1f185972ceb92424b08014a9846f0b9f88b","LICENSE":"120679376dbffc7d6796f5191d521af94a25598b9c3da1ddc90b3c4b6429c2a6","README.md":"79c917eb5d5574f7a3b7878ad1d6ac84663d66cb6c78897ce1f772905c8ee830","style.css":"ffd13cdf8d96a6292651bf264eb5163e0895e6c7d4d3905e1f05d53c82e3b2fa","test.cjs":"ec5eb7f6f2a4bfd439d1ecbc3ef13191d596b9d82f564a123f5a14d72094c421"}};
const root=join(process.cwd(),'public','workbenches');
for(const [name,files] of Object.entries(pin)){
 test(name+' exact reviewed source pins and separate static boundary',()=>{
  const d=join(root,name);
  assert.deepEqual(readdirSync(d).sort(),[...Object.keys(files),'package.json'].sort());
  for(const [f,sha] of Object.entries(files))assert.equal(createHash('sha256').update(readFileSync(join(d,f))).digest('hex'),sha,name+'/'+f);
  assert.equal(readFileSync(join(d,'package.json'),'utf8'),'{"type":"commonjs"}\n');
  assert.match(readFileSync(join(d,'index.html'),'utf8'),/connect-src 'none'/);
  assert.doesNotMatch(readFileSync(join(d,'app.js'),'utf8'),/fetch\s*\(|localStorage|postMessage\s*\(|BroadcastChannel|AudioContext|MediaRecorder/);
 });
 test(name+' retained standalone suite',()=>{
  const env={...process.env};delete env.NODE_TEST_CONTEXT;
  const r=spawnSync(process.execPath,['--test','--test-reporter=spec','test.cjs'],{cwd:join(root,name),env,encoding:'utf8',timeout:30000,windowsHide:true});
  assert.equal(r.status,0,r.stdout+'\n'+r.stderr);
  const expected=name==='foleyshelf'?5:8;
  assert.ok(r.stdout.includes('pass '+expected),r.stdout+'\n'+r.stderr);
  assert.ok(r.stdout.includes('fail 0'),r.stdout+'\n'+r.stderr);
  console.log(name+' retained independent tool groups:\n'+r.stdout);
 });
}
test('studio links local, explicitly separate, no bridge authority',()=>{
 const s=readFileSync('src/App.jsx','utf8');
 for(const name of Object.keys(pin))assert.ok(s.includes("import.meta.env.BASE_URL+'workbenches/"+name+"/index.html'"));
 assert.match(s,/Separate local tools, no shared data or automatic handoffs/);
 assert.match(s,/target="_blank" rel="noopener noreferrer">FoleyShelf/);
 assert.match(s,/target="_blank" rel="noopener noreferrer">ScriptCue/);
});

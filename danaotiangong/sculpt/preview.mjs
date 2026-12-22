// 陶土预览：node danaotiangong/sculpt/preview.mjs <名> [--part 名,名] [--hide 名,名] [--views front,q,side,back,q2,top,face,faceq,faces,handl,foot]
//   [--fast | --build] 先构建再看   [--w 560] [--h 700] [--q draft|mid] [--mode clay|normal|ao|curv|m1|m2|bones] [--at x,y,z,半径] 自定义取景中心与半高
//   [--pose jaw:18,foreL:0/0/-60,…] 简单转骨骼看蒙皮（骨名:绕X/绕Y/绕Z 度）   [--out 目录]
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '..'), av = process.argv.slice(2), o = {}; let name; for (let i = 0; i < av.length; i++) { const a = av[i]; if (a === '--fast' || a === '--build') o[a.slice(2)] = true; else if (a.startsWith('--')) o[a.slice(2)] = av[++i]; else name = a; }
if (!name) { console.log('用法：node danaotiangong/sculpt/preview.mjs <名> [--part 名] [--views front,q,side,back,face,faceq] [--fast]'); process.exit(1); }
if (o.fast || o.build) { const r = spawnSync(process.execPath, [join(here, 'build.mjs'), name, ...(o.fast ? ['--fast'] : [])], { stdio: 'inherit' }); if (r.status) process.exit(r.status); }
const dir = join(tmpdir(), 'dntg-pv-' + process.pid); mkdirSync(dir, { recursive: true }); const lab = join(dir, 'lab'), views = (o.views || 'front,q,side,back,face,faceq').split(',');
writeFileSync(lab + '.js', `import bytes from ${JSON.stringify(join(root, 'src/assets/mesh', name + '.bin'))}; import { preview } from ${JSON.stringify(join(root, 'labs/sculpt_kit.js'))}; export default preview(bytes, ${JSON.stringify({ views, part: o.part?.split(','), hide: o.hide?.split(','), mode: o.mode || 'clay', at: o.at?.split(',').map(Number), pose: o.pose })});`);
const out = resolve(o.out || join(root, 'shots', 'pv_' + name)), n = views.length, r = spawnSync(process.execPath, [join(root, 'tools/shot.mjs'), '--lab', relative(join(root, 'labs'), lab), '--out', out, '--w', o.w || 560, '--h', o.h || 700, '--q', o.q || 'draft', '--cols', o.cols || String(Math.min(n, 3))], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true }); process.exit(r.status || 0);

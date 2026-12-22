// 雕刻构建：node danaotiangong/sculpt/build.mjs <名…> [--fast] [--no-cache]
//   sculpt/chars/<名>.mjs → src/assets/mesh/<名>.bin
import { mkdirSync, writeFileSync, readFileSync, existsSync, openSync, closeSync, unlinkSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { serialize, deserialize } from 'node:v8';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { union, SDF } from './lib/sdf.mjs';
import * as M from './lib/mesh.mjs';

const here = dirname(fileURLToPath(import.meta.url)), OUT = resolve(here, '../src/assets/mesh'), CACHE = join(tmpdir(), 'dntg-sculpt'); mkdirSync(OUT, { recursive: true }); mkdirSync(CACHE, { recursive: true });
const sec = (t) => ((performance.now() - t) / 1000).toFixed(1) + 's', h = (s) => createHash('md5').update(s).digest('hex').slice(0, 16), LIB = h(readFileSync(join(here, 'lib/sdf.mjs')) + readFileSync(join(here, 'lib/mesh.mjs')));

// —— 排队：全剧组同时最多 4 个雕刻进程，免得内存吃紧（与 tools/shot.mjs 同样的做法）
const SLOTS = join(tmpdir(), 'dntg-slots'); mkdirSync(SLOTS, { recursive: true }); let slot = null;
async function acquire() {
  for (;;) {
    for (let i = 0; i < 4; i++) {
      const f = join(SLOTS, 'sculpt' + i);
      try { closeSync(openSync(f, 'wx')); writeFileSync(f, String(process.pid)); slot = f; return; } catch { /* 被占 */ }
      try { const pid = +readFileSync(f, 'utf8'); let alive = true; try { process.kill(pid, 0); } catch { alive = false; } if ((pid && !alive) || Date.now() - statSync(f).mtimeMs > 900000) unlinkSync(f); } catch { /* 别的进程刚处理过 */ }
    }
    await new Promise((r) => setTimeout(r, 300 + (process.pid % 7) * 40));
  }
}
const release = () => { if (slot) { try { unlinkSync(slot); } catch { /* 已删 */ } slot = null; } };
process.on('exit', release); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { release(); process.exit(1); });

export async function build(name, o = {}) { if (slot) return build1(name, o); await acquire(); try { return await build1(name, o); } finally { release(); } }
async function build1(name, { fast = false, cache = true, log = console.log } = {}) {
  await M.ready; const T = performance.now(), file = join(here, 'chars', name + '.mjs'); if (!existsSync(file)) throw new Error('没有 ' + file);
  const mod = await import(pathToFileURL(file)), def = typeof mod.default === 'function' ? await mod.default({ fast }) : mod.default, src = readFileSync(file, 'utf8'), J = def.joints, parts = {};
  log(`【${name}】${fast ? ' 快速档（定稿前请去掉 --fast 再跑一次）' : ''}`);
  // 相互遮蔽用的整体 SDF
  const all = Object.values(def.parts).filter((p) => p.sdf && p.occlude !== false).map((p) => p.sdf), occAll = def.occluder || (all.length ? union(0, ...all) : null); let tv = 0, tt = 0;
  for (const [pn, p] of Object.entries(def.parts)) {
    const t0 = performance.now(), vox = (p.voxel || 0.003) * (fast ? 1.7 : 1), tris = Math.round((p.tris || 4000) * (fast ? 0.6 : 1)), dense = p.dense && [p.dense].flat().map((d) => ({ ...d, tris: d.tris * (fast ? 0.6 : 1) })); let m, hit = false, raw = 0;
    if (p.sdf) {
      // 缓存：几何只取决于生成的源码与参数；含自定义函数时把角色文件全文算进去
      const key = join(CACHE, h([LIB, p.sdf.compile().code, p.sdf.hasFn || dense ? src : '', vox, tris, p.crease, p.nw, JSON.stringify(dense), JSON.stringify(p.bounds)].join('|')) + '.v8');
      if (cache && existsSync(key)) { m = deserialize(readFileSync(key)); hit = true; } else {
        const q = M.polygonize(p.sdf, { voxel: vox, bounds: p.bounds }); raw = q.idx.length / 3; if (!raw) throw new Error(`部件「${pn}」是空的`); m = M.normals(M.simplify(q, tris, { dense, nw: p.nw }), p.sdf, { eps: p.eps || vox * 0.4, crease: p.crease }); writeFileSync(key, serialize(m));
      }
    } else if (p.mesh) { const q = typeof p.mesh === 'function' ? p.mesh() : p.mesh; raw = q.idx.length / 3; m = p.tris ? M.simplify(q, tris, { dense, nw: p.nw }) : { ...q }; } else throw new Error(`部件「${pn}」要有 sdf 或 mesh`);
    const n = m.pos.length / 3, P = m.pos, ao = p.ao === false ? null : p.ao || {}, H = def.H || def.meta?.H || 1.5, t1 = performance.now();
    m.ao = m.aoK ? m.aoK : ao ? M.bakeAO(m, ao.occluder || (ao.self ? p.sdf : occAll), { dist: ao.dist || H * 0.07, rays: fast ? 10 : ao.rays || 20, bias: ao.bias || (p.sdf ? 0.0006 : 0.002) }) : new Float32Array(n).fill(1);
    m.curv = m.foldK || M.bakeCurv(m, p.sdf, p.curv || vox * 2); for (const k of ['m1', 'm2']) { const fn = p[k], old = m[k]; m[k] = new Float32Array(n); for (let i = 0; i < n; i++) m[k][i] = typeof fn === 'function' ? fn(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]]) : fn ?? (old ? old[i] : 0); }
    if (p.uv && !m.uv) { m.uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) m.uv.set(p.uv(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), i * 2); }
    const t2 = performance.now(); M.skinPart(m, p.skin, J, p.sdf, parts); parts[pn] = m; tv += n; tt += m.idx.length / 3;
    m.note = `${hit ? '缓存' : raw ? (raw / 1000).toFixed(0) + 'k→' : ''} 网格${((t1 - t0) / 1000).toFixed(1)} 烘焙${((t2 - t1) / 1000).toFixed(1)} 蒙皮${((performance.now() - t2) / 1000).toFixed(1)}s`;
  }
  const { bytes, sizes } = M.encode({ joints: J, meta: { H: def.H, ...def.meta, name, fast }, parts });
  for (const [k, m] of Object.entries(parts)) log(`  ${k.padEnd(12)} ${String(m.pos.length / 3).padStart(6)} 顶点 ${String(m.idx.length / 3).padStart(6)} 三角 ${(sizes[k] / 1024).toFixed(1).padStart(7)} KB  ${m.note}`);
  writeFileSync(join(OUT, name + '.bin'), bytes); log(`  合计 ${tv} 顶点 ${tt} 三角 ${(bytes.length / 1024).toFixed(0)} KB，${sec(T)} → src/assets/mesh/${name}.bin`); return { def, parts, bytes };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const av = process.argv.slice(2), names = av.filter((a) => !a.startsWith('--')); if (!names.length) { console.log('用法：node danaotiangong/sculpt/build.mjs <名…> [--fast] [--no-cache]'); process.exit(1); }
  for (const n of names) await build(n, { fast: av.includes('--fast'), cache: !av.includes('--no-cache') });
}

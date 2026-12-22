// 只重雕了几个部件时，把它们并回原来的 .bin，别的部件原样搬过去（压缩流一个字节都不动），并当场核对。
//   ONLY=部件,部件 node danaotiangong/sculpt/build.mjs 名        先单雕（会把 名.bin 写成只剩这几个部件，所以先把原来的另存一份）
//   node danaotiangong/sculpt/graft.mjs 原来的.bin 单雕的.bin 写到.bin [--meta 键,键] [--drop 部件,部件]
// 同名的换掉、没有的加在末尾；--meta 指明单雕那份的 meta 里哪几个键也要带过来（其余 meta、关节用原来的）。
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const av = process.argv.slice(2), opt = (k) => { const i = av.indexOf('--' + k); return i < 0 ? [] : av.splice(i, 2)[1].split(','); }, metaK = opt('meta'), drop = opt('drop'), [fa, fb, fo] = av;
const F = ['pos', 'nrm', 'bake', 'si', 'sw', 'uv', 'idx'], load = (f) => { const b = readFileSync(f), l = b.readUInt32LE(4), h = JSON.parse(b.subarray(8, 8 + l).toString()); return { h, get: (r) => b.subarray(8 + l + r[0], 8 + l + r[0] + r[1]) }; }, A = load(fa), B = load(fb);
const newer = new Map(B.h.parts.map((p) => [p.name, p])), list = A.h.parts.filter((p) => !drop.includes(p.name)).map((p) => (newer.has(p.name) ? [newer.get(p.name), B] : [p, A])); for (const p of B.h.parts) if (!A.h.parts.some((q) => q.name === p.name)) list.push([p, B]);
const bufs = [], parts = [], seen = new Map(); let off = 0; // 内容相同的数据流只存一份（同一件衣服的几个姿势，索引、蒙皮、纸样坐标都一样）
for (const [p, S] of list) { const o = { ...p }; for (const f of F) if (p[f]) { const u = S.get(p[f]), k = createHash('md5').update(u).digest('hex'), old = seen.get(k); if (old) { o[f] = old; continue; } seen.set(k, (o[f] = [off, u.length])); bufs.push(u); off += u.length; } parts.push(o); }
const meta = { ...A.h.meta }; for (const k of metaK) meta[k] = B.h.meta[k]; const h = Buffer.from(JSON.stringify({ ...A.h, meta, parts })), out = Buffer.alloc(8 + h.length + off); out.set([68, 78, 84, 71]); out.writeUInt32LE(h.length, 4); h.copy(out, 8); let q = 8 + h.length; for (const b of bufs) { b.copy(out, q); q += b.length; } writeFileSync(fo, out);
// 核对：没换的部件，数据流与描述都要一模一样
const C = load(fo), bad = []; let same = 0; for (const p of A.h.parts) { if (newer.has(p.name) || drop.includes(p.name)) continue; const c = C.h.parts.find((x) => x.name === p.name), d = (x) => JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k]) => !F.includes(k)))); if (!c || d(c) !== d(p) || F.some((f) => p[f] && !A.get(p[f]).equals(C.get(c[f])))) bad.push(p.name); else same++; }
console.log(`${fo}：${out.length} 字节，换/加 ${[...newer.keys()].join(' ')}；原样 ${same} 件${bad.length ? '；对不上：' + bad.join(' ') : '，逐字节一致'}；关节${JSON.stringify(A.h.joints) === JSON.stringify(C.h.joints) ? '一致' : '不一致'}`); if (bad.length) process.exit(1);

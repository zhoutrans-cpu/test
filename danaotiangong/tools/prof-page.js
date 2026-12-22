// 绘制量体检的页内部分（见 prof.mjs）：把渲染器的“画一件东西”换成“记一笔”。
export function profInstall(film) {
  const st = film.stage, r = st.r, mats = new Map(), shapes = new Map(); let rec = null;
  const tris = (geo, o, group) => { const ix = geo.index, p = geo.attributes.position; let a = Math.max(0, geo.drawRange.start), b = Math.min(ix ? ix.count : p?.count ?? 0, geo.drawRange.start + geo.drawRange.count); if (group) { a = Math.max(a, group.start); b = Math.min(b, group.start + group.count); } const n = o.isInstancedMesh ? o.count : geo.isInstancedBufferGeometry ? Math.min(geo.instanceCount, geo._maxInstanceCount ?? Infinity) : 1; return o.isMesh || o.isSprite ? (Math.max(0, b - a) / 3) * n : 0; };
  const path = (o) => { if (o.userData.of) return '~' + path(o.userData.of); const a = []; for (let x = o; x && x !== st.scene; x = x.parent) { let n = x.name; if (!n && x.parent) n = '#' + x.parent.children.indexOf(x); for (const [k, e] of film.pool.live) if (e.root === x) n = k; a.unshift(n); } return a.join('/'); };
  const real = r.renderBufferDirect;
  r.renderBufferDirect = (cam, scene, geo, mat, o, group) => {
    if (!rec) return; const pass = cam === st.key.shadow.camera ? 'shadow' : cam === st.mcam ? 'mirror' : cam === st.camera ? 'main' : 'rest', n = tris(geo, o, group), s = rec.sum[pass]; s[0] += n; s[1]++;
    if (rec.top) { const k = pass + (o.isInstancedMesh ? `×${o.count} ` : ' ') + path(o) + ` [${geo.type.replace('Geometry', '')} ${Math.round(tris(geo, { isMesh: true }))}]`, x = rec.by.get(k) || { pass, name: k.slice(pass.length), tri: 0, calls: 0 }; x.tri += n; x.calls++; rec.by.set(k, x); }
    if (!mats.has(mat)) mats.set(mat, { o: path(o), inst: !!o.isInstancedMesh, skin: !!o.isSkinnedMesh, pass });
  };
  window.__prof = (id, ts, top) => {
    const s = film.shots.find((x) => x.id === id), c0 = performance.now(); let best = null, first = 0; film.pose(s, s.dur * 0.3); first = Math.round(performance.now() - c0);
    for (const t of ts) { rec = { sum: { shadow: [0, 0], mirror: [0, 0], main: [0, 0], rest: [0, 0] }, top, by: new Map() }; const R = rec; rec = null; film.frame(s, t, { render: false }); rec = R; st.r.info.reset(); st.render(null); rec = null; const tri = Object.values(R.sum).reduce((a, x) => a + x[0], 0), calls = Object.values(R.sum).reduce((a, x) => a + x[1], 0); if (!best || tri > best.tri) best = { t, tri, calls, sum: R.sum, by: R.by }; best.maxCalls = Math.max(best.maxCalls || 0, calls); }
    return { t: best.t, tri: best.tri, calls: best.maxCalls, sum: best.sum, first, err: film.errors[id] ? String(film.errors[id]) : '', top: [...best.by.values()].sort((a, b) => b.tri - a.tri).slice(0, top) };
  };
  /** 着色程序：把材质的源码（含补丁）拼出来去重。只差常量的会归在同一“骨架”下 */
  window.__progs = () => {
    const src = new Map(); for (const [m, u] of mats) { const s = { uniforms: {}, vertexShader: m.vertexShader || '#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <worldpos_vertex>', fragmentShader: m.fragmentShader || '' }; let key = m.type + '|' + (m.customProgramCacheKey?.() || '') + '|' + (m.vertexShader || '') + (m.fragmentShader || '') + JSON.stringify(m.defines || {}); key += `|${m.side}|${u.inst}|${u.skin}|${!!m.map}|${m.transparent && m.type !== 'ShaderMaterial'}|${m.vertexColors}|${m.flatShading}|${(m.clearcoat || 0) > 0}|${(m.sheen || 0) > 0}|${(m.iridescence || 0) > 0}|${(m.anisotropy || 0) > 0}|${m.alphaTest > 0}`; const x = src.get(key) || { type: m.type, n: 0, who: [], len: key.length, sk: key.replace(/-?\d*\.\d+|-?\b\d+\.?\d*/g, '0') }; x.n++; if (x.who.length < 4 && !x.who.includes(u.o)) x.who.push(u.o); src.set(key, x); }
    const v = [...src.values()], sk = {}; for (const x of v) (sk[x.sk] ??= []).push(x.who[0]); const near = Object.values(sk).filter((a) => a.length > 1); for (const x of v) delete x.sk; return { n: v.length, type: v.reduce((o, x) => ((o[x.type] = (o[x.type] || 0) + 1), o), {}), near, list: v.sort((a, b) => a.type.localeCompare(b.type)) };
  };
  window.__mem = () => { const g = new Set(), t = new Set(); let gb = 0; const per = []; for (const [k, e] of film.pool.live) { let b = 0; e.root.traverse((o) => { if (o.geometry && !g.has(o.geometry)) { g.add(o.geometry); const s = new Set(); for (const a of [...Object.values(o.geometry.attributes), o.geometry.index, o.instanceMatrix]) if (a) { const d = a.array || a.data?.array; if (d && !s.has(d)) { s.add(d); b += d.byteLength; } } } }); gb += b; per.push([k, Math.round(b / 1e4) / 100]); } return { geoMB: Math.round(gb / 1e6), top: per.sort((a, b) => b[1] - a[1]).slice(0, 20) }; };
  return real;
}
/** 看减面效果：某实体各部件每一档的面数与误差（毫米） */
export const lodTable = (film, id) => { const o = []; film.pool.live.get(id)?.root.traverse((x) => { const l = x.geometry && window.__lv?.(x.geometry); if (l) o.push(`${x.name} ${x.geometry.index?.count / 3} : ${l.map((q) => `${q.tri}@${(q.err * 1000).toFixed(1)}`).join('  ')}  r${x.geometry.boundingSphere?.radius.toFixed(2)} v${x.geometry.attributes.position?.version} ${x.geometry.index?.version} g${x.geometry.groups.length}`); }); return o.join('\n'); };

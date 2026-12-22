// 动态分镜：先把布景组实验台里的同号镜头接起来，让整片能从头放到尾。导演交付后由正式的镜头替换。
/** 取实验台里某个镜头的 run */
export const L = (lab, id) => { const s = lab.shots.find((x) => x.id === id); if (!s) throw new Error('实验台里没有镜头 ' + id); return s.run; };
/** 一镜分几段：[[起始秒, run], …] */
export const cut = (parts) => (t, u, c) => { let r = parts[0][1]; for (const [a, f] of parts) if (t >= a) r = f; return r(t, u, c); };

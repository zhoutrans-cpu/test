// 打包：node danaotiangong/build.mjs [--out 目录] [--audio 目录] [--exact] [--page]
//   danaotiangong/dist/            网页版（index.html + app.js + 三条音轨 + 导出用的 track.js + 封面），可直接放到任何静态站点
//   太空西游记之大闹天宫.html         单文件版，双击即可离线观看
//   大闹天宫-剧本.md                 剧本全文
// --out 把上面三样都写到别的目录（试装用，不碰正式产物）；--audio 换一套音轨；--exact 网格原样打包、不去零头（核对画面有没有变时用）；--page 只重出 index.html，不打包正片（调界面用，一秒就好）
import { build } from 'esbuild';
import { deflateRawSync } from 'node:zlib';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync, rmSync } from 'node:fs';
import { dirname, resolve, join, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MeshoptEncoder as Enc } from 'meshoptimizer/encoder';
import { MeshoptDecoder as Dec } from 'meshoptimizer/decoder';
import { ABC, pack as text } from './src/lib/abc91.js';

const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : resolve(process.argv[i + 1]); }, exact = process.argv.includes('--exact'), pageOnly = process.argv.includes('--page');
const root = dirname(fileURLToPath(import.meta.url)), src = join(root, 'src'), away = arg('out'), top = away || resolve(root, '..'), dist = away ? join(away, 'dist') : join(root, 'dist'), tracks = arg('audio') || join(src, 'assets/audio');
mkdirSync(dist, { recursive: true }); await Promise.all([Enc.ready, Dec.ready]);
const read = (p) => readFileSync(p), b64 = (p) => read(p).toString('base64'), MB = (n) => (n / 1048576).toFixed(2) + ' MB', mb = (p) => MB(statSync(p).size);

// —— 网格瘦身。全片三十来个雕刻产物，按 base64 塞进 app.js 要 15 MB；这里去掉看不见的零头再压，约省四成：
//   位置从 16 位收到“误差不超过 0.06 毫米”够用的位数，法线从 16 位收到 10 位，遮蔽收到 6 位；重新编码后再 deflate 一遍；最后用 91 个可见字符写成文本（每字节 1.23 个字符，base64 要 1.33）。
//   文件格式没变，浏览器端照旧用 decodeMesh() 解。
const count = { raw: 0, slim: 0, text: 0, n: 0 };
function slim(u8) {
  if (exact || u8[0] !== 68 || u8[1] !== 78) return u8; // 只认雕刻产物（DNTG）；营造零件 kit.bin 是另一种排法，只压不改
  const hl = new DataView(u8.buffer, u8.byteOffset).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + hl))), base = 8 + hl, out = []; let off = 0;
  const put = (b) => { const r = [off, b.length]; out.push(b); off += b.length; return r; };
  for (const p of head.parts) {
    const raw = (r, s) => { const t = new Uint8Array(p.nv * s); Dec.decodeVertexBuffer(t, p.nv, s, u8.subarray(base + r[0], base + r[0] + r[1])); return t; }, enc = (t, s) => put(Enc.encodeVertexBufferLevel(t, p.nv, s, 3, 1));
    { const t = raw(p.pos, 8), w = new Uint16Array(t.buffer), bits = Math.min(16, Math.max(10, Math.ceil(Math.log2(p.ext / 0.00012)))), k = 2 ** (16 - bits), top = Math.floor(65535 / k); for (let i = 0; i < w.length; i++) w[i] = Math.min(top, Math.round(w[i] / k)); p.ext *= k; p.pos = enc(t, 8); }
    { const t = raw(p.nrm, 4), w = new Int16Array(t.buffer); for (let i = 0; i < w.length; i++) w[i] = Math.max(-32767, Math.min(32767, Math.round(w[i] / 64) * 64)); p.nrm = enc(t, 4); }
    { const t = raw(p.bake, 4); for (let i = 0; i < t.length; i++) t[i] = Math.min(255, Math.round(t[i] / 4) * 4); p.bake = enc(t, 4); }
    for (const k of ['si', 'sw', 'uv']) if (p[k]) p[k] = enc(raw(p[k], 4), 4);
    const I = new Uint8Array(p.ni * 4); Dec.decodeIndexBuffer(I, p.ni, 4, u8.subarray(base + p.idx[0], base + p.idx[0] + p.idx[1])); p.idx = put(Enc.encodeIndexBuffer(I, p.ni, 4));
  }
  const h = new TextEncoder().encode(JSON.stringify(head)), r = new Uint8Array(8 + h.length + off); r.set([68, 78, 84, 71]); new DataView(r.buffer).setUint32(4, h.length, true); r.set(h, 8); let o = 8 + h.length; for (const b of out) { r.set(b, o); o += b.length; } return r;
}
// 浏览器端：字符 → 字节 → 解压。必须是同步的（模块一加载就要拿到字节），所以自带一个小解压器
const UNPACK = `const A=new Uint8Array(128),S=${JSON.stringify(ABC)};for(let i=0;i<91;i++)A[S.charCodeAt(i)]=i;
function text(s,len){const o=new Uint8Array(len);let b=0,n=0,p=0;for(let i=0;i<s.length;i+=2){const v=A[s.charCodeAt(i)]+A[s.charCodeAt(i+1)]*91;b|=v<<n;n+=(v&8191)>88?13:14;do{if(p<len)o[p]=b;p++;b>>>=8;n-=8;}while(n>7);}return o;}
const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
function tab(L){let m=0;const c=new Uint16Array(17);for(const l of L){c[l]++;if(l>m)m=l;}c[0]=0;const x=new Uint16Array(17);for(let i=1;i<=m;i++)x[i+1]=(x[i]+c[i])<<1;const t=new Uint16Array(1<<m);for(let s=0;s<L.length;s++){const l=L[s];if(!l)continue;let k=x[l]++,r=0;for(let i=0;i<l;i++){r=r<<1|k&1;k>>=1;}for(;r<1<<m;r+=1<<l)t[r]=s<<4|l;}return[t,m];}
function inflate(d,len){const o=new Uint8Array(len);let p=0,b=0,n=0,q=0;const need=(k)=>{while(n<k){b|=(d[p++]||0)<<n;n+=8;}},get=(k)=>{if(!k)return 0;need(k);const v=b&(1<<k)-1;b>>>=k;n-=k;return v;},sym=(t)=>{need(15);const e=t[0][b&(1<<t[1])-1],l=e&15;b>>>=l;n-=l;return e>>4;};let last;
do{last=get(1);const ty=get(2);if(!ty){b>>>=n&7;n-=n&7;const l=get(16);get(16);for(let i=0;i<l;i++)o[q++]=get(8);continue;}let lt,dt;if(ty===1){const L=new Uint8Array(288).fill(8);L.fill(9,144,256);L.fill(7,256,280);lt=tab(L);dt=tab(new Uint8Array(30).fill(5));}else{const a=get(5)+257,c=get(5)+1,h=get(4)+4,C=new Uint8Array(19);for(let i=0;i<h;i++)C[OR[i]]=get(3);const ct=tab(C),L=new Uint8Array(a+c);for(let i=0;i<a+c;){const s=sym(ct);if(s<16)L[i++]=s;else{const v=s===16?L[i-1]:0;let r=s===16?3+get(2):s===17?3+get(3):11+get(7);while(r--)L[i++]=v;}}lt=tab(L.subarray(0,a));dt=tab(L.subarray(a));}
for(;;){const s=sym(lt);if(s<256)o[q++]=s;else if(s===256)break;else{const l=LB[s-257]+get(LX[s-257]),e=sym(dt),g=DB[e]+get(e<4?0:(e>>1)-1);for(let i=0;i<l;i++,q++)o[q]=o[q-g];}}}while(!last);return o;}
export default (s,z,n)=>inflate(text(s,z),n);`;
const meshes = { name: '网格', setup(b) {
  b.onResolve({ filter: /^dntg:unpack$/ }, () => ({ path: 'unpack', namespace: 'dntg' })); b.onLoad({ filter: /./, namespace: 'dntg' }, () => ({ contents: UNPACK, loader: 'js' }));
  b.onLoad({ filter: /\.bin$/ }, ({ path }) => { const a = new Uint8Array(read(path)), s = slim(a), z = deflateRawSync(s, { level: 9 }), t = text(z); count.raw += a.length; count.slim += z.length; count.text += t.length; count.n++; return { contents: `import u from 'dntg:unpack'; export default /* @__PURE__ */ u("${t}",${z.length},${s.length});`, loader: 'js' }; });
} };

const { metafile } = pageOnly ? { metafile: null } : await build({ entryPoints: [join(src, 'main.js')], bundle: true, minify: true, target: 'es2021', format: 'iife', outfile: join(dist, 'app.js'), plugins: [meshes], legalComments: 'none', logLevel: 'warning', metafile: true });
const { SHOTS, ACTS, META } = await import(pathToFileURL(join(src, 'script.js')).href);

// —— 页面
const fonts = [['DNbrush', 'brush'], ['DNbrush', 'brush2', 'U+5C31'], ['DNhead', 'head'], ['DNtext', 'text']].map(([n, f, r]) => { const p = join(src, 'assets/fonts', f + '.woff2'); return existsSync(p) ? `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${b64(p)}) format("woff2");font-display:block${r ? `;unicode-range:${r}` : ''}}` : ''; }).join('\n');
const css = readFileSync(join(src, 'style.css'), 'utf8').replace(/\/\*[^*]*\*\//g, '').replace(/\n\s*/g, '\n').trim();
// 片名用字的轮廓直接画进页面：不等字体、不等脚本，第一眼就是它；墨色的毛边和飞白也只有轮廓才做得出来
const G = JSON.parse(readFileSync(join(src, 'assets/title.json'), 'utf8')), glyph = (ch) => G[ch].c.map((c) => c.map(([op, ...a]) => op + a.map((v, i) => +(i % 2 ? 1000 - v * 1000 : v * 1000).toFixed(0)).join(' ')).join('') + 'Z').join('');
// 飞白：笔走快了、墨将尽，毫锋散开留下的白丝。它只顺着笔势走，所以每一笔单独给一条中线 [x, y, 半宽]，白丝沿中线平行地抽出来；
// 只放在收笔和急转的地方，一侧重一侧轻（笔是斜着压的）。a..b 是白丝在这一笔上的起止，n 几丝，lean 偏向哪一侧（-1 右手边，1 左手边，照行笔方向）
const DRY = {
  大: [{ p: [[330, 560, 34], [430, 645, 40], [515, 740, 50], [600, 835, 58], [720, 880, 34], [835, 888, 8]], a: 0.40, b: 1.0, n: 6, lean: 0.35 }, { p: [[190, 500, 40], [330, 420, 60], [440, 395, 44], [545, 392, 40]], a: 0.62, b: 1.02, n: 4, lean: -0.4 }],
  闹: [{ p: [[755, 260, 40], [752, 480, 42], [756, 720, 42], [752, 985, 40]], a: 0.50, b: 1.02, n: 5, lean: 0.4 }, { p: [[170, 540, 50], [198, 700, 56], [184, 850, 52], [196, 975, 26]], a: 0.42, b: 1.0, n: 5, lean: -0.3 }],
  天: [{ p: [[390, 660, 30], [490, 770, 42], [590, 868, 52], [690, 935, 42], [805, 958, 18]], a: 0.36, b: 1.0, n: 6, lean: -0.3 }, { p: [[335, 730, 34], [300, 830, 34], [225, 905, 26], [95, 962, 6]], a: 0.42, b: 1.0, n: 3, lean: 0.2 }],
  宫: [{ p: [[430, 370, 36], [560, 330, 36], [680, 318, 40], [735, 350, 40], [690, 400, 34], [600, 440, 26]], a: 0.28, b: 0.96, n: 4, lean: -0.35 }, { p: [[330, 930, 44], [440, 948, 40], [540, 940, 40], [625, 925, 26]], a: 0.45, b: 1.02, n: 4, lean: 0.3 }],
};
function feibai(ch) {
  let k = ch.codePointAt(0) * 16807 % 2147483647; const R = () => (k = k * 48271 % 2147483647) / 2147483647, sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  return DRY[ch].map(({ p, a, b, n, lean }) => {
    const P = (j) => p[Math.min(p.length - 1, Math.max(0, j))], at = (t) => { const f = Math.min(p.length - 1.0001, Math.max(0, t * (p.length - 1))), i = Math.floor(f), u = f - i, [A, B, C, D] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return [0, 1, 2].map((q) => 0.5 * (2 * B[q] + (C[q] - A[q]) * u + (2 * A[q] - 5 * B[q] + 4 * C[q] - D[q]) * u * u + (3 * B[q] - A[q] - 3 * C[q] + D[q]) * u ** 3)); };
    let d = ''; for (let i = 0; i < n; i++) {
      // 越靠偏重的那侧越早散开、越粗；有的丝拖到笔尽头，有的半路又被墨合上
      const o = Math.max(-0.92, Math.min(0.92, ((i + 0.5) / n * 2 - 1) * 0.9 + (R() - 0.5) * 0.3)), near = 1 - Math.min(1, Math.abs(o - lean) / 1.2), s0 = a + (b - a) * (0.05 + 0.55 * R() * (1.15 - near)), s1 = R() < 0.55 ? b : b - (b - a) * 0.3 * R(), w = 1.8 + 6.5 * near * (0.25 + R()), S = 14, l = [], r = [], ph = R() * 9; if (s1 - s0 < 0.12) continue;
      for (let j = 0; j <= S; j++) { const v = j / S, t = s0 + (s1 - s0) * v, [x, y, h] = at(t), [x1, y1] = at(t - 0.01), [x2, y2] = at(t + 0.01), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, c = -o * h, e = w * sm(v / 0.35) * (s1 >= b ? 1 : sm((1 - v) / 0.25)) * (0.62 + 0.38 * Math.sin(v * 17 + ph) * Math.sin(v * 7.3 + ph * 2)); l.push([x + nx * (c - e), y + ny * (c - e)]); r.unshift([x + nx * (c + e), y + ny * (c + e)]); }
      d += 'M' + [...l, ...r].map((q) => q.map((v) => v.toFixed(0)).join(' ')).join('L') + 'Z'; }
    return `<path d="${d}"/>`; }).join('');
}
const mins = SHOTS.reduce((s, x) => s + x.dur, 0), long = `${Math.floor(mins / 60)} 分 ${Math.floor(mins % 60)} 秒`;
const html = readFileSync(join(src, 'index.html'), 'utf8').replace('<!--SEARCH-->', `<meta name="claude:search" content="${META.search}">\n<meta name="description" content="${META.search}">`).replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => css).replace(/<!--字:(.)-->/g, (_, c) => glyph(c)).replace(/<!--飞白:(.)-->/g, (_, c) => feibai(c)).replaceAll('<!--片长-->', long).replace(/\/\*字节\*\/[\de.]+/, () => existsSync(join(dist, 'app.js')) ? statSync(join(dist, 'app.js')).size : '14e6');
const audio = ['score', 'voice', 'end'].map((n) => [n, join(tracks, n + '.mp3')]);
for (const [n, p] of audio) existsSync(p) ? copyFileSync(p, join(dist, n + '.mp3')) : rmSync(join(dist, n + '.mp3'), { force: true }); // 没有就把上次留下的也删掉，免得放出旧声音
const have = audio.filter(([, p]) => existsSync(p));
// 缺哪条轨，页面一出来就不提它：耳机、配音开关、静音键都收起来（见 ui.js 的 hear）
const has = (n) => have.some(([x]) => x === n), page = html.replace('<!--无声-->', (has('voice') ? '' : ' no-voice') + (has('voice') || has('score') ? '' : ' no-sound'));
// 导出视频时放进 MP4 的整条声音（tools/track.py 出的 AAC）。写成文本放在一个脚本里：点了导出才取，双击打开的本地页面也取得到
const aac = join(src, 'assets/audio/film.aac'), film = existsSync(aac) && !arg('audio') ? [text(read(aac)), statSync(aac).size] : null; if (film) writeFileSync(join(dist, 'track.js'), `__aac("${film[0]}",${film[1]})`); else rmSync(join(dist, 'track.js'), { force: true });
// 封面（tools/cover.mjs 出的）：只有网页版带，页面列表和链接预览用它
copyFileSync(join(src, 'assets/thumb.jpg'), join(dist, 'thumb.jpg'));
writeFileSync(join(dist, 'index.html'), page.replace('</title>', '</title>\n<link rel="artifact-thumbnail" href="thumb.jpg">').replace('<!--DATA-->', () => `<script>window.__AUDIO=${JSON.stringify(Object.fromEntries(have.map(([n]) => [n, n + '.mp3'])))}</script>`).replace('<!--APP-->', '<script>__load_app("app.js")</script>'));
if (pageOnly) { console.log('只出了页面', mb(join(dist, 'index.html'))); process.exit(0); }
const single = join(top, '太空西游记之大闹天宫.html'), app = readFileSync(join(dist, 'app.js'), 'utf8').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
// 单文件版的声音也用那 91 个字符写，进页面后还原成内存里的一份（blob: 地址）：比 data: 加 base64 小一兆半，定位也又快又准
const TEXT = UNPACK.slice(0, UNPACK.indexOf('const LB')), packed = `<script>(()=>{${TEXT}const m=(s,n)=>URL.createObjectURL(new Blob([text(s,n)],{type:'audio/mpeg'}));window.__AUDIO={${have.map(([n, p]) => `${n}:m("${text(read(p))}",${statSync(p).size})`).join(',')}}})()</script>`;
writeFileSync(single, page.replace('<!--DATA-->', () => packed + (film ? `\n<script type="text/plain" id="aac" data-n="${film[1]}">${film[0]}</script>` : '')).replace('<!--APP-->', () => `<script>${app}</script>`));

let md = `# 太空西游记之大闹天宫\n\n${META.logline}\n`, act = null, no = 0;
for (const s of SHOTS) {
  if (s.act !== act) { act = s.act; const a = ACTS.find((x) => x.id === act); md += `\n## ${[a.no, a.name].filter(Boolean).join('　')}\n\n${a.syn ? `*${a.syn}*\n\n` : ''}`; }
  md += `**${++no}**　${s.desc || ''}（${s.dur} 秒）\n`; for (const l of s.lines || []) md += `> ${l.who}：${l.text}\n`; md += '\n';
}
writeFileSync(join(top, '大闹天宫-剧本.md'), md);

// —— 报数，顺便把关：超了发布的尺寸、混进了实验台的东西，都在这里喊出来
console.log('app.js', mb(join(dist, 'app.js')), '| index.html', mb(join(dist, 'index.html')), ...have.map(([n]) => `| ${n}.mp3 ${mb(join(dist, n + '.mp3'))}`), film ? `| track.js ${mb(join(dist, 'track.js'))}` : '', '| 单文件', mb(single));
console.log(`网格 ${count.n} 份：原样 ${MB(count.raw)}（写成 base64 要 ${MB(count.raw * 4 / 3)}）→ 压后 ${MB(count.slim)} → 写成文本 ${MB(count.text)}`);
if (have.length < audio.length) console.warn(`注意：没有音轨 ${audio.filter(([n]) => !has(n)).map(([n]) => n + '.mp3').join('、')}，这一版${has('score') || has('voice') ? '声音不全' : '是无声的'}，不要发布。放进 src/assets/audio 再打一次包`);
const labs = Object.keys(metafile.inputs).filter((k) => /(^|\/)labs\//.test(k)); if (labs.length) console.warn('注意：实验台的文件混进了正片：' + labs.map((k) => basename(k)).join(' '));
for (const [p, m, lim] of [[join(dist, 'app.js'), 'app.js', 18], [join(dist, 'index.html'), 'index.html', 1], [single, '单文件', 52]]) if (statSync(p).size > lim * 1048576) console.warn(`注意：${m} ${mb(p)}，超过 ${lim} MB`);

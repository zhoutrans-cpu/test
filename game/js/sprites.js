'use strict';
/* 开场时把皮影铺里的零件烘焙进一张图集。每项：[名字, 画法, 设计框, 每设计单位几像素, 每设计单位几世界单位] */
const spriteList = () => {
  const A = Art, { at, halo, lin, cut, skin, blot, dot, ell, glyph, C } = A;
  const L = [], add = (name, draw, box, res = 1, k = 1) => L.push([name, draw, box, res, k]);
  /** 用极坐标逐像素算出来的贴图：fn(半径 0..1, 角度) → [r,g,b,a] */
  const polar = (R, fn) => {
    const c = document.createElement('canvas'); c.width = c.height = R * 2; const x = c.getContext('2d'), im = x.createImageData(R * 2, R * 2), d = im.data;
    for (let j = 0; j < R * 2; j++) for (let i = 0; i < R * 2; i++) {
      const dx = (i + 0.5 - R) / R, dy = (j + 0.5 - R) / R, r = Math.hypot(dx, dy); if (r > 1) continue;
      const p = fn(r, Math.atan2(dy, dx)), o = (j * R * 2 + i) * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = Math.max(0, Math.min(255, p[3] * 255));
    }
    x.putImageData(im, 0, 0); return c;
  };
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  // 小妖：两帧走路，脚下自带影子，灯笼自带光晕
  const boxes = { rabbit: [-40, -134, 100, 8], wolf: [-56, -112, 100, 8], fox: [-70, -118, 100, 8], boar: [-42, -112, 108, 8], deer: [-42, -140, 86, 8], scout: [-56, -108, 94, 8], tiger: [-78, -150, 66, 8] };
  const scale = { rabbit: 0.42, wolf: 0.48, fox: 0.47, boar: 0.6, deer: 0.48, scout: 0.56, tiger: 0.92 };
  for (const t in boxes) for (const f of [0, 1]) add(t + f, (g) => { blot(g, ell(0, 0, 25, 7), 'rgba(6,0,6,.5)'); A.mob[t](g, f); }, boxes[t], scale[t] * 2.1, scale[t]);

  // 悟空的零件
  const w = A.wk, WK = 0.58;
  add('wkHead', w.head, [-34, -70, 36, 8], 2.4, WK); add('wkTorso', (g) => { at(g, -6, 12, 0.24, 1, () => { at(g, 0, 22, -0.2, 1, () => w.shin(g)); w.thigh(g); }); at(g, 6, 12, -1.0, 1, () => { at(g, 0, 22, 1.35, 1, () => w.shin(g)); w.thigh(g); }); w.torso(g); w.skirt(g); }, [-44, -46, 54, 72], 2.4, WK);
  add('wkUpper', w.upper, [-10, -9, 10, 25], 2.4, WK); add('wkFore', w.fore, [-9, -5, 9, 30], 2.4, WK); add('cloud', w.cloud, [-62, -26, 54, 21], 2.2, WK);
  add('cap', A.thing.cap, [-15, -10, 15, 10], 2.6, 1); add('shaft', A.thing.shaft, [-60, -7, 60, 7], 1.6, 1); add('word', A.thing.word, [-40, -8, 40, 8], 3, 1);
  add('monkey', (g) => w.figure(g, { hk: 1.35, armF: [2.2, 0.5], armB: [-1.2, -0.6] }), [-46, -170, 58, 8], 1.4, 0.4);

  // 魔头
  add('lionBack', A.lion.maneBack, [-162, -162, 162, 162], 1.35); add('lionFront', A.lion.maneFront, [-128, -128, 128, 128], 1.5); add('lionFace', A.lion.face, [-96, -118, 96, 62], 1.8); add('lionJaw', A.lion.jaw, [-66, -22, 66, 104], 1.7); add('lionPupil', A.lion.pupil, [-9, -9, 9, 9], 2);
  add('ear', A.phant.ear, [-148, -104, 14, 110], 1.4); add('elHead', A.phant.head, [-110, -126, 110, 98], 1.6); add('trunk', A.phant.seg, [-22, -30, 22, 30], 1.8); add('trunkTip', A.phant.tip, [-18, -26, 30, 26], 1.8);
  add('wing', A.roc.wing, [-14, -70, 236, 130], 1.5); add('rocBody', A.roc.body, [-44, -120, 44, 126], 1.7); add('quill', A.roc.feather, [-10, -30, 10, 32], 1.7);

  // 神通
  for (const f of [0, 1]) add('dog' + f, (g) => { blot(g, ell(0, 4, 40, 7), 'rgba(6,0,6,.45)'); A.thing.dog(g, f); }, [-66, -96, 74, 12], 1.2, 0.52);
  add('rake', A.thing.rake, [-86, -206, 86, 26], 1.2);
  add('ding', (g) => A.icon.freeze(g), [-50, -48, 50, 48], 0.9, 0.3);
  [...'唵嘛呢叭咪吽'].forEach((t, i) => add('om' + i, (g) => { halo(g, 0, 0, 36, [[0, 'rgba(255,190,70,.5)'], [1, 'rgba(255,140,30,0)']]); glyph(g, t, 0, 0, 40, '#ffe58a', '#a3300f', 7); }, [-36, -36, 36, 36], 1.6, 0.8));
  add('leaf', (g) => A.icon.fan(g), [-50, -60, 50, 56], 1);
  for (const k of ['peach', 'pill', 'fish', 'mirror']) add(k, (g) => { halo(g, 0, 0, 74, [[0, 'rgba(255,214,120,.55)'], [1, 'rgba(255,170,60,0)']]); A.icon[k](g); }, [-74, -74, 74, 74], 1, 0.44);
  add('merit', A.thing.merit, [-15, -15, 15, 15], 2.2, 0.72); add('shot', A.thing.shot, [-20, -20, 20, 20], 2); add('paperShot', A.thing.paperShot, [-20, -20, 20, 20], 2);
  for (let i = 0; i < 4; i++) add('scrap' + i, (g) => A.thing.scrap(g, i), [-11, -11, 11, 11], 2);

  // 光与影
  add('glow', (g) => halo(g, 0, 0, 64, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,.62)'], [0.5, 'rgba(255,255,255,.15)'], [1, 'rgba(255,255,255,0)']]), [-64, -64, 64, 64], 1, 1 / 64);
  add('line', (g) => { const q = g.createLinearGradient(0, -16, 0, 16);[[0, 0], [0.3, 0.12], [0.42, 0.7], [0.5, 1], [0.58, 0.7], [0.7, 0.12], [1, 0]].forEach(([t, a]) => q.addColorStop(t, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.fillRect(-40, -16, 80, 32); }, [-16, -16, 16, 16], 2, 1);
  add('box', (g) => { g.fillStyle = '#fff'; g.fillRect(-12, -12, 24, 24); }, [-4, -4, 4, 4], 2, 1 / 8);
  add('dot', (g) => dot(g, 0, 0, 15, '#fff'), [-16, -16, 16, 16], 2, 1 / 15);
  add('spark', (g) => blot(g, 'M-30,0 C-6,-3 6,-6 30,0 C6,6 -6,3 -30,0 Z', '#fff'), [-32, -8, 32, 8], 1.4, 1);
  add('puff', (g) => { skin(g, 'M-24,10 C-36,8 -34,-8 -22,-8 C-20,-22 -2,-24 4,-13 C14,-22 30,-12 24,0 C34,6 26,18 14,14 C8,22 -8,22 -12,14 C-16,16 -22,14 -24,10 Z', '#fff3d2', { sh: 4, li: 0, dark: 'rgba(222,140,70,.5)', w: 1.6, edge: '#a5562a' }); cut(g, 'M-8,4 a7,7 0 1,0 -5,-8 a4,4 0 1,0 6,3 M12,4 a6,6 0 1,0 -3,-8', '#c9803a', 1.6); }, [-37, -27, 34, 23], 1.4, 1);
  add('ember', (g) => { blot(g, 'M0,-46 C10,-26 32,-16 30,14 C29,34 14,44 0,44 C-16,44 -31,32 -29,10 C-28,-4 -18,-8 -16,-22 C-9,-18 -6,-12 -6,-6 C2,-16 3,-30 0,-46 Z', lin(g, 0, -46, 0, 44, '#ff5a1c', '#ff8a22', '#ffd45a')); at(g, 1, 16, 0, 0.5, () => blot(g, 'M0,-46 C10,-26 32,-16 30,14 C29,34 14,44 0,44 C-16,44 -31,32 -29,10 C-28,-4 -18,-8 -16,-22 C-9,-18 -6,-12 -6,-6 C2,-16 3,-30 0,-46 Z', '#fff2a8')); }, [-34, -50, 34, 48], 1, 1 / 45);
  const ringT = polar(128, (r) => { const a = Math.exp(-(((r - 0.9) / 0.035) ** 2)) + 0.34 * sm(0.45, 0.9, r) * (r < 0.9 ? 1 : 0); return [255, 255, 255, a]; });
  add('ring', (g) => g.drawImage(ringT, -128, -128), [-128, -128, 128, 128], 1, 1 / 115);
  const warnT = polar(128, (r, a) => { const hatch = 0.5 + 0.5 * Math.sin(r * Math.cos(a - 0.8) * 90); return [255, 255, 255, (r > 0.93 ? 0.95 : r > 0.89 ? 0.25 : 0.2 + 0.16 * hatch) * (1 - sm(0.985, 1, r))]; });
  add('warn', (g) => g.drawImage(warnT, -128, -128), [-128, -128, 128, 128], 1, 1 / 126);
  // 扫棒的扇形残影：前沿在角度 0，向负角度淡出；翻转即得另一方向
  const fanT = polar(256, (r, a) => {
    if (a > 0.02) a -= Math.PI * 2; const t = -a / 2.7; if (t > 1) return [0, 0, 0, 0];
    const k = Math.pow(1 - Math.max(0, t), 2.1), streak = 0.9 + 0.1 * Math.sin(r * 26 + Math.sin(r * 11) * 2), edge = sm(0.1, 0.72, r) * (1 - sm(0.975, 1, r)), rim = Math.exp(-(((r - 0.95) / 0.03) ** 2));
    const A = k * (edge * streak * 0.8 + rim * 0.9), h = Math.min(1, k * 0.9 + rim * 0.5);
    return [255, 96 + 120 * h, 18 + 96 * h * h, A];
  });
  add('fan', (g) => g.drawImage(fanT, -256, -256), [-256, -256, 256, 256], 1, 1 / 250);
  const swirlT = polar(160, (r, a) => { const s = 0.5 + 0.5 * Math.sin(a * 3 + Math.log(r + 0.05) * 7), b = sm(0.12, 0.26, r) * (1 - sm(0.5, 1, r)); const hot = 1 - sm(0.18, 0.5, r); return [255 * (0.35 + 0.65 * hot), 170 + 70 * hot, 255 - 80 * hot, b * (0.25 + 0.9 * s) + Math.exp(-(((r - 0.2) / 0.03) ** 2))]; });
  add('swirl', (g) => g.drawImage(swirlT, -160, -160), [-160, -160, 160, 160], 1, 1 / 160);
  add('twist', (g) => { for (let i = 0; i < 9; i++) { const y = -i * 13, rw = 9 + i * 5.4, off = Math.sin(i * 1.3) * 5; g.strokeStyle = `rgba(220,255,230,${0.35 + i * 0.05})`; g.lineWidth = 7; g.beginPath(); g.ellipse(off, y, rw, 5 + i * 0.9, 0, 0.2, 5.4); g.stroke(); g.strokeStyle = 'rgba(80,190,140,.55)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(off + 2, y + 3, rw * 0.86, 4 + i * 0.7, 0, 2.6, 6.6); g.stroke(); } }, [-68, -126, 68, 14], 1.3, 1);
  add('crack', (g) => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, l = 60 + ((i * 37) % 40); cut(g, `M${Math.cos(a) * 10},${Math.sin(a) * 6} L${Math.cos(a + 0.12) * l * 0.5},${Math.sin(a + 0.12) * l * 0.3} L${Math.cos(a) * l},${Math.sin(a) * l * 0.6}`, 'rgba(10,2,8,.8)', 5); } }, [-104, -66, 104, 66], 0.8, 1);

  for (const c of '0123456789') add('n' + c, (g) => glyph(g, c, 0, 0, 34, '#fff6d8', '#5a130b', 7), [-13, -20, 13, 20], 1.9, 0.62);
  add('nplus', (g) => glyph(g, '功德+1', 0, 0, 30, '#ffe07a', '#5a130b', 6), [-52, -20, 52, 20], 1.6, 0.56);

  const D = { ribs: [-128, -146, 128, 16], skull: [-98, -142, 92, 50], wreck: [-124, -58, 122, 40], pagoda: [-76, -210, 76, 4], flag: [-6, -154, 78, 10], rock: [-78, -64, 76, 32] };
  for (const k in D) add(k, A.decor[k], D[k], 0.95, 1);
  return L;
};

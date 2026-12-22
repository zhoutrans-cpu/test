# 雕刻管线

`sculpt/chars/<名>.mjs`（SDF 与曲面描述）→ `build.mjs` → `src/assets/mesh/<名>.bin` → 浏览器 `decodeMesh(bytes)`。

```bash
node danaotiangong/sculpt/preview.mjs 名 --fast            # 最常用：快速构建 + 六视图陶土拼图（shots/pv_名/_sheet.png）
node danaotiangong/sculpt/preview.mjs 名 --fast --views face,faceq,faces --part body,eyeL
node danaotiangong/sculpt/build.mjs 名 [名…]               # 定稿构建（务必最后不带 --fast 跑一次）
node danaotiangong/sculpt/preview.mjs 名 --pose jaw:20,foreL:0/0/60 --mode clay|normal|ao|curv|m1|m2|bones
```
视角：`front q side q2 back top`（全身）`face faceq faces faceu faced faceb eye mouth`（脸）`handl hando handi foot chest`；`--at x,y,z,半高` 任意取景；`--w --h --out --q` 同截图工具。`--pose` 每根骨：`骨名:绕X/绕Y/绕Z[/dx/dy/dz]`（度、米）。
没改的部件走缓存，所以把角色拆成几个部件，改哪块只重算哪块。**含函数的部件**（`displace/warp/dense` 等）在文件任何改动后都会重算。

**样板**：`chars/xiaohou.mjs`（生物、脸、手脚、毛区）、`chars/_demo.mjs`（贴身衣、衣褶、甲片、腰带、头盔、披风）。先抄再改。

## 约定
米；Y 上；**面朝 +Z，角色左手在 +X**；角度一律用度。骨架来自 `src/lib/skeleton.js` 的 `humanoid()`；眼、眉、嘴、颌的关节请按你雕的五官**改写** `J.eyeL/lidUL/lidDL/browL/mouthL/jaw`（左右都改），演出直接用文件里存的关节。眼睑骨的位置 = 眼球中心。

## 最小例子
```js
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B } from '../lib/mesh.mjs';
export default ({ fast }) => {
  const H = 1.5, J = humanoid({ H, heads: 5 });
  const torso = S.union(0.06, S.ellipsoid([.13, .16, .1], J.chest), S.ellipsoid([.12, .1, .1], J.hips), S.sphere(.15, [0, H - .15, .01]));
  const limbs = S.tube([J.armL, J.foreL, J.handL], [.045, .035, .025]).add(S.tube([J.legL, J.shinL, J.footL], [.07, .05, .035]), .02).mirrorX();
  return { H, joints: J, meta: {}, parts: {
    body: { sdf: S.union(.04, torso, limbs), voxel: .004, tris: 8000, skin: { bones: B.body } },
  } };
};
```

## 部件字段
| 字段 | 含义（默认） |
|---|---|
| `sdf` 或 `mesh` | SDF 形体；或 `sheet/tubeMesh/scatter/merge` 的结果 |
| `voxel` | 体素边长，米（.003）。脸 .001–.0015，身体衣服 .002–.003，大件 .004。面片数与耗时按平方涨；缝隙要宽于 2 个体素才留得住 |
| `tris` | 简化后的三角数（4000）；`mesh` 部件只有写了才简化 |
| `dense` | `{ at:(x,y,z)→0..1, tris }` 或数组：某区域单独分配三角（脸、手） |
| `skin` | 见下 |
| `m1` `m2` | 遮罩 `(x,y,z,n)→0..1` 或常数。写进 `bake.z/.w`，含义由角色自己定并写在文件头 |
| `ao` | `{ dist(H*.07), rays(20), self:true 只被自己遮, occluder:某SDF }` 或 `false`。会动的部件（眼睑）请设 `false` |
| `occlude:false` | 不参与遮挡别人 |
| `crease` | 尖棱拆法线的角度（38）；180 = 全部平滑 |
| `eps` `nw` `curv` | 法线采样步长（voxel*.4，衣褶发毛时调大到 .8）；简化时法线权重（.02，大=更照顾明暗）；曲率半径（voxel*2） |
| `uv` | `(x,y,z)→[u,v]`；`sheet/tubeMesh` 自带 |

### skin
- `'head'`：整块跟一根骨。
- `{ bones:[...B.torso, ...B.legs], k:1, limit:(x,y,z)→[骨名]|null, over:fn }`：热扩散，左右肢、手与腿不会串。`k` 大则过渡更宽。骨组：`B.torso arms hands legs tail body all`。
- `{ from:'body', over? }`：从写在**前面**的部件抄权重。衣服、甲、腰带都用它。
- `(x,y,z)→{ 骨名:权重 }`。`over` 里权重和不足 1 的部分归底层。
- `faceSkin(J, { mouth:{y,z,w}, gap:(x)→嘴缝y, back, soft, low, browR, cornerR })`：眉、嘴角、下颌的现成函数，剩余归 head；`radial(骨名, 中心, 半径, 权重)` 单个影响区。

## SDF 速查（`import * as S`）
图元（多数可带 `位置, 旋转度`）：`sphere(r,p)` `ellipsoid([rx,ry,rz],p,rot)` `box([宽,高,深],圆角,p,rot)` `capsule(a,b,ra,rb)` `cylinder(r,h,圆角,p,rot)` `cone(r底,r顶,h,圆角,p,rot)` `torus(R,r,p,rot)`（平躺） `plane(n,h)`（保留 n·p<h，只用来裁）
- `tube(点列, 半径列, { seg, up, roll, flat, closed })`：最重要的图元。半径可写 `[宽,厚]` 压扁；宽方向 = 切线×up；`roll` 度数或数组让截面拧转。
- `lathe([[r,y],…], { smooth, round })` 旋转体（盔、壶、柱）；`extrude([[x,y],…], 厚, { smooth, round, curve, curveY, dome })` 挤出（甲片、耳、牌饰），`curve` 为弧面半径。
- `custom(fn, [min,max])` 自定义场。

运算：`union(k, a, b, …)`、`.add(b,k)` `.sub(b,k)` `.inter(b,k)`（k = 平滑半径，米）`.mirrorX(k)`（只画左半；跨中线的形体给 k>0） `.at(p)` `.rot(x,y,z)` `.scale(s)` `.round(r)` `.shell(厚, out)` `.twist(度/米)` `.bend(半径)` `.mixIn(other, region, w)`
表面：
- `.push(pos, [rx,ry,rz], amp, rot)` 泥刀：平滑鼓起/压下；`.push2` 左右对称。颧骨、眼窝、法令、肌肉都用它。
- `.stroke(点列, 半宽, amp, { sharp, taper, snap })` 沿线刻沟（amp<0）或起棱；`.stroke2` 对称。点只要大致靠近表面，会自动吸附。皱纹、衣褶、人中、甲缝用它。
- `.displace((x,y,z)→米, 最大振幅)`、`.warp(p=>{改 p}, pad)`；噪声 `S.noise S.fbm`（-1..1）。
查询：`.hit(起点, 方向)` 射线找表面点；`.snap(p, 抬高)`；`.normal(p)`；`.d(p)`；`.mask(soft)` 变成遮罩函数。
小工具：`spline(点,n,closed)` `v3.*` `sstep(a,b,x)` `mx(p)` 镜像点 `rotMat` `basis`。

## 网格部件（`lib/mesh.mjs`）
- `sheet((u,v)→[x,y,z], { nu, nv, thick, closeU, closeV, flip })`：披风、战裙、旗。正面 = ∂u×∂v，朝里了就 `flip:true`。
- `tubeMesh(点, 半径, { seg, rad, flat, roll })`：胡须、发丝、翎子、绳。
- `meshOf(sdf, { voxel, tris })` 做小件；`scatter(小件, 位置数组)` 阵列成一个部件，每片刚性跟骨，`m2` 默认是每片随机数。
- 位置：`along(曲线点, n, { normal, closed, s, tilt })`、`onSheet(曲面函数, 列, 行, { stagger, tilt, lift, s, keep })`、或自己写 `{ p, n, up, s, roll, tilt, m1, m2 }`。
- `merge(网格…)` 合并。

## 造型要领
**先剪影后细节**：先只出大形跑 `--fast`，正侧背都顺眼了再加五官。
**脸**（照 xiaohou 的顺序）：颅+脸+颊三个椭球用大 k 合 → 嘴吻 → 眉骨一根对称 `tube` → `push2` 压眼窝、鼓颧 → 鼻梁 `tube` + 鼻翼 + `sub` 鼻孔 → 嘴缝：把一弯细月牙 `extrude` 从脸上 `sub` 掉，再 `sub` 一个口腔椭球，k 取 2–3 毫米唇就有了圆边 → `stroke` 人中、法令、眼袋。所有平滑半径用头高的比例写，别写死。
**眼**：眼球单独；`sub` 一个比眼睑**外**径略小的球做眼窝，眼睑（球壳 ∩ 过眼心的斜平面）像从脸皮里长出来，绕眼心转就能开合。眼 `uv` 用 xiaohou 的 `eyeUv`，配 `labs/sculpt.js` 的 `eyeMat`。
**张嘴**：上下唇必须是断开的两面（真有缝），`faceSkin.gap` 与你雕的嘴缝同一条函数。
**手**：手指之间用很小的 k（.001），再整体和手掌用 .006 合，指缝才不糊；指距 > 2 倍指半径。
**衣服**：`body.round(.01).inter(范围)` 得贴身衣，要看得到里子再 `.shell`；褶从受力点（腋下、肘弯、腰带）放射，`stroke` 宽窄深浅要有变化；束口处用 `displace` 加密褶。飘动的披风、战裙交给引擎布料，别雕死。
**甲**：`extrude` 一片（`curve`+`dome` 让它鼓）→ `meshOf` → `onSheet` 错位铺 → `skin:{from:'body'}`。单片 60–120 三角足够。
**毛发角色**：几何只做大簇（颊、头顶、胸），细毛交给壳层；毛区写进 `m1`，边界 `sstep` 过渡。
**硬边**：盔、甲、兵器的 `round` 给 1–4 毫米倒角，高光才漂亮；绝对锐角显假。

## 坑
- `displace` 的振幅要写够；高频大振幅会破坏距离场，出现破洞就减小振幅或频率。
- `scale([x,y,z])` 非等比别超过 3:1，改用 `ellipsoid` 或扁 `tube`。
- `--fast` 体素大 1.7 倍，细缝会糊；形参里有 `fast`，可临时把缝放宽。
- 预算：主角 ≤7 万三角，配角 ≤3 万，群众 ≤2500（群众另写一个 `<名>_lo` 角色或用小 tris）。

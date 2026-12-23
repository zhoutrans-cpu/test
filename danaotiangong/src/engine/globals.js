// 全片共享的 uniform。改 .value 即对所有材质同时生效；每帧由 stage.reset() 复位。
import * as THREE from 'three';

export const U = {
  uTime: { value: 0 },                                   // 影片绝对时间（秒）
  uRes: { value: new THREE.Vector2(1280, 720) },         // 主渲染目标像素尺寸
  uResH: { value: 720 },                                 // 原画幅折合多少像素高。平时就是 uRes.y；开着取景窗（竖屏导出）时窗比原画幅高，星点、虚焦这些按画幅高定大小的要用它
  uFogCol: { value: new THREE.Color(0x101828) },
  uFogSun: { value: new THREE.Color(0, 0, 0) },
  uFogDir: { value: new THREE.Vector3(0, 0.3, 1).normalize() },
  uFogK: { value: new THREE.Vector4(0, 0, 0, 1) },       // 密度, 高度衰减, 高度基准, 最大不透明度
  uLid: { value: new THREE.Vector4(1, 0, 0, 0) }, uLidK: { value: new THREE.Vector4(0, 1, 0.03, 0) }, // 扫过全景的黑暗交界面，见 glsl.js 的 lid()
  uRimCol: { value: new THREE.Color(0, 0, 0) },
  uRimDir: { value: new THREE.Vector3(0, 1, 0) },
  uRimP: { value: 3 },
  uKeyDir: { value: new THREE.Vector3(0.4, 0.8, 0.4).normalize() }, // 指向主光
  uKeyCol: { value: new THREE.Color(1, 1, 1) },          // 已乘强度
  uWind: { value: new THREE.Vector4(1, 0, 0.3, 1) },     // xyz 方向, w 强度
};
/** 悟空的眼光照在东西上的那片光斑（见 fx/yanguang.js、mat.js）：uYanP xyz 眼睛的位置 w 亮度；uYanD xyz 方向 w 张角的半宽(每米)；uYanK 近处半径, 从多远起亮, 走多远散尽, 平方衰减。uYe 夜戏里主角“守住本色”放掉几成（见 kit.js 的 KEEP、acts/common.js 的 night）。每帧由 stage.reset() 关掉 */
export const YAN = { uYe: { value: 0 }, uYanP: { value: new THREE.Vector4(0, 0, 0, 0) }, uYanD: { value: new THREE.Vector4(0, 0, -1, 0.25) }, uYanK: { value: new THREE.Vector4(0.05, 0.1, 5, 0.3) } };
/** 平面镜（水面、玉石地面）。材质的 surf 里写了 mirror(...) 才会绑定这几个 uniform。 */
export const MIR = { uMir: { value: null }, uMirVP: { value: new THREE.Matrix4() }, uMirK: { value: 0 } };

/** 画质档：由 gl.js 在启动时按设备和 ?q= 决定。 */
export const Q = {
  name: 'high',      // draft | low | mid | high
  mobile: false,     // 手机或平板（gl.js 判断）：离开的布景从显存里放掉，远处的镜头先不建
  msaa: 4,
  shadow: 2048,
  maxPx: 2560 * 1440, // 主目标像素上限
  dprMax: 2,
  volScale: 0.4,     // 体积云相对分辨率
  volSteps: 56,
  cube: 1024,        // 烘焙天空立方体边长
  crowd: 1,          // 群众与粒子数量倍率
  dofTaps: 1,
  fur: 16,           // 壳层毛发的层数
  lod: 1,            // 减面的宽容度：1 = 误差约半个像素，越大越省（见 passes.js）
  mirror: 0.5,       // 平面镜反射的分辨率
};
export const TIERS = {
  draft: { msaa: 0, shadow: 1024, maxPx: 1e9, dprMax: 1, volScale: 0.3, volSteps: 28, cube: 256, crowd: 0.6, dofTaps: 0.5, fur: 12, lod: 1, mirror: 0.5 },
  low: { msaa: 0, shadow: 1024, maxPx: 960 * 540, dprMax: 1, volScale: 0.25, volSteps: 28, cube: 512, crowd: 0.45, dofTaps: 0.5, fur: 7, lod: 3, mirror: 0.33 },
  mid: { msaa: 2, shadow: 2048, maxPx: 1600 * 900, dprMax: 1.5, volScale: 0.33, volSteps: 40, cube: 768, crowd: 0.75, dofTaps: 0.75, fur: 12, lod: 2.3, mirror: 0.4 },
  high: { msaa: 4, shadow: 2048, maxPx: 2560 * 1440, dprMax: 2, volScale: 0.4, volSteps: 56, cube: 1024, crowd: 1, dofTaps: 1, fur: 16, lod: 1, mirror: 0.5 },
};
export function setTier(name) { Object.assign(Q, TIERS[name] || TIERS.high, { name: TIERS[name] ? name : 'high' }); return Q; }

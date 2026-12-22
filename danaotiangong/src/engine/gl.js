import * as THREE from 'three';
import { Q, setTier } from './globals.js';

/** 建渲染器并判断画质档。返回 null 表示没有 WebGL2。 */
export function createRenderer(canvas, tier) {
  const keep = window.__KEEP; let r = keep?.r; // 截图服务在同一个页面里反复装载新代码：沿用渲染器，编译好的着色器就不用重编
  if (r) { r.setRenderTarget(null); r.resetState(); r.info.reset(); }
  else try { r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__TOOL }); } catch { return null; }
  if (keep) keep.r = r;
  const gl = r.getContext();
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  Q.mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (/Macintosh|X11/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // iPad 自称是 Mac、安卓平板默认“桌面版网页”自称是 Linux（X11），可真的 Mac 没有触点
  if (!tier) {
    let name = ''; try { const e = gl.getExtension('WEBGL_debug_renderer_info'); name = (e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || ''; } catch { /* 拿不到就按默认 */ }
    tier = /SwiftShader|llvmpipe|Software|Basic Render/i.test(name) ? 'low' : Q.mobile ? 'mid' : /Intel|UHD|Iris|Mali|Adreno [1-5]|Radeon(\(TM\))?( Vega \d+| R\d)?( \d{3}M)? Graphics/i.test(name) ? 'mid' : 'high'; // 最后那一串是 AMD 的核显；独显的名字里都带 RX、Pro
  }
  setTier(tier);
  // 显卡驱动编不过某个着色器：three 只在控制台里说一声，画面上就是少一件东西。记下来，后期的由 post.js 绕开，绕不开的由 main.js 告诉观众
  window.__shaderErrs = []; r.debug.onShaderError = (g, p, vs, fs) => { const log = [g.getProgramInfoLog(p), g.getShaderInfoLog(vs), g.getShaderInfoLog(fs)].filter(Boolean).join('\n').trim().slice(0, 1200), src = g.getShaderSource(fs) || ''; window.__shaderErrs.push(log); console.error(`着色器编不过：${log}\n${src.slice(-400)}`); };
  const maxS = gl.getParameter(gl.MAX_SAMPLES); Q.msaa = Math.min(Q.msaa, maxS);
  r.setPixelRatio(1); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; // 调色与编码由后期负责
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
  return r;
}

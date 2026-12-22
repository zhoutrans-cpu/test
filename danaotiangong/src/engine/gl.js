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
  if (!tier) {
    let name = ''; try { const e = gl.getExtension('WEBGL_debug_renderer_info'); name = (e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || ''; } catch { /* 拿不到就按默认 */ }
    const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 2 && Math.min(screen.width, screen.height) < 900);
    tier = /SwiftShader|llvmpipe|Software/i.test(name) ? 'low' : mobile ? 'mid' : /Intel|UHD|Iris|Mali|Adreno [1-5]/i.test(name) ? 'mid' : 'high';
  }
  setTier(tier);
  const maxS = gl.getParameter(gl.MAX_SAMPLES); Q.msaa = Math.min(Q.msaa, maxS);
  r.setPixelRatio(1); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; // 调色与编码由后期负责
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
  return r;
}

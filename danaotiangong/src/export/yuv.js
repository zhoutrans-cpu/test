// 画布是 RGB，视频存的是 YUV。交给浏览器去转，各家转出来不一样：有的存成全范围，有些播放器不认，暗处一片死黑。
// 所以自己在显卡上转成最通行的那种（BT.709，窄范围，4:2:0），再取回来交给编码器，哪台机器导出来颜色都一样。
// 取回来要等显卡画完，就排成流水线：这一格还在画，脚本先去算下一格。
//   const y = new Yuv(w, h);  y.put(画布, 附带的话);  const { data, tag } = await y.take();   先交的先出来
import { hop } from '../engine/jobs.js';

export const COLOR = { primaries: 'bt709', transfer: 'iec61966-2-1', matrix: 'bt709', fullRange: false };
const VS = '#version 300 es\nvoid main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }';
// 目标是一张 w/4 × h·1.5 的小图，一个像素装四个字节：先是 h 行亮度，接着两行并一行地放 U，再放 V。取回来正好就是 I420 的排法
const FS = `#version 300 es
precision highp float; precision highp int; uniform sampler2D src; uniform ivec2 size; out vec4 o;
vec3 at(int x, int y){ return texelFetch(src, clamp(ivec2(x, y), ivec2(0), size - 1), 0).rgb; }
float Y(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
float U(vec3 c){ return (c.b - Y(c)) / 1.8556; } float V(vec3 c){ return (c.r - Y(c)) / 1.5748; }
// 色度两行两列合一个。采样点和左边那一列对齐，这是 H.264 的惯例
vec3 C(int a, int b){ return (at(a, b) + at(a, b + 1)) * .25 + (at(a - 1, b) + at(a + 1, b) + at(a - 1, b + 1) + at(a + 1, b + 1)) * .125; }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); int x = p.x * 4;
  if (p.y < size.y) { o = (16. + 219. * vec4(Y(at(x, p.y)), Y(at(x + 1, p.y)), Y(at(x + 2, p.y)), Y(at(x + 3, p.y)))) / 255.; return; }
  int r = p.y - size.y, q = size.y / 4, half_ = size.x / 2; bool v = r >= q; if (v) r -= q; r *= 2; if (x >= half_) { x -= half_; r++; } r *= 2;
  x *= 2; o = (128. + 224. * (v ? vec4(V(C(x, r)), V(C(x + 2, r)), V(C(x + 4, r)), V(C(x + 6, r))) : vec4(U(C(x, r)), U(C(x + 2, r)), U(C(x + 4, r)), U(C(x + 6, r))))) / 255.;
}`;
export class Yuv {
  constructor(w, h) {
    if (w % 8 || h % 4) throw new Error('尺寸要能被 8 和 4 整除'); this.w = w; this.h = h; this.size = (w * h * 3) / 2; this.data = new Uint8Array(this.size); this.q = []; this.free = [];
    const gl = this.gl = document.createElement('canvas').getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('显卡腾不出手来转颜色');
    const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); } gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error('显卡转不了颜色 ' + gl.getAttachedShaders(P).map((x) => gl.getShaderInfoLog(x)).join('')); gl.useProgram(P); gl.uniform2i(gl.getUniformLocation(P, 'size'), w, h);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w / 4, h * 1.5); gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb); gl.viewport(0, 0, w / 4, h * 1.5); gl.disable(gl.DITHER);
  }
  put(src, tag) {
    const { gl } = this; let b = this.free.pop(); if (!b) { b = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, this.size, gl.STREAM_READ); }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.readPixels(0, 0, this.w / 4, this.h * 1.5, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); this.q.push({ b, tag, sync: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) }); gl.flush();
  }
  /** 最早交的那一张。data 下次还要用，拿到就赶紧抄走 */
  async take() {
    const { gl } = this, { b, tag, sync } = this.q.shift(); for (;;) { if (gl.isContextLost()) throw new Error('显卡断开了'); const s = gl.clientWaitSync(sync, 0, 0); if (s !== gl.TIMEOUT_EXPIRED) break; await hop(); }
    gl.deleteSync(sync); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, this.data); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); this.free.push(b); return { data: this.data, tag };
  }
  close() { this.q = []; this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}

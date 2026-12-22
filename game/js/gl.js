'use strict';
/* 画布：WebGL2。所有精灵写进一块缓冲，一次实例化绘制画完；之后做泛光、震波与引力透镜。
   坐标用世界单位；颜色是打包好的 32 位整数（0xAABBGGRR）。 */
const GFX = (() => {
  const MAXI = 20000, WORDS = 9; // 每个实例 9 个 32 位字
  const buf = new ArrayBuffer(MAXI * WORDS * 4), f32 = new Float32Array(buf), u32 = new Uint32Array(buf);
  const cam = { x: 0, y: 0, z: 1 };            // 镜头中心与缩放（CSS 像素 / 世界单位）
  const view = { w: 1280, h: 720, W: 0, H: 0 }; // CSS 尺寸与渲染尺寸
  const post = { hurt: 0, flash: 0, gray: 0, left: 1, lens: [0, 0, 1, 0], waves: [], c0: [0.05, 0.01, 0.04], c1: [0.3, 0.05, 0.08], c2: [0.7, 0.2, 0.08], dawn: 0, night: 0 };
  const S = {}; // 图集里的精灵
  let gl, canvas, n = 0, prog, vao, ibuf, atlasTex, noiseTex, targets = null, lost = false, ratio = 1, maxRatio = 2;

  const pack = (r, g, b, a = 1) => (((a * 255) & 255) << 24 | (b & 255) << 16 | (g & 255) << 8 | (r & 255)) >>> 0;
  const hex = (h, a = 1) => pack(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), a);
  const fade = (c, a) => ((c & 0xffffff) | ((a < 0 ? 0 : a > 1 ? 255 : (a * 255) | 0) << 24)) >>> 0;
  /** 特效位：add 叠光，flash 打白，cold 石化 */
  const fx = (add = 0, flash = 0, cold = 0) => (((add * 255) & 255) | ((flash * 255) & 255) << 8 | ((cold * 255) & 255) << 16) >>> 0;
  const WHITE = 0xffffffff, ADD = 255;

  // ───────── 画精灵 ─────────
  function put(s, x, y, w, h, rot, col, f) {
    if (n >= MAXI) return;
    const o = n++ * WORDS;
    f32[o] = x - cam.x; f32[o + 1] = y - cam.y; f32[o + 2] = w; f32[o + 3] = h; f32[o + 4] = rot;
    u32[o + 5] = s.uv0; u32[o + 6] = s.uv1; u32[o + 7] = col; u32[o + 8] = f;
  }
  /** 以挂点为准画一个精灵；flip 为 -1 时左右翻转 */
  function spr(s, x, y, k = 1, rot = 0, col = WHITE, f = 0, flip = 1, ky = k) {
    const ox = s.cx * k * flip, oy = s.cy * ky;
    if (rot) { const c = Math.cos(rot), q = Math.sin(rot); put(s, x + ox * c - oy * q, y + ox * q + oy * c, s.w * k * flip, s.h * ky, rot, col, f); }
    else put(s, x + ox, y + oy, s.w * k * flip, s.h * ky, 0, col, f);
  }
  /** 两点之间拉一条带子 */
  function seg(s, x0, y0, x1, y1, w, col = WHITE, f = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    put(s, (x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(dx, dy), w, Math.atan2(dy, dx), col, f);
  }
  function num(v, x, y, k, col = WHITE, f = 0) {
    const t = String(v), adv = 15 * k; x -= ((t.length - 1) * adv) / 2;
    for (let i = 0; i < t.length; i++) spr(S['n' + t[i]], x + i * adv, y, k, 0, col, f);
  }

  // ───────── 着色器 ─────────
  const VS_SPRITE = `#version 300 es
    layout(location=0) in vec2 a_q; layout(location=1) in vec2 a_pos; layout(location=2) in vec2 a_size; layout(location=3) in float a_rot;
    layout(location=4) in vec4 a_uv; layout(location=5) in vec4 a_col; layout(location=6) in vec4 a_fx;
    uniform vec2 u_s; out vec2 v_uv; flat out vec4 v_col; flat out vec4 v_fx;
    void main(){ vec2 p=a_q*a_size; float c=cos(a_rot), s=sin(a_rot);
      p=vec2(c*p.x-s*p.y, s*p.x+c*p.y)+a_pos; gl_Position=vec4(p*u_s,0.,1.);
      v_uv=mix(a_uv.xy,a_uv.zw,a_q+.5); v_col=a_col; v_fx=a_fx; }`;
  const FS_SPRITE = `#version 300 es
    precision mediump float; in vec2 v_uv; flat in vec4 v_col; flat in vec4 v_fx; uniform sampler2D u_tex; out vec4 o;
    void main(){ vec4 t=texture(u_tex,v_uv); vec3 c=mix(t.rgb, vec3(t.a), v_fx.y)*v_col.rgb;
      float g=dot(c,vec3(.3,.55,.15)); c=mix(c, g*vec3(.5,.86,1.05)+vec3(.03,.1,.14)*t.a, v_fx.z);
      o=vec4(c*v_col.a, t.a*v_col.a*(1.-v_fx.x)); }`;
  const VS_FULL = `#version 300 es
    out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }`;
  // 可无缝平铺的噪声，开场时烘焙一次
  const FS_NOISE = `#version 300 es
    precision highp float; in vec2 v; out vec4 o;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float vn(vec2 p,float per){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      float a=h(mod(i,per)),b=h(mod(i+vec2(1,0),per)),c=h(mod(i+vec2(0,1),per)),d=h(mod(i+vec2(1,1),per)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
    float fbm(vec2 p,float per){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*vn(p,per); p*=2.; per*=2.; a*=.5; } return s; }
    void main(){ float a=fbm(v*4.,4.), b=fbm(v*4.+vec2(1.7,2.3)*4.,4.), c=0.,w=.5; vec2 p=v*5.; float per=5.;
      for(int i=0;i<5;i++){ c+=w*(1.-abs(vn(p,per)*2.-1.)); p*=2.; per*=2.; w*=.5; } o=vec4(a,b,c,1.); }`;
  // 背景：雾、灯海、星星。剩多少妖，就亮多少灯；灯灭了，星星才出来。
  const FS_BACK = `#version 300 es
    precision highp float; in vec2 v; out vec4 o; uniform sampler2D u_noise; uniform vec2 u_cam,u_half; uniform float u_t,u_left,u_dawn,u_night; uniform vec3 u_c0,u_c1,u_c2;
    vec2 h2(vec2 p){ vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
    float dots(vec2 p,float th,float r,float sp){ vec2 i=floor(p),f=fract(p)-.5,h=h2(i); float on=step(h.x,th); vec2 q=(h2(i+7.)-.5)*.64;
      float d=length(f-q); return on*(smoothstep(r,0.,d)*(.55+.45*sin(u_t*sp+h.y*50.))); }
    void main(){ vec2 s=(v-.5)*2.*u_half*vec2(1.,-1.);
      vec2 p1=(u_cam*.12+s)/1500., p2=(u_cam*.3+s)/900.;
      float a=texture(u_noise,p1+vec2(u_t*.0016,0.)).r, b=texture(u_noise,p2-vec2(u_t*.003,u_t*.001)).g, c=texture(u_noise,p1*1.7+a*.12).b;
      float fog=smoothstep(.34,.72,a*.62+b*.44); float vein=pow(clamp(c*1.05,0.,1.),5.);
      vec3 col=mix(u_c0,u_c1,fog); col+=u_c2*vein*fog*.5;
      float dens=smoothstep(.36,.66,a*.7+b*.34);
      float L=dots((u_cam*.22+s)/21.,u_left*.75*dens,.17,1.7)*.5+dots((u_cam*.38+s)/38.,u_left*.6*dens,.14,2.3)*.8+dots((u_cam*.55+s)/70.,u_left*.42*dens,.1,1.2);
      col+=vec3(1.,.27,.1)*L*.75;
      float k=1.-u_left; k*=k;
      float st=dots((u_cam*.05+s)/34.,.34,.055,2.4)*.8+dots((u_cam*.1+s)/62.,.3,.045,3.1)+dots((u_cam*.16+s)/120.,.26,.034,1.3)*1.4;
      col+=mix(vec3(.75,.85,1.),vec3(1.,.92,.75),b)*st*(.05+1.15*k);
      col=mix(col,col*.6+vec3(.95,.62,.2)*(.12+.5*fog*vein+.22*smoothstep(1.2,.0,length((v-.5)*vec2(1.1,1.)))),u_dawn);
      if(u_night>.004){ // 收场：灯都灭了，银河出来了
        vec2 q=v-.5; float w=dot(q,vec2(.5,1.))+(a-.5)*.34+(b-.5)*.12, m=exp(-w*w*17.), dust=smoothstep(.5,.78,c)*m;
        vec3 n=mix(vec3(.022,.026,.075),vec3(.008,.012,.045),v.y); n+=m*(vec3(.17,.16,.36)*(.3+1.1*b)+vec3(.42,.24,.2)*pow(m,3.)*(.25+.9*fog)); n*=1.-dust*.55;
        float z=dots(s/13.,.1+.5*m,.13,1.9)*.5+dots(s/23.+9.,.14+.42*m,.115,2.7)*.8+dots(s/47.+3.,.2+.24*m,.085,1.5)*1.3+dots(s/118.+5.,.4,.05,1.1)*2.4+dots(s/210.+1.,.34,.042,.8)*4.;
        n+=mix(vec3(.7,.83,1.),vec3(1.,.88,.68),fract(b*9.))*z; col=mix(col,n,u_night); }
      o=vec4(col,1.); }`;
  const FS_BRIGHT = `#version 300 es
    precision mediump float; in vec2 v; out vec4 o; uniform sampler2D u_a; uniform vec2 u_px; uniform float u_th;
    void main(){ vec3 c=texture(u_a,v+u_px*vec2(-1,-1)).rgb+texture(u_a,v+u_px*vec2(1,-1)).rgb+texture(u_a,v+u_px*vec2(-1,1)).rgb+texture(u_a,v+u_px*vec2(1,1)).rgb; c*=.25;
      float m=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(u_th,u_th+.25,m),1.); }`;
  const FS_BLUR = `#version 300 es
    precision mediump float; in vec2 v; out vec4 o; uniform sampler2D u_a; uniform vec2 u_px;
    void main(){ vec3 c=texture(u_a,v).rgb*.227; c+=(texture(u_a,v+u_px*1.385).rgb+texture(u_a,v-u_px*1.385).rgb)*.316; c+=(texture(u_a,v+u_px*3.231).rgb+texture(u_a,v-u_px*3.231).rgb)*.07; o=vec4(c,1.); }`;
  const FS_FINAL = `#version 300 es
    precision highp float; in vec2 v; out vec4 o; uniform sampler2D u_a,u_b,u_c; uniform float u_asp,u_hurt,u_flash,u_gray,u_t; uniform vec4 u_lens; uniform vec4 u_wave[6];
    void main(){ vec2 A=vec2(u_asp,1.), uv=v;
      for(int i=0;i<6;i++){ vec4 w=u_wave[i]; if(w.w<=0.) continue; vec2 d=(uv-w.xy)*A; float r=length(d)+1e-4, x=(r-w.z)/.045; uv-=d/r/A*exp(-x*x)*w.w; }
      if(u_lens.w>0.){ vec2 d=(uv-u_lens.xy)*A; float r=length(d)/u_lens.z; if(r<1.){ float k=(1.-r); k*=k; float a=k*u_lens.w*2.2,c=cos(a),s=sin(a); d=mat2(c,-s,s,c)*d*(1.+k*u_lens.w*1.1); uv=u_lens.xy+d/A; } }
      float ab=u_hurt*.0028; vec3 c=vec3(texture(u_a,uv+vec2(ab,0.)).r,texture(u_a,uv).g,texture(u_a,uv-vec2(ab,0.)).b);
      c+=texture(u_b,uv).rgb*.75+texture(u_c,uv).rgb*.85;
      float m=max(c.r,max(c.g,c.b)); if(m>1.) c=mix(c/m,vec3(1.,.97,.9),(1.-1./m)*.32); // 亮过头了就保住颜色，不然火海会烧成一片白
      float q=length((v-.5)*vec2(1.12,1.2)); c*=mix(1.,.55,smoothstep(.38,.9,q));
      c=mix(c,vec3(.6,.03,.02),u_hurt*smoothstep(.3,.85,q)*.55);
      c=mix(c,vec3(dot(c,vec3(.3,.58,.12)))*vec3(1.,.93,.84),u_gray); c+=u_flash*vec3(1.,.93,.75);
      c+=(fract(sin(dot(v*913.7+u_t,vec2(12.98,78.23)))*43758.5)-.5)*.018; o=vec4(c,1.); }`;

  function compile(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src.trim()); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < c; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }
  function texture(w, h, filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  }
  function target(w, h) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0);
    const tex = texture(w, h), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  }
  function full(p, dst, texs, set) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fb : null); gl.viewport(0, 0, dst ? dst.w : view.W, dst ? dst.h : view.H);
    gl.useProgram(p.p); texs.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    set(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function setup() {
    prog = { sprite: compile(VS_SPRITE, FS_SPRITE), back: compile(VS_FULL, FS_BACK), bright: compile(VS_FULL, FS_BRIGHT), blur: compile(VS_FULL, FS_BLUR), final: compile(VS_FULL, FS_FINAL) };
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ibuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
    [[1, 2, gl.FLOAT, false, 0], [2, 2, gl.FLOAT, false, 8], [3, 1, gl.FLOAT, false, 16], [4, 4, gl.UNSIGNED_SHORT, true, 20], [5, 4, gl.UNSIGNED_BYTE, true, 28], [6, 4, gl.UNSIGNED_BYTE, true, 32]]
      .forEach(([l, c, t, nm, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, t, nm, WORDS * 4, off); gl.vertexAttribDivisor(l, 1); });
    gl.bindVertexArray(null);
    const N = target(512, 512), np = compile(VS_FULL, FS_NOISE); full(np, N, [], () => {}); noiseTex = N.tex; gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    targets = null;
  }

  // ───────── 图集 ─────────
  const ASIZE = 2048;
  /** list: [名字, 画法, [x0,y0,x1,y1] 设计框, 每设计单位几像素, 每设计单位几世界单位] */
  function bake(list) {
    const cv = document.createElement('canvas'); cv.width = cv.height = ASIZE;
    const g = cv.getContext('2d'), PAD = 3;
    const items = list.map(([name, draw, b, res = 1, k = 1]) => ({ name, draw, b, res, k, w: Math.ceil((b[2] - b[0]) * res) + PAD * 2, h: Math.ceil((b[3] - b[1]) * res) + PAD * 2 })).sort((a, b) => b.h - a.h);
    let x = 0, y = 0, row = 0;
    for (const it of items) {
      if (x + it.w > ASIZE) { x = 0; y += row; row = 0; }
      if (y + it.h > ASIZE) throw new Error('图集放不下：' + it.name);
      row = Math.max(row, it.h);
      g.save(); g.beginPath(); g.rect(x, y, it.w, it.h); g.clip(); g.translate(x + PAD - it.b[0] * it.res, y + PAD - it.b[1] * it.res); g.scale(it.res, it.res); it.draw(g); g.restore();
      const w = (it.w - PAD * 2) / it.res, h = (it.h - PAD * 2) / it.res, U = 65535 / ASIZE;
      const u0 = Math.round((x + PAD) * U), v0 = Math.round((y + PAD) * U), u1 = Math.round((x + it.w - PAD) * U), v1 = Math.round((y + it.h - PAD) * U);
      S[it.name] = { uv0: (u0 | v0 << 16) >>> 0, uv1: (u1 | v1 << 16) >>> 0, w: w * it.k, h: h * it.k, cx: (it.b[0] + w / 2) * it.k, cy: (it.b[1] + h / 2) * it.k };
      x += it.w;
    }
    atlasTex = texture(0, 0, gl.LINEAR_MIPMAP_LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 3); gl.generateMipmap(gl.TEXTURE_2D);
    return { used: (y + row) / ASIZE, canvas: cv };
  }

  function resize(w, h) {
    view.w = w; view.h = h;
    maxRatio = Math.min(2, window.devicePixelRatio || 1);
    const r = maxRatio * ratio; view.W = Math.max(2, Math.round(w * r)); view.H = Math.max(2, Math.round(h * r));
    canvas.width = view.W; canvas.height = view.H; targets = null;
  }
  function setRatio(r) { r = Math.max(0.45, Math.min(1, r)); if (Math.abs(r - ratio) < 0.01) return; ratio = r; resize(view.w, view.h); }
  function ensureTargets() {
    if (targets) return;
    if (targets === null && ensureTargets.old) for (const t of ensureTargets.old) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); }
    const { W, H } = view;
    targets = { a: target(W, H), b1: target(W / 4, H / 4), b2: target(W / 4, H / 4), c1: target(W / 14, H / 14), c2: target(W / 14, H / 14) };
    ensureTargets.old = Object.values(targets);
  }

  function begin() { n = 0; }
  function flush(t) {
    if (lost || !atlasTex) return;
    ensureTargets();
    const T = targets, hw = view.w / 2 / cam.z, hh = view.h / 2 / cam.z;
    gl.disable(gl.BLEND);
    full(prog.back, T.a, [noiseTex], (u) => { gl.uniform1i(u.u_noise, 0); gl.uniform2f(u.u_cam, cam.x, cam.y); gl.uniform2f(u.u_half, hw, hh); gl.uniform1f(u.u_t, t); gl.uniform1f(u.u_left, post.left); gl.uniform1f(u.u_dawn, post.dawn); gl.uniform1f(u.u_night, post.night); gl.uniform3fv(u.u_c0, post.c0); gl.uniform3fv(u.u_c1, post.c1); gl.uniform3fv(u.u_c2, post.c2); });
    if (n) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog.sprite.p); gl.uniform2f(prog.sprite.u.u_s, 1 / hw, -1 / hh); gl.uniform1i(prog.sprite.u.u_tex, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
      gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f32, 0, n * WORDS);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.bindVertexArray(null); gl.disable(gl.BLEND);
    }
    const px = (r, x, y) => (u) => { gl.uniform1i(u.u_a, 0); gl.uniform2f(u.u_px, x / r.w, y / r.h); };
    full(prog.bright, T.b1, [T.a.tex], (u) => { px(T.a, 1, 1)(u); gl.uniform1f(u.u_th, 0.72); });
    full(prog.blur, T.b2, [T.b1.tex], px(T.b1, 1, 0)); full(prog.blur, T.b1, [T.b2.tex], px(T.b1, 0, 1));
    full(prog.bright, T.c1, [T.b1.tex], (u) => { px(T.b1, 1.5, 1.5)(u); gl.uniform1f(u.u_th, -0.25); });
    full(prog.blur, T.c2, [T.c1.tex], px(T.c1, 1, 0)); full(prog.blur, T.c1, [T.c2.tex], px(T.c1, 0, 1));
    full(prog.blur, T.c2, [T.c1.tex], px(T.c1, 2, 0)); full(prog.blur, T.c1, [T.c2.tex], px(T.c1, 0, 2));
    const toUV = (x, y) => [((x - cam.x) / hw) * 0.5 + 0.5, 0.5 - ((y - cam.y) / hh) * 0.5];
    const W = new Float32Array(24);
    post.waves.slice(-6).forEach((w, i) => { const [ux, uy] = toUV(w.x, w.y); W.set([ux, uy, (w.r / hh) * 0.5, w.k], i * 4); });
    full(prog.final, null, [T.a.tex, T.b1.tex, T.c1.tex], (u) => {
      gl.uniform1i(u.u_a, 0); gl.uniform1i(u.u_b, 1); gl.uniform1i(u.u_c, 2); gl.uniform1f(u.u_asp, view.w / view.h); gl.uniform1f(u.u_hurt, post.hurt); gl.uniform1f(u.u_flash, post.flash); gl.uniform1f(u.u_gray, post.gray); gl.uniform1f(u.u_t, t % 10);
      const l = post.lens, c = toUV(l[0], l[1]); gl.uniform4f(u.u_lens, c[0], c[1], (l[2] / hh) * 0.5, l[3]); gl.uniform4fv(u.u_wave, W);
    });
  }

  function init(cv, onRestore) {
    canvas = cv;
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', desynchronized: false });
    if (!gl) return false;
    setup();
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
    cv.addEventListener('webglcontextrestored', () => { ensureTargets.old = null; atlasTex = null; setup(); onRestore(); lost = false; });
    return true;
  }

  return { init, bake, resize, setRatio, begin, flush, put, spr, seg, num, pack, hex, fade, fx, S, cam, view, post, WHITE, ADD, get count() { return n; }, get ratio() { return ratio; }, get lost() { return lost; } };
})();

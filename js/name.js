/* 名字遮罩：一整块天蓝画布，名字的笔画是镂空的，能看到后面的画面。
 * set(0) 看到完整名字；set(1) 镜头已经穿过笔画，画面铺满全屏。
 * 会自动找到笔画最粗的位置作为穿过点，所以换成任何名字都能用。 */
window.mountName = function (canvas, text, opt) {
  opt = Object.assign({ cx: 0, cy: 0, maxW: 0.8, maxH: 0.56, stack: true, spatial: false, signature: false, sun: true }, opt);
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
  precision highp float;
  uniform sampler2D s; uniform vec2 res, size, F, pan; uniform float z, ppt, fade, spatial, signature, backdrop, portalProgress, sunOn; uniform vec3 bg, ink;
  void main(){
    vec2 q = (gl_FragCoord.xy - .5*res - pan)/z + F;
    vec2 uv = q/size + .5;
    float v = texture2D(s, clamp(uv,0.,1.)).r;
    if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) v = 0.;
    float d = (v - .50196)*${(2 * 24).toFixed(1)}*ppt*z;
    float a = (1. - smoothstep(-.8,.8,d))*fade;
    // 名字后面的太阳，和名字在同一层，推进时一起放大掠过
    float R = mix(.36, .58, spatial)*min(size.x,size.y);
    vec2 sunQ = q - mix(vec2(.36,.33),vec2(.23,.54),spatial)*size;
    float sd = (length(sunQ) - R)*z;
    vec2 screenUV = gl_FragCoord.xy/res;
    float daylight = exp(-length((screenUV-vec2(.27,.93))*vec2(1.,.7))*2.6)*.38*spatial;
    vec3 sky = mix(bg, vec3(.965,.983,1.), daylight);
    // 球面受光延续暖黄太阳，随名字一起靠近；夜间保留夜空底色。
    sky = mix(bg, sky, step(.6, bg.r));
    float radial = clamp(length(sunQ)/R,0.,1.);
    float sunLight = clamp(.42 + dot(sunQ/R,vec2(-.24,.36)) + .32*sqrt(max(0.,1.-radial*radial)),0.,1.);
    vec3 sun = mix(vec3(.97,.58,.10),vec3(1.,.91,.57),sunLight);
    sun = mix(vec3(1.,.8,.239),sun,spatial);
    float halo = exp(-max(sd,0.)/(R*z*.32)) * .075 * spatial;
    sky = mix(sky,vec3(1.,.87,.52),halo*sunOn);
    vec3 c = mix(sky, mix(sun, sky, smoothstep(-.8,.8,sd)), sunOn);
    // 同一镜头内交接为窗口，移动、放大和穿入持续重叠，不停在居中姓名。
    float portal = mix(1., portalProgress, signature);
    float field = a * mix(1., backdrop, signature);
    float letter = (1.-a/max(fade,.0001)) * (1.-portal) * fade;
    gl_FragColor = vec4(c*field + ink*letter, field + letter);
  }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, 'a');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const U = {};
  ['res', 'size', 'F', 'pan', 'z', 'ppt', 'fade', 'bg', 'spatial', 'signature', 'backdrop', 'portalProgress', 'sunOn', 'ink'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

  // 一维 / 二维精确距离变换（Felzenszwalb）
  function edt(g, w, h) {
    const m = Math.max(w, h), f = new Float32Array(m), v = new Int32Array(m), zz = new Float32Array(m + 1);
    const pass = (n, off, st) => {
      for (let i = 0; i < n; i++) f[i] = g[off + i * st];
      let k = 0;
      v[0] = 0; zz[0] = -1e20; zz[1] = 1e20;
      for (let q = 1; q < n; q++) {
        let s;
        do {
          const r = v[k];
          s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
        } while (s <= zz[k] && --k > -1);
        v[++k] = q; zz[k] = s; zz[k + 1] = 1e20;
      }
      for (let q = 0, j = 0; q < n; q++) {
        while (zz[j + 1] < q) j++;
        const r = v[j];
        g[off + q * st] = f[r] + (q - r) * (q - r);
      }
    };
    for (let x = 0; x < w; x++) pass(h, x, w);
    for (let y = 0; y < h; y++) pass(w, y * w, 1);
  }

  let tex = null, stacked = null, k = 0, aimX = 0, aimY = 0, activeLayout = opt;
  function build(stack) {
    const chars = [...text];
    const lines = stack ? chars : [text];
    const c = document.createElement('canvas');
    const x = c.getContext('2d', { willReadFrequently: true });
    const style = getComputedStyle(document.getElementById('coverName'));
    const font = (px) => `${style.fontWeight} ${px}px ${style.fontFamily}`;
    x.font = font(100);
    const w100 = Math.max(...lines.map((l) => x.measureText(l).width));
    const lh = 1.04;
    const fs = Math.min((1400 - 80) / w100 * 100, (stack ? 1500 : 900) / (lines.length * lh));
    const w = (c.width = Math.ceil((w100 * fs) / 100 + 80));
    const h = (c.height = Math.ceil(fs * lh * lines.length + 80));
    x.font = font(fs);
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    lines.forEach((l, i) => {
      const m = x.measureText(l);
      const mid = 40 + fs * lh * (i + 0.5);
      x.fillText(l, w / 2, mid + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    });
    const px = x.getImageData(0, 0, w, h).data;
    const n = w * h, out = new Float32Array(n), inn = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = px[i * 4 + 3] / 255;
      out[i] = a >= 1 ? 0 : a <= 0 ? 1e9 : Math.max(0, 0.5 - a) ** 2;
      inn[i] = a >= 1 ? 1e9 : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2;
    }
    edt(out, w, h);
    edt(inn, w, h);
    const data = new Uint8Array(n);
    let best = -1, bi = 0, r = 1;
    for (let i = 0; i < n; i++) {
      const d = Math.sqrt(inn[i]) - Math.sqrt(out[i]);
      const X = i % w, Y = (i / w) | 0;
      data[(h - 1 - Y) * w + X] = Math.max(0, Math.min(255, Math.round(128 + (d / 24) * 127.5)));
      const score = d - 0.012 * Math.hypot(X - w / 2, Y - h / 2);
      if (score > best) (best = score), (bi = i), (r = d);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, w, h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, data);
    tex = { w, h, r, fx: (bi % w) - w / 2, fy: h / 2 - ((bi / w) | 0) };
  }
  function draw() {
    const W = canvas.width, H = canvas.height;
    if (!tex || !W || !H) return;
    const phase = opt.signature ? window.CoverMotion.at(k * window.CoverMotion.end) : null;
    const layout = activeLayout;
    const initialPpt = Math.min((W * layout.maxW) / (tex.w - 80), (H * layout.maxH) / (tex.h - 80));
    const portalPpt = Math.min((W * (W > H ? .72 : .86)) / (tex.w - 80), (H * .32) / (tex.h - 80));
    const gather = phase?.gather || 0;
    const ppt = initialPpt * Math.pow(portalPpt / initialPpt, gather);
    const Fx = tex.fx * ppt, Fy = tex.fy * ppt;
    const zmax = (Math.hypot(W, H) / 2 / (tex.r * ppt)) * 1.25;
    const e = phase ? phase.travel : k * k * (3 - 2 * k);
    const cx = layout.cx * (1 - gather), cy = layout.cy * (1 - gather) - .02 * gather;
    gl.viewport(0, 0, W, H);
    gl.uniform2f(U.res, W, H);
    gl.uniform2f(U.size, tex.w * ppt, tex.h * ppt);
    gl.uniform2f(U.F, Fx, Fy);
    gl.uniform2f(U.pan, (Fx + cx * W + aimX * W * .006 * (1 - gather)) * (1 - e), (Fy - cy * H - aimY * H * .007 * (1 - gather)) * (1 - e));
    gl.uniform1f(U.z, Math.pow(zmax, phase ? phase.travel : k));
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--sky').trim().slice(1);
    gl.uniform3f(U.bg, ...[0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
    gl.uniform1f(U.ppt, ppt);
    gl.uniform1f(U.spatial, opt.spatial ? 1 : 0);
    gl.uniform1f(U.signature, opt.signature ? 1 : 0);
    gl.uniform1f(U.backdrop, phase ? phase.backdrop : 1);
    gl.uniform1f(U.portalProgress, phase ? phase.portal : 1);
    gl.uniform1f(U.sunOn, opt.sun ? 1 : 0);
    const inkHex = getComputedStyle(document.documentElement).getPropertyValue('--text').trim().slice(1);
    gl.uniform3f(U.ink, ...[0, 2, 4].map(i => parseInt(inkHex.slice(i, i + 2), 16) / 255));
    gl.uniform1f(U.fade, phase ? phase.maskOpacity : 1 - Math.max(0, Math.min(1, (k - 0.88) / 0.12)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    activeLayout = Object.assign({}, opt, opt.layout?.(canvas.clientWidth, canvas.clientHeight));
    const st = opt.stack && canvas.height > canvas.width * 1.15 && [...text].length <= 3 && /[一-鿿]/.test(text);
    if (st !== stacked) build((stacked = st));
    draw();
  }
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  new ResizeObserver(resize).observe(canvas);
  resize();
  // WebGL 的字形纹理必须在书法字体就绪后重新生成，不能只改 DOM 字体。
  const fontToLoad = [...text].every(c => '李文凯'.includes(c)) ? 'Portfolio Signature' : 'Portfolio Brush';
  if (document.fonts) document.fonts.load(`400 100px "${fontToLoad}"`, text).then(() => {
    stacked = null;
    resize();
  }).catch(() => {});
  return {
    set(v) {
      v = Math.max(0, Math.min(1, v));
      if (v === k) return;
      k = v;
      canvas.style.visibility = k >= 1 ? 'hidden' : '';
      draw();
    },
    get: () => k,
    aim(x, y) { aimX = x; aimY = y; if (k < 0.6) draw(); },
  };
};

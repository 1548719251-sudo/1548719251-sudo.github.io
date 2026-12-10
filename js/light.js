/* 动态光影背景：WebGL 实时绘制的天空与光，会随鼠标缓慢改变光的方向。
 * 不支持 WebGL 时自动退回 CSS 渐变；离开屏幕时停止绘制，不占性能。 */
window.mountLight = function (canvas, opt) {
  opt = opt || {};
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return canvas.remove();
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
  precision highp float;
  uniform vec2 r; uniform float t; uniform vec2 m; uniform float g; uniform float n0;
  float h(vec2 p){
    p += .55*sin(p.yx*1.15 + vec2(t*.21, -t*.17));
    p += .34*sin(p.yx*2.1 + vec2(-t*.16, t*.23) + 1.7);
    p += .13*sin(p.yx*4.3 + vec2(t*.12, t*.1) + 4.1);
    return sin(p.x*1.7 + p.y*2.3)*.5 + .22*sin(p.x*4.1 - p.y*1.6 + t*.15);
  }
  void main(){
    vec2 uv = gl_FragCoord.xy/r;
    vec2 p = (gl_FragCoord.xy - .5*r)/r.y*2.1;
    float e = .012, c = h(p);
    vec3 n = normalize(vec3(c-h(p+vec2(e,0.)), c-h(p+vec2(0.,e)), e*1.9));
    vec3 l = normalize(vec3(.55+m.x*.45, .6+m.y*.35, .62));
    float d = max(dot(n,l),0.);
    float s = pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.), 26.);
    // 天空（亮色 / 夜色），右上方有一团暖黄的光
    vec3 day = mix(vec3(.655,.785,.915), vec3(.925,.962,.995), smoothstep(0.,.95,d)) + vec3(.10)*s;
    vec3 night = mix(vec3(.085,.105,.29), vec3(.20,.25,.56), d) + vec3(.30,.30,.36)*s*.5;
    vec2 q = (uv - vec2(.86,.84))*vec2(r.x/r.y,1.);
    float sun = exp(-dot(q,q)*4.5);
    day = mix(day, vec3(1.,.965,.86), smoothstep(0.,.45,sun));
    day = mix(day, vec3(1.,.82,.34), smoothstep(.35,1.,sun)*.8);
    night = mix(night, vec3(.98,.80,.30), sun*.22);
    // 笔画里的颜色：亮色下是藏青，夜色下是浅天蓝
    vec3 inkDay = mix(vec3(.095,.115,.32), vec3(.20,.28,.70), d) + vec3(.95,.78,.20)*s*.55;
    vec3 inkNight = mix(vec3(.60,.76,.92), vec3(.93,.965,1.), d);
    vec3 col = mix(mix(day, night, n0), mix(inkDay, inkNight, n0), g);
    float gr = fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
    gl_FragColor = vec4(col + (gr-.5)*.014, 1.);
  }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return canvas.remove();
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const ur = U('r'), ut = U('t'), um = U('m'), ug = U('g'), un = U('n0');
  let mx = 0, my = 0, tx = 0, ty = 0, visible = true, raf = 0;
  const draw = (now) => {
    mx += (tx - mx) * 0.03;
    my += (ty - my) * 0.03;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(ur, canvas.width, canvas.height);
    gl.uniform1f(ut, (opt.seed || 0) + now / 1000);
    gl.uniform2f(um, mx, my);
    gl.uniform1f(un, document.documentElement.dataset.theme === 'dark' ? 1 : 0);
    gl.uniform1f(ug, opt.gain ? opt.gain() : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now) => {
    raf = 0;
    if (!visible) return;
    if (!opt.paused || !opt.paused()) draw(now);
    raf = requestAnimationFrame(loop);
  };
  new ResizeObserver(() => {
    const k = Math.min(devicePixelRatio || 1, 1.5) * 0.7;
    canvas.width = Math.max(1, canvas.clientWidth * k);
    canvas.height = Math.max(1, canvas.clientHeight * k);
    draw(performance.now());
  }).observe(canvas);
  if (opt.still) return void new MutationObserver(() => draw(0)).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  addEventListener('pointermove', (e) => {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = 1 - (e.clientY / innerHeight) * 2;
  }, { passive: true });
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(canvas);
};

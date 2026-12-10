/* 结尾：前面出现过的人物和物件都掉下来，堆在页面最底部。
 * 鼠标可以拎起来扔，手机上点一下会跳。物理效果用开源的 Matter.js（MIT），
 * 加载不到时，物件会安静地排在底部，联系方式照常可用。 */
window.mountPile = function (stage, opt) {
  const NAVY = '#1d2256', BLUE = '#2b3fb5', SKY = '#b9d5ee', PALE = '#eaf3fb', SUN = '#ffcc3d', CORAL = '#f0805a', SKIN = '#f3c3a2', SKIN2 = '#dfa583', WHITE = '#ffffff', GREEN = '#4fae8a';
  const r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
  const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const l = (d, s = NAVY, w = 4) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const box = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
  const BUST = [[30, 0], [86, 0], [116, 84], [116, 168], [0, 168], [0, 84]];
  const man = (shirt, hair) => ({ w: 116, h: 168, v: BUST, s: p('M0 156V128a50 50 0 0 1 50-50h16a50 50 0 0 1 50 50v28a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12z', shirt) + r(47, 48, 22, 42, SKIN2, 11) + c(58, 32, 29, SKIN) + p('M27 34C22 6 44-6 62-4 84-2 92 16 89 34 82 22 72 16 60 17 46 18 34 22 27 34z', hair) });
  const woman = (shirt, hair) => ({ w: 116, h: 168, v: BUST, s: p('M24 30C20-10 96-10 92 30L98 82H18z', hair) + p('M2 156V130a48 48 0 0 1 48-48h16a48 48 0 0 1 48 48v26a12 12 0 0 1-12 12H14a12 12 0 0 1-12-12z', shirt) + r(48, 48, 20, 42, SKIN2, 10) + c(58, 34, 27, SKIN) + p('M29 34C26 4 90 4 87 34 78 28 68 18 62 14 54 24 40 30 29 34z', hair) });
  const note = (t, bg, fg) => ({ w: 104, h: 104, v: box(104, 104), s: r(0, 0, 104, 104, bg, 10) + `<text x="52" y="62" text-anchor="middle" font-size="30" font-weight="600" fill="${fg}">${t}</text>` });
  const phone = { w: 92, h: 176, v: box(92, 176), s: r(0, 0, 92, 176, NAVY, 18) + r(7, 7, 78, 162, PALE, 12) + r(32, 14, 28, 8, NAVY, 4) + c(46, 68, 22, BLUE) + l('M36 69l7 7 14-15', WHITE, 5) + r(22, 108, 48, 9, NAVY, 4) + r(18, 132, 56, 20, CORAL, 10) };
  const browser = { w: 196, h: 132, v: box(196, 132), s: r(0, 0, 196, 132, WHITE, 12) + p('M0 24V12A12 12 0 0 1 12 0H184a12 12 0 0 1 12 12V24z', NAVY) + c(16, 12, 4, CORAL) + c(30, 12, 4, SUN) + c(44, 12, 4, SKY) + r(16, 42, 84, 12, NAVY, 6) + r(16, 64, 62, 8, SKY, 4) + r(16, 92, 46, 20, BLUE, 10) + c(148, 80, 34, SKY) };
  const laptop = { w: 168, h: 112, v: [[18, 0], [150, 0], [168, 112], [0, 112]], s: r(20, 0, 128, 98, NAVY, 10) + r(29, 9, 110, 80, SKY, 4) + c(84, 49, 12, WHITE) + r(0, 98, 168, 14, WHITE, 7) };
  const plane = { w: 136, h: 96, v: [[0, 46], [136, 0], [84, 96]], s: p('M0 46 136 0 52 62z', WHITE) + p('M136 0 84 96 60 64z', SKY) + p('M52 62 136 0 60 64 54 92z', NAVY) };
  const mug = { w: 86, h: 78, v: box(86, 78), s: l('M62 20h8a13 13 0 0 1 0 28h-8', CORAL, 9) + r(0, 0, 64, 78, CORAL, 10) + r(10, 12, 8, 34, WHITE, 4) };
  const bubble = { w: 136, h: 96, v: box(136, 92), s: p('M18 0H118a18 18 0 0 1 18 18V60a18 18 0 0 1-18 18H62L40 96V78H18A18 18 0 0 1 0 60V18A18 18 0 0 1 18 0z', BLUE) + c(42, 39, 8, WHITE) + c(68, 39, 8, WHITE) + c(94, 39, 8, WHITE) };
  const ball = { w: 96, h: 96, circle: 48, s: c(48, 48, 48, CORAL) + c(34, 32, 10, '#f7a88c') };
  const plant = { w: 84, h: 124, v: [[10, 0], [74, 0], [72, 124], [12, 124]], s: p('M42 78C0 62 0 18 10 2 34 18 44 48 42 78z', GREEN) + p('M42 78C34 44 52 14 74 4 88 34 70 66 42 78z', '#3b9576') + p('M8 74H76L70 118a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z', NAVY) };

  const W0 = stage.clientWidth;
  const all = [man(BLUE, NAVY), note('想法', WHITE, NAVY), browser, woman(CORAL, NAVY), phone, bubble, note('设计', BLUE, WHITE), plane, laptop, plant, ball, man(NAVY, '#6b3f2a'), note('上线', NAVY, SUN), mug, note('成效', SKY, NAVY), woman(BLUE, '#6b3f2a')];
  const items = W0 < 700 ? all.slice(0, 11) : all;
  const els = items.map((it) => {
    const el = document.createElement('div');
    el.className = 'pile-item';
    el.innerHTML = `<svg viewBox="0 0 ${it.w} ${it.h}">${it.s}</svg>`;
    stage.append(el);
    return el;
  });
  let u = 1;
  const scale = () => {
    u = Math.min(1.2, Math.max(0.6, stage.clientWidth / 1300));
    els.forEach((el, i) => ((el.style.width = items[i].w * u + 'px'), (el.style.height = items[i].h * u + 'px')));
  };
  scale();
  if (opt.still) return;

  let M, engine, bodies = [], pivots = [], walls = [], visible = false, raf = 0, last = 0, acc = 0, drag = null, W = 0, calm = 0;

  function build() {
    if (engine) M.Composite.clear(engine.world, false);
    scale();
    W = stage.clientWidth;
    const H = stage.clientHeight, T = 200;
    engine = M.Engine.create({ positionIterations: 10, velocityIterations: 8 });
    engine.gravity.y = 1.15;
    walls = [M.Bodies.rectangle(W / 2, H + T / 2, W + T * 4, T), M.Bodies.rectangle(-T / 2, H / 2 - 2000, T, H + 5000), M.Bodies.rectangle(W + T / 2, H / 2 - 2000, T, H + 5000)];
    walls.forEach((b) => (M.Body.setStatic(b, true), (b.friction = 0.8)));
    const prop = { restitution: 0.28, friction: 0.5, frictionAir: 0.012, density: 0.0012 };
    pivots = [];
    bodies = items.map((it, i) => {
      // 从上方错开掉下来：左右铺开，一个接一个
      const x = W * (0.08 + 0.84 * ((i * 0.618) % 1)), y = -120 - i * 150 * u;
      let b, o;
      if (it.circle) {
        b = M.Bodies.circle(x, y, it.circle * u, { ...prop, restitution: 0.6 });
        o = { x: it.circle * u, y: it.circle * u };
      } else {
        const v = it.v.map(([vx, vy]) => ({ x: vx * u, y: vy * u }));
        o = M.Vertices.centre(v);
        b = M.Bodies.fromVertices(x, y, [v], prop);
      }
      M.Body.setAngle(b, ((i * 37) % 60 - 30) / 60);
      pivots.push(o);
      els[i].style.transformOrigin = `${o.x}px ${o.y}px`;
      return b;
    });
    M.Composite.add(engine.world, [...walls, ...bodies]);
    place();
  }
  function place() {
    bodies.forEach((b, i) => {
      els[i].style.transform = `translate3d(${(b.position.x - pivots[i].x).toFixed(1)}px, ${(b.position.y - pivots[i].y).toFixed(1)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
    });
  }
  function tick(t) {
    raf = 0;
    if (!visible) return;
    acc += Math.min(50, t - last);
    last = t;
    while (acc >= 1000 / 60) {
      // 速度封顶，避免扔得太快穿过墙
      bodies.forEach((b) => b.speed > 45 && M.Body.setVelocity(b, { x: (b.velocity.x * 45) / b.speed, y: (b.velocity.y * 45) / b.speed }));
      M.Engine.update(engine, 1000 / 60);
      calm = !drag && bodies.every((b) => b.speed < 0.2 && b.angularSpeed < 0.01) ? calm + 1 : 0;
      acc -= 1000 / 60;
    }
    place();
    if (calm > 50) return; // 全部静止就整体暂停，碰一下再继续
    raf = requestAnimationFrame(tick);
  }
  function run() {
    calm = 0;
    if (raf || !engine) return;
    acc = 0;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  const local = (e) => {
    const b = stage.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };

  els.forEach((el, i) => {
    el.addEventListener('pointerdown', (e) => {
      const b = bodies[i];
      if (!b) return;
      stage.classList.add('touched');
      run();

      if (e.pointerType !== 'mouse') return; // 手机上用点击，滑动留给页面滚动
      e.preventDefault();
      const at = local(e), dx = at.x - b.position.x, dy = at.y - b.position.y;
      drag = M.Constraint.create({ pointA: at, bodyB: b, pointB: { x: dx, y: dy }, stiffness: 0.12, damping: 0.08, length: 0 });
      M.Composite.add(engine.world, drag);
      el.setPointerCapture(e.pointerId);
      el.classList.add('held');
    });
    el.addEventListener('pointermove', (e) => {
      if (drag && drag.bodyB === bodies[i]) {

        drag.pointA = local(e);
      } else if (!drag && e.pointerType === 'mouse' && bodies[i]) {
        // 鼠标掠过时轻轻拨一下
        run();
        const b = bodies[i], k = 0.05, lim = (v) => Math.max(-3, Math.min(3, v * k));

        M.Body.setVelocity(b, { x: b.velocity.x + lim(e.movementX), y: b.velocity.y + lim(e.movementY) });
      }
    });
    const drop = () => {
      if (!drag || drag.bodyB !== bodies[i]) return;
      M.Composite.remove(engine.world, drag);
      drag = null;
      el.classList.remove('held');
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('click', (e) => {
      if (e.pointerType === 'mouse' || !bodies[i]) return;
      run();

      M.Body.setVelocity(bodies[i], { x: ((i % 5) - 2) * 2, y: -15 });
      M.Body.setAngularVelocity(bodies[i], (i % 2 ? 1 : -1) * 0.12);
    });
  });

  function start() {
    M = window.Matter;
    if (!M) return;
    stage.classList.add('live');
    build();
    new IntersectionObserver(([en]) => {
      const was = visible;
      visible = en.isIntersecting;
      if (visible && !was) build(); // 每次走到终点都重新掉一遍
      if (visible) run();
    }, { threshold: 0.45 }).observe(stage);
    let timer;
    addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => stage.clientWidth !== W && (build(), visible && run()), 250);
    });
  }
  // 快走到结尾时才加载物理引擎
  const near = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    near.disconnect();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js';
    s.onload = start;
    document.head.append(s);
  }, { rootMargin: '250% 0px' });
  near.observe(stage);
};

/* 太阳一路往下走：封面之后的所有板块共用一片天空和同一个太阳。
 * 天色随滚动从清晨走到黄昏，太阳在每个板块有自己的位置，最后铺满成联系页。 */
window.mountJourney = function () {
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const stage = $('.sky-stage'), sun = $('.sky-sun');
  const gallery = $('#gallery'), gTitle = $('.gallery-title'), photos = [...document.querySelectorAll('#photoWall .photo')];
  const xp = $('#experience'), xpStage = $('.xp-stage'), xpLine = $('#xpArc'), xpDone = $('#xpDone'), nodes = [...document.querySelectorAll('.xp-node')], entries = [...document.querySelectorAll('.xp-entry')];
  const portrait = $('.about-portrait');
  const ins = $('#insights'), insArt = $('.ins-art'), insLists = ['.ins', '.ins-pic', '.ins-nav button'].map((q) => [...document.querySelectorAll(q)]);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixc = (a, b, k) => `rgb(${rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], k))).join(' ')})`;
  const absTop = (el) => el.getBoundingClientRect().top + scrollY;

  // 每个阶段的天色：[上, 下]
  const SKY = {
    light: { start: ['#f3f8fd', '#f3f8fd'], morning: ['#d3e6f7', '#f3f8fd'], noon: ['#a9cdee', '#dcecfa'], after: ['#b9d5ee', '#eef3f3'], late: ['#cbdaf0', '#ffe9c2'], dusk: ['#d3d3ee', '#ffd6ac'] },
    dark: { start: ['#151a45', '#151a45'], morning: ['#151a45', '#1f2559'], noon: ['#1b2158', '#2b3373'], after: ['#1b2158', '#2b3373'], late: ['#1f2155', '#473874'], dusk: ['#221f55', '#653f74'] },
  };

  let W = 0, H = 0, vmin = 0, desk = false, stops = [], xpT = 0, active = -1, insT = 0, insActive = -1;
  const at = (x, y, r) => () => [x * W, y * H, r * vmin];
  const follow = (el, k) => () => {
    const b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2, k(b)];
  };

  // 经历的弧线：0 = 最早，1 = 现在（停在还没落下的地方）
  const arc = (a) => {
    const base = desk ? 0.64 : 0.45, h = desk ? 0.3 : 0.2;
    return [W * (0.5 - Math.cos(Math.PI * a) * 0.45), H * (base - Math.sin(Math.PI * a) * h)];
  };
  const onArc = (t) => arc(0.08 + 0.72 * t);
  const curve = (to) => 'M' + Array.from({ length: 61 }, (_, i) => arc(0.08 + ((to - 0.08) * i) / 60).map((v) => v.toFixed(1)).join(' ')).join('L');
  const xpPos = () => {
    const [x, y] = onArc(xpT);
    return [x, y + xpStage.getBoundingClientRect().top, desk ? 46 : 30];
  };

  function measure() {
    W = root.clientWidth;
    H = innerHeight;
    vmin = Math.min(W, H);
    desk = innerWidth > 860;
    const work = absTop($('#work')), cases = absTop($('#cases')), g = gallery.hidden ? null : absTop(gallery), x = xp.hidden ? null : absTop(xp), end = absTop($('#contact'));
    const xEnd = x === null ? null : x + xp.offsetHeight - H, pc = absTop(portrait) + portrait.offsetHeight / 2;
    const head = $('#work .sec-head');
    const beside = () => {
      const b = head.getBoundingClientRect();
      return [W * (desk ? 0.8 : 0.84), b.top + (desk ? b.height * 0.35 : -0.07 * H), (desk ? 0.15 : 0.12) * vmin];
    };
    const corner = desk ? at(0.94, 0.12, 0.17) : at(0.88, 0.1, 0.13);
    const round = follow(portrait, (b) => (b.width / 2) * (portrait.classList.contains('has-photo') ? 1.07 : 1));
    const title = follow(gTitle, (b) => (desk ? 0.4 * vmin : b.width * 0.56));
    // 认知：每明白一件事，太阳就亮大一圈
    const n0 = ins.hidden ? null : absTop(ins);
    const lamp = follow(insArt, (b) => b.width * (0.4 + 0.15 * insT));
    stops = [
      [work - H, beside, 'start'],
      [work - 0.2 * H, beside, 'start'],
      [cases - 0.1 * H, corner, 'morning'],
      ...(n0 === null ? [] : [[n0 - 0.75 * H, corner, 'morning'], [n0 - 0.05 * H, lamp, 'morning'], [n0 + ins.offsetHeight - H, lamp, 'noon']]),
      ...(g === null ? [] : [...(n0 === null ? [[g - 0.75 * H, corner, 'morning']] : []), [g - 0.05 * H, title, 'noon'], [x === null ? g + gallery.offsetHeight - H : x - H, title, 'noon']]),
      ...(x === null ? [] : [[x, xpPos, 'after'], [xEnd, xpPos, 'late']]),
      [pc - 0.62 * H, round, 'dusk'],
      // 手机上人物会先滚出屏幕：太阳换到画面下方，等着升起来铺满
      ...(desk ? [[end - 0.85 * H, round, 'dusk']] : [[pc + 0.4 * H, round, 'dusk'], [pc + 0.4 * H + 1, at(0.5, 1.4, 0.3), 'dusk'], [end - 0.95 * H, at(0.5, 1.4, 0.3), 'dusk']]),
      [end - 0.1 * H, () => [W / 2, H * 0.6, Math.hypot(W, H)], 'dusk'],
    ].map(([s, pos, sky]) => ({ s, pos, sky }));
    for (let i = 1; i < stops.length; i++) stops[i].s = Math.max(stops[i].s, stops[i - 1].s + 1);
    xpLine.setAttribute('d', curve(0.92));
    nodes.forEach((n, i) => {
      const [nx, ny] = onArc(nodes.length > 1 ? i / (nodes.length - 1) : 1);
      n.style.left = nx + 'px';
      n.style.top = ny + 'px';
    });
    draw();
  }

  function drawGallery() {
    if (!desk || gallery.hidden) return photos.forEach((p) => (p.style.transform = ''));
    const p = (scrollY - absTop(gallery)) / Math.max(1, gallery.offsetHeight - H);
    const n = photos.length;
    photos.forEach((el, i) => {
      const from = -0.08 + (i / Math.max(1, n)) * 0.72, span = [0.42, 0.36, 0.5, 0.52, 0.38, 0.4][i % 6];
      const q = clamp((p - from) / span, -0.2, 1.2);
      el.style.transform = `translate3d(0, ${lerp(1.04 * H, -el.offsetHeight - 40, q).toFixed(1)}px, 0)`;
    });
  }

  function drawInsights() {
    if (ins.hidden) return;
    const n = insLists[0].length;
    insT = clamp((scrollY - absTop(ins)) / Math.max(1, ins.offsetHeight - H));
    const a = Math.round(insT * (n - 1));
    if (a === insActive) return;
    insActive = a;
    insLists.forEach((l) => l.forEach((e, i) => e.classList.toggle('on', i === a)));
  }

  function drawXp() {
    if (xp.hidden) return;
    const n = entries.length;
    const raw = clamp((scrollY - absTop(xp)) / Math.max(1, xp.offsetHeight - H)) * (n - 1);
    const seg = Math.min(Math.floor(raw), Math.max(0, n - 2));
    xpT = n > 1 ? (seg + smooth((raw - seg - 0.2) / 0.6)) / (n - 1) : 1;
    xpDone.setAttribute('d', curve(0.08 + 0.72 * xpT));
    const a = Math.round(xpT * (n - 1));
    if (a === active) return;
    active = a;
    entries.forEach((e, i) => e.classList.toggle('on', i === a));
    nodes.forEach((e, i) => (e.classList.toggle('on', i === a), e.classList.toggle('past', i < a)));
  }

  function draw() {
    if (!stops.length || scrollY < stops[0].s - H) return;
    drawInsights();
    drawGallery();
    drawXp();
    let i = 0;
    while (i < stops.length - 2 && scrollY >= stops[i + 1].s) i++;
    const a = stops[i], b = stops[i + 1];
    const k = smooth((scrollY - a.s) / (b.s - a.s));
    const pa = a.pos(), pb = b.pos();
    const off = stage.getBoundingClientRect().top;
    sun.style.clipPath = `circle(${lerp(pa[2], pb[2], k).toFixed(1)}px at ${lerp(pa[0], pb[0], k).toFixed(1)}px ${(lerp(pa[1], pb[1], k) - off + H).toFixed(1)}px)`;
    const sky = SKY[root.dataset.theme === 'dark' ? 'dark' : 'light'], ca = sky[a.sky], cb = sky[b.sky];
    stage.style.background = `linear-gradient(${mixc(ca[0], cb[0], k)}, ${mixc(ca[1], cb[1], k)})`;
  }

  // 点年份、点认知进度条，跳到那一段
  const jump = (list, sec) =>
    list.forEach((el, i) =>
      el.addEventListener('click', () => {
        const y = absTop(sec) + (i / Math.max(1, list.length - 1)) * (sec.offsetHeight - innerHeight);
        window.lenisScrollTo ? window.lenisScrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });
      })
    );
  jump(nodes, xp);
  jump(insLists[2], ins);

  addEventListener('scroll', draw, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  new MutationObserver(draw).observe(root, { attributeFilter: ['data-theme'] });
  measure();
};

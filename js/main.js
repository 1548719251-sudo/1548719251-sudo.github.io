(() => {
  'use strict';

  const S = window.SITE;
  const P = S.profile;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const colors = (p) => `--c1:${p.color[0]};--c2:${p.color[1]}`;
  const pad2 = (n) => String(n).padStart(2, '0');

  // 开源库（CDN）加载成功才启用高级动效，否则退回普通滚动，内容不受影响
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const motion = !!(gsap && ST) && !reduceMotion;
  const directWork = !S.stats.length && !(S.clients || []).length;
  root.classList.toggle('direct-work', directWork);
  root.classList.add(motion ? 'js-motion' : 'no-motion');
  if (motion) gsap.registerPlugin(ST);

  const ICON = {
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
    hash: '<svg viewBox="0 0 24 24"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    play: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8"/></svg>',
    building: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/></svg>',
    camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  };

  /* ===========================================================
   * 平滑滚动（Lenis）
   * =========================================================== */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    if (motion) {
      lenis.on('scroll', ST.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => (lenis.raf(t), requestAnimationFrame(raf));
      requestAnimationFrame(raf);
    }
  }
  function lockScroll(on) {
    document.body.classList.toggle('locked', on);
    if (lenis) on ? lenis.stop() : lenis.start();
  }
  function scrollToSection(hash) {
    const el = hash === '#top' ? 0 : hash === '#contact' ? document.documentElement.scrollHeight - innerHeight : $(hash);
    if (lenis) return lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    const top = typeof el === 'number' ? el : el.getBoundingClientRect().top + scrollY;
    scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* ===========================================================
   * 示意界面：没有截图时，用项目信息生成屏幕
   * =========================================================== */
  const statusBar = '<div class="fs-sb"><b>9:41</b><span></span></div>';
  const tabBar = '<div class="fs-tabbar"><i></i><i></i><i></i><i></i></div>';
  function phoneScreen(p, v) {
    if (v === 0)
      return `<div class="fs fs-p fs-splash" style="${colors(p)}">${statusBar}<div class="fs-app-icon"><b>${esc([...p.title][0])}</b></div><strong>${esc(p.title.split('·')[0].trim())}</strong><p>${esc(p.subtitle)}</p><em class="fs-home"></em></div>`;
    if (v === 1)
      return `<div class="fs fs-p fs-gray" style="${colors(p)}">${statusBar}<div class="fs-lt">亮点</div><ul class="fs-group">${(p.highlights || []).slice(0, 4).map((h) => `<li><i>✓</i><span>${esc(h)}</span></li>`).join('')}</ul>${tabBar}</div>`;
    return `<div class="fs fs-p fs-gray" style="${colors(p)}">${statusBar}<div class="fs-lt">成效</div><div class="fs-metrics">${(p.metrics || []).slice(0, 3).map((m) => `<div class="fs-metric"><strong>${esc(m.value)}</strong><span>${esc(m.label)}</span></div>`).join('')}</div>${tabBar}</div>`;
  }
  function browserScreen(p, v) {
    const nav = `<div class="fs-wnav"><b><i></i>${esc(p.client)}</b><span>产品</span><span>方案</span><span>关于</span><em>联系我们</em></div>`;
    if (v === 0)
      return `<div class="fs fs-w" style="${colors(p)}">${nav}<div class="fs-wglow"></div><div class="fs-whero"><small>${esc(p.client)}</small><strong>${esc(p.subtitle)}</strong><em>了解更多</em></div></div>`;
    if (v === 1)
      return `<div class="fs fs-w" style="${colors(p)}">${nav}<div class="fs-wsec"><strong>我们做了什么</strong><div class="fs-wcards">${(p.highlights || []).slice(0, 3).map((h) => `<div class="fs-wcard"><i></i><span>${esc(h)}</span></div>`).join('')}</div></div></div>`;
    return `<div class="fs fs-w" style="${colors(p)}">${nav}<div class="fs-wsec"><strong>成效</strong><div class="fs-wnums">${(p.metrics || []).slice(0, 3).map((m) => `<div><strong>${esc(m.value)}</strong><span>${esc(m.label)}</span></div>`).join('')}</div></div></div>`;
  }
  const screenVariants = p => [0, ...(p.highlights?.length ? [1] : []), ...(p.metrics?.length ? [2] : [])];
  const screenCount = (p) => (p.screens && p.screens.length) || screenVariants(p).length;
  function screen(p, i) {
    const img = p.screens && p.screens[i];
    if (img) return `<img src="${esc(img)}" alt="${esc(p.title)} 截图 ${i + 1}" loading="lazy" draggable="false">`;
    const variants = screenVariants(p), variant = variants[i % variants.length];
    return p.device === 'phone' ? phoneScreen(p, variant) : browserScreen(p, variant);
  }
  const phone = (inner) => `<div class="phone"><div class="phone-screen">${inner}</div><span class="island"></span></div>`;
  const browser = (inner, url) =>
    `<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span class="browser-url">${esc(url || 'example.com')}</span></div><div class="browser-screen">${inner}</div></div>`;
  const device = (p, inner) => (p.device === 'phone' ? phone(inner) : browser(inner, p.url));

  // 没有照片时用插画顶上（js/art.js），说明中明确标识占位。
  const ART = window.ART || {};
  const photoPH = (ph) => `<div class="photo-ph" style="--ratio:${esc(ph.ratio || '4/3')}">${ART[ph.art] || ART.desk || ''}</div>`;
  const photoInner = (ph, alt) =>
    ph.src ? `<img src="${esc(ph.src)}" alt="${esc(alt || ph.caption || '')}" loading="lazy" draggable="false">` : photoPH(ph);

  /* ===========================================================
   * 01 首屏
   * =========================================================== */
  document.title = `${P.name} · ${P.role}`;
  $('#navLogo').textContent = P.name;
  const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));
  const vid = (src, poster, cls = '', autoplay = true) =>
    `<video class="${cls}" src="${esc(src)}" ${poster ? `poster="${esc(poster)}"` : ''} muted loop playsinline preload="metadata" ${reduceMotion || !autoplay ? '' : 'autoplay'}></video>`;
  const titleLines = String(P.heroTitle || '把好奇，\n做成作品。').split('\n').filter(Boolean);
  $('#coverName').textContent = P.name;
  $('#coverName').style.fontFamily = [...P.name].every(c => '李文凯'.includes(c))
    ? '"Portfolio Signature", "Kaiti SC", KaiTi, cursive'
    : '"Portfolio Brush", "Kaiti SC", KaiTi, cursive';
  $('#coverName').style.setProperty('--name-fit', Math.min(1, 3 / Math.max(1, [...P.name].length)));
  $('#coverLine').innerHTML = titleLines.map(line => `<span>${esc(line)}</span>`).join('');
  $('#coverFoot').style.setProperty('--title-scale', Math.min(1, 6 / Math.max(...titleLines.map(s => [...s].length), 1)));
  $('#coverSub').textContent = P.heroIntro || `我是${P.name}，在设计与开发中，把想法一步步变成真实可用的作品。`;
  $('#heroIndex').textContent = 'PORTFOLIO';
  const exampleMode = new URLSearchParams(location.search).get('showcase') === 'examples';
  const stageEntries = window.ShowcaseModel.select(exampleMode ? window.SHOWCASE_EXAMPLES : S.projects);
  const showcase = window.mountShowcase?.($('#heroSpace'), stageEntries, {
    reduceMotion,
    onOpen: entry => entry.example
      ? openLightbox([{ src: entry.poster || entry.src, caption: `${entry.title} · 排版示意，非个人项目` }], 0)
      : openProject(entry.id),
  });
  const wallEl = $('#wall');
  const desktopWall = matchMedia('(min-width:861px)');
  let wallCols = [];
  // 当前作品始终在中央列，首屏的同一个媒体元素直接成为这一格。
  function buildWall(activeIndex = 0) {
    const count = window.CoverMotion.columnsFor(innerWidth), middle = Math.floor(count / 2);
    wallEl.style.setProperty('--wall-columns', count);
    const col = entry => {
      const p = entry.project, phoneLike = entry.ratio < .86;
      const imgs = (p.heroPoster ? [p.heroPoster] : [...(p.screens || []), p.cover]).filter(Boolean);
      const tile = i => imgs.length
        ? `<div class="wall-tile${phoneLike ? ' is-phone' : ''}" style="aspect-ratio:${entry.ratio}"><img src="${esc(imgs[i % imgs.length])}" alt=""></div>`
        : `<div class="wall-tile">${browserScreen(p, 0)}</div>`;
      return `<div class="wall-col" data-project="${esc(entry.id)}">${Array.from({ length: phoneLike ? 5 : 11 }, (_, i) => tile(i)).join('')}</div>`;
    };
    wallEl.innerHTML = stageEntries.length ? Array.from({ length: count }, (_, i) => col(stageEntries[(activeIndex + i - middle + stageEntries.length * count) % stageEntries.length])).join('') : '';
    wallCols = $$('.wall-col', wallEl);
  }
  buildWall(showcase?.active || 0);
  showcase?.connectWall?.(wallEl, buildWall);
  desktopWall.addEventListener('change', () => { buildWall(showcase?.active || 0); showcase?.refresh?.(); drawCover(); });
  const stmt = $('#statement');
  stmt.innerHTML = (P.statement || P.intro).split(/\n\s*\n/).map(paragraph =>
    `<span class="statement-paragraph">${[...paragraph].map(c => c === '\n' ? '<br class="statement-break">' : `<span class="ch">${esc(c)}</span>`).join('')}</span>`
  ).join('');
  const chars = $$('.ch', stmt);
  const cover = { p: 0 };
  const coverZoom = () => clamp(cover.p / window.CoverMotion.end);
  const coverFoot = $('#coverFoot');
  $('#coverBg').innerHTML = P.heroVideo ? vid(P.heroVideo, P.heroPoster, 'scene-bg') : '<canvas class="scene-bg"></canvas>';
  if (!P.heroVideo) window.mountLight?.($('#coverBg canvas'), { seed: 20, still: reduceMotion, gain: () => 1 - smooth(.12, .6, coverZoom()) });
  const veil = $('#coverVeil'), stmtBox = $('.statement');
  const heroAtmosphere = $('#heroAtmosphere'), heroBaseline = $('#heroBaseline');
  function drawCover() {
    const { p } = cover;
    const phase = window.CoverMotion.at(p);
    const depart = phase.depart;
    coverFoot.style.opacity = 1 - depart;
    coverFoot.style.transform = `translate3d(0,${-24 * depart}px,0)`;
    coverFoot.style.visibility = p < .13 ? '' : 'hidden';
    coverFoot.inert = p >= .07;
    showcase?.setProgress(p);
    heroBaseline.style.opacity = 1 - depart;
    heroBaseline.style.visibility = p < .13 ? '' : 'hidden';
    heroAtmosphere.style.opacity = phase.atmosphere;
    wallEl.style.opacity = phase.wallOpacity;
    wallEl.style.transform = `rotate(${phase.wallAngle}deg) scale(${phase.wallScale})`;
    wallCols.forEach(c => (c.style.transform = `translateY(${Number(c.dataset.wallAlign || 0) + Number(c.dataset.wallDirection || -1) * p * Number(c.dataset.sceneHeight || innerHeight) * .34}px)`));
    veil.style.opacity = phase.veilOpacity;
    stmtBox.style.opacity = smooth(.35, .48, p) * (1 - smooth(directWork ? 1 : .92, directWork ? 1.2 : 1, p));
    $('#sceneDissolve').style.opacity = directWork ? smooth(.78, 1, p) : 0;
    stmtBox.style.transform = directWork ? `translateY(${7 * (1 - smooth(.32, 1, p))}vh)` : `translateY(${-8 * smooth(.9, 1, p)}vh)`;
    const n = Math.round(clamp((p - .40) / .32) * chars.length);
    chars.forEach((c, i) => c.classList.toggle('on', i < n));
  }
  drawCover();
  if (!motion) stmtBox.style.cssText = '';

  $('#statsBlock').hidden = !S.stats.length;
  $('#stats').innerHTML = S.stats
    .map((s) => `<div class="reveal"><dt><span data-count="${s.value}">0</span><small>${esc(s.suffix)}</small></dt><dd>${esc(s.label)}</dd></div>`)
    .join('');
  function countUp(el) {
    const to = +el.dataset.count;
    if (reduceMotion) return (el.textContent = to);
    const t0 = performance.now();
    const tick = (t) => {
      const k = clamp((t - t0) / 1800);
      el.textContent = Math.round(to * (1 - Math.pow(2, -10 * k)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ===========================================================
   * 03 合作客户
   * =========================================================== */
  const clients = S.clients || [];
  $('#clientsBlock').hidden = !clients.length;
  const track = `<div class="marquee-track">${clients.map((c) => `<span>${esc(c)}</span>`).join('')}</div>`;
  $('#clients').innerHTML = track + track.replace('class="marquee-track"', 'class="marquee-track" aria-hidden="true"');

  /* ===========================================================
   * 04 精选案例
   * =========================================================== */
  const editorial = p => p.caseLayout === 'editorial';
  function caseMedia(p) {
    if (editorial(p)) {
      const front = p.video ? vid(p.video, p.heroPoster || p.cover, 'case-video case-editorial-front', false)
        : `<img class="case-cover case-editorial-front" src="${esc(p.heroPoster || p.cover)}" alt="${esc(p.title)}" loading="lazy">`;
      return `<div class="case-media case-editorial-media${p.heroBackend ? ' has-companion' : ''}" style="${colors(p)}">${p.heroBackend ? `<img class="case-editorial-back" src="${esc(p.heroBackend)}" alt="${esc(p.title)} 管理端" loading="lazy">` : ''}${front}</div>`;
    }
    return `<div class="case-media${p.video ? ' has-video' : p.cover ? ` has-image${p.device === 'phone' ? ' is-phone' : ''}` : ''}" style="${colors(p)}">${p.video ? vid(p.video, p.cover, 'case-video', false) : p.cover ? `<img class="case-cover" src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy">` : device(p, screen(p, 0))}</div>`;
  }
  const casesEl = $('#cases');
  casesEl.innerHTML = S.projects
    .map(
      (p, i) => `
    <article class="case${editorial(p) ? ' case-editorial' : ''}" data-id="${esc(p.id)}" data-cursor="查看案例" tabindex="0" role="button" aria-label="查看案例：${esc(p.title)}">
      <div class="case-body">
        <div class="case-top">
          <span class="case-client">${esc(p.client)}</span>
          <span class="case-idx">${p.year ? `${esc(p.year)} — ` : ''}${pad2(i + 1)} / ${pad2(S.projects.length)}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        ${editorial(p) ? `<p class="case-deck">${esc(p.subtitle)}</p><span class="case-open"><span>查看完整案例</span>${ICON.arrow}</span>` : `<dl class="case-story">${[['起点', p.problem], ['过程', p.approach], ['收获', p.change]].filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`}
        ${p.metrics && p.metrics.length ? `<div class="case-results">${p.metrics.slice(0, 3).map((m) => `<div><strong>${esc(m.value)}</strong><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''}
      </div>
      ${caseMedia(p)}
      <span class="case-dim" aria-hidden="true"></span>
    </article>`
    )
    .join('');
  // 素材本身决定横竖比例；替换后台视频后无需再选择设备或比例。
  const caseVideos = $$('.case-video', casesEl), visibleVideos = new Set();
  let videoLayoutFrame = 0;
  $$('.case-cover', casesEl).forEach(image => {
    const measureImage = () => {
      if (!image.naturalWidth || !image.naturalHeight) return;
      image.parentElement.style.setProperty('--video-ratio', `${image.naturalWidth} / ${image.naturalHeight}`);
      cancelAnimationFrame(videoLayoutFrame);
      videoLayoutFrame = requestAnimationFrame(() => { if (motion) ST.refresh(); });
    };
    image.addEventListener('load', measureImage);
    if (image.complete) measureImage();
  });
  caseVideos.forEach(video => {
    const measureVideo = () => {
      if (!video.videoWidth || !video.videoHeight) return;
      video.parentElement.style.setProperty('--video-ratio', `${video.videoWidth} / ${video.videoHeight}`);
      cancelAnimationFrame(videoLayoutFrame);
      videoLayoutFrame = requestAnimationFrame(() => { if (motion) ST.refresh(); });
    };
    video.addEventListener('loadedmetadata', measureVideo);
    if (video.readyState >= 1) measureVideo();
  });
  function syncCasePlayback() {
    const paused = reduceMotion || document.hidden || $('#sheet').classList.contains('open');
    caseVideos.forEach(video => {
      let visible = !paused && visibleVideos.has(video);
      if (visible) {
        const box = video.getBoundingClientRect();
        const next = video.closest('.case').nextElementSibling;
        const bottom = Math.min(innerHeight, box.bottom, next ? next.getBoundingClientRect().top : innerHeight);
        visible = bottom > Math.max(0, box.top);
      }
      if (visible) {
        if (video.paused) video.play().catch(() => {});
      } else video.pause();
    });
  }
  const videoObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? visibleVideos.add(entry.target) : visibleVideos.delete(entry.target));
    syncCasePlayback();
  }, { threshold: 0 });
  caseVideos.forEach(video => videoObserver.observe(video));
  document.addEventListener('visibilitychange', syncCasePlayback);
  casesEl.addEventListener('click', (e) => {
    const c = e.target.closest('.case');
    if (c) openProject(c.dataset.id);
  });
  casesEl.addEventListener('keydown', (e) => {
    const c = e.target.closest('.case');
    if (c && (e.key === 'Enter' || e.key === ' ')) (e.preventDefault(), openProject(c.dataset.id));
  });

  /* ===========================================================
   * 认知：很多人以为 → 我的看法 → 项目里的例子
   * =========================================================== */
  const insights = S.insights || [];
  const byId = (id) => S.projects.find((p) => p.id === id);
  if (!insights.length) $('#insights').hidden = true;
  $('#insList').innerHTML = insights
    .map(
      (x) => `
    <li class="ins">
      <p class="ins-label">很多人以为</p>
      <p class="ins-common"><span>${esc(x.common)}</span></p>
      <h3>${esc(x.mine)}</h3>
      <p class="ins-why">${esc(x.why)}</p>
      ${byId(x.project) ? `<button class="ins-link" data-project="${esc(x.project)}">看这个项目${ICON.arrow}</button>` : ''}
    </li>`
    )
    .join('');
  $('#insArt').innerHTML = insights
    .map((x) => {
      const p = byId(x.project);
      return `<div class="ins-pic">${p ? (p.cover ? `<img src="${esc(p.cover)}" alt="">` : device(p, screen(p, p.device === 'phone' && !(p.screens || []).length ? 1 : 0))) : ''}</div>`;
    })
    .join('');
  $('#insNav').innerHTML = insights.map((x, i) => `<button aria-label="第 ${i + 1} 条：${esc(x.mine)}"></button>`).join('');
  $('#insList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-project]');
    if (b) openProject(b.dataset.project);
  });
  root.style.setProperty('--insights', insights.length);

  /* ===========================================================
   * 05 工作现场
   * =========================================================== */
  const gallery = S.gallery || [];
  const wall = $('#photoWall');
  wall.innerHTML = gallery
    .map(
      (ph, i) => `
    <button class="photo" data-photo="${i}" data-cursor="放大" aria-label="查看照片：${esc(ph.caption)}">
      <div class="photo-frame">${photoInner(ph)}</div>
      <figcaption>${esc(ph.caption || '')}</figcaption>
    </button>`
    )
    .join('');
  if (!gallery.length) $('#gallery').hidden = true;
  root.style.setProperty('--shots', gallery.length);
  wall.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (b && !wall.dataset.dragged) openLightbox(gallery, +b.dataset.photo);
  });

  /* ===========================================================
   * 06 经历
   * =========================================================== */
  // data.js 里最新的写在最前；弧线从最早走到现在，所以倒过来
  const years = [...S.experience].reverse().sort((a, b) => parseInt(a.period) - parseInt(b.period));
  $('#experience').hidden = !years.length;
  const keepDot = (t) => esc(t).replace(/ · /g, '&nbsp;· '); // 换行时「·」不落在行首
  $('#xpList').innerHTML = years
    .map(
      (x) => `
    <li class="xp-entry">
      <p class="xp-period">${esc(x.period)}</p>
      <div><h3>${keepDot(x.title)}</h3><p class="xp-org">${esc(x.org)}</p></div>
      <div><p class="xp-desc">${esc(x.description)}</p>${x.learned ? `<p class="xp-learned"><span>明白了</span>${esc(x.learned)}</p>` : ''}</div>
    </li>`
    )
    .join('');
  $('#xpNodes').innerHTML = years
    .map((x, i) => `<button class="xp-node" aria-label="${esc(x.period)} ${esc(x.title)}"><span>${i === years.length - 1 && /至今/.test(x.period) ? '现在' : esc(x.period.split('—')[0].trim())}</span></button>`)
    .join('');
  root.style.setProperty('--years', years.length);

  /* ===========================================================
   * 07 关于
   * =========================================================== */
  const me = { src: P.photo, caption: P.photo ? P.name : '人物插画 · 待补充个人照片', ratio: '1/1', art: 'portrait' };
  $('#aboutBody').innerHTML = `
    <button class="about-portrait${P.photo ? ' has-photo' : ''}" data-cursor="放大" aria-label="查看照片">
      ${P.photo ? `<img src="${esc(P.photo)}" alt="${esc(P.name)}" draggable="false">` : ART.portrait || ''}
    </button>
    <div>
      <h2 class="sec-title reveal">作品之外，<br>也想介绍一下自己。</h2>
      <p class="about-intro reveal">${esc(P.intro)}</p>
      <dl class="facts reveal">
        ${S.now.length ? `<div class="fact"><dt>现在在做</dt><dd><ul class="now-list">${S.now.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></dd></div>` : ''}
        <div class="fact"><dt>${esc(P.location || '当地')}时间</dt><dd><span class="clock" id="clock"></span></dd></div>
        ${S.achievements.length ? `<div class="fact"><dt>荣誉与分享</dt><dd><ul class="award-list">${S.achievements.map((a) => `<li><span>${esc(a.year)}</span>${esc(a.text)}</li>`).join('')}</ul></dd></div>` : ''}
      </dl>
    </div>`;
  $('.about-portrait').addEventListener('click', () => openLightbox([me], 0));

  const fmt = new Intl.DateTimeFormat('zh-CN', { timeZone: P.timezone, hour: '2-digit', minute: '2-digit', hour12: false });
  const tickClock = () => {
    const [h, m] = fmt.format(new Date()).split(':');
    $('#clock').innerHTML = `${h}<i>:</i>${m}`;
    $('#footerPlace').textContent = `${P.location ? P.location + ' · ' : ''}${h}:${m}`;
  };
  tickClock();
  setInterval(tickClock, 10000);

  /* ===========================================================
   * 08 联系 + 页脚
   * =========================================================== */
  const hasWechat = !!((P.wechat && P.wechat !== 'your-wechat') || P.wechatQR);
  const hasEmail = !!(P.email && !P.email.endsWith('@example.com'));
  $('#copyWechat').innerHTML = hasWechat ? `${P.wechatQR ? `<img src="${esc(P.wechatQR)}" alt="微信二维码">` : ''}加我微信<span>${esc(P.wechat)}</span>${ICON.copy}` : '联系方式待补充';
  $('#copyWechat').disabled = !hasWechat;
  $('#copyWechat').classList.toggle('has-qr', !!P.wechatQR);
  window.mountPile?.($('#pile'), { still: !motion });
  $('#copyEmail').innerHTML = `<span>${esc(P.email)}</span>${ICON.copy}`;
  $('#copyEmail').hidden = !hasEmail;
  $('#socials').innerHTML = P.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}${ICON.ext}</a>`).join('');
  $('#footerCopy').textContent = `© ${new Date().getFullYear()} ${P.name}`;

  /* ===========================================================
   * 灯箱
   * =========================================================== */
  const lb = $('#lightbox');
  let lbList = [], lbIdx = 0, lbFocus = null;
  function lbRender() {
    const ph = lbList[lbIdx];
    const m = $('#lbMedia');
    m.innerHTML = photoInner(ph);
    $('#lbCaption').innerHTML = `${esc(ph.caption || '')}<span>${lbIdx + 1} / ${lbList.length}</span>`;
    $$('.lb-arrow', lb).forEach((b) => (b.hidden = lbList.length < 2));
    m.style.animation = 'none';
    void m.offsetWidth;
    m.style.animation = '';
  }
  function openLightbox(list, i) {
    lbList = list;
    lbIdx = i;
    lbFocus = document.activeElement;
    lbRender();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    lockScroll(true);
    setTimeout(() => $('.lb-close', lb).focus({ preventScroll: true }), 30);
  }
  function closeLightbox() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    if (!sheet.classList.contains('open')) lockScroll(false);
    lbFocus?.focus({ preventScroll: true });
  }
  const lbStep = (d) => ((lbIdx = (lbIdx + d + lbList.length) % lbList.length), lbRender());
  lb.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]');
    if (b) return b.dataset.lb === 'close' ? closeLightbox() : lbStep(+b.dataset.lb);
    if (!e.target.closest('.lb-media')) closeLightbox();
  });
  let swipeX = null;
  lb.addEventListener('pointerdown', (e) => (swipeX = e.clientX));
  lb.addEventListener('pointerup', (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 50 && lbList.length > 1) lbStep(dx < 0 ? 1 : -1);
  });

  /* ===========================================================
   * 项目详情
   * =========================================================== */
  const sheet = $('#sheet');
  const sheetBody = $('#sheetBody');
  let pushed = false, lastFocus = null;

  function sheetHTML(p) {
    const next = S.projects[(S.projects.indexOf(p) + 1) % S.projects.length];
    const demos = (p.videos || []).filter(v => v.src);
    const demo = demos[0] || {src:p.video, poster:p.cover, label:p.title};
    const hasVideo = !!demo.src;
    const n = screenCount(p);
    const slides = `<div class="slides">${Array.from({ length: n }, (_, i) => `<div class="slide">${screen(p, i)}</div>`).join('')}</div>`;
    const actions = [
      p.demoUrl ? `<button class="btn btn-primary" data-demo-launch aria-expanded="false">${ICON.play} 交互预览</button>` : '',
      ...(p.links || []).map((l) => `<a class="btn btn-primary" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${ICON.ext}</a>`),
      p.liveUrl && p.device === 'browser' ? `<button class="btn btn-secondary" data-live>${ICON.play} 在线预览</button>` : '',
    ].join('');
    const qr = p.qrcode ? `<div class="sd-qr"><img src="${esc(p.qrcode)}" alt="小程序码"><div><strong>扫码体验</strong>打开微信扫一扫</div></div>` : '';
    const photos = (p.photos || []).map((ph) => (typeof ph === 'string' ? { src: ph } : ph));
    const facts = [['项目背景', p.client], ['我的部分', p.role], ['时间', p.year]].filter((f) => f[1]);
    return `
      <div class="sd-head">
        <p class="label">${[p.client, p.year].filter(Boolean).map(esc).join(' · ')}</p>
        <h2 id="sheetTitle">${esc(p.title)}</h2>
        <p>${esc(p.subtitle)}</p>
        ${actions ? `<div class="sd-actions">${actions}</div>` : ''}
      </div>
      ${p.demoUrl ? `<section class="sd-embed" data-demo-embed hidden aria-label="${esc(p.title)} 交互体验"><div class="sd-embed-bar"><span>亲手体验这个作品</span><a href="${esc(p.demoUrl)}" target="_blank" rel="noopener">单独打开 ${ICON.ext}</a></div><div class="sd-embed-screen"></div><p class="live-note">这是固定内容的作品演示，体验中的操作不会提交到真实服务。</p></section>` : ''}
      ${demos.length > 1 ? `<div class="sd-demo-tabs" role="group" aria-label="切换项目演示">${demos.map((v,i) => `<button class="sd-demo-button" data-demo="${i}" aria-pressed="${i === 0}"><small>${pad2(i + 1)}</small><span>${esc(v.label)}</span></button>`).join('')}</div>` : ''}
      <div class="sd-stage${hasVideo ? ' has-video' : ''}${demos.length > 1 ? ' has-demos' : ''}" style="${colors(p)}">
        <div class="sd-row">${hasVideo ? `<video class="sd-video" src="${esc(demo.src)}" ${demo.poster ? `poster="${esc(demo.poster)}"` : ''} controls playsinline preload="metadata" aria-label="${esc(demo.label)} 演示视频"></video>` : p.cover && !(p.screens || []).length ? (editorial(p) ? `<button class="sd-cover-view" data-cover-view aria-label="放大查看${esc(p.title)}"><img src="${esc(p.cover)}" alt="${esc(p.title)} 界面"><span>查看大图 ${ICON.ext}</span></button>` : `<img src="${esc(p.cover)}" alt="" style="border-radius:16px;max-height:70vh">`) : device(p, slides)}${qr}</div>
        ${!hasVideo && n > 1 && !(p.cover && !(p.screens || []).length) ? `<div class="sd-nav"><button class="sd-arrow" data-dir="-1" aria-label="上一张">${ICON.left}</button><div class="dots">${Array.from({ length: n }, (_, i) => `<button aria-label="第 ${i + 1} 张" class="${i ? '' : 'on'}"></button>`).join('')}</div><button class="sd-arrow" data-dir="1" aria-label="下一张">${ICON.right}</button></div>` : ''}
      </div>
      ${demos.length ? `<p class="sd-demo-caption" role="status" aria-live="polite">${esc(demo.caption || demo.label)}</p>` : ''}
      <div class="sd-body">
        <div class="sd-story">
          ${p.problem ? `<section><h3>${editorial(p) ? '项目背景' : '为什么想做这个作品'}</h3><p class="sd-desc">${esc(p.problem)}</p></section>` : ''}
          ${p.approach ? `<section><h3>${editorial(p) ? '设计与实现' : '我怎么想、怎么做'}</h3><p class="sd-desc">${esc(p.approach)}</p>${p.highlights && p.highlights.length ? `<ul class="sd-hl">${p.highlights.map((h) => `<li>${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul>` : ''}</section>` : ''}
          ${p.change ? `<section><h3>${editorial(p) ? '交付与思考' : '做出了什么，学到了什么'}</h3><p class="sd-desc">${esc(p.change)}</p></section>` : ''}
        </div>
        <dl class="sd-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </div>
      ${p.metrics && p.metrics.length ? `<div class="sd-metrics">${p.metrics.map((m) => `<div><strong>${esc(m.value)}</strong><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''}
      ${photos.length ? `<h3 class="sd-sec">${editorial(p) ? '界面与细节' : '过程记录'}</h3><div class="sd-photos">${photos.map((ph, i) => `<button class="photo" data-sd-photo="${i}"><div class="photo-frame" style="--photo-ratio:${esc(ph.ratio || '16/9')}">${photoInner(ph)}</div>${editorial(p) && ph.caption ? `<span class="sd-photo-caption">${esc(ph.caption)} ${ICON.ext}</span>` : ''}</button>`).join('')}</div>` : ''}
      <button class="sd-next" data-next="${esc(next.id)}">
        <div><small>下一个案例</small><strong>${esc(next.title)}</strong></div>
        <span class="work-go">${ICON.arrow}</span>
      </button>`;
  }

  function bindSheet(p) {
    const coverView = $('[data-cover-view]', sheetBody);
    if (coverView) coverView.addEventListener('click', () => openLightbox([{src:p.cover, caption:`${p.title} · 界面全图`}], 0));
    const launch = $('[data-demo-launch]', sheetBody);
    if (launch) launch.addEventListener('click', () => {
      const embed = $('[data-demo-embed]', sheetBody);
      const opening = embed.hidden;
      $$('video', sheetBody).forEach(video => video.pause());
      $$('.sd-stage,.sd-demo-tabs,.sd-demo-caption', sheetBody).forEach(el => el.hidden = opening);
      embed.hidden = !opening;
      launch.setAttribute('aria-expanded', String(opening));
      launch.innerHTML = `${ICON.play} ${opening ? (p.video || p.videos?.length ? '返回录屏' : '返回图片') : '交互预览'}`;
      const screen = $('.sd-embed-screen', embed);
      screen.replaceChildren();
      if (opening) {
        const frame = document.createElement('iframe');
        frame.src = p.demoUrl;
        frame.title = `${p.title} 交互演示`;
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
        frame.referrerPolicy = 'no-referrer';
        screen.appendChild(frame);
      }
    });
    const demos = (p.videos || []).filter(v => v.src);
    const demoButtons = $$('[data-demo]', sheetBody);
    demoButtons.forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const demo = demos[+button.dataset.demo];
      const video = $('.sd-video', sheetBody);
      const wasPlaying = !video.paused;
      video.pause();
      video.src = demo.src;
      if (demo.poster) video.poster = demo.poster;
      else video.removeAttribute('poster');
      video.setAttribute('aria-label', `${demo.label} 演示视频`);
      video.load();
      demoButtons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      $('.sd-demo-caption', sheetBody).textContent = demo.caption || demo.label;
      if (wasPlaying && !reduceMotion) video.play().catch(() => {});
    }));
    const slides = $('.slides', sheetBody);
    if (slides) {
      const dots = $$('.dots button', sheetBody);
      const arrows = $$('.sd-arrow', sheetBody);
      const cur = () => Math.round(slides.scrollLeft / slides.clientWidth);
      const sync = () => {
        const i = cur();
        dots.forEach((d, j) => d.classList.toggle('on', i === j));
        if (arrows.length) (arrows[0].disabled = i === 0), (arrows[1].disabled = i === dots.length - 1);
      };
      const go = (i) => slides.scrollTo({ left: i * slides.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
      slides.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
      dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
      arrows.forEach((a) => a.addEventListener('click', () => go(cur() + +a.dataset.dir)));
      sync();
    }
    const live = $('[data-live]', sheetBody);
    if (live)
      live.addEventListener('click', () => {
        if (live.classList.contains('on')) {
          const top = sheetBody.scrollTop;
          sheetBody.innerHTML = sheetHTML(p);
          bindSheet(p);
          sheetBody.scrollTop = top;
          return;
        }
        live.classList.add('on');
        live.innerHTML = `${ICON.play} 返回截图`;
        $('.browser-screen', sheetBody).innerHTML = `<iframe src="${esc(p.liveUrl)}" title="${esc(p.title)} 在线预览" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
        const nav = $('.sd-nav', sheetBody);
        if (nav) nav.outerHTML = '<p class="live-note">正在实时加载网站。若显示空白，说明该网站不允许被嵌入，请点击「访问网站」。</p>';
      });
    const photos = (p.photos || []).map((ph) => (typeof ph === 'string' ? { src: ph } : ph));
    $$('[data-sd-photo]', sheetBody).forEach((b) => b.addEventListener('click', () => openLightbox(photos, +b.dataset.sdPhoto)));
    $('.sd-next', sheetBody).addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.next;
      history.replaceState(null, '', `#/work/${encodeURIComponent(id)}`);
      showSheet(id);
    });
  }
  function showSheet(id) {
    const p = S.projects.find((x) => x.id === id);
    if (!p) return hideSheet();
    if (!sheet.classList.contains('open')) lastFocus = document.activeElement;
    $$('video', sheetBody).forEach(video => video.pause());
    sheet.classList.toggle('editorial', editorial(p));
    sheetBody.innerHTML = sheetHTML(p);
    sheetBody.scrollTop = 0;
    bindSheet(p);
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    syncCasePlayback();
    lockScroll(true);
    cursorHide();
    setTimeout(() => $('.sheet-close', sheet).focus({ preventScroll: true }), 50);
  }
  function hideSheet() {
    if (!sheet.classList.contains('open')) return;
    $$('video', sheetBody).forEach(video => video.pause());
    $$('[data-demo-embed] iframe', sheetBody).forEach(frame => frame.remove());
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    syncCasePlayback();
    lockScroll(false);
    lastFocus?.focus({ preventScroll: true });
  }
  function openProject(id) {
    const hash = `#/work/${encodeURIComponent(id)}`;
    if (location.hash === hash) return showSheet(id);
    pushed = true;
    location.hash = hash.slice(1);
  }
  function closeProject() {
    if (pushed) (pushed = false), history.back();
    else history.replaceState(null, '', location.pathname + location.search), hideSheet();
  }
  function route() {
    const m = location.hash.match(/^#\/work\/(.+)$/);
    if (m) showSheet(decodeURIComponent(m[1]));
    else (pushed = false), hideSheet();
  }
  addEventListener('hashchange', route);
  sheet.addEventListener('click', (e) => e.target.closest('[data-close]') && closeProject());

  /* ===========================================================
   * ⌘K
   * =========================================================== */
  const cmdk = $('#cmdk'), input = $('#cmdkInput'), list = $('#cmdkList');
  let items = [], sel = 0;
  const commands = () => [
    ...S.projects.map((p) => ({
      group: '案例', title: p.title, hint: p.client,
      icon: `<span class="cmdk-ic sw" style="${colors(p)}"></span>`,
      keys: [p.client, p.subtitle, p.role, p.problem, p.approach, p.change].join(' '),
      run: () => openProject(p.id),
    })),
    ...[['精选案例', '#work'], ['我的思考', '#insights'], ['过程记录', '#gallery'], ['成长记录', '#experience'], ['关于我', '#about'], ['联系方式', '#contact']].filter(([, h]) => !$(h).hidden).map(([t, h]) => ({
      group: '跳转到', title: t, hint: '', icon: `<span class="cmdk-ic">${ICON.hash}</span>`, keys: '', run: () => scrollToSection(h),
    })),
    { group: '操作', title: root.dataset.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式', hint: '', icon: `<span class="cmdk-ic">${ICON.moon}</span>`, keys: '主题 深色 浅色 dark light', run: () => toggleTheme() },
    ...(hasWechat && P.wechat ? [{ group: '操作', title: '复制微信号', hint: P.wechat, icon: `<span class="cmdk-ic">${ICON.copy}</span>`, keys: '微信 wechat 联系', run: copyWechat }] : []),
    ...(hasEmail ? [{ group: '操作', title: '复制邮箱地址', hint: P.email, icon: `<span class="cmdk-ic">${ICON.copy}</span>`, keys: '邮箱 email 联系', run: copyEmail }] : []),
  ];
  function renderCmdk() {
    const q = input.value.trim().toLowerCase();
    items = commands().filter((c) => !q || q.split(/\s+/).every((w) => `${c.title} ${c.keys}`.toLowerCase().includes(w)));
    sel = clamp(sel, 0, Math.max(0, items.length - 1));
    if (!items.length) return (list.innerHTML = `<div class="cmdk-empty">没有找到「${esc(input.value)}」</div>`);
    let html = '', group = '';
    items.forEach((c, i) => {
      if (c.group !== group) html += `<div class="cmdk-group">${(group = c.group)}</div>`;
      html += `<button class="cmdk-item${i === sel ? ' sel' : ''}" data-i="${i}" role="option">${c.icon}<span class="cmdk-title">${esc(c.title)}</span><span class="cmdk-hint">${esc(c.hint)}</span></button>`;
    });
    list.innerHTML = html;
  }
  function setSel(i) {
    if (!items.length) return;
    sel = (i + items.length) % items.length;
    $$('.cmdk-item', list).forEach((el, j) => el.classList.toggle('sel', j === sel));
    $(`.cmdk-item[data-i="${sel}"]`, list)?.scrollIntoView({ block: 'nearest' });
  }
  function openCmdk() {
    input.value = '';
    sel = 0;
    renderCmdk();
    cmdk.classList.add('open');
    cmdk.setAttribute('aria-hidden', 'false');
    lockScroll(true);
    setTimeout(() => input.focus(), 30);
  }
  function closeCmdk() {
    cmdk.classList.remove('open');
    cmdk.setAttribute('aria-hidden', 'true');
    if (!sheet.classList.contains('open')) lockScroll(false);
    input.blur();
  }
  function runSel(i = sel) {
    const c = items[i];
    if (!c) return;
    closeCmdk();
    setTimeout(c.run, 120);
  }
  input.addEventListener('input', () => ((sel = 0), renderCmdk()));
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown') e.preventDefault(), setSel(sel + 1);
    else if (e.key === 'ArrowUp') e.preventDefault(), setSel(sel - 1);
    else if (e.key === 'Enter') e.preventDefault(), runSel();
  });
  list.addEventListener('mousemove', (e) => {
    const b = e.target.closest('.cmdk-item');
    if (b && +b.dataset.i !== sel) setSel(+b.dataset.i);
  });
  list.addEventListener('click', (e) => {
    const b = e.target.closest('.cmdk-item');
    if (b) runSel(+b.dataset.i);
  });
  cmdk.addEventListener('click', (e) => e.target.closest('[data-close]') && closeCmdk());
  $('#openCmdk').addEventListener('click', openCmdk);

  document.addEventListener('keydown', (e) => {
    const typing = /input|textarea/i.test(document.activeElement?.tagName || '');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdk.classList.contains('open') ? closeCmdk() : openCmdk();
    } else if (e.key === '/' && !typing && !cmdk.classList.contains('open')) {
      e.preventDefault();
      openCmdk();
    } else if (lb.classList.contains('open') && /^(Escape|ArrowLeft|ArrowRight)$/.test(e.key)) {
      if (e.key === 'Escape') closeLightbox();
      else if (lbList.length > 1) lbStep(e.key === 'ArrowLeft' ? -1 : 1);
    } else if (e.key === 'Escape') {
      if (cmdk.classList.contains('open')) closeCmdk();
      else if (sheet.classList.contains('open')) closeProject();
    } else if (sheet.classList.contains('open') && !typing && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const a = $(`.sd-arrow[data-dir="${e.key === 'ArrowLeft' ? -1 : 1}"]`, sheetBody);
      if (a && !a.disabled) a.click();
    }
  });

  /* ===========================================================
   * 主题、复制、跳转
   * =========================================================== */
  const themeBtn = $('#themeToggle');
  function toggleTheme(e) {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem('theme-v2', next); } catch (_) {}
    };
    if (!document.startViewTransition || reduceMotion) return apply();
    const r = themeBtn.getBoundingClientRect();
    const x = e?.clientX || r.left + r.width / 2;
    const y = e?.clientY || r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    );
  }
  themeBtn.addEventListener('click', toggleTheme);

  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(P.email);
      toast('邮箱已复制');
    } catch (_) {
      location.href = `mailto:${P.email}`;
    }
  }
  $('#copyEmail').addEventListener('click', copyEmail);
  async function copyWechat() {
    if (!P.wechat || P.wechat === 'your-wechat') {
      if (P.wechatQR) openLightbox([{src:P.wechatQR,caption:'微信二维码'}], 0);
      return;
    }
    try {
      await navigator.clipboard.writeText(P.wechat);
      toast('微信号已复制，去微信里添加');
    } catch (_) {
      toast(`微信号：${P.wechat}`);
    }
  }
  $('#copyWechat').addEventListener('click', copyWechat);
  $$('[data-scroll]').forEach((a) => a.addEventListener('click', (e) => (e.preventDefault(), scrollToSection(a.getAttribute('href')))));

  /* ===========================================================
   * 跟随光标 + 磁吸按钮
   * =========================================================== */
  const cursor = $('#cursor');
  const cursorLabel = $('span', cursor);
  let cx = -200, cy = -200, tx = -200, ty = -200;
  function cursorHide() { cursor.classList.remove('on'); }
  if (finePointer && !reduceMotion) {
    addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      const hit = e.target.closest('[data-cursor]');
      if (hit && !document.body.classList.contains('locked')) {
        cursorLabel.textContent = hit.dataset.cursor;
        cursor.classList.add('on');
      } else cursorHide();
    });
    document.addEventListener('pointerleave', cursorHide);
    (function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.setProperty('--cx', cx + 'px');
      cursor.style.setProperty('--cy', cy + 'px');
      requestAnimationFrame(loop);
    })();

    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  } else cursor.remove();

  /* ===========================================================
   * 出现动画 + 导航状态
   * =========================================================== */
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        $$('[data-count]', en.target).forEach(countUp);
        io.unobserve(en.target);
      }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  $$('.reveal').forEach((el) => io.observe(el));
  if (!motion) $$('.statement-text .ch').forEach((c) => c.classList.add('on'));

  const nav = $('#nav');
  const navLinks = $$('.nav-links a');
  navLinks.forEach(a => { a.hidden = !!$(a.getAttribute('href'))?.hidden; });
  const sections = ['work', 'insights', 'gallery', 'experience', 'about', 'contact'].map((id) => document.getElementById(id));
  let lastY = 0;
  function onScroll() {
    const y = scrollY;
    cursorHide();
    syncCasePlayback();
    nav.classList.toggle('scrolled', y > 10);
    nav.classList.toggle('on-cover', $('.prologue').getBoundingClientRect().bottom > innerHeight * 0.3);
    nav.classList.toggle('hide', y > lastY && y > 80 && !document.body.classList.contains('locked'));
    lastY = y;
    let cur = '';
    sections.forEach((el) => {
      if (!el.hidden && el.getBoundingClientRect().top < innerHeight * 0.45) cur = '#' + el.id;
    });
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === cur));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ===========================================================
   * 滚动驱动动效（GSAP ScrollTrigger）
   * =========================================================== */
  if (motion) {
    // 序幕：作品连续进入画面墙，再接观点；姓名不参与转场。
    // 无数据栏时，序幕解锁后继续跟随滚动退场，与案例标题入场重叠。
    const updateCover = (s) => {
      const track = $('#coverTrack').offsetHeight;
      cover.p = s.progress * (track + (directWork ? $('.scene').offsetHeight : 0)) / track;
      drawCover();
    };
    ST.create({
      trigger: '.prologue', start: 'top top',
      end: () => '+=' + ($('#coverTrack').offsetHeight + (directWork ? $('.scene').offsetHeight : 0)),
      invalidateOnRefresh: true, onUpdate: updateCover, onRefresh: updateCover,
    });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      // 案例：卡片层叠，被盖住的卡片缩小变暗
      const cards = $$('.case');
      cards.forEach((card, i) => {
        const nextCard = cards[i + 1];
        if (!nextCard) return;
        const st = { trigger: nextCard, start: 'top bottom', end: 'top 20%', scrub: true };
        gsap.to(card, { scale: 0.9, ease: 'none', scrollTrigger: st });
        gsap.to($('.case-dim', card), { opacity: 0.35, ease: 'none', scrollTrigger: { ...st } });
      });
      // 最后一张案例卡后退，让出后面的板块
      const last = cards[cards.length - 1];
      if (last) {
        const nextSection = ['#insights', '#gallery', '#experience', '#about'].find(id => !$(id).hidden);
        const st = { trigger: nextSection, start: 'top 90%', end: 'top 20%', scrub: true };
        gsap.to(last, { scale: 0.92, ease: 'none', scrollTrigger: st });
        gsap.to($('.case-dim', last), { opacity: 0.6, ease: 'none', scrollTrigger: { ...st } });
      }
    });

    // 天空和太阳（js/journey.js）
    if (lenis) window.lenisScrollTo = (y) => lenis.scrollTo(y, { duration: 1.2 });
    window.mountJourney?.();

    addEventListener('load', () => ST.refresh());
    document.fonts?.ready.then(() => ST.refresh());
  }

  requestAnimationFrame(route);
})();

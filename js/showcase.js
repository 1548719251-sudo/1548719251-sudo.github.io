/* 作品舞台：媒体比例驱动构图，拖动和滚动共享同一组物件。 */
window.mountShowcase = function (root, entries, options = {}) {
  const reduce = !!options.reduceMotion, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  root.classList.add('showcase');
  root.setAttribute('role', 'region'); root.setAttribute('aria-roledescription', '轮播'); root.setAttribute('aria-label', '作品舞台，左右拖动或使用方向键切换'); root.tabIndex = 0;
  if (!entries.length) {
    root.innerHTML = '<div class="showcase-empty"><i></i><p>新的作品，<br>从一个想法开始。</p></div>';
    return { setProgress(p) { root.style.opacity = 1 - window.CoverMotion.at(p).depart; } };
  }
  root.innerHTML = `<div class="showcase-viewport">${entries.map((entry, i) => `<div class="showcase-project${entry.backend ? ' has-backend' : ''}" aria-hidden="${i !== 0}" data-showcase-id="${esc(entry.id)}">
    ${entry.backend ? `<figure class="showcase-backend"><img src="${esc(entry.backend.src)}" alt="${esc(entry.title)} 管理后台界面" draggable="false" loading="lazy"></figure>` : ''}
    <figure class="showcase-front"><div class="showcase-screen">${entry.kind === 'video' ? `<video data-src="${esc(entry.src)}" ${entry.poster ? `poster="${esc(entry.poster)}"` : ''} muted playsinline loop preload="none" aria-label="${esc(entry.title)} 界面演示"></video>` : `<img src="${esc(entry.src)}" alt="${esc(entry.title)} ${entry.example ? '排版示意' : '界面'}" draggable="false" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`}</div></figure>
  </div>`).join('')}</div>
  <div class="showcase-control">
    <div class="showcase-caption" aria-live="polite" aria-atomic="true"><span class="showcase-kind"></span><strong class="showcase-title"></strong></div>
    <div class="showcase-actions"><button type="button" data-showcase="previous" aria-label="上一个首屏作品">${arrow}</button><span class="showcase-count" aria-hidden="true"></span><button type="button" data-showcase="next" aria-label="下一个首屏作品">${arrow}</button><button type="button" data-showcase="rotate" aria-label="暂停作品轮播"></button><button type="button" data-showcase="play" aria-label="暂停首屏视频" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg></button></div>
    <button type="button" class="showcase-open" data-showcase="open"><span></span>${arrow}</button>
    <p class="showcase-hint">左右拖动，换个视角</p>
  </div>`;
  const groups = [...root.querySelectorAll('.showcase-project')];
  const planes = groups.map(g => g.querySelector('.showcase-front'));
  const backs = groups.map(g => g.querySelector('.showcase-backend'));
  const viewport = root.querySelector('.showcase-viewport');
  const videos = groups.map(g => g.querySelector('video'));
  const controls = root.querySelector('.showcase-control');
  const previous = root.querySelector('[data-showcase="previous"]'), next = root.querySelector('[data-showcase="next"]'), play = root.querySelector('[data-showcase="play"]');
  let position = 0, target = 0, velocity = 0, active = -1, progress = 0, width = 0, height = 0, step = 0;
  let pointer = null, dragging = false, suppressClick = 0, raf = 0, lastTime = 0, pausedByUser = reduce;
  let aimX = 0, aimY = 0, aimTX = 0, aimTY = 0;
  const scene = root.closest('.scene');
  let wallElement = null, wallBuilder = null, wallFrame = null, wallTile = null, frontOrigins = [];
  // offset 坐标不含当前动画的 transform，只在布局变化时读取。
  function layoutBox(element) {
    let x = 0, y = 0;
    for (let node = element; node && node !== scene; node = node.offsetParent) { x += node.offsetLeft; y += node.offsetTop; }
    return { x, y, width: element.offsetWidth, height: element.offsetHeight };
  }
  function measureWall() {
    if (!wallElement || !wallElement.children.length) return;
    const columns = [...wallElement.children], sceneHeight = scene.clientHeight;
    columns.forEach(column => {
      const entry = entries.find(e => e.id === column.dataset.project);
      if (entry) [...column.children].forEach(tile => { tile.style.aspectRatio = entry.ratio; });
    });
    const targets = columns.map(column => column.children[1] || column.children[0]);
    const boxes = targets.map(layoutBox);
    columns.forEach((column, i) => {
      column.dataset.wallAlign = String(sceneHeight * .46 - boxes[i].y - boxes[i].height / 2);
      column.dataset.sceneHeight = String(sceneHeight);
      column.dataset.wallDirection = String(window.CoverMotion.columnDirection(i, columns.length));
    });
    const middle = Math.floor(columns.length / 2), target = boxes[middle], wall = layoutBox(wallElement);
    // 真正的首屏媒体占据这一格，不以另一张封面替换它。
    targets[middle].style.visibility = 'hidden';
    wallFrame = { x: wall.x + wall.width / 2, y: wall.y + wall.height / 2, height: sceneHeight };
    wallTile = { x: target.x + target.width / 2, y: target.y + target.height / 2, width: target.width, height: target.height,
      align: Number(columns[middle].dataset.wallAlign), direction: Number(columns[middle].dataset.wallDirection) };
    // figure 的 translate:-50% 让 offsetLeft/Top 对应画面中心。
    frontOrigins = planes.map(layoutBox);
  }
  const rotate = root.querySelector('[data-showcase="rotate"]');
  let rotationPaused = reduce, rotationTimer = 0, hovered = false;
  function syncRotation() {
    clearTimeout(rotationTimer); rotationTimer = 0;
    rotate.hidden = entries.length < 2;
    rotate.setAttribute('aria-label', rotationPaused ? '开启作品轮播' : '暂停作品轮播');
    rotate.title = rotationPaused ? '开启作品轮播' : '暂停作品轮播';
    rotate.setAttribute('aria-pressed', String(!rotationPaused));
    rotate.innerHTML = '<span class="showcase-auto-dot" aria-hidden="true"></span><span aria-hidden="true">轮播</span>';
    root.querySelector('.showcase-caption').setAttribute('aria-live', rotationPaused ? 'polite' : 'off');
    if (rotationPaused || hovered || pointer || progress >= .07 || document.hidden || document.body.classList.contains('locked') || entries.length < 2) return;
    rotationTimer = setTimeout(() => { go((active + 1) % entries.length); syncRotation(); }, 6000);
  }
  const modes = entries.map(e => window.ShowcaseModel.layout(e.mode, e.ratio, e.device));

  function measure() {
    width = viewport.clientWidth; height = viewport.clientHeight; step = Math.max(220, width * .95);
    entries.forEach((entry, i) => {
      const mode = modes[i], vertical = mode === 'phone' || mode === 'portrait';
      let h = height * (vertical ? .94 : entry.backend ? .66 : .76), w = h * entry.ratio;
      const max = width * (vertical ? entry.backend ? .44 : .60 : entry.backend ? .78 : .91);
      if (w > max) { w = max; h = w / entry.ratio; }
      planes[i].style.width = `${w}px`; planes[i].style.height = `${h}px`;
      planes[i].style.left = entry.backend ? vertical ? '76%' : '59%' : '53%';
      planes[i].style.top = entry.backend && !vertical ? '59%' : '50%';
      if (backs[i]) {
        const bw = width * (vertical ? .80 : .72);
        backs[i].style.width = `${bw}px`; backs[i].style.height = `${bw / entry.backend.ratio}px`;
        backs[i].style.top = vertical ? '43%' : '31%';
      }
      groups[i].dataset.layout = mode;
    });
    measureWall();
    render();
  }
  function syncPlayback() {
    const allowed = !pausedByUser && !document.hidden && progress < .14 && !document.body.classList.contains('locked');
    videos.forEach((video, i) => {
      if (!video) return;
      if (i === active) {
        if (allowed) {
          if (!video.getAttribute('src')) video.src = video.dataset.src;
          if (video.paused) video.play().catch(() => {});
        } else video.pause();
      } else if (video.getAttribute('src')) {
        video.pause(); video.removeAttribute('src'); video.load();
      }
    });
    play.hidden = entries[active]?.kind !== 'video';
    play.setAttribute('aria-pressed', String(pausedByUser));
    play.setAttribute('aria-label', pausedByUser ? '播放首屏视频' : '暂停首屏视频');
    play.innerHTML = pausedByUser ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
  }
  function activate(index) {
    if (index === active) return;
    active = index;
    const entry = entries[index];
    root.querySelector('.showcase-kind').textContent = entry.example ? '排版示意 · 非个人项目' : entry.backend ? (entry.device === 'phone' ? '小程序 · 管理后台' : '前端界面 · 管理后台') : '作品选览';
    root.querySelector('.showcase-title').textContent = entry.title;
    root.querySelector('.showcase-count').textContent = `${String(index + 1).padStart(2, '0')} / ${String(entries.length).padStart(2, '0')}`;
    root.querySelector('.showcase-open span').textContent = entry.example ? '查看画面' : '打开作品';
    root.querySelector('.showcase-open').setAttribute('aria-label', `${entry.example ? '查看画面' : '打开作品'}：${entry.title}`);
    previous.disabled = index === 0; next.disabled = index === entries.length - 1;
    root.dataset.activeProject = entry.id;
    groups.forEach((g, i) => { g.setAttribute('aria-hidden', String(i !== index)); g.inert = i !== index; });
    if (wallBuilder) { wallBuilder(index); measureWall(); }
    syncPlayback();
    options.onSelect?.(entry);
  }
  function render() {
    activate(clamp(Math.round(position), 0, entries.length - 1));
    const phase = window.CoverMotion.at(progress), u = wallTile ? phase.bridge : 0, gain = 1 - u;
    const destination = wallTile ? window.CoverMotion.wallTarget(wallFrame, wallTile, progress) : null;
    root.style.transform = 'none';
    root.style.opacity = phase.frontOpacity;
    root.style.visibility = phase.wallFade > 0 ? '' : 'hidden';
    root.inert = progress >= .07;
    controls.style.opacity = 1 - smooth(0, .065, progress);
    groups.forEach((g, i) => {
      const d = i - position, visible = Math.abs(d) < 1.35;
      g.style.visibility = visible ? '' : 'hidden';
      if (!visible) return;
      g.style.transform = `translate3d(${d * step * gain}px,${Math.abs(d) * 25 * gain}px,${-Math.abs(d) * 100 * gain}px) rotateY(${-d * 16 * gain}deg)`;
      g.style.opacity = i === active ? clamp(1 - Math.abs(d) * gain) : clamp(1 - Math.abs(d)) * gain;
      g.style.zIndex = String(10 - Math.round(Math.abs(d) * 4));
      const origin = frontOrigins[i];
      const dx = destination && origin ? (destination.x - origin.x) * u : 0;
      const dy = destination && origin ? (destination.y - origin.y) * u : 0;
      const scale = destination && origin?.width ? 1 + (destination.width / origin.width - 1) * u : 1;
      planes[i].style.transform = `translate3d(${aimX * 8 * gain + dx}px,${aimY * 6 * gain + dy}px,${35 * gain}px) rotateX(${(1 - aimY * 2) * gain}deg) rotateY(${(-7 + aimX * 3) * gain}deg) rotateZ(${-3 * gain + phase.wallAngle * u}deg) scale(${scale})`;
      if (backs[i]) {
        backs[i].style.opacity = phase.backendOpacity;
        backs[i].style.transform = `translate3d(${aimX * 13 * gain}px,${aimY * 8 * gain - height * .08 * phase.depart}px,${-35 * gain}px) rotateY(${(-7 + aimX * 2) * gain}deg) rotateZ(${-3 * gain}deg)`;
      }
    });
  }
  function frame(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, .032) : 1 / 60;
    lastTime = now;
    if (!dragging) {
      velocity += ((target - position) * 220 - velocity * 29) * dt;
      position += velocity * dt;
    }
    aimX += (aimTX - aimX) * .16; aimY += (aimTY - aimY) * .16;
    render();
    const moving = !dragging && (Math.abs(target - position) > .0005 || Math.abs(velocity) > .003);
    if (moving || Math.abs(aimX - aimTX) + Math.abs(aimY - aimTY) > .001) raf = requestAnimationFrame(frame);
    else { position = dragging ? position : target; velocity = 0; raf = 0; lastTime = 0; render(); }
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }
  function go(index) {
    target = clamp(index, 0, entries.length - 1);
    if (reduce) { position = target; velocity = 0; render(); }
    else schedule();
  }
  root.addEventListener('pointerdown', e => {
    if (pointer || e.button !== 0 || e.target.closest('button') || progress >= .07) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, origin: position, samples: [[e.clientX, performance.now()]] };
    velocity = 0;
    syncRotation();
  });
  root.addEventListener('pointermove', e => {
    if (pointer && e.pointerId === pointer.id) {
      const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
      if (!dragging && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { pointer = null; syncRotation(); return; }
      if (!dragging && Math.abs(dx) > 6) { dragging = true; root.setPointerCapture(e.pointerId); root.classList.add('is-dragging'); }
      if (dragging) {
        const raw = pointer.origin - dx / step, end = entries.length - 1;
        position = raw < 0 ? raw * .18 : raw > end ? end + (raw - end) * .18 : raw;
        const t = performance.now(); pointer.samples.push([e.clientX, t]); pointer.samples = pointer.samples.filter(s => t - s[1] < 120);
        render();
      }
    } else if (fine && !reduce && progress < .07) {
      const r = root.getBoundingClientRect(); aimTX = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); aimTY = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); schedule();
    }
  }, { passive: true });
  function release(e, canceled = false) {
    if (!pointer || pointer.id !== e.pointerId) return;
    if (dragging) {
      const first = pointer.samples[0], last = pointer.samples[pointer.samples.length - 1];
      velocity = canceled || reduce || last[1] === first[1] ? 0 : -(last[0] - first[0]) / (last[1] - first[1]) * 1000 / step;
      target = clamp(Math.round(position + velocity * .16), 0, entries.length - 1);
      suppressClick = performance.now() + 250; dragging = false; root.classList.remove('is-dragging');
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      if (reduce) { position = target; render(); } else schedule();
    }
    pointer = null;
    syncRotation();
  }
  root.addEventListener('pointerup', e => release(e));
  root.addEventListener('pointercancel', e => release(e, true));
  root.addEventListener('pointerleave', () => { aimTX = 0; aimTY = 0; if (!reduce) schedule(); });
  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovered = true; syncRotation(); } });
  root.addEventListener('pointerleave', () => { hovered = false; syncRotation(); });
  root.addEventListener('focusin', e => { if (e.target === rotate) return; rotationPaused = true; syncRotation(); });
  root.addEventListener('click', e => {
    const button = e.target.closest('[data-showcase]');
    if (!button || performance.now() < suppressClick) return;
    if (button.dataset.showcase === 'previous') go(active - 1);
    if (button.dataset.showcase === 'next') go(active + 1);
    if (button.dataset.showcase === 'open') options.onOpen?.(entries[active]);
    if (button.dataset.showcase === 'play') { pausedByUser = !pausedByUser; syncPlayback(); }
    if (button.dataset.showcase === 'rotate') { rotationPaused = !rotationPaused; syncRotation(); }
  });
  root.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation(); go(active + (e.key === 'ArrowRight' ? 1 : -1));
  });
  entries.forEach((entry, i) => {
    const media = planes[i].querySelector('video, img');
    const measureMedia = () => {
      const w = media.videoWidth || media.naturalWidth, h = media.videoHeight || media.naturalHeight;
      if (!w || !h) return;
      entry.ratio = w / h; modes[i] = window.ShowcaseModel.layout(entry.mode, entry.ratio, entry.device); measure();
    };
    media.addEventListener(entry.kind === 'video' ? 'loadedmetadata' : 'load', measureMedia);
    if (media.complete) measureMedia();
    media.addEventListener('error', () => { groups[i].classList.add('media-unavailable'); });
    const backImage = backs[i]?.querySelector('img');
    if (backImage) {
      const measureBackend = () => { if (backImage.naturalWidth) { entry.backend.ratio = backImage.naturalWidth / backImage.naturalHeight; measure(); } };
      backImage.addEventListener('load', measureBackend);
      if (backImage.complete) measureBackend();
    }
  });
  new ResizeObserver(measure).observe(root);
  new MutationObserver(() => { syncPlayback(); syncRotation(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { syncPlayback(); syncRotation(); });
  measure(); activate(0); syncRotation();
  return {
    connectWall(element, builder) { wallElement = element; wallBuilder = builder; measureWall(); render(); },
    refresh: measure,
    setProgress(p) { const was = progress < .14, wasRotating = progress < .07; progress = p; render(); if (was !== (p < .14)) syncPlayback(); if (wasRotating !== (p < .07)) syncRotation(); },
    go, get active() { return active; },
  };
};

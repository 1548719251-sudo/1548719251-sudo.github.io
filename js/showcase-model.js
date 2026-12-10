/* 首屏选材规则。与渲染分开，后台更换素材后仍使用同一套构图。 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShowcaseModel = api;
})(typeof window === 'object' ? window : globalThis, function () {
  const modes = ['auto', 'phone', 'browser', 'portrait', 'landscape', 'hidden'];
  const media = value => typeof value === 'string' && (/^assets\/[\w\u3400-\u9fff .\/-]+\.(?:png|jpe?g|webp|gif|mp4|webm)$/i.test(value) && !value.split('/').includes('..') || /^https?:\/\//i.test(value)) ? value : '';
  function layout(mode, ratio, device) {
    if (modes.includes(mode) && mode !== 'auto' && mode !== 'hidden') return mode;
    if (ratio < .86) return 'portrait';
    return 'landscape';
  }
  function select(projects, limit = 5) {
    return (projects || []).filter(p => p && p.heroMode !== 'hidden').map((p, i) => {
      const video = media(p.heroVideo) || media(p.video);
      const poster = media(p.heroPoster) || media(p.cover) || (p.screens || []).map(media).find(Boolean) || '';
      if (!video && !poster) return null;
      // Backstage is a deliberate companion view, never a duplicate front-end crop.
      const backend = p.heroBackend !== undefined ? media(p.heroBackend)
        : media((p.videos || []).find(v => /后台|管理|admin|dashboard/i.test(v.label || ''))?.poster);
      const mode = modes.includes(p.heroMode) ? p.heroMode : 'auto';
      return {
        id: p.id || `showcase-${i}`, title: String(p.title || '新的作品'),
        kind: video ? 'video' : 'image', src: video || poster, poster,
        mode, device: p.device, ratio: p.device === 'phone' || mode === 'portrait' || mode === 'phone' ? 9 / 16 : 16 / 10,
        backend: backend ? { src: backend, ratio: 16 / 10 } : null,
        example: !!p.example, project: p,
      };
    }).filter(Boolean).slice(0, Math.max(0, Math.min(5, limit)));
  }
  return { select, layout, modes };
});

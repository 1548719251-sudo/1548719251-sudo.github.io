/* 首屏共享镜头：同一张作品进入画面墙，接入后继续随列移动。 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CoverMotion = api;
})(typeof window === 'object' ? window : globalThis, function () {
  const end = .44;
  const smooth = (a, b, p) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
  function at(p) {
    const wallFade = (1 - .95 * smooth(.28, .49, p)) * (1 - smooth(.8, 1, p));
    const veilOpacity = .35 * smooth(.30, .49, p);
    return {
      depart: smooth(0, .13, p),
      bridge: smooth(0, .22, p),
      backendOpacity: 1 - smooth(.025, .15, p),
      wallOpacity: smooth(.025, .22, p) * wallFade,
      wallFade,
      frontOpacity: wallFade * (1 - veilOpacity),
      veilOpacity,
      wallScale: 1.12 - .12 * smooth(0, .5, p) + .25 * smooth(.44, .7, p),
      wallAngle: -9,
      atmosphere: 1 - smooth(.035, .20, p),
    };
  }
  function wallTarget(frame, tile, p) {
    const phase = at(p), angle = phase.wallAngle * Math.PI / 180;
    const x = (tile.x - frame.x) * phase.wallScale;
    const y = (tile.y + tile.align + tile.direction * p * frame.height * .34 - frame.y) * phase.wallScale;
    return {
      x: frame.x + x * Math.cos(angle) - y * Math.sin(angle),
      y: frame.y + x * Math.sin(angle) + y * Math.cos(angle),
      width: tile.width * phase.wallScale,
      height: tile.height * phase.wallScale,
      angle: phase.wallAngle,
    };
  }
  const columnsFor = width => width > 860 ? 7 : 5;
  const columnDirection = (index, count) => (index - Math.floor(count / 2)) % 2 === 0 ? -1 : 1;
  return { end, at, wallTarget, columnsFor, columnDirection };
});

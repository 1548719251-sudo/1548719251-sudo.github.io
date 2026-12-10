/* 场景插画：照片还没准备好时先顶上。
 * data.js 里填了照片路径（src / photo）后会自动换成真实照片。 */
window.ART = (() => {
  const NAVY = '#1d2256', BLUE = '#2b3fb5', SKY = '#b9d5ee', PALE = '#eaf3fb', SUN = '#ffcc3d', CORAL = '#f0805a', SKIN = '#f3c3a2', SKIN2 = '#dfa583', WHITE = '#ffffff';
  const svg = (w, h, body) => `<svg class="art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  const rect = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const dot = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const path = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const line = (d, c = NAVY, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 半身人物：x / y 是头部中心
  const man = (x, y, s, shirt, hair = NAVY) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${path('M-58 190V92a50 50 0 0 1 50-50h16a50 50 0 0 1 50 50v98z', shirt)}${rect(-11, 10, 22, 42, SKIN2, 11)}${dot(0, -6, 29, SKIN)}${path('M-31-4C-36-32-14-44 4-42 26-40 34-22 31-4 24-16 14-22 2-21-12-20-24-16-31-4z', hair)}</g>`;
  const woman = (x, y, s, shirt, hair = NAVY) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${path('M-34-8C-38-44 38-44 34-8L40 44H-40z', hair)}${path('M-54 190V94a48 48 0 0 1 48-48h12a48 48 0 0 1 48 48v96z', shirt)}${rect(-10, 10, 20, 42, SKIN2, 10)}${dot(0, -4, 27, SKIN)}${path('M-29-4C-32-34 32-34 29-4 20-10 10-20 4-24-4-14-18-8-29-4z', hair)}</g>`;
  const laptop = (x, y, s = 1, c = PALE) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-52, -66, 104, 66, c, 7)}${rect(-64, 0, 128, 8, WHITE, 4)}${dot(0, -33, 7, SKY)}</g>`;

  return {
    // 白板前梳理需求
    whiteboard: svg(400, 500,
      rect(0, 0, 400, 500, SKY) + rect(36, 48, 328, 230, WHITE, 10) +
      rect(64, 78, 62, 54, SUN, 4) + rect(64, 150, 62, 54, SKY, 4) + rect(170, 112, 62, 54, CORAL, 4) + rect(276, 78, 58, 54, SKY, 4) + rect(276, 150, 58, 54, SUN, 4) +
      line('M130 105C150 105 150 138 166 138M130 178C150 178 150 142 166 142M236 136C258 136 252 105 272 105M236 142C258 142 252 178 272 178', BLUE, 3.5) +
      man(128, 322, 1.12, BLUE) + woman(270, 334, 1.08, CORAL) + line('M206 424 236 300 250 262', BLUE, 22) + dot(252, 254, 12, SKIN)),
    // 会议桌
    meeting: svg(480, 360,
      rect(0, 0, 480, 360, '#fdeeca') + rect(130, 28, 220, 120, SKY, 8) + dot(292, 80, 28, SUN) + path('M130 140C180 96 226 118 262 124 300 130 330 108 350 112V140a8 8 0 0 1-8 8H138a8 8 0 0 1-8-8z', WHITE) +
      woman(100, 152, 0.86, BLUE) + man(240, 146, 0.9, NAVY, '#6b3f2a') + man(382, 154, 0.86, CORAL) +
      path('M0 268H480V360H0z', NAVY) + rect(0, 258, 480, 14, '#39419a') + laptop(112, 262, 0.82) + laptop(372, 262, 0.82) + rect(216, 240, 22, 22, SUN, 4) + line('M240 246q10 0 10 6t-10 6', SUN, 4)),
    // 访谈
    interview: svg(400, 400,
      rect(0, 0, 400, 400, '#d8e8f7') + dot(200, 186, 150, WHITE) +
      path('M66 44h112a16 16 0 0 1 16 16v42a16 16 0 0 1-16 16h-58l-22 22v-22H66a16 16 0 0 1-16-16V60a16 16 0 0 1 16-16z', BLUE) + line('M76 70h92M76 92h60', WHITE, 6) +
      path('M236 76h92a16 16 0 0 1 16 16v30a16 16 0 0 1-16 16h-10v20l-22-20h-60a16 16 0 0 1-16-16V92a16 16 0 0 1 16-16z', SUN) + dot(260, 107, 6, NAVY) + dot(282, 107, 6, NAVY) + dot(304, 107, 6, NAVY) +
      woman(112, 202, 1.05, CORAL) + man(290, 204, 1.05, NAVY, '#6b3f2a') + rect(0, 342, 400, 58, BLUE) + rect(170, 328, 62, 12, WHITE, 4) + rect(188, 316, 40, 10, SKY, 4)),
    // 夜里的工作台
    desk: svg(360, 480,
      rect(0, 0, 360, 480, NAVY) + dot(286, 76, 30, SUN) + dot(60, 60, 3, WHITE) + dot(120, 108, 2.5, WHITE) + dot(200, 48, 3, WHITE) + dot(330, 160, 2.5, WHITE) +
      rect(58, 168, 226, 152, '#39419a', 10) + rect(68, 178, 206, 132, PALE, 5) + rect(82, 194, 60, 100, SKY, 4) + rect(154, 194, 106, 46, SUN, 4) + rect(154, 250, 48, 44, CORAL, 4) + rect(212, 250, 48, 44, BLUE, 4) +
      rect(160, 320, 22, 36, '#39419a') + rect(124, 352, 94, 10, '#39419a', 5) + rect(0, 362, 360, 118, BLUE) + rect(98, 384, 130, 26, PALE, 6) + line('M110 397h106', SKY, 5) + rect(256, 340, 34, 36, CORAL, 5) + line('M292 348q14 0 14 9t-14 9', CORAL, 5) +
      path('M22 336h36l-5 40H27z', WHITE) + path('M40 336C12 316 16 288 22 278 36 292 42 312 40 336 40 306 52 284 66 276 70 302 60 322 40 336z', '#4fae8a')),
    // 台上分享
    talk: svg(480, 360,
      rect(0, 0, 480, 360, BLUE) + rect(112, 34, 290, 170, PALE, 8) + dot(196, 118, 46, SUN) + rect(268, 82, 104, 14, NAVY, 7) + rect(268, 110, 78, 10, SKY, 5) + rect(268, 132, 92, 10, SKY, 5) +
      man(62, 146, 0.78, CORAL) + line('M92 224 122 176', CORAL, 16) + dot(125, 170, 9, SKIN) + rect(0, 284, 480, 76, '#22318f') +
      [30, 104, 180, 256, 332, 408, 470].map((x, i) => path(`M${x - 40} 360v-12a40 40 0 0 1 80 0v12z`, NAVY) + dot(x, 302 + (i % 2) * 8, 20, NAVY)).join('')),
    // 上线那天
    launch: svg(400, 500,
      rect(0, 0, 400, 500, SUN) + dot(200, 250, 168, '#ffdc78') + rect(122, 78, 156, 324, NAVY, 28) + rect(132, 88, 136, 304, PALE, 20) + rect(176, 98, 48, 12, NAVY, 6) +
      dot(200, 208, 40, BLUE) + line('M182 209l13 13 24-27', WHITE, 8) + rect(156, 274, 88, 14, NAVY, 7) + rect(168, 300, 64, 10, SKY, 5) + rect(152, 340, 96, 30, CORAL, 15) +
      [[56, 110, BLUE, 20], [84, 206, WHITE, -30], [40, 318, CORAL, 48], [92, 420, NAVY, 10], [330, 86, CORAL, -24], [352, 190, BLUE, 40], [318, 300, WHITE, 12], [346, 402, BLUE, -42], [196, 40, WHITE, 60], [214, 450, CORAL, 24]]
        .map(([x, y, c, a]) => `<rect x="${x - 6}" y="${y - 14}" width="12" height="28" rx="3" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('')),
    // 个人肖像：背景透明，后面就是太阳
    portrait: svg(400, 400, man(200, 138, 1.62, BLUE) + path('M0 344H400V400H0z', NAVY) + laptop(200, 344, 1.34, WHITE) + rect(306, 314, 26, 30, CORAL, 4) + line('M334 321q11 0 11 7t-11 7', CORAL, 4)),
  };
})();

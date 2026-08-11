/* =========================================================
   Địa hình: chỉ có 2 nguyên thuỷ là "capsule" (đoạn thẳng dày)
   và "circle". Nhờ vậy va chạm chỉ cần 1 phép tìm điểm gần nhất.
   Trục y hướng XUỐNG: y nhỏ = cao.

   Hỗ trợ NHIỀU MÀN: mọi thứ nằm trong LEVELS, gọi loadLevel(i)
   để nạp màn vào các biến toàn cục mà game.js dùng.
   ========================================================= */

/* c(x1,y1,x2,y2,r) = mỏm đá dài ; o(x,y,r) = tảng đá tròn */
const c = (x1, y1, x2, y2, r) => ({ t: 'c', x1, y1, x2, y2, r });
const o = (x, y, r) => ({ t: 'o', x1: x, y1: y, x2: x, y2: y, r });

const LEVELS = [
  /* ================= MÀN 1 — NÚI HOKAGE ================= */
  {
    id: 'hokage',
    name: 'Núi Hokage',
    sub: 'Khó vừa · 57 m',
    desc: 'Mỏm đá to và dài, khoảng cách đều. Nơi để làm quen với cây búa.',
    stars: 2,
    world: { w: 1400, top: 60, bottom: 6120 },
    start: { x: 190, y: 5860 },
    groundY: 5898,
    goal: { x: 1220, y: 190, r: 60 },
    // biên núi phía sau: [t (0 = chân, 1 = đỉnh), mép trái, mép phải]
    ridge: [[0, -120, 1520], [.21, -90, 1520], [.44, -70, 1510], [.63, -40, 1500],
            [.79, 40, 1490], [.89, 150, 1470], [.96, 520, 1460], [.985, 900, 1400], [1, 1120, 1330]],
    checkpoints: [
      { x: 190, y: 5860 }, { x: 250, y: 4784 }, { x: 260, y: 3640 },
      { x: 440, y: 2770 }, { x: 465, y: 1758 }, { x: 430, y: 536 }
    ],
    shapes: [
      c(-100, 6050, 1500, 6050, 90),
      c(-60, 60, -60, 6120, 80),
      c(1460, 60, 1460, 6120, 80),

      c(240, 5760, 560, 5745, 22),
      c(520, 5620, 820, 5632, 22),
      c(780, 5492, 1090, 5480, 22),
      c(1010, 5352, 1330, 5346, 24),
      c(900, 5215, 1200, 5210, 22),
      c(620, 5086, 940, 5092, 22),
      c(330, 4960, 660, 4954, 22),
      c(100, 4836, 400, 4830, 24),

      o(150, 4700, 58),
      c(330, 4600, 620, 4588, 20),
      c(600, 4470, 880, 4462, 20),
      c(860, 4340, 1150, 4334, 22),
      c(1120, 4206, 1370, 4198, 24),
      c(900, 4076, 1180, 4068, 20),
      c(640, 3946, 920, 3938, 20),
      c(380, 3816, 660, 3808, 20),
      c(120, 3690, 400, 3684, 22),

      o(230, 3560, 52),
      c(380, 3456, 640, 3448, 18),
      c(700, 3330, 1000, 3300, 26),
      c(1030, 3200, 1330, 3190, 20),
      c(820, 3070, 1100, 3060, 18),
      c(560, 2946, 840, 2936, 18),
      c(300, 2820, 580, 2810, 18),

      o(160, 2690, 50),
      c(330, 2586, 600, 2572, 18),
      c(570, 2456, 840, 2442, 18),
      c(820, 2326, 1100, 2316, 18),
      c(1090, 2196, 1350, 2186, 20),
      c(850, 2066, 1120, 2056, 18),
      c(590, 1936, 860, 1926, 18),
      c(330, 1808, 600, 1798, 18),

      o(170, 1680, 48),
      c(330, 1580, 590, 1568, 18),
      c(560, 1450, 820, 1438, 18),
      c(790, 1320, 1060, 1310, 18),
      c(1040, 1190, 1310, 1180, 20),
      c(800, 1060, 1060, 1050, 18),
      c(540, 932, 800, 922, 18),
      c(290, 806, 550, 796, 18),

      o(150, 680, 46),
      c(300, 586, 560, 576, 18),
      c(540, 458, 800, 448, 18),
      c(790, 340, 1080, 330, 20),
      c(1050, 226, 1390, 220, 28)
    ]
  },

  /* ================= MÀN 2 — VỰC AKATSUKI =================
     Khó hơn ở 4 điểm: mỏm NGẮN hơn (ít chỗ đặt búa), khe DỐC hơn
     (~155px thay vì ~128px), nhiều mỏm NGHIÊNG gây trượt, và có
     cột đá dựng đứng phải bám dọc. Chế độ Dễ chỉ có 4 mốc thay vì 6. */
  {
    id: 'akatsuki',
    name: 'Vực Akatsuki',
    sub: 'Rất khó · 75 m',
    desc: 'Mỏm ngắn và mỏng, khe rộng hơn, thêm dốc trượt và cột đá dựng đứng. Ít mốc cứu hơn.',
    stars: 4,
    world: { w: 1400, top: 80, bottom: 7950 },
    start: { x: 200, y: 7700 },
    groundY: 7738,
    goal: { x: 890, y: 250, r: 55 },
    ridge: [[0, -120, 1520], [.22, -100, 1510], [.45, -60, 1500], [.62, -30, 1480],
            [.78, 60, 1470], [.88, 180, 1450], [.95, 420, 1440], [.98, 760, 1400], [1, 900, 1290]],
    // ít mốc hơn màn 1 và cách xa nhau hơn — rơi ở đây mất nhiều hơn
    checkpoints: [
      { x: 200, y: 7700 }, { x: 385, y: 6437 }, { x: 475, y: 5256 },
      { x: 900, y: 3881 }, { x: 1065, y: 2724 }, { x: 1150, y: 1479 }
    ],
    shapes: [
      c(-100, 7850, 1500, 7850, 90),
      c(-60, 80, -60, 7950, 80),
      c(1460, 80, 1460, 7950, 80),

      // --- tầng 1: mỏm đã ngắn hơn màn 1 ---
      c(260, 7560, 470, 7548, 18),
      c(640, 7405, 850, 7418, 18),
      c(1010, 7250, 1230, 7240, 18),
      c(800, 7095, 1000, 7085, 16),
      c(520, 6945, 720, 6935, 16),
      c(240, 6790, 450, 6780, 16),
      c(130, 6640, 300, 6632, 16),
      c(300, 6485, 470, 6475, 16),

      // --- tầng 2: dốc trượt, nghiêng hai chiều ---
      c(620, 6350, 830, 6285, 15),
      c(980, 6165, 1210, 6230, 15),
      c(860, 6020, 1040, 5965, 15),
      c(580, 5880, 780, 5925, 15),
      c(340, 5730, 530, 5685, 15),
      c(120, 5580, 300, 5625, 15),

      // --- tầng 3: đá tảng rời + mỏm cụt ---
      o(250, 5420, 44),
      c(400, 5300, 550, 5292, 14),
      o(700, 5165, 40),
      c(840, 5055, 1000, 5047, 14),
      c(1120, 4930, 1290, 4925, 16),
      c(950, 4790, 1110, 4782, 14),
      c(700, 4650, 860, 4642, 14),
      c(450, 4510, 610, 4502, 14),
      o(280, 4380, 42),
      c(390, 4230, 540, 4222, 14),

      // --- tầng 4: cột đá dựng đứng + mái đua ---
      c(700, 4045, 700, 4215, 26),          // cột dựng đứng
      c(820, 3925, 980, 3917, 14),
      c(1090, 3790, 1270, 3830, 22),        // mái đua nghiêng
      c(900, 3660, 1060, 3652, 14),
      c(650, 3520, 810, 3512, 14),
      c(490, 3340, 490, 3500, 24),          // cột dựng đứng
      c(240, 3200, 390, 3192, 14),
      c(480, 3055, 630, 3047, 14),
      c(720, 2910, 880, 2902, 14),

      // --- tầng 5: mỏm mỏng nhất game ---
      c(1000, 2765, 1130, 2758, 12),
      c(1230, 2620, 1370, 2615, 14),
      c(980, 2475, 1110, 2468, 12),
      c(740, 2340, 870, 2333, 12),
      c(500, 2200, 630, 2193, 12),
      c(240, 2055, 370, 2048, 12),
      o(450, 1915, 36),
      c(600, 1800, 730, 1793, 12),
      c(850, 1655, 980, 1648, 12),
      c(1080, 1520, 1220, 1513, 12),

      // --- tầng 6: tháp cuối ---
      c(860, 1380, 990, 1373, 12),
      c(620, 1240, 750, 1233, 12),
      c(380, 1100, 510, 1093, 12),
      o(240, 975, 34),
      c(370, 855, 510, 848, 14),
      c(650, 715, 800, 708, 14),
      c(880, 560, 1030, 553, 16),
      c(1150, 400, 1310, 393, 16),
      // sân đỉnh lệch TRÁI so với mỏm áp chót: nếu để thẳng phía trên,
      // mỏm áp chót nằm lọt trong hốc và nhân vật tay ngắn bị kẹt
      c(700, 290, 1080, 285, 26)
    ]
  }
];

/* ---- màn đang chơi: game.js đọc thẳng các biến này ---- */
let LV = null, WORLD = null, START = null, GROUND_Y = 0, GOAL = null,
    SHAPES = [], CHECKPOINTS = [], RIDGE = [], MAX_H = 0;

function loadLevel(i) {
  LV = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
  WORLD = LV.world;
  START = LV.start;
  GROUND_Y = LV.groundY;
  GOAL = LV.goal;
  SHAPES = LV.shapes;
  CHECKPOINTS = LV.checkpoints;
  RIDGE = LV.ridge;
  MAX_H = (GROUND_Y - GOAL.y) / 100;
  return LV;
}
loadLevel(0);

/* ---- tìm điểm gần nhất trên "lõi" của hình + bán kính ---- */
function coreOf(s, px, py) {
  if (s.t === 'o') return { x: s.x1, y: s.y1, r: s.r };
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - s.x1) * dx + (py - s.y1) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return { x: s.x1 + dx * t, y: s.y1 + dy * t, r: s.r };
}

/**
 * Đẩy một điểm (px,py) bán kính pr ra khỏi mọi địa hình.
 * Trả về vector bù {x,y} và độ lún sâu nhất.
 */
function pushOut(px, py, pr) {
  let cx = 0, cy = 0, deepest = 0;
  for (let i = 0; i < SHAPES.length; i++) {
    const s = SHAPES[i];
    const minY = Math.min(s.y1, s.y2) - s.r - pr, maxY = Math.max(s.y1, s.y2) + s.r + pr;
    if (py < minY || py > maxY) continue;
    const minX = Math.min(s.x1, s.x2) - s.r - pr, maxX = Math.max(s.x1, s.x2) + s.r + pr;
    if (px < minX || px > maxX) continue;

    const k = coreOf(s, px, py);
    let dx = px - k.x, dy = py - k.y;
    let d = Math.hypot(dx, dy);
    const need = k.r + pr;
    if (d < need) {
      if (d < 1e-6) { dx = 0; dy = -1; d = 1; }
      const pen = need - d;
      cx += (dx / d) * pen; cy += (dy / d) * pen;
      if (pen > deepest) deepest = pen;
    }
  }
  return { x: cx, y: cy, pen: deepest };
}

/* ---------------- vẽ ---------------- */
/** 0 ở chân núi, 1 ở đỉnh — dùng chung cho mọi màn dù cao thấp khác nhau */
function altitude(y) {
  return Math.max(0, Math.min(1, (GROUND_Y - y) / (GROUND_Y - GOAL.y)));
}

function rockColors(y) {
  const t = altitude(y);
  if (t < .28) return { fill: '#5c4630', edge: '#7b5f42' };   // đá nâu chân núi
  if (t < .55) return { fill: '#4e5162', edge: '#6b7186' };   // đá xám
  if (t < .78) return { fill: '#565a6d', edge: '#8892a8' };   // đá xám sáng
  return { fill: '#5c6478', edge: '#eaf1ff' };                // phủ tuyết
}

/* Thân núi phía sau: các mỏm đá nằm TRÊN vách núi chứ không lơ lửng giữa trời. */
function ridgeAt(y) {
  const t = altitude(y);
  let i = 0;
  while (i < RIDGE.length - 2 && t > RIDGE[i + 1][0]) i++;
  const a = RIDGE[i], b = RIDGE[i + 1];
  const k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1)));
  const jag = Math.sin(y * .017) * 20 + Math.sin(y * .0412) * 11 + Math.sin(y * .0083) * 28;
  return [a[1] + (b[1] - a[1]) * k + jag, a[2] + (b[2] - a[2]) * k - jag * .8];
}

function drawMountain(ctx, camTop, camBot) {
  const y0 = Math.max(WORLD.top - 40, camTop - 80);
  const y1 = Math.min(WORLD.bottom + 120, camBot + 80);
  const g = ctx.createLinearGradient(0, y1, 0, y0);
  g.addColorStop(0, '#3b2f22');
  g.addColorStop(.45, '#33323f');
  g.addColorStop(.8, '#3c4152');
  g.addColorStop(1, '#6b7690');

  ctx.beginPath();
  for (let y = y0; y <= y1; y += 18) ctx.lineTo(ridgeAt(y)[0], y);
  for (let y = y1; y >= y0; y -= 18) ctx.lineTo(ridgeAt(y)[1], y);
  ctx.closePath();
  ctx.fillStyle = g; ctx.fill();

  // vân đá: các dải trầm tích nghiêng + vài vết nứt dọc
  ctx.save();
  ctx.clip();
  const band0 = Math.floor(y0 / 130) * 130;
  for (let y = band0; y <= y1; y += 130) {
    const w = 26 + Math.sin(y * .021) * 14;
    ctx.fillStyle = Math.sin(y * .011) > 0 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.035)';
    ctx.beginPath();
    ctx.moveTo(-200, y);
    ctx.lineTo(1700, y + Math.sin(y * .0071) * 90);
    ctx.lineTo(1700, y + w + Math.sin(y * .0071) * 90);
    ctx.lineTo(-200, y + w);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 3;
  for (let k = 0; k < 7; k++) {
    const x = 120 + k * 200;
    ctx.beginPath();
    for (let y = y0; y <= y1; y += 60) {
      ctx.lineTo(x + Math.sin((y + k * 700) * .0055) * 70 + Math.sin(y * .019) * 12, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawTerrain(ctx, camTop, camBot) {
  ctx.lineCap = 'round';
  drawMountain(ctx, camTop, camBot);

  for (const s of SHAPES) {
    const lo = Math.min(s.y1, s.y2) - s.r, hi = Math.max(s.y1, s.y2) + s.r;
    if (hi < camTop || lo > camBot) continue;
    const col = rockColors((s.y1 + s.y2) / 2);

    if (s.t === 'o') {
      ctx.fillStyle = col.edge;
      ctx.beginPath(); ctx.arc(s.x1, s.y1, s.r, 0, 7); ctx.fill();
      ctx.fillStyle = col.fill;
      ctx.beginPath(); ctx.arc(s.x1, s.y1 + 3, Math.max(1, s.r - 4), 0, 7); ctx.fill();
    } else {
      ctx.strokeStyle = col.edge; ctx.lineWidth = s.r * 2;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
      ctx.strokeStyle = col.fill; ctx.lineWidth = Math.max(1, s.r * 2 - 7);
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1 + 4); ctx.lineTo(s.x2, s.y2 + 4); ctx.stroke();
    }
  }

  // cờ trên đỉnh
  const fx = GOAL.x, fy = GOAL.y;
  ctx.strokeStyle = '#e6ecf7'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(fx, fy + 8); ctx.lineTo(fx, fy - 78); ctx.stroke();
  ctx.fillStyle = '#ff7a2e';
  ctx.beginPath();
  ctx.moveTo(fx + 2, fy - 78);
  ctx.lineTo(fx + 66, fy - 62);
  ctx.lineTo(fx + 2, fy - 44);
  ctx.closePath(); ctx.fill();
}

/* nền trời + núi xa (parallax) */
function drawSky(ctx, W, H, camY, scale) {
  const t = altitude(camY);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mix('#2b4f8a', '#050a1c', t));
  g.addColorStop(.55, mix('#5f86bd', '#16305c', t));
  g.addColorStop(1, mix('#9fb6d6', '#2c4a7d', t));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  if (t > .45) {
    ctx.fillStyle = `rgba(255,255,255,${(t - .45) * 1.6})`;
    for (let i = 0; i < 90; i++) {
      const x = (i * 149.3 % W), y = ((i * 97.7) % (H * .7));
      ctx.fillRect(x, y - camY * .02 % H, 2, 2);
    }
  }

  const py = H - 120 + (camY * .06 % 400);
  ctx.fillStyle = `rgba(20,32,60,${.55 - t * .25})`;
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 60) {
    ctx.lineTo(x, py - Math.abs(Math.sin(x * .0031 + 1.7)) * 190);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}

function mix(a, b, t) {
  const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

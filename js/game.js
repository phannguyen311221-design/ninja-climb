/* =========================================================
   Vòng lặp game + vật lý.
   Vật lý kiểu Verlet: vận tốc = (vị trí - vị trí trước).
   Cây búa là một thanh cứng nối tâm vại tới đầu búa; khi đầu búa
   bị đá chặn, ta KHÔNG dời đầu búa mà dời cả người — đó chính là
   cảm giác "chống búa hất mình lên" của Getting Over It.
   ========================================================= */

const cvs = document.getElementById('game');
const ctx = cvs.getContext('2d');

const G = 2100;          // trọng lực px/s²
const DT = 1 / 120;      // bước vật lý cố định
const BODY_R = 22;       // bán kính vại
const TIP_R = 7;         // bán kính đầu búa
const MIN_LEN = 32;      // búa co ngắn nhất
const MAX_STEP = 14;     // giới hạn vận tốc / bước — phải NHỎ HƠN nửa bề dày mỏm đá
                         // mỏng nhất (r=18 ⇒ dày 36px) nếu không sẽ xuyên qua địa hình
const MAX_CORR = 10;     // giới hạn lực đẩy của búa / lần lặp
const DAMP = 0.9993;

let state = 'menu';                       // menu | play | win
let sel = 0;                              // nhân vật đang chọn
let easyMode = false;
let best = +(localStorage.getItem('ninjaClimbBest') || 0);

const mouse = { sx: 0, sy: 0, x: 0, y: 0 };   // s* = màn hình, còn lại = thế giới
const cam = { x: 700, y: 5700, scale: 1 };

let P = null, cfg = null, chr = null;
let startTime = 0, elapsed = 0, runBestH = 0;
let selLevel = +(localStorage.getItem('ninjaLevel') || 0);   // màn đang chọn ở menu
let runLevel = null, runEasy = false;                        // màn/chế độ của LƯỢT đang chơi
let playerName = localStorage.getItem('ninjaPlayer') || '';
let runPlayer = '';                                          // tên của LƯỢT đang chơi

const whoNow = () => (playerName.trim() || 'Vô danh');
let peakY = 0, settleT = 0, impact = 0, landImpact = 0, tip = { x: 0, y: 0 };
let cpIndex = 0;
let acc = 0, last = 0;

/* ---------------- thiết lập nhân vật ---------------- */
function makeCfg(c) {
  return {
    reach: 132 + c.reach * 78,          // 132 … 210 px
    fric: 0.05 + c.grip * 0.30,         // ma sát khi vại chạm đá
    grav: 0.88 + c.weight * 0.30,
    rest: 0.20 - c.weight * 0.12        // độ nảy
  };
}

/* Chốt độ cao xa nhất của lượt đang chơi vào kỷ lục.
   Gọi trước MỌI lần đổi lượt, nếu không lượt đó sẽ mất trắng. */
function flushRun() {
  if (chr && runLevel && runBestH > 0) {
    REC.noteHeight(chr.id, runEasy, runLevel, runBestH, runPlayer);
  }
  runBestH = 0;
}

function startGame(easy) {
  flushRun();                       // chốt lượt cũ TRƯỚC khi nạp màn mới
  easyMode = easy;
  loadLevel(selLevel);
  runLevel = LV.id; runEasy = easy; runPlayer = whoNow();
  chr = CHARACTERS[sel];
  cfg = makeCfg(chr);
  P = { x: START.x, y: START.y, px: START.x, py: START.y };
  cam.y = START.y; cam.x = 700;
  peakY = START.y; cpIndex = 0; settleT = 0; impact = 0;
  startTime = performance.now(); elapsed = 0;
  state = 'play';
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('win').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('hudChar').textContent = `${runPlayer} · ${chr.name}`;
  document.getElementById('hudMode').textContent = easy ? 'Dễ · có checkpoint' : 'Cổ điển';
  document.getElementById('hudLevel').textContent = LV.name;
  SND.init();
  showKeys();
  REC.startRun(chr.id, easy, LV.id);
}

function showKeys() {
  document.getElementById('hudKeys').textContent =
    `R: chơi lại · ESC: menu · M: ${SND.muted ? 'bật' : 'tắt'} tiếng${SND.muted ? ' 🔇' : ''}`;
}

function toMenu() {
  state = 'menu';
  SND.setFall(0);
  flushRun();
  buildLevels();
  renderRecords();
  document.getElementById('menu').classList.remove('hidden');
  document.getElementById('win').classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
}

/* ---------------- vật lý ---------------- */
function solveHammer() {
  for (let i = 0; i < 4; i++) {
    let dx = mouse.x - P.x, dy = mouse.y - P.y;
    let d = Math.hypot(dx, dy);
    if (d < 1e-4) { dx = 0; dy = 1; d = 1; }
    const L = Math.max(MIN_LEN, Math.min(cfg.reach, d));
    tip.x = P.x + dx / d * L;
    tip.y = P.y + dy / d * L;

    const k = pushOut(tip.x, tip.y, TIP_R);
    if (k.pen <= 0) break;

    let cx = k.x, cy = k.y;
    const m = Math.hypot(cx, cy);
    if (m > MAX_CORR) { cx *= MAX_CORR / m; cy *= MAX_CORR / m; }
    P.x += cx; P.y += cy;
    if (m > impact) impact = m;
  }
}

function solveBody() {
  for (let i = 0; i < 3; i++) {
    const k = pushOut(P.x, P.y, BODY_R);
    if (k.pen <= 0) break;
    const m = Math.hypot(k.x, k.y) || 1;
    const nx = k.x / m, ny = k.y / m;
    P.x += k.x; P.y += k.y;

    let vx = P.x - P.px, vy = P.y - P.py;
    let vn = vx * nx + vy * ny;
    const tx = (vx - nx * vn) * (1 - cfg.fric);
    const ty = (vy - ny * vn) * (1 - cfg.fric);
    if (vn < 0) { if (-vn > landImpact) landImpact = -vn; vn = -vn * cfg.rest; }
    P.px = P.x - (tx + nx * vn);
    P.py = P.y - (ty + ny * vn);
  }
}

function physics() {
  let vx = (P.x - P.px) * DAMP, vy = (P.y - P.py) * DAMP;
  const sp = Math.hypot(vx, vy);
  if (sp > MAX_STEP) { vx *= MAX_STEP / sp; vy *= MAX_STEP / sp; }
  P.px = P.x; P.py = P.y;
  P.x += vx;
  P.y += vy + G * cfg.grav * DT * DT;

  solveHammer();
  solveBody();

  // chốt chặn 1: búa không được phép biến thành súng cao su
  vx = P.x - P.px; vy = P.y - P.py;
  const sp2 = Math.hypot(vx, vy);
  if (sp2 > MAX_STEP) {
    P.px = P.x - vx * MAX_STEP / sp2;
    P.py = P.y - vy * MAX_STEP / sp2;
  }

  // chốt chặn 2: dù có lỗi gì thì cũng không được lọt ra ngoài thế giới
  const lo = 40, hi = WORLD.w - 40;
  if (P.x < lo) { P.x = lo; P.px = lo; }
  if (P.x > hi) { P.x = hi; P.px = hi; }
  if (P.y > WORLD.bottom) { P.y = WORLD.bottom; P.py = WORLD.bottom; }
  if (P.y < WORLD.top) { P.y = WORLD.top; P.py = WORLD.top; }
}

/* ---------------- cập nhật mỗi khung hình ---------------- */
function update(dtReal) {
  updateScale();
  acc += dtReal;
  if (acc > .25) acc = .25;                 // tránh "tua nhanh" sau khi tab ngủ
  let guard = 0;
  while (acc >= DT && guard++ < 40) { physics(); acc -= DT; }

  elapsed = (performance.now() - startTime) / 1000;

  // ----- âm thanh -----
  if (impact > 1.2) SND.hammer(Math.min(1, impact / 18));
  impact = 0;
  if (landImpact > 2) SND.land(Math.min(1, (landImpact - 2) / 9));
  landImpact = 0;
  // tiếng gió: chỉ rít khi đang rơi nhanh
  const vFall = P.y - P.py;
  SND.setFall(Math.max(0, Math.min(1, (vFall - 3.5) / 8)));
  SND.setHeight(height() / MAX_H);

  // theo dõi độ cao & cú rơi
  if (P.y < peakY) peakY = P.y;
  const v = Math.hypot(P.x - P.px, P.y - P.py);
  if (v < .55) {
    settleT += dtReal;
    if (settleT > .45) {
      const lost = (P.y - peakY) / 100;
      if (lost > 2.5) {
        showToast(`rơi mất ${lost.toFixed(1)} m`);
        if (lost > 3.5) SND.despair(lost);
      }
      peakY = P.y; settleT = 0;
    }
  } else settleT = 0;

  // checkpoint (chỉ chế độ Dễ)
  if (easyMode) {
    // dung sai 40px: khi đứng nghỉ, vại lún xuống vài phần chục pixel so với mốc,
    // so sánh khít sẽ không bao giờ khớp
    for (let i = CHECKPOINTS.length - 1; i >= 0; i--) {
      if (P.y <= CHECKPOINTS[i].y + 40) { if (i > cpIndex) cpIndex = i; break; }
    }
    const cp = CHECKPOINTS[cpIndex];
    if (P.y > cp.y + 320) {
      P.x = cp.x; P.y = cp.y; P.px = cp.x; P.py = cp.y;
      peakY = cp.y; showToast('về mốc an toàn');
    }
  }

  // kỷ lục
  const h = height();
  if (h > runBestH) runBestH = h;
  if (h > best) { best = h; localStorage.setItem('ninjaClimbBest', best.toFixed(1)); }

  // thắng
  if (Math.hypot(P.x - GOAL.x, P.y - GOAL.y) < GOAL.r) win();

  // camera
  const viewH = cvs.clientHeight / cam.scale;
  const viewW = cvs.clientWidth / cam.scale;
  const ty = P.y - viewH * .08;
  cam.y += (ty - cam.y) * Math.min(1, dtReal * 7);
  cam.y = Math.min(cam.y, WORLD.bottom - viewH / 2);
  cam.x = viewW >= WORLD.w ? WORLD.w / 2
        : Math.max(viewW / 2, Math.min(WORLD.w - viewW / 2, P.x));

  // HUD
  document.getElementById('hudHeight').textContent = h.toFixed(1);
  document.getElementById('hudBest').textContent = best.toFixed(1);
  document.getElementById('hudTime').textContent = fmt(elapsed);
}

/* Màn rộng: canh vừa bề ngang thế giới. Màn hẹp (điện thoại): phóng to hơn,
   nếu không nhân vật chỉ còn ~17px và không nhìn ra gì. */
function updateScale() {
  const W = cvs.clientWidth;
  cam.scale = Math.max(.35, Math.min(1.5, W / (W < 820 ? 620 : WORLD.w)));
}

const height = () => Math.max(0, (GROUND_Y - P.y) / 100);
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/* dạng có phần mười giây, dùng cho bảng xếp hạng */
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor(s * 10) % 10}`;
/* Tên do người chơi tự gõ và được nhét vào innerHTML — bắt buộc phải escape,
   nếu không ai đó đặt tên chứa thẻ HTML là hỏng trang (trang này công khai). */
const esc = s => String(s).replace(/[&<>"']/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function win() {
  state = 'win';
  SND.setFall(0);
  SND.victory();
  runBestH = 0;                       // đã ghi bằng noteWin, đừng ghi thêm lần nữa
  const kq = REC.noteWin(chr.id, runEasy, runLevel, elapsed, MAX_H, runPlayer);
  const hang = REC.rankOf(chr.id, runEasy, runLevel);

  let dong2;
  if (kq.isBest && kq.prev === null) {
    dong2 = `<b>${esc(runPlayer)}</b> là người đầu tiên đưa ${chr.name} lên đỉnh 🏔️`;
  } else if (kq.isBest && kq.prevWho && kq.prevWho !== runPlayer) {
    // đây là khoảnh khắc "tranh giành" — nói thẳng ai vừa mất ngôi
    dong2 = `⚔️ <b>${esc(runPlayer)}</b> vừa soán ngôi của <b>${esc(kq.prevWho)}</b>, ` +
            `nhanh hơn <b>${fmtT(kq.prev - elapsed)}</b>!`;
  } else if (kq.isBest) {
    dong2 = `Kỷ lục mới của chính bạn — nhanh hơn lần trước <b>${fmtT(kq.prev - elapsed)}</b>.`;
  } else {
    const ai = kq.prevWho && kq.prevWho !== runPlayer
      ? `<b>${esc(kq.prevWho)}</b> vẫn giữ kỷ lục` : 'Kỷ lục của bạn vẫn là';
    dong2 = `${ai} <b>${fmtT(kq.prev)}</b> — chưa soán được.`;
  }

  document.getElementById('winText').innerHTML =
    `${chr.name} lên tới đỉnh <b>${LV.name}</b> trong <b>${fmtT(elapsed)}</b> — chế độ ` +
    (easyMode ? 'Dễ' : '<b>Cổ điển</b>') + '.<br>' + dong2 +
    (hang && hang.tong > 1
      ? `<br>Hạng <b>${hang.hang}</b>/${hang.tong} trong số các nhân vật bạn đã đưa lên đỉnh màn này.`
      : '') +
    (selLevel === 0 && !easyMode
      ? '<br><br>Thử <b>Vực Akatsuki</b> xem — mỏm ngắn hơn, khe rộng hơn.'
      : '');
  buildLevels();
  renderRecords();
  document.getElementById('win').classList.remove('hidden');
  document.getElementById('hud').classList.add('hidden');
}

let toastT = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 1400);
}

/* ---------------- vẽ ---------------- */
function render() {
  const W = cvs.clientWidth, H = cvs.clientHeight;
  updateScale();

  drawSky(ctx, W, H, cam.y, cam.scale);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(cam.scale, cam.scale);
  ctx.translate(-cam.x, -cam.y);

  const half = H / cam.scale / 2;
  drawTerrain(ctx, cam.y - half - 120, cam.y + half + 120);

  if (P) {
    ctx.save();
    ctx.translate(P.x, P.y);
    drawCharacter(ctx, chr, BODY_R);
    drawHammer(ctx, chr, tip.x - P.x, tip.y - P.y, BODY_R);
    ctx.restore();
  }
  ctx.restore();

  // con trỏ
  if (state === 'play') {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mouse.sx, mouse.sy, 7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(mouse.sx, mouse.sy, 1.5, 0, 7); ctx.stroke();
  }
}

function loop(t) {
  const dt = last ? Math.min(.05, (t - last) / 1000) : 0;
  last = t;
  if (state === 'play') update(dt);
  if (state !== 'menu') render();
  requestAnimationFrame(loop);
}

/* ---------------- input ---------------- */
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cvs.width = Math.round(cvs.clientWidth * dpr);
  cvs.height = Math.round(cvs.clientHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);

function setMouse(sx, sy) {
  mouse.sx = sx; mouse.sy = sy;
  const W = cvs.clientWidth, H = cvs.clientHeight;
  mouse.x = (sx - W / 2) / cam.scale + cam.x;
  mouse.y = (sy - H / 2) / cam.scale + cam.y;
}
cvs.addEventListener('mousemove', e => setMouse(e.clientX, e.clientY));
cvs.addEventListener('touchmove', e => {
  e.preventDefault();
  setMouse(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: false });
cvs.addEventListener('touchstart', e => setMouse(e.touches[0].clientX, e.touches[0].clientY));

window.addEventListener('keydown', e => {
  // đang gõ tên thì phím tắt phải im — nếu không, gõ chữ "m" sẽ tắt tiếng
  const el = document.activeElement;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
  if (e.key === 'm' || e.key === 'M') { SND.setMute(!SND.muted); showKeys(); return; }
  if (state === 'menu') return;
  if (e.key === 'Escape') toMenu();
  if (e.key === 'r' || e.key === 'R') startGame(easyMode);
});

/* ---------------- menu ---------------- */
function buildMenu() {
  const grid = document.getElementById('charGrid');
  grid.innerHTML = '';
  CHARACTERS.forEach((c, i) => {
    const card = document.createElement('div');
    card.className = 'card' + (i === sel ? ' sel' : '');
    const mini = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    mini.width = 74 * dpr; mini.height = 74 * dpr;
    const m = mini.getContext('2d');
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.translate(37, 50);
    drawCharacter(m, c, 17);
    card.appendChild(mini);
    card.insertAdjacentHTML('beforeend',
      `<div class="nm">${c.name}</div><div class="st">${c.sub.split('—')[0].trim()}</div>`);
    card.onclick = () => { sel = i; buildMenu(); };
    grid.appendChild(card);
  });
  showDetail();
}

function showDetail() {
  const c = CHARACTERS[sel];
  const bar = (label, v) =>
    `<div class="bar"><b>${label}</b><div class="track"><div class="fill" style="width:${Math.round(v * 100)}%"></div></div></div>`;
  document.getElementById('charDetail').innerHTML = `
    <div class="d-txt">
      <h3>${c.name}</h3>
      <div class="d-sub">${c.sub}</div>
      <p>${c.desc}</p>
    </div>
    <div class="bars">
      ${bar('Tầm với', c.reach)}
      ${bar('Độ bám', c.grip)}
      ${bar('Trọng lượng', c.weight)}
    </div>`;
}

/* ---------------- chọn màn ---------------- */
function buildLevels() {
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';
  LEVELS.forEach((L, i) => {
    const el = document.createElement('div');
    const xong = REC.levelCleared(L.id);
    el.className = 'lv-card' + (i === selLevel ? ' sel' : '') + (xong ? ' done' : '');
    const sao = '★'.repeat(L.stars) + `<i>${'★'.repeat(5 - L.stars)}</i>`;
    el.innerHTML =
      `<div class="lv-top"><h3>${L.name}</h3><span class="lv-sub">${L.sub}</span></div>
       <p>${L.desc}</p>
       <div class="lv-stars">${sao}</div>` +
      (xong ? '<span class="lv-done">đã chinh phục</span>' : '');
    el.onclick = () => {
      selLevel = i;
      localStorage.setItem('ninjaLevel', i);
      buildLevels();
      renderRecords();
    };
    grid.appendChild(el);
  });
}

/* ---------------- bảng xếp hạng ---------------- */
let recTab = false;                       // false = Cổ điển, true = Dễ

/* Ai đang nắm bao nhiêu kỷ lục — tính trên TẤT CẢ màn và chế độ. */
function renderHolders() {
  const box = document.getElementById('recHolders');
  const ds = REC.holders();
  if (!ds.length) { box.innerHTML = ''; box.className = ''; return; }
  box.className = 'holders';
  const [top, soTop] = ds[0];
  const conLai = ds.slice(1, 4)
    .map(([n, s]) => `<span class="other">${esc(n)} ${s}</span>`).join('');
  const dongDau = ds.length > 1 && ds[1][1] === soTop;
  box.innerHTML =
    `<span>${dongDau ? 'Đang hoà ngôi đầu:' : 'Đang dẫn đầu:'}</span>` +
    `<span class="crown">👑 ${esc(top)} · ${soTop} kỷ lục</span>` + conLai +
    (ds.length > 4 ? `<span>và ${ds.length - 4} người nữa</span>` : '');
}

function renderRecords() {
  renderHolders();
  const box = document.getElementById('recTable');
  const lvl = LEVELS[selLevel].id;
  const rows = REC.ranked(recTab, lvl);
  const daLen = rows.filter(x => x.r.t !== null).length;
  const daChoi = rows.some(x => x.r.runs > 0 || x.r.h > 0);
  box.innerHTML = '';

  if (!daChoi) {
    box.innerHTML = `<div class="rec-empty">Chưa có lượt nào ở <b>${LEVELS[selLevel].name}</b>,
      chế độ ${recTab ? 'Dễ' : 'Cổ điển'}. Leo thử một lượt đi — thời gian lên đỉnh của từng
      nhân vật sẽ hiện ở đây.</div>`;
    return;
  }

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  rows.forEach((x, i) => {
    const el = document.createElement('div');
    el.className = 'rec-row' + (x.r.t !== null ? ' done' : '') + (i === 0 && x.r.t !== null ? ' top1' : '');

    const pos = document.createElement('div');
    pos.className = 'pos';
    pos.textContent = x.r.t !== null ? (i + 1) : '–';
    el.appendChild(pos);

    const cv = document.createElement('canvas');
    cv.width = 34 * dpr; cv.height = 34 * dpr;
    const m = cv.getContext('2d');
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.translate(17, 24);
    drawCharacter(m, x.c, 8);
    el.appendChild(cv);

    const who = document.createElement('div');
    who.className = 'who';
    // dòng phụ ưu tiên cho biết AI đang giữ kỷ lục, đó mới là thứ để tranh nhau
    let phu;
    if (x.r.t !== null && x.r.who) phu = `giữ bởi ${esc(x.r.who)}${x.r.date ? ' · ' + x.r.date : ''}`;
    else if (x.r.h > 0 && x.r.whoH) phu = `xa nhất: ${esc(x.r.whoH)}`;
    else phu = `${x.r.runs} lượt`;
    who.innerHTML = `${x.c.name}<small>${phu}</small>`;
    el.appendChild(who);

    const tm = document.createElement('div');
    tm.className = 'tm' + (x.r.t === null ? ' none' : '');
    tm.textContent = x.r.t !== null ? fmtT(x.r.t) : 'chưa lên đỉnh';
    el.appendChild(tm);

    const hi = document.createElement('div');
    hi.className = 'hi';
    hi.textContent = x.r.h > 0 ? x.r.h.toFixed(1) + ' m' : '—';
    el.appendChild(hi);

    box.appendChild(el);
  });

  if (daLen === 0) {
    box.insertAdjacentHTML('beforeend',
      `<div class="rec-empty">Chưa nhân vật nào lên tới đỉnh — đang xếp theo độ cao xa nhất.</div>`);
  }
}

document.querySelectorAll('.rec-tabs button').forEach(b => {
  b.onclick = () => {
    recTab = b.dataset.easy === '1';
    document.querySelectorAll('.rec-tabs button').forEach(x => x.classList.toggle('on', x === b));
    renderRecords();
  };
});

/* Không có máy chủ chung nên "chơi chung" = tự sao chép kỷ lục ra text rồi
   dán vào nhóm chat để so kè. */
document.getElementById('btnShareRec').onclick = async () => {
  const box = document.getElementById('shareBox');
  const L = LEVELS[selLevel];
  const rows = REC.ranked(recTab, L.id).filter(x => x.r.runs > 0 || x.r.h > 0);
  if (!rows.length) {
    box.value = 'Chưa có kỷ lục nào để khoe — leo một lượt đã.';
  } else {
    const dong = rows.map((x, i) => {
      const hang = x.r.t !== null ? `${i + 1}.` : ' –';
      const kq = x.r.t !== null
        ? `lên đỉnh ${fmtT(x.r.t)} — ${x.r.who || 'Vô danh'}`
        : `cao nhất ${x.r.h.toFixed(1)}m${x.r.whoH ? ' — ' + x.r.whoH : ''}`;
      return `${hang} ${x.c.name} — ${kq}`;
    }).join('\n');
    const dan = REC.holders();
    const vua = dan.length ? `\n👑 Đang dẫn đầu: ${dan[0][0]} với ${dan[0][1]} kỷ lục` : '';
    box.value = `🏔️ LEO NÚI NINJA — ${L.name} (${recTab ? 'Dễ' : 'Cổ điển'})\n${dong}${vua}` +
                `\n\nChơi tại: https://phannguyen311221-design.github.io/ninja-climb/\nAi soán ngôi được không?`;
  }
  box.classList.remove('hidden');
  box.focus(); box.select();
  const btn = document.getElementById('btnShareRec');
  // toast nằm trong HUD (đang ẩn ở menu) nên báo ngay trên nút
  try {
    await navigator.clipboard.writeText(box.value);
    btn.textContent = 'Đã sao chép ✓';
  } catch (e) {
    // trang nhúng có thể chặn clipboard — text đã bôi đen sẵn, tự bấm Ctrl/Cmd+C
    btn.textContent = 'Bấm Ctrl/Cmd+C để chép';
  }
  setTimeout(() => { btn.textContent = 'Sao chép kỷ lục để khoe'; }, 2600);
};

document.getElementById('btnResetRec').onclick = () => {
  if (confirm('Xoá toàn bộ kỷ lục của cả 8 nhân vật, ở cả hai chế độ? Không khôi phục lại được.')) {
    REC.reset();
    best = 0; localStorage.removeItem('ninjaClimbBest');
    buildLevels();
    renderRecords();
  }
};

window.addEventListener('beforeunload', flushRun);

document.getElementById('btnClassic').onclick = () => startGame(false);
document.getElementById('btnEasy').onclick = () => startGame(true);
document.getElementById('btnWinAgain').onclick = () => startGame(easyMode);
document.getElementById('btnWinMenu').onclick = toMenu;

const nameInput = document.getElementById('playerName');
nameInput.value = playerName;
nameInput.addEventListener('input', () => {
  playerName = nameInput.value;
  localStorage.setItem('ninjaPlayer', playerName);
});

resize();
loadLevel(selLevel);
buildLevels();
buildMenu();
renderRecords();
setMouse(window.innerWidth * .6, window.innerHeight * .4);
requestAnimationFrame(loop);

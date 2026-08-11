/* =========================================================
   Nhân vật — toàn bộ hình ảnh được VẼ BẰNG CODE (canvas),
   không dùng bất kỳ asset gốc nào.
   reach / grip / weight nằm trong [0..1], game quy đổi sang
   thông số vật lý ở game.js.
   ========================================================= */

const CHARACTERS = [
  {
    id: 'naruto', name: 'Naruto', sub: 'Cân bằng — dễ làm quen',
    desc: 'Không giỏi nhất thứ gì nhưng cũng không tệ thứ gì. Lựa chọn an toàn cho lần leo đầu tiên.',
    reach: .50, grip: .55, weight: .50,
    hair: 'spiky', hairCol: '#f5c542', skin: '#f6cfa8',
    cloth: '#f07c12', cloth2: '#2b3a63', accent: '#ff9a2e',
    band: true, mark: 'whisker'
  },
  {
    id: 'sasuke', name: 'Sasuke', sub: 'Tầm với xa — bám kém',
    desc: 'Búa vươn rất xa, móc được mỏm đá mà người khác phải nhảy. Đổi lại chạm đá là trượt.',
    reach: .80, grip: .30, weight: .45,
    hair: 'duck', hairCol: '#2a2f45', skin: '#f6cfa8',
    cloth: '#28406e', cloth2: '#e9edf7', accent: '#6f8ecb',
    band: true, mark: null
  },
  {
    id: 'sakura', name: 'Sakura', sub: 'Bám chắc — tầm với ngắn',
    desc: 'Đặt búa vào đâu là dính ở đó. Rất khó tuột dốc, nhưng phải leo từng nấc một.',
    reach: .30, grip: .85, weight: .55,
    hair: 'long', hairCol: '#f08fb4', skin: '#fbd9b6',
    cloth: '#c0392b', cloth2: '#f4e2d0', accent: '#ff8fb0',
    band: 'top', mark: 'diamond'
  },
  {
    id: 'kakashi', name: 'Kakashi', sub: 'Nhẹ và ổn định',
    desc: 'Nhẹ hơn trung bình nên hất người lên dễ, lực rơi cũng nhẹ hơn. Kiểm soát tốt.',
    reach: .60, grip: .60, weight: .40,
    hair: 'spiky', hairCol: '#cfd6e4', skin: '#f6cfa8',
    cloth: '#1f2a44', cloth2: '#3c4a2e', accent: '#9fb0d0',
    band: 'slant', mark: 'mask'
  },
  {
    id: 'gaara', name: 'Gaara', sub: 'Nặng — lì đòn',
    desc: 'Nặng nhất bảng. Gió không lay được, nhưng rơi thì rơi nhanh và bật nảy ít.',
    reach: .45, grip: .75, weight: .90,
    hair: 'messy', hairCol: '#a8342a', skin: '#f3d3b5',
    cloth: '#7d2b2b', cloth2: '#c8b48a', accent: '#d9a441',
    band: false, mark: 'ai'
  },
  {
    id: 'lee', name: 'Rock Lee', sub: 'Siêu nhẹ — bật nhanh',
    desc: 'Nhẹ như lông hồng: một cú đẩy búa là bay. Tầm với ngắn nên phải leo bằng nhịp điệu.',
    reach: .25, grip: .70, weight: .20,
    hair: 'bowl', hairCol: '#1a1c26', skin: '#f6cfa8',
    cloth: '#1f7a4d', cloth2: '#e2762c', accent: '#2ecc71',
    band: 'waist', mark: 'brow'
  },
  {
    id: 'itachi', name: 'Itachi', sub: 'Tầm với dài nhất — rất trơn',
    desc: 'Cây búa dài nhất game. Với tới đâu cũng được, nhưng bám kém nhất — chỉ dành cho tay quen.',
    reach: .95, grip: .25, weight: .50,
    hair: 'ponytail', hairCol: '#20222e', skin: '#f0d2b4',
    cloth: '#15161d', cloth2: '#b3312e', accent: '#e04b48',
    band: 'scratch', mark: 'lines'
  },
  {
    id: 'hinata', name: 'Hinata', sub: 'Bám chắc nhất',
    desc: 'Độ bám cao nhất bảng — gần như không bao giờ trượt khỏi mỏm đá đã móc được.',
    reach: .35, grip: .95, weight: .35,
    hair: 'long', hairCol: '#2f3a63', skin: '#fadfc4',
    cloth: '#e9e4f2', cloth2: '#8f7fbf', accent: '#b9a7e0',
    band: false, mark: 'byakugan'
  }
];

/* ---------- tiện ích vẽ ---------- */
function _blob(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function _drawHairBack(ctx, c, hx, hy, hr) {
  ctx.fillStyle = c.hairCol;
  if (c.hair === 'long') {
    ctx.beginPath();
    ctx.moveTo(hx - hr * 1.15, hy - hr * .2);
    ctx.quadraticCurveTo(hx - hr * 1.5, hy + hr * 2.6, hx - hr * .5, hy + hr * 2.7);
    ctx.lineTo(hx + hr * .5, hy + hr * 2.7);
    ctx.quadraticCurveTo(hx + hr * 1.5, hy + hr * 2.6, hx + hr * 1.15, hy - hr * .2);
    ctx.closePath();
    ctx.fill();
  } else if (c.hair === 'ponytail') {
    ctx.beginPath();
    ctx.moveTo(hx - hr * .3, hy + hr * .3);
    ctx.quadraticCurveTo(hx - hr * .1, hy + hr * 2.9, hx + hr * .25, hy + hr * 3.1);
    ctx.quadraticCurveTo(hx + hr * .75, hy + hr * 2.6, hx + hr * .55, hy + hr * .3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.cloth2;
    ctx.fillRect(hx - hr * .18, hy + hr * 2.5, hr * .7, hr * .28);
    ctx.fillStyle = c.hairCol;
  }
}

function _drawHairFront(ctx, c, hx, hy, hr) {
  ctx.fillStyle = c.hairCol;
  const spike = (ang, len, w) => {
    const a = ang, ca = Math.cos(a), sa = Math.sin(a);
    const bx = hx + ca * hr * .82, by = hy + sa * hr * .82;
    const px = -sa, py = ca;
    _blob(ctx, [
      [bx + px * w, by + py * w],
      [bx + ca * len, by + sa * len],
      [bx - px * w, by - py * w]
    ]);
  };

  switch (c.hair) {
    case 'spiky':
      ctx.beginPath(); ctx.arc(hx, hy, hr * .98, Math.PI, 0); ctx.fill();
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i + .5) / 9 * Math.PI;
        spike(a, hr * (.5 + .28 * ((i * 7) % 3)), hr * .3);
      }
      break;
    case 'duck':
      ctx.beginPath(); ctx.arc(hx, hy, hr * 1.02, Math.PI * .92, Math.PI * .08); ctx.fill();
      for (let i = 0; i < 5; i++) spike(Math.PI * 1.05 + i * .18, hr * .75, hr * .34);
      // hai lọn tóc hai bên mặt
      _blob(ctx, [[hx - hr * 1.0, hy - hr * .35], [hx - hr * 1.15, hy + hr * 1.15], [hx - hr * .62, hy + hr * .1]]);
      _blob(ctx, [[hx + hr * 1.0, hy - hr * .35], [hx + hr * 1.15, hy + hr * 1.15], [hx + hr * .62, hy + hr * .1]]);
      break;
    case 'bowl':
      ctx.beginPath();
      ctx.arc(hx, hy - hr * .05, hr * 1.1, Math.PI, 0);
      ctx.lineTo(hx + hr * 1.1, hy - hr * .18);
      ctx.lineTo(hx - hr * 1.1, hy - hr * .18);
      ctx.closePath(); ctx.fill();
      break;
    case 'messy':
      ctx.beginPath(); ctx.arc(hx, hy, hr * 1.0, Math.PI * 1.05, Math.PI * -.05); ctx.fill();
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * 1.05 + i * .3;
        ctx.beginPath();
        ctx.arc(hx + Math.cos(a) * hr * .8, hy + Math.sin(a) * hr * .8, hr * .36, 0, 7);
        ctx.fill();
      }
      break;
    case 'long':
    case 'ponytail':
      ctx.beginPath(); ctx.arc(hx, hy, hr * 1.03, Math.PI, 0); ctx.fill();
      ctx.fillRect(hx - hr * 1.03, hy - hr * .45, hr * 2.06, hr * .5);
      // hai lọn tóc ôm má, chừa mặt ở giữa
      _blob(ctx, [[hx - hr * 1.03, hy - hr * .4], [hx - hr * 1.03, hy + hr * .95],
                  [hx - hr * .66, hy + hr * .2]]);
      _blob(ctx, [[hx + hr * 1.03, hy - hr * .4], [hx + hr * 1.03, hy + hr * .95],
                  [hx + hr * .66, hy + hr * .2]]);
      break;
  }
}

function _drawBand(ctx, c, hx, hy, hr) {
  if (!c.band) return;
  const plate = (x, y, w, h, rot) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#9aa4b8';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#5b6478'; ctx.lineWidth = Math.max(.6, h * .1);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    // xoáy lá (đơn giản hoá, vẽ tay)
    ctx.strokeStyle = '#3f4759'; ctx.lineWidth = Math.max(.7, h * .14);
    ctx.beginPath();
    ctx.arc(0, h * .05, h * .22, Math.PI * .3, Math.PI * 1.9);
    ctx.lineTo(h * .34, h * .34);
    ctx.stroke();
    if (c.band === 'scratch') {
      ctx.strokeStyle = '#2b303c'; ctx.lineWidth = Math.max(.8, h * .12);
      ctx.beginPath(); ctx.moveTo(-w * .38, h * .34); ctx.lineTo(w * .38, -h * .34); ctx.stroke();
    }
    ctx.restore();
  };

  if (c.band === 'top') {
    ctx.beginPath(); ctx.arc(hx, hy - hr * .30, hr * 1.02, Math.PI * 1.12, Math.PI * 1.88);
    ctx.lineWidth = hr * .26; ctx.strokeStyle = c.cloth; ctx.stroke();
    return;
  }
  if (c.band === 'waist') return; // Lee thắt ở eo, không có ở trán

  const rot = c.band === 'slant' ? -0.30 : 0;
  const by = hy - hr * .56;                    // nằm trên trán, KHÔNG chạm mắt
  ctx.save();
  ctx.translate(hx, by); ctx.rotate(rot);
  ctx.fillStyle = '#2b3a63';
  ctx.fillRect(-hr * 1.1, -hr * .22, hr * 2.2, hr * .44);
  ctx.restore();
  plate(hx + (rot ? -hr * .16 : 0), by + (rot ? hr * .05 : 0), hr * 1.0, hr * .44, rot);
}

function _drawFace(ctx, c, hx, hy, hr) {
  const eyeY = hy + hr * .12, ex = hr * .40;

  if (c.mark === 'mask') {                       // Kakashi: khẩu trang che nửa mặt
    ctx.fillStyle = c.cloth;
    ctx.beginPath();
    ctx.arc(hx, hy, hr * .99, Math.PI * .02, Math.PI * .98);
    ctx.closePath(); ctx.fill();
  }
  if (c.mark === 'ai') {                         // Gaara: quầng mắt + dấu trên trán
    ctx.fillStyle = 'rgba(50,30,45,.38)';
    ctx.beginPath(); ctx.ellipse(hx - ex, eyeY, hr * .36, hr * .38, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + ex, eyeY, hr * .36, hr * .38, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b3312e';
    ctx.font = `bold ${hr * .62}px serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('愛', hx + hr * .52, hy - hr * .52);
  }
  if (c.mark === 'diamond') {                    // Sakura: dấu trên trán
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(hx, hy - hr * .68); ctx.lineTo(hx + hr * .13, hy - hr * .5);
    ctx.lineTo(hx, hy - hr * .32); ctx.lineTo(hx - hr * .13, hy - hr * .5);
    ctx.closePath(); ctx.fill();
  }

  // mắt — cố ý to, vì lúc chơi cả người chỉ cao ~55px trên màn hình
  const pale = c.mark === 'byakugan';
  const erx = hr * .21, ery = hr * .27;
  const eye = (x, y) => {
    ctx.fillStyle = '#fdfdff';
    ctx.beginPath(); ctx.ellipse(x, y, erx, ery, 0, 0, 7); ctx.fill();
    ctx.fillStyle = pale ? '#cfc6e8' : '#232838';
    ctx.beginPath(); ctx.ellipse(x, y + ery * .12, erx * (pale ? .35 : .62), ery * (pale ? .4 : .72), 0, 0, 7); ctx.fill();
  };
  if (c.mark !== 'mask') { eye(hx - ex, eyeY); eye(hx + ex, eyeY); }
  else eye(hx + ex, eyeY - hr * .06);

  if (c.mark === 'whisker') {                    // Naruto: vạch má
    ctx.strokeStyle = 'rgba(120,85,60,.75)'; ctx.lineWidth = hr * .06;
    for (let s of [-1, 1]) for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(hx + s * hr * .68, eyeY + hr * (.16 + i * .22));
      ctx.lineTo(hx + s * hr * .97, eyeY + hr * (.12 + i * .24));
      ctx.stroke();
    }
  }
  if (c.mark === 'brow') {                       // Lee: lông mày dày
    ctx.fillStyle = c.hairCol;
    ctx.fillRect(hx - ex - hr * .26, eyeY - hr * .40, hr * .52, hr * .19);
    ctx.fillRect(hx + ex - hr * .26, eyeY - hr * .40, hr * .52, hr * .19);
  }
  if (c.mark === 'lines') {                      // Itachi: nếp hằn dưới mắt
    ctx.strokeStyle = 'rgba(60,45,45,.5)'; ctx.lineWidth = hr * .07;
    for (let s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx + s * ex, eyeY + hr * .28);
      ctx.lineTo(hx + s * (ex - hr * .08), eyeY + hr * .62);
      ctx.stroke();
    }
  }
}

/**
 * Vẽ nhân vật ngồi trong vại. Gốc toạ độ = tâm vại, R = bán kính vại.
 */
function drawCharacter(ctx, c, R) {
  const hr = R * .50;              // bán kính đầu
  const hy = -R * 1.30;            // tâm đầu (đủ cao để lộ cằm + vai trên vành vại)
  const hx = 0;

  ctx.save();
  ctx.lineJoin = 'round';

  _drawHairBack(ctx, c, hx, hy, hr);

  // thân + tay
  ctx.fillStyle = c.cloth;
  ctx.beginPath();
  ctx.moveTo(-R * .58, -R * .1);
  ctx.quadraticCurveTo(-R * .52, hy + hr * .75, 0, hy + hr * .72);
  ctx.quadraticCurveTo(R * .52, hy + hr * .75, R * .58, -R * .1);
  ctx.closePath(); ctx.fill();
  // cổ áo
  ctx.fillStyle = c.cloth2;
  ctx.beginPath();
  ctx.moveTo(-R * .34, hy + hr * .78);
  ctx.lineTo(0, hy + hr * 1.25);
  ctx.lineTo(R * .34, hy + hr * .78);
  ctx.closePath(); ctx.fill();

  // mây đỏ trên áo choàng Akatsuki
  if (c.id === 'itachi') {
    ctx.fillStyle = c.cloth2;
    for (const [cx, cy] of [[-R * .3, -R * .35], [R * .28, -R * .55]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * .14, 0, 7);
      ctx.arc(cx + R * .13, cy - R * .06, R * .1, 0, 7);
      ctx.arc(cx - R * .13, cy - R * .04, R * .09, 0, 7);
      ctx.fill();
    }
  }

  // đầu
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.ellipse(hx, hy, hr * .96, hr, 0, 0, 7); ctx.fill();

  // tóc & băng trán vẽ TRƯỚC, mặt vẽ SAU — để mái tóc không bao giờ nuốt mất mắt
  _drawHairFront(ctx, c, hx, hy, hr);
  _drawBand(ctx, c, hx, hy, hr);
  _drawFace(ctx, c, hx, hy, hr);

  // ----- cái vại -----
  const rimY = -R * .38, botY = R * 1.02, rimW = R * .98, botW = R * .66;
  const g = ctx.createLinearGradient(-rimW, 0, rimW, 0);
  g.addColorStop(0, '#4a3524'); g.addColorStop(.35, '#7d5c3c');
  g.addColorStop(.75, '#5f452e'); g.addColorStop(1, '#3a2a1c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-rimW, rimY);
  ctx.quadraticCurveTo(-rimW * 1.12, botY * .55, -botW, botY);
  ctx.quadraticCurveTo(0, botY * 1.22, botW, botY);
  ctx.quadraticCurveTo(rimW * 1.12, botY * .55, rimW, rimY);
  ctx.closePath(); ctx.fill();
  // vành vại
  ctx.strokeStyle = '#2f2317'; ctx.lineWidth = R * .1;
  ctx.beginPath(); ctx.ellipse(0, rimY, rimW, R * .2, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#241a11';
  ctx.beginPath(); ctx.ellipse(0, rimY, rimW * .92, R * .17, 0, 0, 7); ctx.fill();
  // đai vại theo màu nhân vật
  ctx.strokeStyle = c.accent; ctx.lineWidth = R * .09; ctx.globalAlpha = .85;
  ctx.beginPath();
  ctx.moveTo(-rimW * .96, R * .18);
  ctx.quadraticCurveTo(0, R * .42, rimW * .96, R * .18);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.restore();
}

/** Vẽ cây búa từ tâm vại tới đầu búa (toạ độ tương đối). */
function drawHammer(ctx, c, tx, ty, R) {
  const len = Math.hypot(tx, ty) || 1;
  const ux = tx / len, uy = ty / len;
  const px = -uy, py = ux;

  // cán
  const w = R * .13;
  ctx.fillStyle = '#8a6034';
  _blob(ctx, [
    [px * w, py * w], [tx + px * w * .8, ty + py * w * .8],
    [tx - px * w * .8, ty - py * w * .8], [-px * w, -py * w]
  ]);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = R * .04;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, ty); ctx.stroke();

  // đầu búa
  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(Math.atan2(uy, ux));
  const hw = R * .62, hh = R * .36;
  const g = ctx.createLinearGradient(0, -hh, 0, hh);
  g.addColorStop(0, '#c9d2e2'); g.addColorStop(.5, '#8b95a8'); g.addColorStop(1, '#5a6273');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-hw * .35, -hh);
  ctx.lineTo(hw * .5, -hh * .78);
  ctx.quadraticCurveTo(hw * .95, 0, hw * .5, hh * .78);
  ctx.lineTo(-hw * .35, hh);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(-hw * .45, -hh * .95, hw * .16, hh * 1.9);
  ctx.restore();
}

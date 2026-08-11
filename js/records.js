/* =========================================================
   Kỷ lục: lưu theo TỪNG nhân vật và TỪNG chế độ.
   - t: thời gian leo tới đỉnh nhanh nhất (giây), null nếu chưa từng lên tới đỉnh
   - h: độ cao xa nhất đạt được (mét)
   - runs: số lượt đã chơi
   Lưu trong localStorage, không gửi đi đâu cả.
   ========================================================= */

const REC = {
  KEY: 'ninjaClimbRecords',
  data: null,

  load() {
    if (this.data) return this.data;
    try { this.data = JSON.parse(localStorage.getItem(this.KEY)) || {}; }
    catch (e) { this.data = {}; }
    return this.data;
  },

  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) { }
  },

  /* khoá gồm cả MÀN: mỗi màn một bảng riêng, không trộn vào nhau */
  _k(id, easy, lvl) { return id + '|' + (easy ? 'easy' : 'classic') + '|' + lvl; },

  _row(id, easy, lvl) {
    const d = this.load(), k = this._k(id, easy, lvl);
    // who = ai đang giữ kỷ lục thời gian, whoH = ai giữ kỷ lục độ cao
    if (!d[k]) d[k] = { t: null, h: 0, runs: 0, date: null, who: null, whoH: null };
    return d[k];
  },

  get(id, easy, lvl) { return this._row(id, easy, lvl); },

  startRun(id, easy, lvl) { this._row(id, easy, lvl).runs++; this.save(); },

  /** ghi độ cao xa nhất; trả về {isBest, prevWho} */
  noteHeight(id, easy, lvl, h, who) {
    const r = this._row(id, easy, lvl);
    if (h > r.h + 0.05) {
      const prevWho = r.whoH;
      r.h = h; r.whoH = who;
      this.save();
      return { isBest: true, prevWho };
    }
    return { isBest: false, prevWho: r.whoH };
  },

  /** ghi thời gian lên đỉnh; trả về {isBest, prev, prevWho} */
  noteWin(id, easy, lvl, t, maxH, who) {
    const r = this._row(id, easy, lvl);
    const prev = r.t, prevWho = r.who;
    const isBest = prev === null || t < prev;
    if (isBest) {
      r.t = t;
      r.who = who;
      r.date = new Date().toLocaleDateString('vi-VN');
    }
    if (maxH > r.h) { r.h = maxH; r.whoH = who; }
    this.save();
    return { isBest, prev, prevWho };
  },

  /** Đếm số kỷ lục mỗi người đang nắm, trên toàn bộ màn và chế độ.
      Đây là thứ để mọi người tranh nhau. */
  holders() {
    const d = this.load(), dem = {};
    for (const k in d) {
      const w = d[k].who;
      if (d[k].t !== null && w) dem[w] = (dem[w] || 0) + 1;
    }
    return Object.entries(dem).sort((a, b) => b[1] - a[1]);
  },

  /** đã lên đỉnh thì xếp theo thời gian; chưa lên đỉnh thì xếp theo độ cao */
  ranked(easy, lvl) {
    return CHARACTERS.map(c => ({ c, r: this.get(c.id, easy, lvl) }))
      .sort((a, b) => {
        if (a.r.t !== null && b.r.t !== null) return a.r.t - b.r.t;
        if (a.r.t !== null) return -1;
        if (b.r.t !== null) return 1;
        return b.r.h - a.r.h;
      });
  },

  /** thứ hạng của một nhân vật đã lên đỉnh (1-based), null nếu chưa lên đỉnh */
  rankOf(id, easy, lvl) {
    const list = this.ranked(easy, lvl).filter(x => x.r.t !== null);
    const i = list.findIndex(x => x.c.id === id);
    return i < 0 ? null : { hang: i + 1, tong: list.length };
  },

  /** đã chinh phục màn này chưa (bất kỳ nhân vật nào, chế độ Cổ điển) */
  levelCleared(lvl) {
    return CHARACTERS.some(c => this.get(c.id, false, lvl).t !== null);
  },

  reset() { this.data = {}; this.save(); }
};

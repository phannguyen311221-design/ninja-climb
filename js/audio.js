/* =========================================================
   Âm thanh — tổng hợp 100% bằng WebAudio, không dùng file nhạc nào.
   Gồm: nhạc nền ambient (tự sinh, thưa dần khi lên cao),
        tiếng gió khi rơi, tiếng tiếp đất, tiếng búa, và
        đoạn nhạc "não nề" khi rơi mất nhiều mét.
   ========================================================= */

const SND = {
  ctx: null,
  muted: localStorage.getItem('ninjaMute') === '1',
  master: null, musicBus: null, sfxBus: null, verbSend: null,
  noiseBuf: null,
  wind: null, windFilt: null,
  drone: [], droneFilt: null,
  timer: null, nextTime: 0, step: 0,
  stepDur: 0.46,        // độ dài 1 phách, giây
  h01: 0,                       // 0 = chân núi, 1 = đỉnh
  lastHammer: 0, lastLand: 0,

  /* ---------- khởi tạo (phải gọi sau một thao tác của người dùng) ---------- */
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(ctx.destination);

    // vang vọng núi non: convolver với impulse tự sinh từ nhiễu trắng
    const verb = ctx.createConvolver();
    verb.buffer = this._impulse(3.2, 2.4);
    const verbOut = ctx.createGain(); verbOut.gain.value = .55;
    verb.connect(verbOut).connect(this.master);
    this.verbSend = ctx.createGain(); this.verbSend.gain.value = 1;
    this.verbSend.connect(verb);

    this.musicBus = ctx.createGain(); this.musicBus.gain.value = .34;
    this.musicBus.connect(this.master);
    this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = .9;
    this.sfxBus.connect(this.master);

    this.noiseBuf = this._noise(2);
    this._buildWind();
    this._buildDrone();

    this.nextTime = ctx.currentTime + .1;
    this.timer = setInterval(() => this._schedule(), 60);
  },

  setMute(m) {
    this.muted = m;
    localStorage.setItem('ninjaMute', m ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, .05);
  },

  /* độ cao 0..1 — càng lên cao nhạc càng thưa và cao giọng */
  setHeight(h01) { this.h01 = Math.max(0, Math.min(1, h01)); },

  /* ---------- hạ tầng ---------- */
  _noise(sec) {
    const n = Math.floor(this.ctx.sampleRate * sec);
    const b = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  },

  _impulse(sec, decay) {
    const rate = this.ctx.sampleRate, n = Math.floor(rate * sec);
    const b = this.ctx.createBuffer(2, n, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
      }
    }
    return b;
  },

  _buildWind() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = 420; filt.Q.value = .7;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(filt).connect(g).connect(this.master);
    src.start();
    this.wind = g; this.windFilt = filt;
  },

  _buildDrone() {
    const ctx = this.ctx;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 420; filt.Q.value = .6;
    const g = ctx.createGain(); g.gain.value = .16;
    filt.connect(g).connect(this.musicBus);

    // LFO chậm mở/đóng bộ lọc cho tiếng nền "thở"
    const lfo = ctx.createOscillator(); lfo.frequency.value = .06;
    const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 170;
    lfo.connect(lfoAmt).connect(filt.frequency); lfo.start();

    for (const [f, type, det] of [[55, 'sine', 0], [82.4, 'triangle', 4], [110, 'sine', -5]]) {
      const o = ctx.createOscillator();
      o.type = type; o.frequency.value = f; o.detune.value = det;
      o.connect(filt); o.start();
      this.drone.push(o);
    }
    this.droneFilt = filt;
  },

  /* ---------- nhạc nền ----------
     Bản nhạc GỐC do mình soạn, thang ngũ cung "yo" kiểu Nhật, nhịp chậm,
     âm sắc gảy như đàn koto. KHÔNG phải và không chép từ bản nhạc phim nào.

     Bậc trong SCALE (nửa cung tính từ La): -1 = nghỉ.
     Mỗi cặp [bậc, số phách]; 1 phách = stepDur giây.                        */
  SCALE: [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24],
  //      A3 C4 D4 E4 G4  A4  C5  D5  E5  G5  A5

  MELODY: [
    // câu 1 — mở đầu, dâng lên rồi lắng xuống
    [3, 2], [5, 1], [4, 3], [3, 1], [2, 2], [1, 3], [-1, 1],
    [2, 1], [3, 2], [1, 1], [0, 4], [-1, 2],
    // câu 2 — nhắc lại, cao hơn một quãng
    [5, 2], [6, 1], [7, 3], [6, 1], [5, 2], [4, 3], [-1, 1],
    [3, 1], [4, 2], [5, 4], [-1, 2],
    // câu 3 — cao trào nhẹ rồi buông
    [7, 2], [8, 2], [7, 1], [6, 3], [5, 2], [6, 1], [5, 3], [-1, 1],
    [4, 2], [3, 2], [2, 4], [-1, 2],
    // câu 4 — về nhà
    [1, 2], [3, 1], [2, 3], [1, 2], [0, 5], [-1, 4]
  ],

  mi: 0,          // vị trí trong MELODY
  beat: 0,        // đếm phách để rải hợp âm nền
  nextPad: 0, padN: 0,

  _schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    // Nếu tab bị ẩn, setInterval bị bóp và nextTime tụt lại hàng chục giây.
    // Không đồng bộ lại thì lúc quay lại tab sẽ dội một tràng nốt cùng lúc.
    if (this.nextTime < now) this.nextTime = now + .05;
    let guard = 0;
    while (this.nextTime < now + .45 && guard++ < 8) {
      const beats = this._playStep(this.nextTime);
      this.nextTime += this.stepDur * beats;   // nốt dài ngắn khác nhau
    }
  },

  /** Phát nốt kế tiếp của giai điệu, trả về số phách tới nốt sau. */
  _playStep(t) {
    const [deg, beats] = this.MELODY[this.mi];
    this.mi = (this.mi + 1) % this.MELODY.length;

    // hợp âm nền rải mỗi 16 phách. Phách tăng theo bước không đều nên phải
    // so với mốc kế tiếp, dùng "% 16 === 0" sẽ trượt và gần như không bao giờ khớp.
    if (this.beat >= this.nextPad) {
      const goc = 110 * Math.pow(2, (this.padN++ % 2 ? 5 : 0) / 12);
      this._pad(t, goc, .16, this.stepDur * 15);
      this._pad(t + .04, goc * 1.4983, .10, this.stepDur * 15);
      this.nextPad += 16;
    }
    this.beat += beats;

    if (deg >= 0) {
      const f = 220 * Math.pow(2, this.SCALE[deg] / 12);
      const dai = this.stepDur * beats;
      // lên cao thì nhỏ tiếng lại và thêm quãng tám mỏng, nghe loãng như không khí
      const vol = .62 - this.h01 * .18;
      this._pluck(t, f, vol, dai);
      if (this.h01 > .5) this._pluck(t + .09, f * 2, (this.h01 - .5) * .3, dai * .6);
    }
    return beats;
  },

  /** Tiếng gảy kiểu koto: vào nhanh, tắt dần, có chút hài âm cho sáng. */
  _pluck(t, f, vol, dur) {
    const ctx = this.ctx;
    const tat = Math.min(4.2, Math.max(1.1, dur * 1.5));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * .5, t + .012);      // gảy: vào rất nhanh
    g.gain.exponentialRampToValueAtTime(0.0001, t + tat);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3600, t);
    lp.frequency.exponentialRampToValueAtTime(700, t + tat * .8);
    lp.connect(g);

    for (const [mul, amt, type] of [[1, 1, 'triangle'], [2, .28, 'sine'], [3.01, .12, 'sine']]) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = f * mul;
      o.detune.value = (mul - 1) * 5;
      og.gain.value = amt;
      o.connect(og).connect(lp);
      o.start(t); o.stop(t + tat + .05);
    }
    g.connect(this.musicBus); g.connect(this.verbSend);
  },

  /** Nền êm giữ dài dưới giai điệu. */
  _pad(t, f, vol, dur) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 1.4);
    g.gain.setValueAtTime(vol, t + dur * .55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 900;
    lp.connect(g);
    for (const d of [-6, 6]) {
      const o = ctx.createOscillator();
      o.type = 'sine'; o.frequency.value = f; o.detune.value = d;
      o.connect(lp); o.start(t); o.stop(t + dur + .1);
    }
    g.connect(this.musicBus); g.connect(this.verbSend);
  },

  _bell(t, f, vol) {
    const ctx = this.ctx, dur = 2.6;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    o2.type = 'sine'; o2.frequency.value = f * 2; o2.detune.value = 6;
    const g2 = ctx.createGain(); g2.gain.value = .22;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * .5, t + .03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g2).connect(g);
    g.connect(this.musicBus); g.connect(this.verbSend);
    o.start(t); o2.start(t); o.stop(t + dur); o2.stop(t + dur);
  },

  /* ---------- tiếng gió khi rơi ---------- */
  setFall(level) {
    if (!this.ctx || !this.wind) return;
    const t = this.ctx.currentTime;
    this.wind.gain.setTargetAtTime(level * .32, t, .09);
    this.windFilt.frequency.setTargetAtTime(360 + level * 1500, t, .12);
  },

  /* ---------- tiếng búa gõ đá ---------- */
  hammer(v) {
    if (!this.ctx || performance.now() - this.lastHammer < 55) return;
    this.lastHammer = performance.now();
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(150 + v * 110, t);
    o.frequency.exponentialRampToValueAtTime(58, t + .09);
    g.gain.setValueAtTime(Math.min(.2, .05 + v * .18), t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .13);
    o.connect(g).connect(this.sfxBus);
    o.start(t); o.stop(t + .14);
    this._click(t, .05 + v * .10, 2600);
  },

  /* ---------- tiếp đất: càng rơi mạnh càng nặng ---------- */
  land(v) {
    if (!this.ctx || performance.now() - this.lastLand < 90) return;
    this.lastLand = performance.now();
    const ctx = this.ctx, t = ctx.currentTime;

    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(95 + v * 45, t);
    o.frequency.exponentialRampToValueAtTime(34, t + .16 + v * .1);
    g.gain.setValueAtTime(.12 + v * .34, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .28 + v * .2);
    o.connect(g).connect(this.sfxBus);
    o.start(t); o.stop(t + .5);

    this._click(t, .12 + v * .3, 900 + v * 900, .16 + v * .12);
    if (v > .55) {                                  // cú nện mạnh: thêm tiếng vọng
      const s = ctx.createBufferSource(); s.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
      const gg = ctx.createGain();
      gg.gain.setValueAtTime(v * .3, t);
      gg.gain.exponentialRampToValueAtTime(.0001, t + .6);
      s.connect(f).connect(gg); gg.connect(this.sfxBus); gg.connect(this.verbSend);
      s.start(t); s.stop(t + .6);
    }
  },

  _click(t, vol, freq, dur = .09) {
    const ctx = this.ctx;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf;
    s.playbackRate.value = .8 + Math.random() * .5;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(this.sfxBus);
    s.start(t); s.stop(t + dur + .02);
  },

  /* ---------- rơi mất nhiều mét: 3 nốt đi xuống, cay đắng ---------- */
  despair(lostM) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const base = 330, steps = [0, -3, -7];
    const vol = Math.min(.85, .35 + lostM / 30);
    steps.forEach((st, i) => {
      this._bell(t + i * .26, base * Math.pow(2, st / 12), vol * (1 - i * .12));
    });
  },

  /* ---------- lên tới đỉnh ---------- */
  victory() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [0, 4, 7, 12, 16, 19].forEach((st, i) => {
      this._bell(t + i * .16, 330 * Math.pow(2, st / 12), .9 - i * .06);
    });
  }
};

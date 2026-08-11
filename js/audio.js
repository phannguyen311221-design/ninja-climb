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
  stepDur: 0.62,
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

  /* ---------- nhạc nền: ngũ cung thứ, nốt rơi thưa thớt ---------- */
  _schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    // Nếu tab bị ẩn, setInterval bị bóp và nextTime tụt lại hàng chục giây.
    // Không đồng bộ lại thì lúc quay lại tab sẽ dội một tràng nốt cùng lúc.
    if (this.nextTime < now) this.nextTime = now + .05;
    let guard = 0;
    while (this.nextTime < now + .45 && guard++ < 8) {
      this._playStep(this.nextTime);
      this.nextTime += this.stepDur;
    }
  },

  _playStep(t) {
    const s = this.step++;
    const h = this.h01;
    // càng lên cao càng thưa nốt (không khí loãng dần)
    const density = .52 - h * .24;
    if (Math.random() > density) return;

    const SCALE = [0, 3, 5, 7, 10, 12, 15];             // ngũ cung La thứ
    const deg = SCALE[Math.floor(Math.random() * SCALE.length)];
    const oct = h > .55 ? 12 : 0;
    const f = 220 * Math.pow(2, (deg + oct) / 12);
    this._bell(t, f, .5 + Math.random() * .3);
    // thỉnh thoảng thêm nốt bè quãng năm
    if (s % 4 === 0) this._bell(t + .06, f * 1.4983, .28);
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

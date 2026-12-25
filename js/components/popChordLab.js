/**
 * 流行钢琴和弦进行 & 左手伴奏织体实时演奏工作台
 * 支持 5 大经典和弦进行 × 4 种左手伴奏织体 + 实时键盘双色高亮 + Web Audio 自动演奏 + BPM 调速
 */

import { playPianoNote, playChord } from '../audioEngine.js';
import { buildPianoKeysSVG } from './keyboardLab.js';

const PROGRESSIONS = [
  {
    id: 'p-1645',
    name: '经典流行 1–6–4–5',
    desc: '流行弹唱启蒙第一套进行，结构明快温暖，几乎所有新手第一首自弹自唱都从这里开始。',
    chords: [
      { roman: 'I', name: 'C', bass: 48, fifth: 55, oct: 60, rh: [60, 64, 67], notes: 'C-E-G' },
      { roman: 'vi', name: 'Am', bass: 45, fifth: 52, oct: 57, rh: [60, 64, 69], notes: 'A-C-E' },
      { roman: 'IV', name: 'F', bass: 41, fifth: 48, oct: 53, rh: [60, 65, 69], notes: 'F-A-C' },
      { roman: 'V', name: 'G', bass: 43, fifth: 50, oct: 55, rh: [59, 62, 67], notes: 'G-B-D' }
    ]
  },
  {
    id: 'p-4536',
    name: '华语抒情 4–5–3–6–2–5–1',
    desc: '周杰伦、林俊杰、日系动漫抒情歌最催泪的黄金进行，大量使用大七/小七和弦营造温柔都市感。',
    chords: [
      { roman: 'IVmaj7', name: 'Fmaj7', bass: 41, fifth: 48, oct: 53, rh: [60, 64, 69], notes: 'F-A-C-E' },
      { roman: 'V6', name: 'G6', bass: 43, fifth: 50, oct: 55, rh: [59, 64, 67], notes: 'G-B-D-E' },
      { roman: 'iii7', name: 'Em7', bass: 40, fifth: 47, oct: 52, rh: [59, 62, 67], notes: 'E-G-B-D' },
      { roman: 'vi7', name: 'Am7', bass: 45, fifth: 52, oct: 57, rh: [60, 64, 67], notes: 'A-C-E-G' },
      { roman: 'ii7', name: 'Dm7', bass: 50, fifth: 57, oct: 62, rh: [60, 65, 69], notes: 'D-F-A-C' },
      { roman: 'V7', name: 'G7', bass: 43, fifth: 50, oct: 55, rh: [59, 65, 67], notes: 'G-B-D-F' },
      { roman: 'Imaj7', name: 'Cmaj7', bass: 48, fifth: 55, oct: 60, rh: [60, 64, 67, 71], notes: 'C-E-G-B' }
    ]
  },
  {
    id: 'p-canon',
    name: '万能卡农进行',
    desc: '左手低音顺着音阶一步步向下滑行（C → B → A → G → F → E → D → G），画面感极强。',
    chords: [
      { roman: 'I', name: 'C', bass: 48, fifth: 55, oct: 60, rh: [60, 64, 67], notes: 'C-E-G' },
      { roman: 'V/7', name: 'G/B', bass: 47, fifth: 55, oct: 59, rh: [59, 62, 67], notes: 'B+G-B-D' },
      { roman: 'vi', name: 'Am', bass: 45, fifth: 52, oct: 57, rh: [60, 64, 69], notes: 'A-C-E' },
      { roman: 'iii', name: 'Em', bass: 43, fifth: 52, oct: 55, rh: [59, 64, 67], notes: 'E-G-B' },
      { roman: 'IV', name: 'F', bass: 41, fifth: 48, oct: 53, rh: [60, 65, 69], notes: 'F-A-C' },
      { roman: 'I/3', name: 'C/E', bass: 40, fifth: 48, oct: 55, rh: [60, 64, 67], notes: 'E+C-E-G' },
      { roman: 'ii7', name: 'Dm7', bass: 50, fifth: 57, oct: 62, rh: [60, 65, 69], notes: 'D-F-A-C' },
      { roman: 'V7', name: 'G7', bass: 43, fifth: 50, oct: 55, rh: [59, 62, 65], notes: 'G-B-D-F' }
    ]
  },
  {
    id: 'p-6415',
    name: '史诗燃向 6–4–1–5',
    desc: '欧美热单与副歌爆发首选进行，从关系小调 Am 切入，自带情绪张力与推进感。',
    chords: [
      { roman: 'vi', name: 'Am', bass: 45, fifth: 52, oct: 57, rh: [60, 64, 69], notes: 'A-C-E' },
      { roman: 'IV', name: 'F', bass: 41, fifth: 48, oct: 53, rh: [60, 65, 69], notes: 'F-A-C' },
      { roman: 'I', name: 'C', bass: 48, fifth: 55, oct: 60, rh: [60, 64, 67], notes: 'C-E-G' },
      { roman: 'V', name: 'G', bass: 43, fifth: 50, oct: 55, rh: [59, 62, 67], notes: 'G-B-D' }
    ]
  },
  {
    id: 'p-251',
    name: '爵士 / R&B 二五一 (ii–V–I)',
    desc: '迈入高阶现代和声的敲门砖：右手采用包含 7 音与 9 音的细腻排列，听感瞬间变高级！',
    chords: [
      { roman: 'ii9', name: 'Dm9', bass: 50, fifth: 57, oct: 62, rh: [60, 64, 65, 69], notes: 'D+C-E-F-A' },
      { roman: 'V13', name: 'G13', bass: 43, fifth: 50, oct: 55, rh: [59, 64, 65, 69], notes: 'G+B-E-F-A' },
      { roman: 'Imaj9', name: 'Cmaj9', bass: 48, fifth: 55, oct: 60, rh: [59, 62, 64, 67], notes: 'C+B-D-E-G' },
      { roman: 'VI7alt', name: 'A7b9', bass: 45, fifth: 52, oct: 57, rh: [58, 61, 64, 67], notes: 'A+Bb-C#-E-G' }
    ]
  }
];

const TEXTURES = [
  { id: 'block', name: '① 柱式和弦（LV.1 入门）', desc: '左手稳稳踩住低音，右手每拍整齐弹柱式和弦，最适合自弹自唱起步。' },
  { id: 'arp158', name: '② 1–5–8 抒情全分解（LV.2 核心）', desc: '左手按“根音→五音→八度→五音”流动铺底，右手长音轻托，瞬间弹出情歌氛围！' },
  { id: 'pop-groove', name: '③ 流行律动切分（LV.3 副歌）', desc: '模拟鼓点贝斯节奏，左手低音 + 右手带切分推动的柱式和弦，副歌极富张力。' }
];

function isBlack(m) {
  return [1, 3, 6, 8, 10].includes(m % 12);
}

export function initPopChordLab(container) {
  let activeProgId = 'p-4536';
  let activeTexId = 'arp158';
  let bpm = 82;
  let playing = false;
  let stepTimer = null;
  let subTimers = [];
  let chordIndex = 0;

  container.innerHTML = `
    <div class="lab-card">
      <div class="lab-header">
        <div>
          <span class="tag tag--brass">流行弹唱 &amp; 即兴伴奏工作台</span>
          <h3 style="margin:6px 0 2px 0;font-size:1.2rem;">和弦进行 × 左手伴奏织体实时演示</h3>
          <p style="margin:0;font-size:0.87rem;color:var(--ink-secondary);">选择经典和弦进行与左手织体，点击播放实时听见伴奏效果，也可单击任意和弦块单独试听</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button type="button" class="btn btn--primary btn--sm" id="pop-play-btn">▶ 播放伴奏示范</button>
          <label style="font-size:0.82rem;color:var(--ink-secondary);display:flex;align-items:center;gap:6px;">
            BPM <strong id="pop-bpm-val" style="font-family:var(--font-mono);color:var(--burgundy);">82</strong>
            <input type="range" id="pop-bpm-slider" min="60" max="116" step="2" value="82" style="width:90px;accent-color:var(--burgundy);" />
          </label>
        </div>
      </div>

      <div class="lab-controls-row" id="pop-prog-btns">
        ${PROGRESSIONS.map(
          (p) => `<button type="button" class="pill-btn ${p.id === activeProgId ? 'is-active' : ''}" data-prog="${p.id}">${p.name}</button>`
        ).join('')}
      </div>

      <div class="lab-controls-row" id="pop-tex-btns">
        ${TEXTURES.map(
          (t) => `<button type="button" class="pill-btn pill-btn--slate ${t.id === activeTexId ? 'is-active' : ''}" data-tex="${t.id}">${t.name}</button>`
        ).join('')}
      </div>

      <div class="chord-strip" id="pop-chord-strip"></div>

      <div class="piano-scroll-wrap">
        ${buildPianoKeysSVG(40, 72, 'pop-piano-svg')}
      </div>

      <div class="lab-legend" style="margin-bottom:0;">
        <div>
          <span><span class="legend-dot" style="background:var(--slate)"></span>左手低音 / 伴奏织体</span>
          <span style="margin-left:14px;"><span class="legend-dot" style="background:var(--burgundy)"></span>右手就近转位和声（Voice Leading）</span>
        </div>
        <span id="pop-desc" style="font-size:0.84rem;color:var(--ink-secondary);"></span>
      </div>
    </div>
  `;

  const stripEl = container.querySelector('#pop-chord-strip');
  const svg = container.querySelector('#pop-piano-svg');
  const descEl = container.querySelector('#pop-desc');
  const playBtn = container.querySelector('#pop-play-btn');

  function clearAllTimers() {
    if (stepTimer) clearTimeout(stepTimer);
    stepTimer = null;
    subTimers.forEach((t) => clearTimeout(t));
    subTimers = [];
  }

  function stopPlayback() {
    playing = false;
    clearAllTimers();
    playBtn.textContent = '▶ 播放伴奏示范';
    stripEl.querySelectorAll('.chord-cell').forEach((c) => c.classList.remove('is-playing'));
  }

  function clearKeys() {
    svg.querySelectorAll('[data-key-rect]').forEach((rect) => {
      const m = Number(rect.dataset.keyRect);
      rect.setAttribute('fill', isBlack(m) ? '#1f1d1b' : '#fbfaf6');
    });
  }

  function paintKeys(lhNotes, rhNotes) {
    clearKeys();
    lhNotes.forEach((m) => {
      const r = svg.querySelector(`[data-key-rect="${m}"]`);
      if (r) r.setAttribute('fill', isBlack(m) ? '#3c6e87' : '#bdd8e6');
    });
    rhNotes.forEach((m) => {
      const r = svg.querySelector(`[data-key-rect="${m}"]`);
      if (r) r.setAttribute('fill', isBlack(m) ? '#9e3545' : '#e6bfc6');
    });
  }

  function playOneBar(chord) {
    const beatMs = (60 / bpm) * 1000;
    const lhBase = [chord.bass];

    if (activeTexId === 'block') {
      paintKeys([chord.bass], chord.rh);
      playPianoNote(chord.bass, (beatMs * 3.8) / 1000, 0.56);
      [0, 1, 2, 3].forEach((b) => {
        const t = setTimeout(() => {
          playChord(chord.rh, (beatMs * 0.9) / 1000, b === 0 ? 0.52 : 0.36);
        }, b * beatMs);
        subTimers.push(t);
      });
    } else if (activeTexId === 'arp158') {
      const arpSeq = [chord.bass, chord.fifth, chord.oct, chord.fifth, chord.oct, chord.fifth, chord.oct, chord.fifth];
      playChord(chord.rh, (beatMs * 3.6) / 1000, 0.45, 0.03);
      arpSeq.forEach((m, idx) => {
        const t = setTimeout(() => {
          playPianoNote(m, (beatMs * 1.1) / 1000, idx === 0 ? 0.6 : 0.42);
          paintKeys([m], chord.rh);
        }, idx * (beatMs / 2));
        subTimers.push(t);
      });
    } else {
      // Pop syncopated groove
      paintKeys([chord.bass, chord.oct], chord.rh);
      playPianoNote(chord.bass, (beatMs * 2) / 1000, 0.62);
      const pattern = [
        { time: 0, rh: true, lh: null, v: 0.52 },
        { time: 1.5, rh: true, lh: chord.oct, v: 0.45 },
        { time: 2.0, rh: false, lh: chord.bass, v: 0.56 },
        { time: 2.5, rh: true, lh: null, v: 0.46 },
        { time: 3.5, rh: true, lh: chord.fifth, v: 0.44 }
      ];
      pattern.forEach((ev) => {
        const t = setTimeout(() => {
          if (ev.lh) playPianoNote(ev.lh, (beatMs * 0.8) / 1000, ev.v);
          if (ev.rh) playChord(chord.rh, (beatMs * 0.85) / 1000, ev.v);
          paintKeys(ev.lh ? [ev.lh] : lhBase, chord.rh);
        }, ev.time * beatMs);
        subTimers.push(t);
      });
    }
  }

  function renderStrip() {
    const prog = PROGRESSIONS.find((p) => p.id === activeProgId) || PROGRESSIONS[0];
    const tex = TEXTURES.find((t) => t.id === activeTexId) || TEXTURES[0];
    descEl.textContent = `${prog.desc} ${tex.desc}`;

    stripEl.innerHTML = prog.chords
      .map(
        (c, i) => `
      <div class="chord-cell" data-cidx="${i}" role="button" tabindex="0">
        <div class="chord-cell__roman">${c.roman}</div>
        <div class="chord-cell__name">${c.name}</div>
        <div class="chord-cell__notes">${c.notes}</div>
      </div>
    `
      )
      .join('');

    paintKeys([prog.chords[0].bass], prog.chords[0].rh);
  }

  function loopNext() {
    if (!playing) return;
    const prog = PROGRESSIONS.find((p) => p.id === activeProgId);
    const cells = stripEl.querySelectorAll('.chord-cell');
    cells.forEach((c, i) => c.classList.toggle('is-playing', i === chordIndex));
    playOneBar(prog.chords[chordIndex]);

    const barMs = (60 / bpm) * 4 * 1000;
    chordIndex = (chordIndex + 1) % prog.chords.length;
    stepTimer = setTimeout(loopNext, barMs);
  }

  playBtn.addEventListener('click', () => {
    if (playing) {
      stopPlayback();
    } else {
      playing = true;
      chordIndex = 0;
      playBtn.textContent = '■ 停止伴奏';
      loopNext();
    }
  });

  container.querySelector('#pop-bpm-slider').addEventListener('input', (e) => {
    bpm = Number(e.target.value);
    container.querySelector('#pop-bpm-val').textContent = String(bpm);
  });

  container.querySelector('#pop-prog-btns').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    stopPlayback();
    activeProgId = btn.dataset.prog;
    container.querySelectorAll('#pop-prog-btns .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderStrip();
  });

  container.querySelector('#pop-tex-btns').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    stopPlayback();
    activeTexId = btn.dataset.tex;
    container.querySelectorAll('#pop-tex-btns .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderStrip();
  });

  stripEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.chord-cell');
    if (!cell) return;
    stopPlayback();
    const prog = PROGRESSIONS.find((p) => p.id === activeProgId);
    const idx = Number(cell.dataset.cidx);
    stripEl.querySelectorAll('.chord-cell').forEach((c, i) => c.classList.toggle('is-playing', i === idx));
    playOneBar(prog.chords[idx]);
  });

  renderStrip();
}

/**
 * 交互式 25 键（C3–C5）可发声可视化电钢键盘：
 * 支持自由弹奏、6 大核心音阶（右手/左手标准指法 + 穿指/跨指提示 + 自动示范）与 8 大常用和弦及转位试听
 */

import { playPianoNote, playChord, midiToFreq } from '../audioEngine.js';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE = ['1(Do)', '#1', '2(Re)', '#2', '3(Mi)', '4(Fa)', '#4', '5(Sol)', '#5', '6(La)', '#6', '7(Si)'];

const SCALES = [
  {
    id: 'c-major',
    name: 'C 大调音阶',
    keySig: '无升降号（全白键）',
    notes: [60, 62, 64, 65, 67, 69, 71, 72],
    lhNotes: [48, 50, 52, 53, 55, 57, 59, 60],
    rhFinger: ['1', '2', '3', '1*', '2', '3', '4', '5'],
    lhFinger: ['5', '4', '3', '2', '1', '3*', '2', '1'],
    tip: '最经典的指法母版！右手上行到 E(3指) 后 1 指穿指弹 F；左手上行到 G(1指) 后 3 指跨指弹 A。'
  },
  {
    id: 'g-major',
    name: 'G 大调音阶',
    keySig: '1 个升号（F#）',
    notes: [55, 57, 59, 60, 62, 64, 66, 67],
    lhNotes: [55, 57, 59, 60, 62, 64, 66, 67],
    rhFinger: ['1', '2', '3', '1*', '2', '3', '4', '5'],
    lhFinger: ['5', '4', '3', '2', '1', '3*', '2', '1'],
    tip: '指法与 C 大调完全相同，唯一变化是第 7 音为黑键 F#（右手 4 指，左手 2 指），提前向键内微移手掌。'
  },
  {
    id: 'f-major',
    name: 'F 大调音阶',
    keySig: '1 个降号（Bb）',
    notes: [53, 55, 57, 58, 60, 62, 64, 65],
    lhNotes: [53, 55, 57, 58, 60, 62, 64, 65],
    rhFinger: ['1', '2', '3', '4', '1*', '2', '3', '4'],
    lhFinger: ['5', '4', '3', '2', '1', '3*', '2', '1'],
    tip: '注意特殊指法！右手避开拇指弹黑键 Bb，所以用 1-2-3-4 弹到 Bb 再 1 指穿指弹 C，结尾落在 4 指！'
  },
  {
    id: 'd-major',
    name: 'D 大调音阶',
    keySig: '2 个升号（F#, C#）',
    notes: [50, 52, 54, 55, 57, 59, 61, 62],
    lhNotes: [50, 52, 54, 55, 57, 59, 61, 62],
    rhFinger: ['1', '2', '3', '1*', '2', '3', '4', '5'],
    lhFinger: ['5', '4', '3', '2', '1', '3*', '2', '1'],
    tip: '流行歌与巴赫作品高频调性，指法与 C 大调一致，3 指自然落在黑键 F# 上极其顺手。'
  },
  {
    id: 'a-minor',
    name: 'a 自然小调',
    keySig: '无升降号（C大调关系小调）',
    notes: [57, 59, 60, 62, 64, 65, 67, 69],
    lhNotes: [57, 59, 60, 62, 64, 65, 67, 69],
    rhFinger: ['1', '2', '3', '1*', '2', '3', '4', '5'],
    lhFinger: ['5', '4', '3', '2', '1', '3*', '2', '1'],
    tip: '全白键忧郁抒情色彩，与 C 大调共用调号，是理解关系大小调与小调流行歌的起点。'
  },
  {
    id: 'a-harm-minor',
    name: 'a 和声小调',
    keySig: '临时升高第 7 音（G#）',
    notes: [57, 59, 60, 62, 64, 65, 68, 69],
    lhNotes: [57, 59, 60, 62, 64, 65, 68, 69],
    rhFinger: ['1', '2', '3', '1*', '2', '3', '4', '5'],
    lhFinger: ['5', '4', '3', '2', '1', '3*', '2', '1'],
    tip: 'F 到 G# 之间是极具古典张力的增二度跨距，右手 3–4 指提前微展保持连贯不卡顿。'
  }
];

const CHORDS = [
  {
    id: 'c-maj',
    name: 'C 大三和弦',
    formula: '根音 + 大三度(4半音) + 小三度(3半音)',
    notes: [60, 64, 67],
    fingers: ['1', '3', '5'],
    feel: '明亮、稳定、阳光——流行与古典最基础的主和弦。'
  },
  {
    id: 'a-min',
    name: 'Am 小三和弦',
    formula: '根音 + 小三度(3半音) + 大三度(4半音)',
    notes: [57, 60, 64],
    fingers: ['1', '3', '5'],
    feel: '柔和、抒情、带淡淡忧伤感，华语情歌最高频和弦之一。'
  },
  {
    id: 'g7',
    name: 'G7 属七和弦',
    formula: '大三和弦 + 小七度（含三全音张力）',
    notes: [55, 59, 62, 65],
    fingers: ['1', '2', '3', '5'],
    feel: '极强的“想回家解决到 C”的推进张力，段落收尾与副歌前最关键。'
  },
  {
    id: 'cmaj7',
    name: 'Cmaj7 大七和弦',
    formula: '大三和弦 + 大七度（1-3-5-7）',
    notes: [60, 64, 67, 71],
    fingers: ['1', '2', '3', '5'],
    feel: '温暖、都市、微甜梦幻，一秒让伴奏告别幼稚儿歌感。'
  },
  {
    id: 'dm7',
    name: 'Dm7 小七和弦',
    formula: '小三和弦 + 小七度（2-4-6-1）',
    notes: [62, 65, 69, 72],
    fingers: ['1', '2', '4', '5'],
    feel: '优雅柔和，爵士 ii-V-I 与华语 4-5-3-6-2-5-1 的核心润滑剂。'
  },
  {
    id: 'csus4',
    name: 'Csus4 挂留四和弦',
    formula: '用四度音取代三度音（1-4-5）',
    notes: [60, 65, 67],
    fingers: ['1', '4', '5'],
    feel: '悬空、充满期待感，紧接着解决到 C（4→3）极度抓耳！'
  },
  {
    id: 'cadd9',
    name: 'Cadd9 加九和弦',
    formula: '大三和弦 + 大二度/九度（1-2-3-5）',
    notes: [60, 62, 64, 67],
    fingers: ['1', '2', '3', '5'],
    feel: '清澈透明、日系清新与抒情钢琴前奏的灵魂色彩！'
  },
  {
    id: 'f-inv2',
    name: 'F/C（第二转位）',
    formula: '把根音 F 移高，低音为 C（5-1-3 位置）',
    notes: [60, 65, 69],
    fingers: ['1', '3', '5'],
    feel: '从 C 原位(C-E-G) 切到 F(C-F-A) 只需移动两根手指，零大跳丝滑连接！'
  }
];

function isBlackMidi(midi) {
  return [1, 3, 6, 8, 10].includes(midi % 12);
}

export function buildPianoKeysSVG(startMidi = 48, endMidi = 72, svgId = 'kb-svg') {
  const whiteW = 46;
  const whiteH = 168;
  const blackW = 28;
  const blackH = 104;

  const whiteKeys = [];
  const blackKeys = [];
  let wIdx = 0;

  for (let m = startMidi; m <= endMidi; m++) {
    if (!isBlackMidi(m)) {
      whiteKeys.push({ midi: m, x: wIdx * whiteW });
      wIdx += 1;
    } else {
      // Positioned cleanly between previous white key and next white key
      blackKeys.push({ midi: m, x: wIdx * whiteW - blackW / 2 });
    }
  }

  const totalW = whiteKeys.length * whiteW;
  const whiteMarkup = whiteKeys
    .map((k) => {
      const name = NOTE_NAMES[k.midi % 12];
      const oct = Math.floor(k.midi / 12) - 1;
      const isMiddleC = k.midi === 60;
      return `
      <g class="piano-key-group" data-midi="${k.midi}">
        <rect class="piano-key piano-key--white" data-key-rect="${k.midi}" x="${k.x}" y="0" width="${whiteW - 1}" height="${whiteH}" rx="4" fill="#fbfaf6" stroke="#c8c0b2" stroke-width="1.2" />
        ${isMiddleC ? `<circle cx="${k.x + whiteW / 2 - 0.5}" cy="${whiteH - 36}" r="3.2" fill="#a8721b" />` : ''}
        <text x="${k.x + whiteW / 2 - 0.5}" y="${whiteH - 12}" text-anchor="middle" font-size="11" font-weight="${isMiddleC ? '700' : '500'}" fill="${isMiddleC ? '#7a1e2c' : '#6c655c'}" font-family="JetBrains Mono, monospace" pointer-events="none">${name}${oct}</text>
        <g data-badge="${k.midi}" pointer-events="none"></g>
      </g>
    `;
    })
    .join('');

  const blackMarkup = blackKeys
    .map(
      (k) => `
      <g class="piano-key-group" data-midi="${k.midi}">
        <rect class="piano-key piano-key--black" data-key-rect="${k.midi}" x="${k.x}" y="0" width="${blackW}" height="${blackH}" rx="3.5" fill="#1f1d1b" stroke="#0d0c0b" stroke-width="1" />
        <g data-badge="${k.midi}" pointer-events="none"></g>
      </g>
    `
    )
    .join('');

  return `
    <svg id="${svgId}" class="piano-svg" viewBox="0 0 ${totalW} ${whiteH + 4}" role="img" aria-label="25键交互式可发声钢琴键盘">
      ${whiteMarkup}
      ${blackMarkup}
    </svg>
  `;
}

export function initKeyboardLab(container) {
  let mode = 'scale'; // 'free' | 'scale' | 'chord'
  let activeScaleId = 'c-major';
  let scaleHand = 'rh'; // 'rh' | 'lh'
  let activeChordId = 'c-maj';
  let demoTimers = [];

  container.innerHTML = `
    <div class="lab-card">
      <div class="lab-header">
        <div>
          <span class="tag tag--burgundy">Web Audio 实时发声实验室</span>
          <h3 style="margin:6px 0 2px 0;font-size:1.2rem;">25 键交互式钢琴：音阶穿跨指法 &amp; 和弦转位</h3>
          <p style="margin:0;font-size:0.87rem;color:var(--ink-secondary);">点击或触碰任意黑白键均可直接听见钢琴音色（金色圆点 = 中央 C4）</p>
        </div>
        <div class="lab-controls-row" style="margin:0;" id="kb-mode-tabs">
          <button type="button" class="pill-btn is-active" data-mode="scale">音阶与指法</button>
          <button type="button" class="pill-btn" data-mode="chord">和弦与转位</button>
          <button type="button" class="pill-btn" data-mode="free">自由弹奏识键</button>
        </div>
      </div>

      <div id="kb-subcontrols" class="lab-controls-row"></div>

      <div class="piano-scroll-wrap">
        ${buildPianoKeysSVG(48, 72, 'main-piano-svg')}
      </div>

      <div class="lab-legend">
        <div>
          <span><span class="legend-dot" style="background:var(--burgundy)"></span>右手 / 和弦高亮</span>
          <span style="margin-left:14px;"><span class="legend-dot" style="background:var(--slate)"></span>左手标准指法</span>
          <span style="margin-left:14px;"><span class="legend-dot" style="background:var(--brass)"></span>* 穿指 / 跨指关键点</span>
        </div>
        <div id="kb-action-btns" style="display:flex;gap:8px;flex-wrap:wrap;"></div>
      </div>

      <div class="lab-info-strip" id="kb-info-strip"></div>
    </div>
  `;

  const svg = container.querySelector('#main-piano-svg');
  const subControls = container.querySelector('#kb-subcontrols');
  const actionBtns = container.querySelector('#kb-action-btns');
  const infoStrip = container.querySelector('#kb-info-strip');

  function clearDemoTimers() {
    demoTimers.forEach((t) => clearTimeout(t));
    demoTimers = [];
  }

  function resetKeys() {
    svg.querySelectorAll('[data-key-rect]').forEach((rect) => {
      const m = Number(rect.dataset.keyRect);
      rect.setAttribute('fill', isBlackMidi(m) ? '#1f1d1b' : '#fbfaf6');
    });
    svg.querySelectorAll('[data-badge]').forEach((g) => {
      g.innerHTML = '';
    });
  }

  function highlightKey(midi, color, label = '', isPivot = false) {
    const rect = svg.querySelector(`[data-key-rect="${midi}"]`);
    const badge = svg.querySelector(`[data-badge="${midi}"]`);
    if (!rect || !badge) return;
    const black = isBlackMidi(midi);
    rect.setAttribute('fill', isPivot ? '#f0cf91' : color);

    if (label) {
      const x = Number(rect.getAttribute('x')) + Number(rect.getAttribute('width')) / 2;
      const y = black ? 78 : 124;
      const badgeBg = isPivot ? '#a8721b' : color === '#e9cdd2' ? '#7a1e2c' : '#2b5469';
      badge.innerHTML = `
        <circle cx="${x}" cy="${y}" r="11" fill="${badgeBg}" stroke="#ffffff" stroke-width="1.5" />
        <text x="${x}" y="${y + 4}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace">${label}</text>
      `;
    }
  }

  function flashKey(midi, customColor = '#d48793') {
    const rect = svg.querySelector(`[data-key-rect="${midi}"]`);
    if (!rect) return;
    const prev = rect.getAttribute('fill');
    rect.setAttribute('fill', customColor);
    setTimeout(() => {
      if (rect.getAttribute('fill') === customColor) {
        rect.setAttribute('fill', prev);
      }
    }, 260);
  }

  function renderView() {
    clearDemoTimers();
    resetKeys();

    if (mode === 'scale') {
      const sc = SCALES.find((s) => s.id === activeScaleId) || SCALES[0];
      const useLH = scaleHand === 'lh';
      const notes = useLH ? sc.lhNotes : sc.notes;
      const fingers = useLH ? sc.lhFinger : sc.rhFinger;

      subControls.innerHTML = `
        ${SCALES.map(
          (s) => `<button type="button" class="pill-btn ${s.id === activeScaleId ? 'is-active' : ''}" data-scale="${s.id}">${s.name}</button>`
        ).join('')}
        <span style="width:1px;height:20px;background:var(--border);margin:0 4px;"></span>
        <button type="button" class="pill-btn ${!useLH ? 'is-active' : ''}" data-shand="rh">右手上行指法</button>
        <button type="button" class="pill-btn pill-btn--slate ${useLH ? 'is-active' : ''}" data-shand="lh">左手上行指法</button>
      `;

      actionBtns.innerHTML = `<button type="button" class="btn btn--primary btn--sm" id="kb-play-scale">▶ 自动示范音阶</button>`;

      notes.forEach((m, i) => {
        const f = fingers[i];
        const isPivot = f.includes('*');
        const fill = useLH ? (isBlackMidi(m) ? '#3c6e87' : '#d2e3ec') : isBlackMidi(m) ? '#9e3545' : '#e9cdd2';
        highlightKey(m, fill, f, isPivot);
      });

      infoStrip.innerHTML = `
        <div><strong>调号与构成</strong>${sc.keySig}</div>
        <div><strong>${useLH ? '左手标准指法' : '右手标准指法'}</strong><span style="font-family:var(--font-mono);font-weight:700;">${fingers.join(' – ')}</span>（带 * 为穿/跨指转折点）</div>
        <div><strong>练习要领</strong>${sc.tip}</div>
      `;

      actionBtns.querySelector('#kb-play-scale').addEventListener('click', () => {
        clearDemoTimers();
        notes.forEach((m, i) => {
          const t = setTimeout(() => {
            playPianoNote(m, 0.7, 0.62);
            flashKey(m, useLH ? '#2b5469' : '#7a1e2c');
          }, i * 320);
          demoTimers.push(t);
        });
      });
    } else if (mode === 'chord') {
      const ch = CHORDS.find((c) => c.id === activeChordId) || CHORDS[0];
      subControls.innerHTML = CHORDS.map(
        (c) => `<button type="button" class="pill-btn ${c.id === activeChordId ? 'is-active' : ''}" data-chord="${c.id}">${c.name}</button>`
      ).join('');

      actionBtns.innerHTML = `
        <button type="button" class="btn btn--primary btn--sm" id="kb-play-block">▶ 柱式试听</button>
        <button type="button" class="btn btn--ghost btn--sm" id="kb-play-arp">▶ 琶音分解试听</button>
      `;

      ch.notes.forEach((m, i) => {
        const fill = isBlackMidi(m) ? '#9e3545' : '#e9cdd2';
        highlightKey(m, fill, ch.fingers[i] || '', false);
      });

      const noteNamesStr = ch.notes.map((m) => `${NOTE_NAMES[m % 12]}${Math.floor(m / 12) - 1}`).join(' · ');
      infoStrip.innerHTML = `
        <div><strong>和弦构成音</strong><span style="font-family:var(--font-mono);font-weight:700;">${noteNamesStr}</span></div>
        <div><strong>推导公式</strong>${ch.formula}</div>
        <div><strong>听觉色彩与用法</strong>${ch.feel}</div>
      `;

      actionBtns.querySelector('#kb-play-block').addEventListener('click', () => {
        playChord(ch.notes, 1.6, 0.55, 0);
        ch.notes.forEach((m) => flashKey(m, '#7a1e2c'));
      });

      actionBtns.querySelector('#kb-play-arp').addEventListener('click', () => {
        clearDemoTimers();
        ch.notes.forEach((m, i) => {
          const t = setTimeout(() => {
            playPianoNote(m, 1.3, 0.6);
            flashKey(m, '#a8721b');
          }, i * 210);
          demoTimers.push(t);
        });
      });
    } else {
      subControls.innerHTML = `<span style="font-size:0.86rem;color:var(--ink-secondary);">点击或轻触任意黑白键自由弹奏，下方实时显示音名、唱名与频率（C4 = 中央 C）。</span>`;
      actionBtns.innerHTML = '';
      infoStrip.innerHTML = `
        <div><strong>当前按键音名</strong><span id="kb-free-note" style="font-family:var(--font-mono);font-weight:700;font-size:1rem;">点击任意琴键试音</span></div>
        <div><strong>对应简谱唱名（C大调）</strong><span id="kb-free-solfege">—</span></div>
        <div><strong>标准音高频率</strong><span id="kb-free-freq" style="font-family:var(--font-mono);">—</span></div>
      `;
    }
  }

  container.querySelector('#kb-mode-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    mode = btn.dataset.mode;
    container.querySelectorAll('#kb-mode-tabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderView();
  });

  subControls.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    if (btn.dataset.scale) {
      activeScaleId = btn.dataset.scale;
      renderView();
    } else if (btn.dataset.shand) {
      scaleHand = btn.dataset.shand;
      renderView();
    } else if (btn.dataset.chord) {
      activeChordId = btn.dataset.chord;
      renderView();
    }
  });

  svg.addEventListener('pointerdown', (e) => {
    const grp = e.target.closest('.piano-key-group');
    if (!grp) return;
    const midi = Number(grp.dataset.midi);
    playPianoNote(midi, 1.15, 0.68);
    flashKey(midi, '#a8721b');

    if (mode === 'free') {
      const name = `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
      const sol = SOLFEGE[midi % 12];
      const freq = `${midiToFreq(midi).toFixed(1)} Hz`;
      const nEl = container.querySelector('#kb-free-note');
      const sEl = container.querySelector('#kb-free-solfege');
      const fEl = container.querySelector('#kb-free-freq');
      if (nEl) nEl.textContent = name;
      if (sEl) sEl.textContent = sol;
      if (fEl) fEl.textContent = freq;
    }
  });

  renderView();
}

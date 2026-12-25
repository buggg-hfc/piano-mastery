/**
 * 交互式五线谱大谱表锚点图解 + 实时发声识谱刷题器（高音谱号 / 低音谱号 / 混合）
 */

import { playPianoNote } from '../audioEngine.js';

// Grand staff coordinate system (viewBox 0 0 540 245)
// Treble staff lines (5 lines, step = 12px): E4=108, G4=96, B4=84, D5=72, F5=60
// Middle C4 ledger line: y = 126
// Bass staff lines (5 lines, step = 12px): G2=192, B2=180, D3=168, F3=156, A3=144
const STAFF_NOTES = [
  // Bass clef (left hand)
  { id: 'G2', letter: 'G', midi: 43, clef: 'bass', y: 192, anchor: false, label: '低音第一线 G2' },
  { id: 'A2', letter: 'A', midi: 45, clef: 'bass', y: 186, anchor: false, label: '低音第一间 A2' },
  { id: 'B2', letter: 'B', midi: 47, clef: 'bass', y: 180, anchor: false, label: '低音第二线 B2' },
  { id: 'C3', letter: 'C', midi: 48, clef: 'bass', y: 174, anchor: true, label: '★ 低音锚点：第二间 C3（小字组 C）' },
  { id: 'D3', letter: 'D', midi: 50, clef: 'bass', y: 168, anchor: false, label: '低音第三线 D3' },
  { id: 'E3', letter: 'E', midi: 52, clef: 'bass', y: 162, anchor: false, label: '低音第三间 E3' },
  { id: 'F3', letter: 'F', midi: 53, clef: 'bass', y: 156, anchor: true, label: '★ 低音锚点：第四线 F3（低音谱号两点夹住的线）' },
  { id: 'G3', letter: 'G', midi: 55, clef: 'bass', y: 150, anchor: false, label: '低音第四间 G3' },
  { id: 'A3', letter: 'A', midi: 57, clef: 'bass', y: 144, anchor: false, label: '低音第五线 A3' },
  { id: 'B3', letter: 'B', midi: 59, clef: 'bass', y: 138, anchor: false, label: '低音上加一间 B3' },
  // Middle C4
  { id: 'C4', letter: 'C', midi: 60, clef: 'treble', y: 120, ledger: true, anchor: true, label: '★ 宇宙中心锚点：中央 C4（高音下加一线 / 低音上加一线）' },
  // Treble clef (right hand)
  { id: 'D4', letter: 'D', midi: 62, clef: 'treble', y: 114, anchor: false, label: '高音下加一间 D4' },
  { id: 'E4', letter: 'E', midi: 64, clef: 'treble', y: 108, anchor: false, label: '高音第一线 E4' },
  { id: 'F4', letter: 'F', midi: 65, clef: 'treble', y: 102, anchor: false, label: '高音第一间 F4' },
  { id: 'G4', letter: 'G', midi: 67, clef: 'treble', y: 96, anchor: true, label: '★ 高音锚点：第二线 G4（高音谱号螺旋中心）' },
  { id: 'A4', letter: 'A', midi: 69, clef: 'treble', y: 90, anchor: false, label: '高音第二间 A4（标准音 440Hz）' },
  { id: 'B4', letter: 'B', midi: 71, clef: 'treble', y: 84, anchor: false, label: '高音第三线 B4' },
  { id: 'C5', letter: 'C', midi: 72, clef: 'treble', y: 78, anchor: true, label: '★ 高音锚点：第三间 C5（高八度 C）' },
  { id: 'D5', letter: 'D', midi: 74, clef: 'treble', y: 72, anchor: false, label: '高音第四线 D5' },
  { id: 'E5', letter: 'E', midi: 76, clef: 'treble', y: 66, anchor: false, label: '高音第四间 E5' },
  { id: 'F5', letter: 'F', midi: 77, clef: 'treble', y: 60, anchor: false, label: '高音第五线 F5' }
];

const ANCHOR_IDS = ['C3', 'F3', 'C4', 'G4', 'C5'];

function drawGrandStaffBase() {
  const trebleLines = [60, 72, 84, 96, 108]
    .map((y) => `<line x1="56" y1="${y}" x2="510" y2="${y}" stroke="#2f2c29" stroke-width="1.35" />`)
    .join('');
  const bassLines = [144, 156, 168, 180, 192]
    .map((y) => `<line x1="56" y1="${y}" x2="510" y2="${y}" stroke="#2f2c29" stroke-width="1.35" />`)
    .join('');

  return `
    <rect x="0" y="0" width="540" height="236" fill="#fbf9f4" rx="8" />
    <!-- Grand staff brace & barlines -->
    <line x1="56" y1="60" x2="56" y2="192" stroke="#1a1816" stroke-width="2.4" />
    <line x1="510" y1="60" x2="510" y2="192" stroke="#1a1816" stroke-width="2" />
    <path d="M 52 60 C 36 86, 48 112, 34 126 C 48 140, 36 166, 52 192" fill="none" stroke="#1a1816" stroke-width="2.2" />
    ${trebleLines}
    ${bassLines}
    <!-- Treble clef label & G-line highlight -->
    <line x1="56" y1="96" x2="510" y2="96" stroke="#7a1e2c" stroke-width="1.8" stroke-opacity="0.28" />
    <text x="72" y="101" font-size="46" fill="#7a1e2c" font-family="Georgia, serif">𝄞</text>
    <text x="64" y="45" font-size="11" font-weight="700" fill="#7a1e2c" font-family="Noto Sans SC, sans-serif">高音谱表（通常右手）· G 线锚点</text>

    <!-- Bass clef label & F-line highlight -->
    <line x1="56" y1="156" x2="510" y2="156" stroke="#2b5469" stroke-width="1.8" stroke-opacity="0.28" />
    <text x="72" y="182" font-size="38" fill="#2b5469" font-family="Georgia, serif">𝄢</text>
    <text x="64" y="216" font-size="11" font-weight="700" fill="#2b5469" font-family="Noto Sans SC, sans-serif">低音谱表（通常左手）· F 线锚点</text>
  `;
}

export function initSightReadLab(container) {
  let scope = 'mixed'; // 'treble' | 'bass' | 'mixed'
  let currentNote = null;
  let scoreCorrect = 0;
  let scoreTotal = 0;
  let streak = 0;
  let locked = false;

  container.innerHTML = `
    <div class="lab-card">
      <div class="lab-header">
        <div>
          <span class="tag tag--slate">告别死背口诀 · 坐标锚点识谱法</span>
          <h3 style="margin:6px 0 2px 0;font-size:1.2rem;">交互式五线谱识谱训练器</h3>
          <p style="margin:0;font-size:0.87rem;color:var(--ink-secondary);">先记住 5 个锚点音（C3 / F3 / 中央C4 / G4 / C5），再用下方刷题器每天练 2 分钟即可彻底打通五线谱！</p>
        </div>
        <div class="lab-controls-row" style="margin:0;" id="sr-scope-tabs">
          <button type="button" class="pill-btn is-active" data-scope="mixed">大谱表混合</button>
          <button type="button" class="pill-btn" data-scope="treble">仅高音（右手）</button>
          <button type="button" class="pill-btn pill-btn--slate" data-scope="bass">仅低音（左手）</button>
        </div>
      </div>

      <div class="lab-split">
        <div>
          <div class="staff-stage">
            <svg id="sr-svg" viewBox="0 0 540 236" role="img" aria-label="五线谱识谱交互大谱表">
              ${drawGrandStaffBase()}
              <!-- Reference Anchor Notes on Left -->
              <g id="sr-anchors">
                ${ANCHOR_IDS.map((id, i) => {
                  const n = STAFF_NOTES.find((x) => x.id === id);
                  const x = 132 + i * 32;
                  const col = n.clef === 'bass' ? '#2b5469' : '#7a1e2c';
                  const labelY = n.y + (n.clef === 'bass' ? 19 : -11);
                  return `
                    <g data-anchor="${n.id}" style="cursor:pointer" opacity="0.72">
                      ${n.ledger ? `<line x1="${x - 13}" y1="${n.y}" x2="${x + 13}" y2="${n.y}" stroke="${col}" stroke-width="1.6" />` : ''}
                      <ellipse cx="${x}" cy="${n.y}" rx="7.5" ry="5.5" fill="${col}" />
                      <rect x="${x - 11}" y="${labelY - 8.5}" width="22" height="11" rx="3" fill="#fbf9f4" fill-opacity="0.92" />
                      <text x="${x}" y="${labelY}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${col}" font-family="JetBrains Mono, monospace">${n.id}</text>
                    </g>
                  `;
                }).join('')}
              </g>

              <!-- Active Quiz Target Note on Right -->
              <line x1="322" y1="60" x2="322" y2="192" stroke="#d5cdbd" stroke-dasharray="4 4" stroke-width="1.2" />
              <text x="415" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="#a8721b" font-family="Noto Sans SC, sans-serif">▼ 请辨认当前音符 ▼</text>
              <g id="sr-target-note"></g>
            </svg>
          </div>

          <div class="quiz-note-grid" id="sr-choices">
            ${['C', 'D', 'E', 'F', 'G', 'A', 'B']
              .map(
                (ltr, idx) =>
                  `<button type="button" class="note-choice-btn" data-letter="${ltr}">${ltr}<span style="display:block;font-size:0.7rem;font-weight:500;opacity:0.68;">${idx + 1}</span></button>`
              )
              .join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="info-card" style="background:var(--bg-canvas);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h4 style="margin:0;">识谱刷题战绩</h4>
              <button type="button" class="btn btn--ghost btn--sm" id="sr-hear-btn">🔊 听当前音高</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;padding:8px 0;">
              <div>
                <div id="sr-acc" style="font-family:var(--font-mono);font-size:1.35rem;font-weight:700;color:var(--burgundy);">—</div>
                <div style="font-size:0.76rem;color:var(--ink-muted);">正确率</div>
              </div>
              <div>
                <div id="sr-streak" style="font-family:var(--font-mono);font-size:1.35rem;font-weight:700;color:var(--sage);">0</div>
                <div style="font-size:0.76rem;color:var(--ink-muted);">当前连击</div>
              </div>
              <div>
                <div id="sr-total" style="font-family:var(--font-mono);font-size:1.35rem;font-weight:700;color:var(--slate);">0</div>
                <div style="font-size:0.76rem;color:var(--ink-muted);">已练题数</div>
              </div>
            </div>
            <div id="sr-feedback" style="font-size:0.87rem;color:var(--ink-secondary);padding:10px 12px;border-radius:6px;background:var(--bg-surface);border:1px solid var(--border);">
              点击左侧 <strong>C D E F G A B</strong> 按钮回答右侧黄色音符，也可点击左侧 5 个半透明锚点音试听对照！
            </div>
          </div>

          <div class="info-card">
            <h4 style="margin:0;">为什么“锚点法”比死背口诀快 3 倍？</h4>
            <p>死背口诀每次都要从下往上数 4 遍，真正视奏时大脑根本来不及反应！只要死记住 <strong>C3 / F3 / 中央 C4 / G4 / C5</strong> 这 5 个对称路标，五线谱上任何音距最近的路标都不会超过 2 步（线→间→线），看一眼直接定位！</p>
          </div>
        </div>
      </div>
    </div>
  `;

  const targetGroup = container.querySelector('#sr-target-note');
  const feedbackEl = container.querySelector('#sr-feedback');
  const accEl = container.querySelector('#sr-acc');
  const streakEl = container.querySelector('#sr-streak');
  const totalEl = container.querySelector('#sr-total');

  function getPool() {
    if (scope === 'treble') return STAFF_NOTES.filter((n) => n.clef === 'treble');
    if (scope === 'bass') return STAFF_NOTES.filter((n) => n.clef === 'bass' || n.id === 'C4');
    return STAFF_NOTES;
  }

  function nextQuestion() {
    locked = false;
    const pool = getPool();
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (currentNote && pool.length > 1 && pick.id === currentNote.id) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    currentNote = pick;

    container.querySelectorAll('#sr-choices .note-choice-btn').forEach((b) => {
      b.classList.remove('is-correct', 'is-wrong');
    });

    const x = 415;
    const y = currentNote.y;
    const stemUp = currentNote.clef === 'treble' ? y >= 84 : y >= 168;
    const stemX = stemUp ? x + 9.5 : x - 9.5;
    const stemY2 = stemUp ? y - 38 : y + 38;

    targetGroup.innerHTML = `
      ${currentNote.ledger ? `<line x1="${x - 18}" y1="${y}" x2="${x + 18}" y2="${y}" stroke="#a8721b" stroke-width="2" />` : ''}
      <ellipse cx="${x}" cy="${y}" rx="10" ry="7.2" transform="rotate(-14 ${x} ${y})" fill="#a8721b" stroke="#1a1816" stroke-width="1.3" />
      <line x1="${stemX}" y1="${y}" x2="${stemX}" y2="${stemY2}" stroke="#1a1816" stroke-width="2" />
    `;
  }

  container.querySelector('#sr-choices').addEventListener('click', (e) => {
    const btn = e.target.closest('.note-choice-btn');
    if (!btn || locked || !currentNote) return;
    locked = true;
    scoreTotal += 1;

    const chosen = btn.dataset.letter;
    playPianoNote(currentNote.midi, 0.9, 0.65);

    if (chosen === currentNote.letter) {
      scoreCorrect += 1;
      streak += 1;
      btn.classList.add('is-correct');
      feedbackEl.innerHTML = `<strong style="color:var(--sage);">✓ 回答正确！</strong> ${currentNote.id} — ${currentNote.label}`;
    } else {
      streak = 0;
      btn.classList.add('is-wrong');
      const rightBtn = container.querySelector(`#sr-choices [data-letter="${currentNote.letter}"]`);
      if (rightBtn) rightBtn.classList.add('is-correct');
      feedbackEl.innerHTML = `<strong style="color:#b83227;">✗ 正确答案是 ${currentNote.id}</strong>（${currentNote.label}），观察它距离最近锚点的线间关系！`;
    }

    accEl.textContent = `${Math.round((scoreCorrect / scoreTotal) * 100)}%`;
    streakEl.textContent = String(streak);
    totalEl.textContent = String(scoreTotal);

    setTimeout(nextQuestion, 1050);
  });

  container.querySelector('#sr-anchors').addEventListener('click', (e) => {
    const grp = e.target.closest('[data-anchor]');
    if (!grp) return;
    const note = STAFF_NOTES.find((n) => n.id === grp.dataset.anchor);
    if (!note) return;
    playPianoNote(note.midi, 1.1, 0.65);
    feedbackEl.innerHTML = `<strong>锚点试听：</strong>${note.label}`;
  });

  container.querySelector('#sr-hear-btn').addEventListener('click', () => {
    if (currentNote) playPianoNote(currentNote.midi, 1.1, 0.65);
  });

  container.querySelector('#sr-scope-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    scope = btn.dataset.scope;
    container.querySelectorAll('#sr-scope-tabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    nextQuestion();
  });

  nextQuestion();
}

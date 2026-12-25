/**
 * 切分音后踩延音踏板可视化时间轴演示（对比清澈 vs 浑浊）+ 练琴专用可视化节拍器
 */

import { playChord, playMetronomeClick } from '../audioEngine.js';

export function initRhythmPedalLab(container) {
  // Metronome state
  let bpm = 76;
  let beatsPerBar = 4;
  let metroRunning = false;
  let metroBeat = 0;
  let metroTimer = null;

  // Pedal demo timers
  let pedalTimers = [];

  container.innerHTML = `
    <div class="lab-split">
      <!-- Left: Syncopated Legato Pedal Visualizer -->
      <div class="lab-card">
        <span class="tag tag--brass">延音踏板核心奥秘</span>
        <h3 style="margin:6px 0 6px 0;font-size:1.18rem;">切分音后踩踏板（Syncopated Pedaling）时间轴</h3>
        <p style="margin:0 0 14px 0;font-size:0.88rem;color:var(--ink-secondary);">
          90% 业余琴友把踏板踩糊的原因，是以为“手和脚同时踩下”！正确时序恰恰相反：<strong>先弹新和弦 → 右脚立刻快抬清掉旧音 → 趁手还按着键迅速踩回延音</strong>。
        </p>

        <div class="staff-stage" style="margin-bottom:14px;">
          <svg id="pedal-timeline-svg" viewBox="0 0 500 185" role="img" aria-label="切分音后踩延音踏板手脚时序对比图">
            <rect x="0" y="0" width="500" height="185" fill="#fbf9f4" rx="6" />
            <!-- Beat vertical guides -->
            <g stroke="#e0d8c8" stroke-dasharray="4 4" stroke-width="1.2">
              <line x1="78" y1="24" x2="78" y2="165" />
              <line x1="210" y1="24" x2="210" y2="165" />
              <line x1="342" y1="24" x2="342" y2="165" />
              <line x1="474" y1="24" x2="474" y2="165" />
            </g>
            <g font-size="10.5" fill="#6b645c" font-family="JetBrains Mono, monospace">
              <text x="78" y="16" text-anchor="middle">第 1 小节 (C)</text>
              <text x="210" y="16" text-anchor="middle">第 2 小节 (F)</text>
              <text x="342" y="16" text-anchor="middle">第 3 小节 (G)</text>
              <text x="474" y="16" text-anchor="middle">收尾</text>
            </g>

            <!-- Hand track -->
            <text x="10" y="64" font-size="11.5" font-weight="700" fill="#7a1e2c" font-family="Noto Sans SC, sans-serif">手弹和弦</text>
            <rect x="78" y="46" width="126" height="26" rx="5" fill="#f7ebed" stroke="#7a1e2c" stroke-width="1.6" />
            <text x="141" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="#7a1e2c">弹 C 和弦</text>
            <rect x="210" y="46" width="126" height="26" rx="5" fill="#f7ebed" stroke="#7a1e2c" stroke-width="1.6" />
            <text x="273" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="#7a1e2c">弹 F 和弦</text>
            <rect x="342" y="46" width="126" height="26" rx="5" fill="#f7ebed" stroke="#7a1e2c" stroke-width="1.6" />
            <text x="405" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="#7a1e2c">弹 G 和弦</text>

            <!-- Pedal track -->
            <text x="10" y="128" font-size="11.5" font-weight="700" fill="#2b5469" font-family="Noto Sans SC, sans-serif">右脚踏板</text>
            <!-- Correct syncopated pedal curve: down right AFTER chord strike, quick lift AT strike -->
            <path d="M 78 106 L 94 140 L 210 140 L 218 106 L 234 140 L 342 140 L 350 106 L 366 140 L 474 140" fill="none" stroke="#2b5469" stroke-width="3" stroke-linejoin="round" />
            <g fill="#2b5469" font-size="10" font-weight="700" font-family="Noto Sans SC, sans-serif">
              <circle cx="218" cy="106" r="4.5" fill="#a8721b" />
              <text x="218" y="98" text-anchor="middle" fill="#a8721b">落键瞬间快抬清旧音!</text>
              <circle cx="350" cy="106" r="4.5" fill="#a8721b" />
              <text x="350" y="98" text-anchor="middle" fill="#a8721b">快抬→立刻再踩下!</text>
              <text x="152" y="158" text-anchor="middle">踩住保持 C 延音</text>
              <text x="288" y="158" text-anchor="middle">踩住保持 F 延音</text>
              <text x="418" y="158" text-anchor="middle">踩住保持 G 延音</text>
            </g>

            <!-- Playhead indicator -->
            <line id="pedal-playhead" x1="78" y1="24" x2="78" y2="165" stroke="#a8721b" stroke-width="2.6" opacity="0" />
          </svg>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn--primary btn--sm" id="pedal-demo-clean">▶ 听正确示范（清澈切分换踏板）</button>
          <button type="button" class="btn btn--ghost btn--sm" id="pedal-demo-muddy">▶ 听反面示范（不换踏板浑浊糊音）</button>
        </div>
        <div id="pedal-status" style="font-size:0.84rem;color:var(--ink-secondary);margin-top:10px;">
          点击上方两个按钮，用耳朵直接听出“换干净”与“糊成一团”的天壤之别！
        </div>
      </div>

      <!-- Right: Built-in Visual Practice Metronome -->
      <div class="lab-card">
        <span class="tag tag--slate">科学慢练必备工具</span>
        <h3 style="margin:6px 0 6px 0;font-size:1.18rem;">可视化练琴节拍器</h3>
        <p style="margin:0 0 14px 0;font-size:0.87rem;color:var(--ink-secondary);">
          攻克难段落先从原速 50% 起步（如 60 BPM），连续弹对 3 遍再点 <strong>+5 BPM</strong> 阶梯提速。
        </p>

        <div style="text-align:center;padding:12px 0 4px;">
          <div style="font-family:var(--font-mono);font-size:2.4rem;font-weight:800;color:var(--burgundy);line-height:1;" id="metro-bpm-display">76</div>
          <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px;font-family:var(--font-mono);">BPM（每分钟拍数）</div>
        </div>

        <div class="metro-beats" id="metro-beats"></div>

        <div style="margin:12px 0 16px;">
          <input type="range" class="quiz-slider" id="metro-slider" min="40" max="160" step="1" value="76" aria-label="节拍器速度 BPM" />
          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn--ghost btn--sm" id="metro-minus">-5</button>
              <button type="button" class="btn btn--ghost btn--sm" id="metro-plus">+5</button>
            </div>
            <div style="display:flex;gap:6px;" id="metro-sig-btns">
              <button type="button" class="pill-btn is-active" data-beats="4">4/4</button>
              <button type="button" class="pill-btn" data-beats="3">3/4</button>
              <button type="button" class="pill-btn" data-beats="6">6/8</button>
            </div>
          </div>
        </div>

        <button type="button" class="btn btn--slate" style="width:100%;" id="metro-toggle-btn">▶ 启动节拍器</button>
      </div>
    </div>
  `;

  const playhead = container.querySelector('#pedal-playhead');
  const pedalStatus = container.querySelector('#pedal-status');

  function clearPedalTimers() {
    pedalTimers.forEach((t) => clearTimeout(t));
    pedalTimers = [];
  }

  function runPedalDemo(clean) {
    clearPedalTimers();
    const chords = [
      { name: 'C 大三', notes: [48, 60, 64, 67], x: 78 },
      { name: 'F 大三', notes: [41, 60, 65, 69], x: 210 },
      { name: 'G 大三', notes: [43, 59, 62, 67], x: 342 }
    ];
    playhead.setAttribute('opacity', '1');

    chords.forEach((c, i) => {
      const t = setTimeout(() => {
        playhead.setAttribute('x1', c.x);
        playhead.setAttribute('x2', c.x);
        // Clean demo: tight duration so previous harmony clears cleanly before next
        // Muddy demo: extra-long overlap duration simulating never lifting damper pedal!
        playChord(c.notes, clean ? 1.05 : 3.2, 0.52);
        pedalStatus.innerHTML = clean
          ? `<strong style="color:var(--sage);">清澈示范：</strong>正在弹 ${c.name} — 落键瞬间迅速抬脚清除上一个和声，干净又连贯！`
          : `<strong style="color:#b83227;">浑浊反例：</strong>正在弹 ${c.name} — 一直踩死不松脚，C / F / G 全部撞在一起变成刺耳杂音！`;
      }, i * 1150);
      pedalTimers.push(t);
    });

    pedalTimers.push(
      setTimeout(() => {
        playhead.setAttribute('opacity', '0');
      }, 3600)
    );
  }

  container.querySelector('#pedal-demo-clean').addEventListener('click', () => runPedalDemo(true));
  container.querySelector('#pedal-demo-muddy').addEventListener('click', () => runPedalDemo(false));

  // Metronome logic
  const bpmDisplay = container.querySelector('#metro-bpm-display');
  const metroSlider = container.querySelector('#metro-slider');
  const beatsWrap = container.querySelector('#metro-beats');
  const toggleBtn = container.querySelector('#metro-toggle-btn');

  function renderBeatDots() {
    beatsWrap.innerHTML = Array.from({ length: beatsPerBar }, (_, i) => {
      const isAcc = i === 0;
      return `<span class="metro-dot ${isAcc ? 'is-accent' : ''}" data-bidx="${i}"></span>`;
    }).join('');
  }

  function setBpm(next) {
    bpm = Math.min(160, Math.max(40, next));
    bpmDisplay.textContent = String(bpm);
    metroSlider.value = String(bpm);
    if (metroRunning) {
      stopMetro();
      startMetro();
    }
  }

  function tickMetro() {
    const dots = beatsWrap.querySelectorAll('.metro-dot');
    dots.forEach((d, i) => d.classList.toggle('is-lit', i === metroBeat));
    playMetronomeClick(metroBeat === 0);
    metroBeat = (metroBeat + 1) % beatsPerBar;
  }

  function startMetro() {
    metroRunning = true;
    metroBeat = 0;
    toggleBtn.textContent = '■ 停止节拍器';
    tickMetro();
    metroTimer = setInterval(tickMetro, (60 / bpm) * 1000);
  }

  function stopMetro() {
    metroRunning = false;
    if (metroTimer) clearInterval(metroTimer);
    metroTimer = null;
    toggleBtn.textContent = '▶ 启动节拍器';
    beatsWrap.querySelectorAll('.metro-dot').forEach((d) => d.classList.remove('is-lit'));
  }

  metroSlider.addEventListener('input', (e) => setBpm(Number(e.target.value)));
  container.querySelector('#metro-minus').addEventListener('click', () => setBpm(bpm - 5));
  container.querySelector('#metro-plus').addEventListener('click', () => setBpm(bpm + 5));
  toggleBtn.addEventListener('click', () => (metroRunning ? stopMetro() : startMetro()));

  container.querySelector('#metro-sig-btns').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    beatsPerBar = Number(btn.dataset.beats);
    container.querySelectorAll('#metro-sig-btns .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    metroBeat = 0;
    renderBeatDots();
  });

  renderBeatDots();
}

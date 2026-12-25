/**
 * 钢琴六维能力自测诊断器 + SVG 六维雷达图 + 每日科学练琴与录音复盘清单（全水平中性起点）
 */

const AXES = [
  {
    key: 'posture',
    label: '手型与放松',
    fullLabel: '坐姿、手腕放松与手臂重量落键',
    defaultVal: 2.0,
    scales: [
      '0–1分：常折指、耸肩或手腕下塌僵硬，练 15 分钟手酸',
      '2分：慢弹时能保持自然拱形手型，遇快速段容易紧张',
      '3分：基本告别折指与僵腕，懂得乐句结尾手腕呼吸放松',
      '4分：熟练运用手臂重量触键，长时间练琴无明显酸痛',
      '5分：掌握前臂旋转与主动放松，高潮八度段落依然松弛',
      '6分：极佳的人琴合一松弛度，能精准驾驭极弱 ppp 到极强 ff'
    ],
    prescription: '先把琴凳高度调至小臂与键盘齐平，用 50% 慢速练重量落键与“大声数拍子防憋气耸肩”。'
  },
  {
    key: 'sight',
    label: '五线谱视奏',
    fullLabel: '高低音谱表识谱与视奏流畅度',
    defaultVal: 2.0,
    scales: [
      '0–1分：几乎不认五线谱，依赖字母贴纸或瀑布流硬背',
      '2分：能慢速数线认出常用音符，低音谱表明显偏慢',
      '3分：掌握五大锚点音，可慢速识读《车尔尼599》与简单流行谱',
      '4分：熟悉常用调号（1–3 升降号），能直接视奏比主曲低 2 级的新曲',
      '5分：多升降号调性顺畅视奏，眼睛能提前 1–2 拍预览下一小节',
      '6分：拿到中等难度古典或流行改编谱可直接视奏出完整骨架与和声'
    ],
    prescription: '彻底撕掉琴键贴纸！每天 5 分钟用上方「锚点识谱训练器」+ 视奏一首比主曲低 2 级的极简短曲。'
  },
  {
    key: 'technique',
    label: '音阶与机能',
    fullLabel: '音阶、琶音、穿跨指与手指均匀度',
    defaultVal: 2.0,
    scales: [
      '0–1分：仅限五指固定手位，尚未掌握大拇指穿指与跨指',
      '2分：会弹 C/G/F 音阶单八度，4/5 指明显无力不均匀',
      '3分：常用 6 调双八度音阶与哈农较均匀，穿跨指过渡自然',
      '4分：12 调音阶琶音熟悉，《车尔尼849》十六分音符跑动清晰',
      '5分：掌握《车尔尼299》高速颗粒跑动、双音与连续八度基础',
      '6分：全 24 大小调音阶琶音与浪漫派高阶技巧控制自如'
    ],
    prescription: '不要死飙哈农速度！用“节奏变奏法（长短/短长附点）”慢练穿跨指与 4/5 指独立支撑。'
  },
  {
    key: 'rhythm',
    label: '节奏与协调',
    fullLabel: '稳定拍感、双手独立与复调控制',
    defaultVal: 2.0,
    scales: [
      '0–1分：仅能单手弹奏，双手一合就立刻停顿或乱拍',
      '2分：能合简单双手曲，但遇附点、切分或左手变化容易跑拍',
      '3分：能稳定跟节拍器合奏《巴赫初级》与基础流行分解伴奏',
      '4分：胜任《巴赫二部创意曲》复调独立，双手声部互不干扰',
      '5分：驾驭三连音对二连音（3:2）与细腻弹性速度 Rubato',
      '6分：精准掌控复杂多声部赋格（平均律）与音乐会级节奏张力'
    ],
    prescription: '用 2 小节手术刀切片 + 50% 慢速节拍器对齐垂直拍点，严禁出错就从第一小节重头弹！'
  },
  {
    key: 'harmony',
    label: '乐理与即兴',
    fullLabel: '和弦构成、转位连接与流行弹唱/即兴',
    defaultVal: 2.0,
    scales: [
      '0–1分：不了解和弦与调式概念，只会照固定曲谱逐音模仿',
      '2分：认识基本大/小三和弦，能用柱式和弦弹极简 1-6-4-5',
      '3分：掌握和弦转位与 1-5-8 抒情伴奏，能弹唱多首流行歌',
      '4分：熟练运用七和弦/挂留/加九和弦与主副歌情绪织体切换',
      '5分：可在多个常用调自由即兴伴奏、听音扒谱常见流行和声',
      '6分：融汇古典织体与现代爵士 Voicing，能全调自由即兴改编'
    ],
    prescription: '在「流行和弦工作台」练熟 1-6-4-5 与 4-5-3-6-2-5-1，并用和弦转位消除左手满场大跳。'
  },
  {
    key: 'musicality',
    label: '踏板与表现',
    fullLabel: '音后切分踏板、音色层次与强弱表情',
    defaultVal: 2.0,
    scales: [
      '0–1分：尚未使用踏板，演奏音量单一像机械敲键',
      '2分：尝试踩延音踏板但常踩糊，左手伴奏常盖过右手旋律',
      '3分：掌握干净的切分音后踏板，能做出清晰的主旋律突出与强弱对比',
      '4分：懂得乐句呼吸、半踏板入门与不同时代（巴洛克/浪漫）风格差异',
      '5分：具备单手多声部层次（Voicing）与细腻歌唱性音色雕琢',
      '6分：音乐厅级声场听觉与完整艺术表达，能自信登台或录制精品独奏'
    ],
    prescription: '用「切分音后踏板」对比练习训练耳朵听杂音，并练习“右手响亮 f、左手极轻 p”的声部平衡！'
  }
];

const DAILY_HABITS = [
  {
    id: 'ph1',
    title: '练琴前 3 分钟手腕热身 & 校对琴凳高度',
    desc: '确认小臂与键盘大致齐平、肩膀自然下沉、脚后跟稳落地面或踏板支点。'
  },
  {
    id: 'ph2',
    title: '5 分钟音阶/琶音或哈农慢练（重放松与均匀）',
    desc: '按五度圈每周轮换 1–2 个调，全程监听音色颗粒度与穿跨指无重音。'
  },
  {
    id: 'ph3',
    title: '5 分钟每日识谱 / 低两级视奏训练',
    desc: '刷 1 轮上方五线谱识谱器，或盲视一首比当前主曲低 2 级的陌生小曲。'
  },
  {
    id: 'ph4',
    title: '15–20 分钟主曲“难点切片 + 节拍器梯度提速”',
    desc: '专攻最卡壳的 2–4 小节，50% 慢速连对 3 遍再 +5 BPM，绝不盲目从头顺到尾。'
  },
  {
    id: 'ph5',
    title: '5 分钟流行和弦进行 / 即兴自由玩乐',
    desc: '抛开谱子，用今天学的和弦转位或伴奏织体即兴弹一段喜欢的旋律保持热爱！'
  }
];

const RECORD_REVIEW = [
  {
    id: 'pr1',
    title: '闭眼听录音 1：节奏稳不稳？遇难段有没有偷偷变慢？',
    desc: '如果简单乐句越弹越快、难点突然减速，说明整体速度定高了，需整体降速对齐。'
  },
  {
    id: 'pr2',
    title: '闭眼听录音 2：右手主旋律能不能清楚“唱出来”？',
    desc: '80% 业余演奏显得业余的头号原因就是左手伴奏太重，盖住了右手旋律歌唱性。'
  },
  {
    id: 'pr3',
    title: '闭眼听录音 3：换和弦时踏板有没有浑浊残响？',
    desc: '重点检查低音改变的瞬间，右脚是否真正做到了“落键瞬间快抬清干净再踩下”。'
  },
  {
    id: 'pr4',
    title: '看侧拍录像 4：手腕、肩膀和手指第一关节有没有僵硬折指？',
    desc: '手机放侧方录 30 秒，肉眼一眼就能发现自己弹琴时是不是耸肩、瘪腕或压指。'
  },
  {
    id: 'pr5',
    title: '乐句呼吸检查 5：全曲有没有强弱对比（p 到 f）和句尾收束？',
    desc: '别把整首曲子从头到尾弹成同一个音量，规划出全曲唯一最高潮点与安静留白处。'
  }
];

const STORAGE_QUIZ = 'piano_mastery_quiz_v1';
const STORAGE_TASKS = 'piano_mastery_tasks_v1';

function computeGrade(avg) {
  if (avg < 1.3) return { grade: 'LV.0 零基础启蒙', next: '迈向 LV.1 入门协调期', levelId: 'lv0' };
  if (avg < 2.0) return { grade: 'LV.1 入门协调期', next: '迈向 LV.2 基础成型期', levelId: 'lv1' };
  if (avg < 2.8) return { grade: 'LV.2 基础成型期', next: '跨入 LV.3 进阶分水岭', levelId: 'lv2' };
  if (avg < 3.6) return { grade: 'LV.3 进阶分水岭', next: '迈向 LV.4 中级主力', levelId: 'lv3' };
  if (avg < 4.5) return { grade: 'LV.4 中级主力', next: '冲刺 LV.5 业余高阶', levelId: 'lv4' };
  if (avg < 5.3) return { grade: 'LV.5 业余高阶', next: '探索 LV.6 普通人业余极限', levelId: 'lv5' };
  return { grade: 'LV.6 业余极限', next: '精雕音乐会级艺术表达', levelId: 'lv6' };
}

function buildRadarSVG(scores) {
  const cx = 150;
  const cy = 145;
  const maxR = 100;
  const n = AXES.length;

  function pt(index, radius) {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  }

  const rings = [2, 4, 6]
    .map((lvl) => {
      const r = (lvl / 6) * maxR;
      const pts = Array.from({ length: n }, (_, i) => pt(i, r).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#ded6c7" stroke-width="1" />`;
    })
    .join('');

  const spokes = AXES.map((axis, i) => {
    const [x, y] = pt(i, maxR);
    const [lx, ly] = pt(i, maxR + 23);
    return `
      <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e4ddd0" stroke-width="1" />
      <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#46413b" font-family="Noto Sans SC, sans-serif">${axis.label}</text>
    `;
  }).join('');

  const dataPts = AXES.map((axis, i) => pt(i, ((scores[axis.key] || 1) / 6) * maxR));
  const polyStr = dataPts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const dots = dataPts
    .map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.2" fill="#a8721b" stroke="#ffffff" stroke-width="1.6" />`)
    .join('');

  return `
    <svg viewBox="0 0 300 290" role="img" aria-label="钢琴六维能力雷达图">
      ${rings}
      ${spokes}
      <polygon points="${polyStr}" fill="rgba(122, 30, 44, 0.2)" stroke="#7a1e2c" stroke-width="2.4" />
      ${dots}
    </svg>
  `;
}

export function initPianoDiagnoser(container, onJumpToLevel) {
  let savedScores = {};
  try {
    savedScores = JSON.parse(localStorage.getItem(STORAGE_QUIZ) || '{}');
  } catch {
    savedScores = {};
  }

  const scores = {};
  AXES.forEach((a) => {
    scores[a.key] = typeof savedScores[a.key] === 'number' ? savedScores[a.key] : a.defaultVal;
  });

  let checkedTasks = {};
  try {
    checkedTasks = JSON.parse(localStorage.getItem(STORAGE_TASKS) || '{}');
  } catch {
    checkedTasks = {};
  }

  container.innerHTML = `
    <div class="diagnoser-grid">
      <div class="quiz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;flex-wrap:wrap;">
          <div>
            <div class="section-eyebrow" style="margin-bottom:4px;">拖动滑块如实自评（1.0–6.0）</div>
            <h3 style="margin:0;font-size:1.18rem;">钢琴六维演奏能力评估</h3>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn--ghost btn--sm" data-preset="1.0">零基础 (LV.0–1)</button>
            <button type="button" class="btn btn--ghost btn--sm" data-preset="3.0">中级进阶 (LV.3)</button>
            <button type="button" class="btn btn--ghost btn--sm" data-preset="5.0">业余高阶 (LV.5)</button>
          </div>
        </div>
        <div id="p-quiz-sliders"></div>
      </div>

      <div class="result-card result-sticky">
        <div class="result-grade-box">
          <div>
            <div style="font-size:0.78rem;opacity:0.84;font-family:var(--font-mono);">估算当前钢琴阶段</div>
            <div class="result-grade-box__num" id="p-diag-grade">LV.2 基础成型期</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.76rem;opacity:0.84;">综合均分</div>
            <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:700;" id="p-diag-avg">2.0</div>
          </div>
        </div>

        <div class="radar-wrap" id="p-diag-radar"></div>

        <div style="margin-bottom:16px;">
          <h4 style="margin:0 0 8px 0;font-size:0.95rem;">当前最值得优先突破的 2 块短板</h4>
          <ul class="clean-list clean-list--warn" id="p-diag-bottlenecks"></ul>
        </div>

        <button type="button" class="btn btn--brass" style="width:100%;" id="p-diag-jump-btn">查看该阶段完整升级路线 →</button>
      </div>
    </div>

    <div class="tracker-grid">
      <div class="quiz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.1rem;">每日 35 分钟高效练琴模板打卡</h3>
          <span class="tag tag--burgundy" id="p-daily-tag">0 / ${DAILY_HABITS.length}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;" id="p-daily-list"></div>
      </div>

      <div class="quiz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.1rem;">每周录音/录像回听自查清单</h3>
          <span class="tag tag--slate" id="p-review-tag">0 / ${RECORD_REVIEW.length}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;" id="p-review-list"></div>
      </div>
    </div>
  `;

  const slidersWrap = container.querySelector('#p-quiz-sliders');
  const gradeEl = container.querySelector('#p-diag-grade');
  const avgEl = container.querySelector('#p-diag-avg');
  const radarEl = container.querySelector('#p-diag-radar');
  const bottlenecksEl = container.querySelector('#p-diag-bottlenecks');
  const jumpBtn = container.querySelector('#p-diag-jump-btn');

  let currentLevelId = 'lv2';

  function renderSliders() {
    slidersWrap.innerHTML = AXES.map((a) => {
      const val = scores[a.key];
      const idx = Math.min(5, Math.max(0, Math.round(val) - 1));
      return `
        <div class="quiz-item">
          <div class="quiz-item__head">
            <label class="quiz-item__title" for="pslider-${a.key}">${a.fullLabel}</label>
            <span class="quiz-item__val" id="pval-${a.key}">${val.toFixed(1)} 分</span>
          </div>
          <input class="quiz-slider" type="range" id="pslider-${a.key}" data-key="${a.key}" min="1" max="6" step="0.5" value="${val}" />
          <div class="quiz-desc" id="pdesc-${a.key}">${a.scales[idx]}</div>
        </div>
      `;
    }).join('');
  }

  function updateDiagnosis() {
    const vals = AXES.map((a) => scores[a.key]);
    const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
    const { grade, next, levelId } = computeGrade(avg);
    currentLevelId = levelId;

    gradeEl.textContent = grade;
    avgEl.textContent = avg.toFixed(1);
    jumpBtn.textContent = `跳转至「${grade} → ${next}」详细攻略 →`;
    radarEl.innerHTML = buildRadarSVG(scores);

    const sorted = [...AXES].sort((a, b) => scores[a.key] - scores[b.key]).slice(0, 2);
    bottlenecksEl.innerHTML = sorted
      .map((b) => `<li><strong>${b.label}（${scores[b.key].toFixed(1)} 分）：</strong>${b.prescription}</li>`)
      .join('');

    try {
      localStorage.setItem(STORAGE_QUIZ, JSON.stringify(scores));
    } catch {
      // Ignore storage errors
    }
  }

  function renderChecklists() {
    const renderGroup = (wrap, list, tagEl) => {
      const done = list.filter((x) => checkedTasks[x.id]).length;
      tagEl.textContent = `${done} / ${list.length} 已完成`;
      wrap.innerHTML = list
        .map(
          (it) => `
        <label class="checklist-item ${checkedTasks[it.id] ? 'is-checked' : ''}">
          <input type="checkbox" data-task="${it.id}" ${checkedTasks[it.id] ? 'checked' : ''} />
          <div>
            <strong>${it.title}</strong>
            <span>${it.desc}</span>
          </div>
        </label>
      `
        )
        .join('');
    };
    renderGroup(container.querySelector('#p-daily-list'), DAILY_HABITS, container.querySelector('#p-daily-tag'));
    renderGroup(container.querySelector('#p-review-list'), RECORD_REVIEW, container.querySelector('#p-review-tag'));
  }

  slidersWrap.addEventListener('input', (e) => {
    const input = e.target.closest('.quiz-slider');
    if (!input) return;
    const key = input.dataset.key;
    const val = Number(input.value);
    scores[key] = val;
    const axis = AXES.find((a) => a.key === key);
    const idx = Math.min(5, Math.max(0, Math.round(val) - 1));
    container.querySelector(`#pval-${key}`).textContent = `${val.toFixed(1)} 分`;
    container.querySelector(`#pdesc-${key}`).textContent = axis.scales[idx];
    updateDiagnosis();
  });

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    const v = Number(btn.dataset.preset);
    AXES.forEach((a) => {
      scores[a.key] = v;
    });
    renderSliders();
    updateDiagnosis();
  });

  jumpBtn.addEventListener('click', () => {
    if (typeof onJumpToLevel === 'function') onJumpToLevel(currentLevelId);
  });

  container.addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-task]');
    if (!cb) return;
    checkedTasks[cb.dataset.task] = cb.checked;
    try {
      localStorage.setItem(STORAGE_TASKS, JSON.stringify(checkedTasks));
    } catch {
      // Ignore storage errors
    }
    renderChecklists();
  });

  renderSliders();
  updateDiagnosis();
  renderChecklists();
}

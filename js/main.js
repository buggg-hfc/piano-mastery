/**
 * 琴道 Piano Mastery — 主应用入口
 */

import { PIANO_LEVELS } from './data/levels.js';
import { PIANO_VIDEOS } from './data/resources.js';
import { PRACTICE_LAWS, CORE_TECHNIQUES, BUYING_GUIDE, HAND_HEALTH } from './data/fundamentals.js';
import { CLASSICAL_LADDER, CLASSICAL_PILLARS, POP_PILLARS, POP_FORMULAS } from './data/tracks.js';

import { initKeyboardLab } from './components/keyboardLab.js';
import { initSightReadLab } from './components/sightReadLab.js';
import { initPopChordLab } from './components/popChordLab.js';
import { initRhythmPedalLab } from './components/rhythmPedalLab.js';
import { initVideoHub } from './components/videoHub.js';
import { initPianoDiagnoser } from './components/pianoDiagnoser.js';

const videoMap = new Map(PIANO_VIDEOS.map((v) => [v.id, v]));

function initRoadmap() {
  const stripEl = document.getElementById('level-strip');
  const detailEl = document.getElementById('level-detail');
  let activeId = 'lv0';

  function renderStrip() {
    stripEl.innerHTML = PIANO_LEVELS.map(
      (lv) => `
      <button type="button" class="level-tab ${lv.id === activeId ? 'is-active' : ''}" data-level-id="${lv.id}" role="tab" aria-selected="${lv.id === activeId}">
        <div class="level-tab__code">${lv.code}</div>
        <div class="level-tab__name">${lv.shortName}</div>
        <div class="level-tab__sub">${lv.sub}</div>
      </button>
    `
    ).join('');
  }

  function renderDetail() {
    const lv = PIANO_LEVELS.find((x) => x.id === activeId) || PIANO_LEVELS[0];
    const linkedVideos = lv.videoIds.map((id) => videoMap.get(id)).filter(Boolean);

    detailEl.innerHTML = `
      <div class="level-detail__head">
        <div>
          <span class="tag tag--burgundy">${lv.code} 升级详解</span>
          <h3 class="level-detail__title">${lv.title}</h3>
          <p class="level-detail__summary">${lv.summary}</p>
        </div>
        <div class="level-meta-pills">
          <span class="tag tag--brass">${lv.timeframe}</span>
          <span class="tag">${lv.targetMaterial}</span>
        </div>
      </div>

      <div class="level-detail__body">
        <div class="detail-block">
          <h4><span class="detail-block__num">01</span> 本阶段典型画像</h4>
          <ul class="clean-list">
            ${lv.profile.map((p) => `<li>${p}</li>`).join('')}
          </ul>
        </div>

        <div class="detail-block">
          <h4><span class="detail-block__num">02</span> 必学核心技术与音乐目标</h4>
          <ul class="clean-list">
            ${lv.focus.map((f) => `<li>${f}</li>`).join('')}
          </ul>
        </div>

        <div class="detail-block">
          <h4><span class="detail-block__num">03</span> 本阶段最常见误区（避坑）</h4>
          <ul class="clean-list clean-list--warn">
            ${lv.pitfalls.map((p) => `<li>${p}</li>`).join('')}
          </ul>
        </div>

        <div class="detail-block">
          <h4><span class="detail-block__num">04</span> 每日落地练琴处方</h4>
          <p style="margin:0;font-size:0.93rem;color:var(--ink-secondary);line-height:1.75;">${lv.weeklyPlan}</p>
        </div>

        <div class="level-upgrade-bar">
          <div>
            <h4>晋级下一阶段的硬核自测标准</h4>
            <p>${lv.upgradeCriteria}</p>
          </div>
          <div>
            <h4>核心教材 / 曲目推荐</h4>
            <p>${lv.targetMaterial}</p>
          </div>
        </div>

        <div class="level-videos-inline">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <h4 style="margin:0;font-size:0.98rem;">本阶段精选必看视频（点击直达）</h4>
            <a href="#videos" style="font-size:0.86rem;font-weight:600;">浏览全部 ${PIANO_VIDEOS.length} 节视频库 →</a>
          </div>
          <div class="inline-video-grid">
            ${linkedVideos
              .map(
                (v) => `
              <a class="mini-video-card" href="${v.url}" target="_blank" rel="noopener noreferrer">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                  <span class="tag ${v.platform === 'B站' ? 'tag--slate' : v.platform === 'YouTube' ? 'tag--burgundy' : 'tag--brass'}">${v.platform}</span>
                  <span style="font-size:0.76rem;color:var(--ink-muted);">${v.creator}</span>
                </div>
                <div class="mini-video-card__title">${v.title} ↗</div>
                <div class="mini-video-card__note">${v.takeaway}</div>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  function selectLevel(id, scrollTab = false) {
    activeId = id;
    renderStrip();
    renderDetail();
    if (scrollTab) {
      const btn = stripEl.querySelector('.level-tab.is-active');
      if (btn && window.innerWidth <= 780) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }

  stripEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.level-tab');
    if (btn) selectLevel(btn.dataset.levelId, true);
  });

  selectLevel(activeId, false);
  return selectLevel;
}

function renderStaticContent() {
  // 12 Core Piano Techniques
  document.getElementById('techniques-grid').innerHTML = CORE_TECHNIQUES.map(
    (t) => `
    <article class="info-card">
      <div class="info-card__head">
        <h3>${t.name}</h3>
        <span class="tag tag--burgundy">${t.level}</span>
      </div>
      <div><span class="tag tag--slate">${t.hand}</span></div>
      <p>${t.desc}</p>
      <div class="info-card__foot"><strong>触键要领：</strong>${t.tip}</div>
    </article>
  `
  ).join('');

  // 6 Practice Laws
  document.getElementById('practice-laws-grid').innerHTML = PRACTICE_LAWS.map(
    (l) => `
    <article class="info-card">
      <span class="tag tag--brass" style="align-self:flex-start;">${l.tag}</span>
      <h3>${l.title}</h3>
      <p>${l.desc}</p>
    </article>
  `
  ).join('');

  // Classical Pillars
  document.getElementById('classical-pillars-grid').innerHTML = CLASSICAL_PILLARS.map(
    (p) => `
    <article class="info-card">
      <span class="tag tag--burgundy" style="align-self:flex-start;">${p.tag}</span>
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
    </article>
  `
  ).join('');

  // Classical Repertoire Ladder Table (with mobile data-labels)
  document.getElementById('classical-ladder-tbody').innerHTML = CLASSICAL_LADDER.map(
    (row) => `
    <tr>
      <td data-label="阶段"><strong>${row.stage}</strong></td>
      <td data-label="核心时期">${row.era}</td>
      <td data-label="推荐教材 / 练习曲">${row.etudes}</td>
      <td data-label="经典代表曲目">${row.repertoire}</td>
      <td data-label="本阶段攻克重点">${row.focus}</td>
    </tr>
  `
  ).join('');

  // Pop Pillars
  document.getElementById('pop-pillars-grid').innerHTML = POP_PILLARS.map(
    (p) => `
    <article class="info-card">
      <span class="tag tag--slate" style="align-self:flex-start;">${p.tag}</span>
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
    </article>
  `
  ).join('');

  // Pop Formula Table (with mobile data-labels)
  document.getElementById('pop-formulas-tbody').innerHTML = POP_FORMULAS.map(
    (f) => `
    <tr>
      <td data-label="进行名称"><strong>${f.name}</strong></td>
      <td data-label="罗马级数"><code style="font-family:var(--font-mono);color:var(--burgundy);font-weight:700;">${f.roman}</code></td>
      <td data-label="C 大调示例"><code style="font-family:var(--font-mono);">${f.cKey}</code></td>
      <td data-label="听觉氛围">${f.mood}</td>
      <td data-label="经典代表歌曲">${f.songs}</td>
    </tr>
  `
  ).join('');

  // Hand Health Cards
  document.getElementById('hand-health-grid').innerHTML = HAND_HEALTH.map(
    (h) => `
    <article class="info-card">
      <div class="info-card__head">
        <h3>${h.part}</h3>
        <span class="tag tag--brass">${h.risk}</span>
      </div>
      <p><strong>常见诱因：</strong>${h.cause}</p>
      <div class="info-card__foot"><strong style="color:var(--sage);">科学预防与纠正：</strong>${h.fix}</div>
    </article>
  `
  ).join('');

  // Piano Buying Guide Table (with mobile data-labels)
  document.getElementById('buying-tbody').innerHTML = BUYING_GUIDE.map(
    (b) => `
    <tr>
      <td data-label="阶段与预算"><strong>${b.tier}</strong></td>
      <td data-label="推荐琴型"><span class="tag tag--burgundy">${b.type}</span></td>
      <td data-label="核心硬指标">${b.specs}</td>
      <td data-label="口碑参考型号">${b.examples}</td>
      <td data-label="选购避坑建议">${b.advice}</td>
    </tr>
  `
  ).join('');
}

function initSubtabs() {
  const bar = document.getElementById('fundamentals-subtabs');
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('.subtab-btn');
    if (!btn) return;
    const targetId = btn.dataset.tab;
    bar.querySelectorAll('.subtab-btn').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('#fundamentals .tab-panel').forEach((p) => {
      p.classList.toggle('is-active', p.id === targetId);
    });
    if (window.innerWidth <= 780) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });
}

function initLightbox() {
  const modal = document.getElementById('img-lightbox');
  const modalImg = document.getElementById('lightbox-img');
  const modalCap = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');

  function openLightbox(src, caption) {
    modalImg.src = src;
    modalImg.alt = caption;
    modalCap.textContent = caption;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-zoom-target]');
    if (trigger) {
      const img = document.getElementById(trigger.dataset.zoomTarget);
      if (img) openLightbox(img.src, img.alt);
      return;
    }
    const img = e.target.closest('.zoomable-diagram');
    if (img) openLightbox(img.src, img.alt);
  });

  closeBtn.addEventListener('click', closeLightbox);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeLightbox();
  });
}

function initNavAndScrollspy() {
  const toggleBtn = document.getElementById('nav-toggle');
  const navList = document.getElementById('nav-links');

  function closeMenu() {
    navList.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', () => {
    const open = navList.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(open));
  });

  navList.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') closeMenu();
  });

  document.addEventListener('click', (e) => {
    if (navList.classList.contains('is-open') && !e.target.closest('.site-header')) closeMenu();
  });

  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navAnchors = Array.from(navList.querySelectorAll('a[href^="#"]'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
        }
      });
    },
    { rootMargin: '-30% 0px -60% 0px', threshold: 0.01 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

document.addEventListener('DOMContentLoaded', () => {
  const selectLevel = initRoadmap();
  renderStaticContent();
  initSubtabs();
  initLightbox();
  initNavAndScrollspy();

  initKeyboardLab(document.getElementById('keyboard-lab-mount'));
  initSightReadLab(document.getElementById('sightread-lab-mount'));
  initPopChordLab(document.getElementById('pop-chord-lab-mount'));
  initRhythmPedalLab(document.getElementById('rhythm-pedal-mount'));
  initVideoHub(document.getElementById('video-hub-mount'));
  initPianoDiagnoser(document.getElementById('diagnoser-mount'), (levelId) => {
    selectLevel(levelId, true);
    document.getElementById('roadmap').scrollIntoView({ behavior: 'smooth' });
  });
});

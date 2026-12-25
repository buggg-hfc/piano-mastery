/**
 * 精选钢琴视频与免费乐谱/乐理工具图书馆（支持阶段/分类/平台筛选、关键词检索与本地学习打卡）
 */

import { PIANO_VIDEOS, FREE_TOOLS } from '../data/resources.js';

const STORAGE_KEY = 'piano_mastery_watched_v1';

const CATEGORIES = ['全部', '入门基本功', '古典专项', '流行与即兴', '踏板与音色', '练琴方法'];
const LEVEL_FILTERS = ['全部阶段', 'LV.0–2 入门', 'LV.2–4 进阶', 'LV.4–6 高阶'];
const PLATFORMS = ['全平台', 'B站', 'YouTube', '官网'];

export function initVideoHub(container) {
  let activeCat = '全部';
  let activeLevel = '全部阶段';
  let activePlatform = '全平台';
  let query = '';

  let watched = {};
  try {
    watched = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    watched = {};
  }

  container.innerHTML = `
    <div style="margin-bottom:32px;">
      <p class="section-eyebrow" style="margin-bottom:8px;">FREE SHEET MUSIC &amp; THEORY PLATFORMS</p>
      <h3 style="margin:0 0 14px 0;font-size:1.25rem;">必备免费乐谱库与乐理练耳神器</h3>
      <div class="card-grid-3">
        ${FREE_TOOLS.map(
          (t) => `
          <article class="info-card">
            <div class="info-card__head">
              <h3>${t.name}</h3>
              <span class="tag tag--brass">${t.tag}</span>
            </div>
            <p>${t.desc}</p>
            <div class="info-card__foot">
              <a class="btn btn--ghost btn--sm" href="${t.url}" target="_blank" rel="noopener noreferrer">前往访问 ↗</a>
            </div>
          </article>
        `
        ).join('')}
      </div>
    </div>

    <div class="filter-bar">
      <div class="filter-group" id="pvh-cats">
        ${CATEGORIES.map(
          (c) => `<button type="button" class="filter-pill ${c === activeCat ? 'is-active' : ''}" data-cat="${c}">${c}</button>`
        ).join('')}
      </div>
      <input type="search" class="search-input" id="pvh-search" placeholder="搜索视频、教材或讲师（踏板/车尔尼/好和弦）" aria-label="搜索钢琴教学视频" />
    </div>

    <div class="filter-bar" style="padding:12px 18px;margin-top:-10px;">
      <div class="filter-group" id="pvh-levels">
        <span style="font-size:0.82rem;color:var(--ink-muted);margin-right:4px;">阶段：</span>
        ${LEVEL_FILTERS.map(
          (l) => `<button type="button" class="filter-pill ${l === activeLevel ? 'is-active' : ''}" data-level="${l}">${l}</button>`
        ).join('')}
      </div>
      <div class="filter-group" id="pvh-platforms">
        <span style="font-size:0.82rem;color:var(--ink-muted);margin-right:4px;">平台：</span>
        ${PLATFORMS.map(
          (p) => `<button type="button" class="filter-pill ${p === activePlatform ? 'is-active' : ''}" data-platform="${p}">${p}</button>`
        ).join('')}
      </div>
    </div>

    <div class="video-stats-bar">
      <div id="pvh-count"></div>
      <div>
        <span>学习打卡进度：<strong id="pvh-done-text">0 / ${PIANO_VIDEOS.length}</strong></span>
        <span class="progress-track"><span class="progress-fill" id="pvh-done-fill" style="width:0%"></span></span>
      </div>
    </div>

    <div class="video-grid" id="pvh-grid"></div>
  `;

  const gridEl = container.querySelector('#pvh-grid');
  const countEl = container.querySelector('#pvh-count');
  const doneTextEl = container.querySelector('#pvh-done-text');
  const doneFillEl = container.querySelector('#pvh-done-fill');

  function updateStats(filteredLen) {
    const doneCount = PIANO_VIDEOS.filter((v) => watched[v.id]).length;
    const pct = Math.round((doneCount / PIANO_VIDEOS.length) * 100);
    countEl.textContent = `当前筛选共 ${filteredLen} 节精选教程（总库 ${PIANO_VIDEOS.length} 节）`;
    doneTextEl.textContent = `${doneCount} / ${PIANO_VIDEOS.length}（${pct}%）`;
    doneFillEl.style.width = `${pct}%`;
  }

  function render() {
    const q = query.trim().toLowerCase();
    const list = PIANO_VIDEOS.filter((v) => {
      if (activeCat !== '全部' && v.category !== activeCat) return false;
      if (activeLevel !== '全部阶段' && v.level !== activeLevel) return false;
      if (activePlatform !== '全平台' && v.platform !== activePlatform) return false;
      if (q) {
        const hay = `${v.title} ${v.creator} ${v.category} ${v.takeaway}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    updateStats(list.length);

    if (!list.length) {
      gridEl.innerHTML = `
        <div class="info-card" style="grid-column:1 / -1;text-align:center;padding:34px;">
          <h3>未找到匹配的视频教程</h3>
          <p>请尝试清空关键词，或切换为“全部”分类与“全平台”。</p>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = list
      .map((v) => {
        const isDone = Boolean(watched[v.id]);
        const platClass = v.platform === 'B站' ? 'tag--slate' : v.platform === 'YouTube' ? 'tag--burgundy' : 'tag--brass';
        return `
          <article class="video-card ${isDone ? 'is-done' : ''}">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="tag ${platClass}">${v.platform}</span>
              <span class="tag tag--sage">${v.category}</span>
              <span class="tag">${v.level}</span>
            </div>
            <div>
              <h3 class="video-card__title">${v.title}</h3>
              <div class="video-card__creator">讲师 / 频道：${v.creator}</div>
            </div>
            <p class="video-card__takeaway"><strong>看点笔记：</strong>${v.takeaway}</p>
            <div class="video-card__actions">
              <label class="check-label">
                <input type="checkbox" data-watch="${v.id}" ${isDone ? 'checked' : ''} />
                <span>${isDone ? '已学打卡' : '标记已学'}</span>
              </label>
              <a class="btn btn--ghost btn--sm" href="${v.url}" target="_blank" rel="noopener noreferrer">前往观看 ↗</a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  container.querySelector('#pvh-cats').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    container.querySelectorAll('#pvh-cats .filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  container.querySelector('#pvh-levels').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    activeLevel = btn.dataset.level;
    container.querySelectorAll('#pvh-levels .filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  container.querySelector('#pvh-platforms').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    activePlatform = btn.dataset.platform;
    container.querySelectorAll('#pvh-platforms .filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  container.querySelector('#pvh-search').addEventListener('input', (e) => {
    query = e.target.value;
    render();
  });

  gridEl.addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-watch]');
    if (!cb) return;
    watched[cb.dataset.watch] = cb.checked;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watched));
    } catch {
      // Ignore storage errors
    }
    render();
  });

  render();
}

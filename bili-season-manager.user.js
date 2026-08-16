// ==UserScript==
// @name         B站订阅合集管理器
// @namespace    https://github.com/kyo-zzz/bili-season-manager
// @version      2.1.0
// @description  批量管理B站"我追的合集/收藏夹"：自动加载全部、批量取消订阅、搜索、本地标签
// @author       kyo-zzz
// @match        https://space.bilibili.com/*/favlist*
// @grant        GM_addStyle
// @run-at       document-end
// @downloadURL  https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js
// @updateURL    https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js
// ==/UserScript==

(function () {
  'use strict';

  // ============ 工具 ============
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function getTags() {
    try { return JSON.parse(localStorage.getItem('bsm_tags') || '[]'); } catch { return []; }
  }
  function saveTags(t) { localStorage.setItem('bsm_tags', JSON.stringify(t)); }

  // ============ 全局状态 ============
  let items = [];
  let query = '';
  let stopFlag = false;

  // ============ CSS ============
  GM_addStyle(`
    #bsm-trigger {
      position: fixed; right: 18px; bottom: 24px;
      width: 52px; height: 52px; border-radius: 50%;
      background: linear-gradient(135deg, #00a1d6, #fb7299);
      color: #fff; border: none;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; box-shadow: 0 6px 18px rgba(0,161,214,.35);
      z-index: 99999; transition: transform .18s; font-size: 22px;
    }
    #bsm-trigger:hover { transform: scale(1.08); }
    #bsm-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,.4);
      z-index: 99998; display: none;
    }
    #bsm-overlay.on { display: block; }
    #bsm-panel {
      position: fixed; left: 50%; top: 50%;
      transform: translate(-50%, -50%);
      width: 860px; max-height: calc(100vh - 60px);
      background: #fff; border-radius: 14px;
      box-shadow: 0 20px 60px rgba(0,0,0,.25);
      z-index: 99999; display: none;
      flex-direction: column; overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      color: #1f1f1f;
      animation: bsm-in .25s ease-out;
    }
    #bsm-panel.on { display: flex; }
    @keyframes bsm-in {
      from { opacity: 0; transform: translate(-50%, -50%) scale(.96); }
      to   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    }
    #bsm-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 20px;
      background: linear-gradient(90deg, #00a1d6, #fb7299);
      color: #fff; flex-shrink: 0;
    }
    #bsm-header .title { font-size: 18px; font-weight: 700; }
    #bsm-header .uid { font-size: 12px; opacity: .85; margin-left: 8px; }
    #bsm-close {
      background: rgba(255,255,255,.18); border: 0;
      color: #fff; font-size: 22px;
      width: 32px; height: 32px; border-radius: 8px; cursor: pointer;
    }
    #bsm-close:hover { background: rgba(255,255,255,.3); }
    #bsm-toolbar {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 14px; flex-wrap: wrap;
      border-bottom: 1px solid #f0f0f0; flex-shrink: 0;
    }
    .bsm-search {
      display: flex; align-items: center; gap: 4px;
      background: #f5f6f8; border-radius: 8px;
      padding: 6px 10px; color: #999; flex: 1 1 200px;
    }
    .bsm-search input {
      border: 0; background: transparent; outline: none;
      flex: 1; font-size: 13px; color: #1f1f1f;
    }
    .bsm-select-bar { display: flex; align-items: center; gap: 8px; margin-left: auto; }
    .bsm-select-all { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #555; cursor: pointer; }
    .bsm-count { font-size: 12px; color: #fb7299; font-weight: 600; }
    #bsm-actions {
      display: flex; gap: 10px; flex-wrap: wrap;
      padding: 12px 14px; border-bottom: 1px solid #f0f0f0;
      background: #fafafa; flex-shrink: 0;
    }
    .bsm-btn {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 10px 18px; border-radius: 8px;
      font-size: 14px; cursor: pointer;
      border: 1px solid #e5e7ea; background: #fff; color: #1f1f1f;
      transition: background .15s; font-weight: 500;
    }
    .bsm-btn:hover { background: #f5f6f8; }
    .bsm-btn:disabled { opacity: .5; cursor: not-allowed; }
    .bsm-btn-danger { color: #fff; background: #fb7299; border-color: #fb7299; }
    #bsm-btn-cancel-all {
      background: #d9363e; border-color: #d9363e;
      font-size: 15px; padding: 12px 24px; font-weight: 700;
      box-shadow: 0 4px 12px rgba(217,54,62,.3);
    }
    #bsm-btn-cancel-all:hover { background: #b32830; transform: translateY(-1px); }
    #bsm-progress { display: none; padding: 8px 14px; border-bottom: 1px solid #f0f0f0; }
    #bsm-progress-bar { height: 6px; border-radius: 3px; background: #e5e7ea; overflow: hidden; margin-bottom: 4px; }
    #bsm-progress-fill { height: 100%; border-radius: 3px; background: linear-gradient(90deg, #00a1d6, #fb7299); transition: width .2s; width: 0%; }
    #bsm-progress-text { font-size: 12px; color: #666; display: flex; justify-content: space-between; }
    #bsm-list {
      flex: 1 1 auto; overflow-y: auto;
      padding: 8px 12px;
      display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px;
      align-content: start;
    }
    .bsm-item {
      display: flex; align-items: center; gap: 10px;
      padding: 9px 12px; border-radius: 10px;
      background: #f7f8fa; cursor: pointer;
      border: 1px solid transparent;
      transition: background .1s;
    }
    .bsm-item:hover { background: #eef2f5; }
    .bsm-item.sel { background: #e8f6fc; border-color: #00a1d6; }
    .bsm-cb {
      width: 16px; height: 16px; border: 2px solid #c9ccd2;
      border-radius: 5px; display: flex;
      align-items: center; justify-content: center;
      color: #fff; font-size: 11px; flex-shrink: 0;
      transition: all .15s;
    }
    .bsm-item.sel .bsm-cb { background: #00a1d6; border-color: #00a1d6; }
    .bsm-item.sel .bsm-cb::after { content: "\\2713"; }
    .bsm-body { flex: 1; min-width: 0; }
    .bsm-title-text {
      font-size: 13px; font-weight: 500; color: #1f1f1f;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .bsm-meta { font-size: 11px; color: #999; margin-top: 2px; }
    .bsm-empty {
      grid-column: 1 / -1;
      text-align: center; padding: 40px 16px;
      color: #999; font-size: 13px;
    }
    .bsm-toast-wrap {
      position: fixed; left: 50%; bottom: 50px;
      transform: translateX(-50%);
      z-index: 999999; display: flex; flex-direction: column; align-items: center; gap: 4px;
      pointer-events: none;
    }
    .bsm-toast {
      padding: 6px 14px; border-radius: 6px;
      font-size: 13px; background: #333; color: #fff;
      box-shadow: 0 4px 12px rgba(0,0,0,.2);
      animation: bsm-toast-in .2s;
    }
    .bsm-toast-ok { background: #00ad5f; }
    .bsm-toast-err { background: #fb7299; }
    .bsm-toast-warn { background: #ff8a00; }
    @keyframes bsm-toast-in {
      from { opacity: 0; transform: translateY(6px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @media (max-width: 900px) {
      #bsm-list { grid-template-columns: 1fr; }
      #bsm-panel { width: 95vw; }
    }
  `);

  // ============ 加载全部订阅（自动滚动 + 点击加载更多） ============
  async function loadAllSubscriptions() {
    const headers = document.querySelectorAll('.vui_collapse_item_header');
    let targetHeader = null;
    for (const h of headers) {
      if (h.textContent.includes('我追的合集') || h.textContent.includes('我追的')) {
        targetHeader = h;
        break;
      }
    }
    if (!targetHeader) return [];
    const itemEl = targetHeader.closest('.vui_collapse_item');
    if (!itemEl) return [];
    const scrollContainer = itemEl.querySelector('.vui_collapse_item_content');
    if (scrollContainer) {
      // 优先点击"加载更多"按钮
      const loadMore = scrollContainer.querySelector('.fav-collapse-more');
      if (loadMore) {
        let lastCount = 0;
        let attempts = 0;
        while (attempts < 15) {
          loadMore.click();
          await sleep(600);
          const curCount = itemEl.querySelectorAll('.fav-sidebar-item').length;
          if (curCount > lastCount) { lastCount = curCount; attempts = 0; }
          else { attempts++; }
          const stillMore = scrollContainer.querySelector('.fav-collapse-more');
          if (!stillMore) break;
        }
      } else {
        // 兜底：滚动加载
        let lastH = scrollContainer.scrollHeight;
        let att = 0;
        while (att < 30) {
          scrollContainer.scrollTop = scrollContainer.scrollHeight;
          await sleep(300);
          const newH = scrollContainer.scrollHeight;
          if (newH > lastH) { lastH = newH; att = 0; } else { att++; }
        }
      }
    }
    // 解析所有 sidebar items
    const result = [];
    const sidebar = itemEl.querySelectorAll('.fav-sidebar-item');
    for (const s of sidebar) {
      const title = (s.getAttribute('title') || '').trim();
      if (!title) continue;
      result.push({ id: title, title, raw: s });
    }
    return result;
  }

  // ============ 模拟取消订阅（完全照搬 AHCorn 的实现） ============
  async function simulateMouseEvents(element, events) {
    events = events || ['mouseover', 'mouseenter', 'mousemove'];
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    for (let eventType of events) {
      try {
        element.dispatchEvent(new Event(eventType, {
          bubbles: true,
          cancelable: true
        }));
        if (eventType === 'mouseover') {
          element.dispatchEvent(new Event('mouseenter', {
            bubbles: false,
            cancelable: true
          }));
        }
      } catch (error) {
        console.error('创建' + eventType + '事件失败:', error);
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  function unsubscribeByDom(title) {
    return new Promise(async (resolve) => {
      const originalItem = document.querySelector('div[title="' + CSS.escape(title) + '"]');
      if (!originalItem) { resolve(false); return; }
      const titleArea = originalItem.querySelector('.vui_ellipsis.multi-mode')
        || originalItem.querySelector('.vui_sidebar-item-title')
        || originalItem;
      if (!titleArea) { resolve(false); return; }

      let unsubscribeClicked = false;
      let confirmClicked = false;
      let timeoutId;
      let iconVisible = false;
      let dialogObserver = null;
      let observer = null;
      let retryCount = 0;
      const MAX_RETRIES = 3;
      const TIMEOUT_DURATION = 6000;

      dialogObserver = new MutationObserver(() => {
        if (unsubscribeClicked && !confirmClicked) {
          const dialogs = document.querySelectorAll('.vui_dialog--content');
          for (const dialog of dialogs) {
            const body = dialog.querySelector('.vui_dialog--body');
            const dialogTitle = dialog.querySelector('.vui_dialog--title');
            if (body && body.textContent.includes('取消订阅')) {
              const confirmBtn = dialog.querySelector('.vui_button--blue.vui_dialog--btn-confirm')
                || dialog.querySelector('.vui_button--blue')
                || dialog.querySelector('button');
              if (confirmBtn) {
                confirmClicked = true;
                clearTimeout(timeoutId);
                setTimeout(() => {
                  try {
                    confirmBtn.click();
                    setTimeout(() => {
                      dialogObserver.disconnect();
                      observer.disconnect();
                      resolve(true);
                    }, 400);
                  } catch (e) {
                    resolve(false);
                  }
                }, 200);
                return;
              }
            }
          }
        }
      });
      dialogObserver.observe(document.body, {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['style', 'class']
      });

      observer = new MutationObserver(async () => {
        if (!iconVisible) {
          const moreIcon = originalItem.querySelector('.sic-BDC-more_vertical_fill');
          if (moreIcon && window.getComputedStyle(moreIcon).display !== 'none') {
            iconVisible = true;
            await simulateMouseEvents(moreIcon, ['mouseenter', 'mouseover']);
          }
        }
        if (iconVisible && !unsubscribeClicked) {
          const menuPanel = document.querySelector('.menu-popover__panel');
          if (menuPanel) {
            const items = menuPanel.querySelectorAll('.menu-popover__panel-item');
            for (const btn of items) {
              if (btn.textContent.trim() === '取消订阅' || btn.textContent.trim().includes('取消订阅')) {
                unsubscribeClicked = true;
                observer.disconnect();
                btn.click();
                break;
              }
            }
          }
        }
      });
      observer.observe(document.body, {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['style', 'display']
      });

      const trySimulateEvents = async () => {
        try {
          await simulateMouseEvents(titleArea);
        } catch (error) {
          if (retryCount < MAX_RETRIES) {
            retryCount++;
            await new Promise(resolve => setTimeout(resolve, 500));
            await trySimulateEvents();
          } else {
            resolve(false);
          }
        }
      };

      timeoutId = setTimeout(() => {
        if (!confirmClicked) {
          observer.disconnect();
          dialogObserver.disconnect();
          if (retryCount < MAX_RETRIES) {
            retryCount++;
            trySimulateEvents();
          } else {
            resolve(false);
          }
        }
      }, TIMEOUT_DURATION);

      await trySimulateEvents();
    });
  }

  // ============ Toast ============
  function toast(msg, type) {
    let w = $('#bsm-toast-wrap');
    if (!w) {
      w = document.createElement('div');
      w.id = 'bsm-toast-wrap';
      w.className = 'bsm-toast-wrap';
      document.body.appendChild(w);
    }
    const el = document.createElement('div');
    el.className = 'bsm-toast bsm-toast-' + (type || 'info');
    el.textContent = msg;
    w.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  // ============ 面板显隐 ============
  function openPanel() {
    $('#bsm-panel')?.classList.add('on');
    $('#bsm-overlay')?.classList.add('on');
    load();
  }
  function closePanel() {
    $('#bsm-panel')?.classList.remove('on');
    $('#bsm-overlay')?.classList.remove('on');
  }

  // ============ 数据加载 ============
  async function load() {
    $('#bsm-list').innerHTML = '<div class="bsm-empty">正在加载全部订阅…（自动滚动）</div>';
    await sleep(500);
    items = await loadAllSubscriptions();
    renderList();
  }

  // ============ 渲染列表 ============
  function renderList() {
    const filtered = items.filter(it => !query || it.title.toLowerCase().includes(query));
    if (filtered.length === 0) {
      $('#bsm-list').innerHTML = '<div class="bsm-empty">' + (items.length === 0 ? '未找到订阅合集。请确认已登录 B站且在收藏页。' : '无匹配结果') + '</div>';
    } else {
      $('#bsm-list').innerHTML = filtered.map(it =>
        '<div class="bsm-item" data-title="' + esc(it.title) + '">' +
        '<span class="bsm-cb"></span>' +
        '<div class="bsm-body">' +
        '<div class="bsm-title-text">' + esc(it.title) + '</div>' +
        '</div></div>'
      ).join('');
      $$('#bsm-list .bsm-item').forEach(row => {
        row.addEventListener('click', () => {
          row.classList.toggle('sel');
          updateCount();
        });
      });
    }
    updateCount();
  }

  function updateCount() {
    const el = $('#bsm-count');
    if (el) el.textContent = '已选 ' + $$('#bsm-list .bsm-item.sel').length;
  }
  function selectedItems() {
    return $$('#bsm-list .bsm-item.sel').map(r => r.dataset.title);
  }
  function applySelectAll() {
    const all = $('#bsm-select-all')?.checked;
    $$('#bsm-list .bsm-item').forEach(r => r.classList.toggle('sel', all));
    updateCount();
  }

  // ============ 进度条 ============
  function setProgress(total, done, ok, fail) {
    const bar = $('#bsm-progress');
    const fill = $('#bsm-progress-fill');
    const text = $('#bsm-progress-text');
    if (!bar) return;
    bar.style.display = 'block';
    const pct = total > 0 ? Math.round(done / total * 100) : 0;
    fill.style.width = pct + '%';
    text.innerHTML = '<span>已处理 ' + done + '/' + total + '</span><span>✓ ' + ok + '</span><span>✗ ' + fail + '</span><span>' + pct + '%</span>';
  }
  function hideProgress() {
    const bar = $('#bsm-progress');
    if (bar) bar.style.display = 'none';
  }

  // ============ 批量取消（串行 DOM 操作） ============
  async function runBatch(titles) {
    stopFlag = false;
    const total = titles.length;
    let done = 0, ok = 0, fail = 0;
    setProgress(total, 0, 0, 0);
    const cancelBtn = $('#bsm-btn-cancel');
    const cancelAllBtn = $('#bsm-btn-cancel-all');
    if (cancelBtn) cancelBtn.disabled = true;
    if (cancelAllBtn) cancelAllBtn.disabled = true;

    for (const title of titles) {
      if (stopFlag) break;
      const r = await unsubscribeByDom(title);
      done++;
      if (r) ok++; else fail++;
      setProgress(total, done, ok, fail);
      await sleep(500); // 间隔避免被风控
    }
    hideProgress();
    if (cancelBtn) cancelBtn.disabled = false;
    if (cancelAllBtn) cancelAllBtn.disabled = false;
    const status = stopFlag ? '已中止' : '完成';
    toast(status + '：成功 ' + ok + '，失败 ' + fail, ok > 0 ? 'ok' : 'warn');
  }

  async function cancelSelected() {
    const titles = selectedItems();
    if (titles.length === 0) { toast('请先勾选要取消的条目', 'warn'); return; }
    if (!confirm('确定取消 ' + titles.length + ' 个订阅？')) return;
    await runBatch(titles);
    load();
  }

  async function cancelAll() {
    const total = items.length;
    if (total === 0) { toast('没有订阅合集', 'info'); return; }
    if (!confirm('⚠ 取消所有 ' + total + ' 个订阅，不可撤销。确定？')) return;
    // 先全选再取消
    $$('#bsm-list .bsm-item').forEach(r => r.classList.add('sel'));
    updateCount();
    await runBatch(items.map(it => it.title));
    load();
  }

  // ============ 标签 ============
  function addTag() {
    const titles = selectedItems();
    if (titles.length === 0) { toast('请先勾选条目', 'warn'); return; }
    const name = prompt('标签名：');
    if (!name || !name.trim()) return;
    const t = name.trim();
    let tags = getTags();
    if (!tags.find(x => x.name === t)) tags.push({ name: t, items: [] });
    tags.forEach(x => {
      if (x.name === t) {
        titles.forEach(ti => { if (!(x.items || []).includes(ti)) x.items.push(ti); });
      }
    });
    saveTags(tags);
    toast('已打标签「' + t + '」', 'ok');
  }

  // ============ 构建 UI ============
  function buildUI() {
    const trigger = document.createElement('div');
    trigger.id = 'bsm-trigger';
    trigger.innerHTML = '📋';
    trigger.title = 'B站订阅合集管理器';
    trigger.addEventListener('click', openPanel);
    document.body.appendChild(trigger);

    const overlay = document.createElement('div');
    overlay.id = 'bsm-overlay';
    overlay.addEventListener('click', closePanel);
    document.body.appendChild(overlay);

    const panel = document.createElement('div');
    panel.id = 'bsm-panel';
    panel.innerHTML = `
      <div id="bsm-header">
        <div><span class="title">📋 订阅合集管理器</span> <span class="uid" id="bsm-uid"></span></div>
        <button id="bsm-close">×</button>
      </div>
      <div id="bsm-toolbar">
        <div class="bsm-search">
          <span>🔍</span><input id="bsm-search" placeholder="搜索标题…" />
        </div>
        <div class="bsm-select-bar">
          <label class="bsm-select-all"><input type="checkbox" id="bsm-select-all" /> <span>全选</span></label>
          <span class="bsm-count" id="bsm-count">已选 0</span>
        </div>
      </div>
      <div id="bsm-actions">
        <button class="bsm-btn bsm-btn-danger" id="bsm-btn-cancel-all">🚮 取消全部订阅</button>
        <button class="bsm-btn bsm-btn-danger" id="bsm-btn-cancel">取消选中</button>
        <button class="bsm-btn" id="bsm-btn-tag">🏷 打标签</button>
        <button class="bsm-btn" id="bsm-btn-refresh">🔄 刷新</button>
      </div>
      <div id="bsm-progress">
        <div id="bsm-progress-bar"><div id="bsm-progress-fill"></div></div>
        <div id="bsm-progress-text"></div>
      </div>
      <div id="bsm-list"><div class="bsm-empty">加载中…</div></div>
      <div class="bsm-toast-wrap" id="bsm-toast-wrap"></div>
    `;
    document.body.appendChild(panel);

    $('#bsm-close').addEventListener('click', closePanel);
    $('#bsm-search').addEventListener('input', e => {
      query = e.target.value.trim().toLowerCase();
      renderList();
    });
    $('#bsm-select-all').addEventListener('change', applySelectAll);
    $('#bsm-btn-cancel').addEventListener('click', cancelSelected);
    $('#bsm-btn-cancel-all').addEventListener('click', cancelAll);
    $('#bsm-btn-tag').addEventListener('click', addTag);
    $('#bsm-btn-refresh').addEventListener('click', () => { load(); });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closePanel();
    });
  }

  // ============ 初始化 ============
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(buildUI, 1500));
  } else {
    setTimeout(buildUI, 1500);
  }

})();

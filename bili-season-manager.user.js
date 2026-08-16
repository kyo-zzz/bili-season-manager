// ==UserScript==
// @name         B站订阅合集管理器
// @namespace    https://github.com/kyo-zzz/bili-season-manager
// @version      1.1.0
// @description  用美观 UI 批量管理 B 站"我追的合集/收藏夹"与"我创建的收藏夹"：批量取消关注/删除、自动翻页取消全部、搜索、本地标签分类。
// @author       kyo-zzz
// @match        *://*.bilibili.com/*
// @match        *://www.bilibili.com/*
// @match        *://space.bilibili.com/*
// @run-at       document-idle
// @icon         data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAE1JREFUOE+9k0ENAAAAwiAUZf8td5c3Y0F0UvYgSb6B6g5OxwM5g4wz4wAAAAD//33kDwA9wAa5vQAAAABJRU5ErkJggg==
// @downloadURL  https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js
// @updateURL    https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js
// ==/UserScript==

(() => {
  "use strict";

  // ============ 样式 ============
  function mountStyles() {
    if ($(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  const CSS = `
.bsm-trigger {
  position: fixed;
  right: 18px;
  bottom: 24px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00a1d6 0%, #fb7299 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 161, 214, .35);
  z-index: 999999;
  transition: transform .18s, box-shadow .18s;
}
.bsm-trigger:hover {
  transform: scale(1.08);
  box-shadow: 0 10px 26px rgba(251, 114, 153, .4);
}

.bsm-panel {
  position: fixed;
  left: 32px;
  top: 32px;
  width: 760px;
  max-height: calc(100vh - 64px);
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, .25);
  z-index: 999998;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #1f1f1f;
  animation: bsm-in .22s ease-out;
}
.bsm-hidden { display: none !important; }
@keyframes bsm-in {
  from { opacity: 0; transform: translateY(-14px) scale(.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

.bsm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 22px;
  background: linear-gradient(90deg, #00a1d6 0%, #fb7299 100%);
  color: #fff;
}
.bsm-header-left { display: flex; align-items: center; gap: 10px; }
.bsm-logo { flex: 0 0 auto; }
.bsm-title { font-size: 18px; font-weight: 600; margin: 0; }
.bsm-user { font-size: 12px; opacity: .85; margin-left: 6px; }
.bsm-close {
  background: rgba(255,255,255,.18);
  border: 0;
  color: #fff;
  font-size: 22px;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.bsm-close:hover { background: rgba(255,255,255,.3); }

.bsm-tabs {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 16px;
  background: #fafafa;
}
.bsm-tab {
  padding: 12px 18px;
  border: 0;
  background: transparent;
  font-size: 14px;
  color: #6d7582;
  cursor: pointer;
  position: relative;
}
.bsm-tab.active {
  color: #00a1d6;
  font-weight: 600;
}
.bsm-tab.active::after {
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: -1px;
  height: 2px;
  background: #00a1d6;
  border-radius: 2px;
}
.bsm-tab:hover:not(.active) { color: #333; }

.bsm-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  flex-wrap: wrap;
}
.bsm-search-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f5f6f8;
  border-radius: 8px;
  padding: 6px 10px;
  color: #999;
  flex: 1 1 200px;
  min-width: 120px;
}
.bsm-search {
  border: 0;
  background: transparent;
  outline: none;
  flex: 1;
  font-size: 13px;
  color: #1f1f1f;
}
.bsm-search::placeholder { color: #aaa; }

.bsm-tag-picker {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.bsm-tag-btn {
  background: #f0f2f5;
  border: 1px solid #e5e7ea;
  color: #555;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 14px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.bsm-tag-btn.active {
  background: #e8f6fc;
  color: #00a1d6;
  border-color: #00a1d6;
}
.bsm-tag-btn em {
  font-style: normal;
  font-size: 11px;
  color: #888;
}
.bsm-tag-add {
  background: #fb7299;
  color: #fff;
  border: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bsm-select-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.bsm-select-all {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #555;
  cursor: pointer;
}
.bsm-selected-count {
  font-size: 12px;
  color: #fb7299;
  font-weight: 600;
  min-width: 40px;
  text-align: right;
}

.bsm-actions {
  display: flex;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
}
.bsm-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  border: 1px solid #e5e7ea;
  background: #fff;
  color: #1f1f1f;
  transition: background .15s;
}
.bsm-btn:hover { background: #f5f6f8; }
.bsm-btn:disabled { opacity: .5; cursor: not-allowed; }
.bsm-btn-danger {
  color: #fff;
  background: #fb7299;
  border-color: #fb7299;
}
.bsm-btn-danger:hover { background: #f45d7c; }

.bsm-stats {
  padding: 8px 16px;
  font-size: 12px;
  color: #888;
  background: #fafafa;
}

.bsm-list {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 4px 12px;
}
.bsm-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: background .12s;
}
.bsm-item:hover { background: #f7f8fa; }
.bsm-item.selected { background: #eef7fb; }

.bsm-item-check {
  display: flex;
  align-items: center;
  cursor: pointer;
}
.bsm-item-check input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.bsm-cb-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 2px solid #c9ccd2;
  border-radius: 5px;
  color: #fff;
  font-size: 12px;
  transition: all .15s;
}
.bsm-item-cb:checked + .bsm-cb-box {
  background: #00a1d6;
  border-color: #00a1d6;
}
.bsm-item-cb:checked + .bsm-cb-box::after {
  content: "✓";
}

.bsm-item-cover {
  width: 56px;
  height: 38px;
  border-radius: 6px;
  background-size: cover;
  background-position: center;
  background-color: #eee;
  flex: 0 0 auto;
}
.bsm-item-cover.no-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  color: #aaa;
  font-size: 11px;
}

.bsm-item-main { flex: 1; min-width: 0; }
.bsm-item-title {
  font-size: 14px;
  font-weight: 500;
  color: #1f1f1f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}
.bsm-item-meta {
  font-size: 12px;
  color: #888;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.bsm-sep { color: #ccc; }
.bsm-item-tags {
  display: flex;
  gap: 4px;
  margin-top: 4px;
  flex-wrap: wrap;
}
.bsm-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  font-size: 11px;
  border-radius: 10px;
  background: #e8f6fc;
  color: #00a1d6;
}
.bsm-chip-close {
  cursor: pointer;
  opacity: .7;
  font-size: 13px;
}
.bsm-chip-close:hover { opacity: 1; }

.bsm-item-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity .15s;
}
.bsm-item:hover .bsm-item-actions { opacity: 1; }
.bsm-op-btn {
  background: transparent;
  border: 1px solid #e5e7ea;
  border-radius: 6px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  cursor: pointer;
}
.bsm-op-btn:hover { background: #f0f2f5; color: #00a1d6; }
.bsm-op-danger:hover { color: #fb7299; }

.bsm-loading, .bsm-empty {
  text-align: center;
  padding: 40px 16px;
  color: #999;
  font-size: 13px;
}

.bsm-paginator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 10px 16px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}
.bsm-page-btn {
  padding: 6px 14px;
  border-radius: 8px;
  border: 1px solid #e5e7ea;
  background: #fff;
  color: #333;
  font-size: 13px;
  cursor: pointer;
}
.bsm-page-btn:hover:not(:disabled) { background: #f0f2f5; }
.bsm-page-btn:disabled { opacity: .4; cursor: not-allowed; }
.bsm-page-info { font-size: 12px; color: #888; }

.bsm-toast-wrap {
  position: fixed;
  left: 50%;
  bottom: 80px;
  transform: translateX(-50%);
  z-index: 999999;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  pointer-events: none;
}
.bsm-toast {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  background: #333;
  color: #fff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, .2);
  animation: bsm-toast-in .2s ease-out;
}
.bsm-toast.out { animation: bsm-toast-out .3s ease-in forwards; }
.bsm-toast-ok { background: #00ad5f; }
.bsm-toast-err { background: #fb7299; }
.bsm-toast-warn { background: #ff8a00; }
.bsm-toast-info { background: #00a1d6; }
@keyframes bsm-toast-in {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes bsm-toast-out {
  from { opacity: 1; }
  to   { opacity: 0; transform: translateY(-8px); }
}
.bsm-btn-critical {
  background: #d9363e !important;
  border-color: #d9363e !important;
}
.bsm-btn-critical:hover {
  background: #b32830 !important;
}

.bsm-progress-wrap {
  padding: 10px 16px;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
}
.bsm-progress-bar {
  height: 8px;
  border-radius: 4px;
  background: #e5e7ea;
  overflow: hidden;
  margin-bottom: 6px;
}
.bsm-progress-fill {
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #00a1d6, #fb7299);
  transition: width .25s ease-out;
  width: 0%;
}
.bsm-progress-text {
  font-size: 12px;
  color: #666;
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.bsm-progress-text .ok { color: #00ad5f; }
.bsm-progress-text .fail { color: #fb7299; }
.bsm-progress-text .speed { color: #00a1d6; }

`;

  // ============ 配置 ============
  const PANEL_ID = "bili-season-manager-panel";
  const TRIGGER_ID = "bili-season-manager-trigger";
  const LS_KEYS = {
    TAGS: "bsm_tags",
    SEASON_IDS: "bsm_season_ids",
    FAV_IDS: "bsm_fav_ids",
    LAST_SORT: "bsm_last_sort",
    LAST_TAG: "bsm_last_tag",
  };

  // ============ 工具函数 ============
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function getBiliJct() {
    return document.cookie
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith("bili_jct="))
      ?.split("=")[1];
  }

  async function biliFetch(url, opts = {}) {
    const jct = getBiliJct();
    const base = {
      credentials: "include",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "x-bili-client-pa-version": "1.2.0",
      },
    };
    if (opts.method && opts.method.toUpperCase() === "POST") {
      base.headers["csrf"] = jct;
      base.headers["cookie"] = document.cookie;
      if (!opts.body || typeof opts.body === "object") {
        const b = Object.assign({}, opts.body);
        b.csrf = jct;
        b.bili_jct = jct;
        base.body = new URLSearchParams(b).toString();
      } else {
        base.body = opts.body;
      }
    }
    const resp = await fetch(url, Object.assign(base, opts));
    const data = await resp.json();
    if (!data) return { code: -1, message: "no response" };
    if (data.code && data.code !== 0) {
      return data;
    }
    return data;
  }

  function midFromURL() {
    const m = /space\.bilibili\.com\/(\d+)/.exec(location.href);
    if (m) return Number(m[1]);
    // fallback: nav
    try {
      const a = $$(".header-user-avatar").find((a) => /space\.bilibili\.com\/(\d+)/.test(a.href));
      if (a) return Number(a.href.match(/space\.bilibili\.com\/(\d+)/)[1]);
    } catch (_e) {}
    return null;
  }

  function getMid() {
    return (
      midFromURL() ||
      Number(
        document.cookie
          .split(";")
          .map((c) => c.trim())
          .find((c) => c.startsWith("DedeUserID="))
          ?.split("=")[1] || 0
      )
    );
  }

  function padObj(obj, defaults) {
    for (const k in defaults) {
      if (!(k in obj)) obj[k] = defaults[k];
    }
    return obj;
  }

  function escapeHTML(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtNum(n) {
    if (n == null) return "0";
    if (n >= 10000) return (n / 10000).toFixed(1) + "万";
    return String(n);
  }

  // ============ 持久化标签 ============
  const TagStore = {
    getTags() {
      try { return JSON.parse(localStorage.getItem(LS_KEYS.TAGS) || "[]"); } catch { return []; }
    },
    saveTags(tags) {
      localStorage.setItem(LS_KEYS.TAGS, JSON.stringify(tags));
    },
    addItemTag(type, id, tag, tags) {
      const item = tags.find((t) => t.name === tag);
      if (item) {
        item.items = item.items || [];
        if (!item.items.find((i) => i.type === type && i.id === id)) {
          item.items.push({ type, id });
          this.saveTags(tags);
          return true;
        }
      }
      return false;
    },
    removeItemTag(type, id, tag, tags) {
      const item = tags.find((t) => t.name === tag);
      if (item) {
        item.items = (item.items || []).filter((i) => !(i.type === type && i.id === id));
        this.saveTags(tags);
        return true;
      }
      return false;
    },
    hasTag(type, id, tags) {
      for (const t of tags) {
        if ((t.items || []).some((i) => i.type === type && i.id === id)) return t.name;
      }
      return null;
    },
    countItems(type, id, tags) {
      return tags.filter((t) => (t.items || []).some((i) => i.type === type && i.id === id)).length;
    },
  };

  // ============ API 层 ============
  const API = {
    // 我创建的收藏夹列表
    async getOwnFolders(mid, pn = 1, ps = 50) {
      const data = await biliFetch(
        `https://api.bilibili.com/x/v3/fav/folder/collected?up_mid=${mid}&pn=${pn}&ps=${ps}`
      );
      return data;
    },
    // 我追的合集/收藏夹列表（多端点重试 + DOM 兜底）
    async getSubscribedSeasons(mid, pn = 1, ps = 50) {
      const endpoints = [
        `https://api.bilibili.com/x/season/user/list?mid=${mid}&pn=${pn}&ps=${ps}`,
        `https://api.bilibili.com/x/season/user/subscribe?mid=${mid}&pn=${pn}&ps=${ps}`,
        `https://api.bilibili.com/x/v3/season/user/list?mid=${mid}&pn=${pn}&ps=${ps}`,
        `https://api.bilibili.com/x/space/season?mid=${mid}&pn=${pn}&ps=${ps}`,
      ];
      for (const u of endpoints) {
        const data = await biliFetch(u);
        if (data && data.code === 0 && data.data && data.data.list) {
          toast(`数据源：${u.split("?")[0].split("/").slice(-2).join("/")}`, "info");
          return data;
        }
        // 特殊：部分端点用 data 直接是数组
        if (data && data.code === 0 && Array.isArray(data.data)) {
          return { code: 0, data: { list: data.data, page: { count: data.data.length } } };
        }
      }
      return { code: -1, message: "所有订阅列表端点均无数据，尝试从页面解析…" };
    },
    // 取消关注合集
    async cancelSeason(seasonId) {
      const params = new URLSearchParams({ season_id: seasonId });
      return biliFetch(`https://api.bilibili.com/x/season/user/cancel?${params}`, { method: "POST" });
    },
    // 删除自己创建的收藏夹
    async deleteFolder(fid) {
      const params = new URLSearchParams({ fid });
      return biliFetch(`https://api.bilibili.com/x/v3/fav/folder/cancel?${params}`, { method: "POST" });
    },
    // 收藏视频 (把视频加入某个我创建的收藏夹) — 预留
    async favVideo(fid, rid) {
      const params = new URLSearchParams({ fid, rid });
      return biliFetch(`https://api.bilibili.com/x/v3/fav/folder/add?${params}`, { method: "POST" });
    },
  };

  // ============ 界面：触发按钮 ============
  function mountTrigger() {
    if ($(TRIGGER_ID)) return;
    const btn = document.createElement("div");
    btn.id = TRIGGER_ID;
    btn.className = "bsm-trigger";
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-5-5 1.41-1.41L11 14.17l7.59-7.59L20 8l-9 9z"/></svg>';
    btn.title = "B站订阅合集管理器 (Ctrl+Shift+S)";
    btn.addEventListener("click", () => togglePanel());
    document.body.appendChild(btn);
  }

  // ============ 界面：主面板 ============
  function mountPanel() {
    if ($(PANEL_ID)) return;
    const panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.className = "bsm-panel bsm-hidden";
    panel.innerHTML = buildPanelHTML();
    document.body.appendChild(panel);
    bindPanel(panel);
  }

  function buildPanelHTML() {
    return `
      <div class="bsm-header">
        <div class="bsm-header-left">
          <svg viewBox="0 0 24 24" width="22" height="22" class="bsm-logo"><path fill="currentColor" d="M4 6h16v12H4V6zm10 10l8-5-8-5v10zm-3 0H4l8-5-8-5v10z"/></svg>
          <h2 class="bsm-title">订阅合集管理器</h2>
          <span class="bsm-user" id="bsm-uid">加载中…</span>
        </div>
        <button class="bsm-close" id="bsm-close" aria-label="关闭">×</button>
      </div>

      <div class="bsm-tabs">
        <button class="bsm-tab active" data-tab="seasons">追的合集/收藏夹</button>
        <button class="bsm-tab" data-tab="folders">我创建的收藏夹</button>
      </div>

      <div class="bsm-toolbar">
        <div class="bsm-search-wrap">
          <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 5L20 20l-5-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/></svg>
          <input class="bsm-search" id="bsm-search" type="text" placeholder="搜索标题…" />
        </div>
        <div class="bsm-tag-picker" id="bsm-tag-picker">
          <button class="bsm-tag-btn" id="bsm-tag-all">全部</button>
          <div class="bsm-tag-list" id="bsm-tag-list"></div>
          <button class="bsm-tag-add" id="bsm-tag-add" title="新建标签">+</button>
        </div>
        <div class="bsm-select-bar">
          <label class="bsm-select-all">
            <input type="checkbox" id="bsm-select-all" />
            <span>全选</span>
          </label>
          <span class="bsm-selected-count" id="bsm-selected-count">已选 0</span>
        </div>
      </div>

      <div class="bsm-actions" id="bsm-actions">
        <button class="bsm-btn bsm-btn-danger" id="bsm-batch-cancel">
          <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          取消选中
        </button>
        <button class="bsm-btn bsm-btn-danger bsm-btn-critical" id="bsm-batch-cancel-all">
          <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>
          取消全部（自动翻页）
        </button>
        <button class="bsm-btn" id="bsm-cancel-pause" style="display:none">
          <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          停止
        </button>
        <button class="bsm-btn" id="bsm-batch-tag">
          <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.41l9 9c.36.36.69.59 1.41.59.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
          打标签
        </button>
        <button class="bsm-btn" id="bsm-refresh">
          <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
          刷新
        </button>
      </div>

      <div class="bsm-progress-wrap" id="bsm-progress-wrap" style="display:none">
        <div class="bsm-progress-bar"><div class="bsm-progress-fill" id="bsm-progress-fill"></div></div>
        <div class="bsm-progress-text" id="bsm-progress-text"></div>
      </div>

      <div class="bsm-stats" id="bsm-stats"></div>

      <div class="bsm-list" id="bsm-list">
        <div class="bsm-loading">正在加载…</div>
      </div>

      <div class="bsm-paginator" id="bsm-paginator"></div>

      <div class="bsm-toast-wrap" id="bsm-toast-wrap"></div>
    `;
  }

  // ============ 绑定事件 ============
  let currentTab = "seasons";
  let seasonsData = [];
  let seasonsCount = 0;
  let foldersData = [];
  let foldersCount = 0;
  let currentPage = 1;
  const PAGE_SIZE = 50;

  let currentFilter = { tag: null, query: "" };

  function bindPanel(panel) {
    const tabs = panel.querySelectorAll(".bsm-tab");
    tabs.forEach((t) =>
      t.addEventListener("click", () => {
        tabs.forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
        currentTab = t.dataset.tab;
        currentPage = 1;
        currentFilter = { tag: null, query: "" };
        reloadTagsList();
        searchChanged(false);
        loadData();
      })
    );

    $( "#bsm-close", panel ).addEventListener("click", closePanel);
    $( "#bsm-refresh", panel ).addEventListener("click", () => { currentPage = 1; loadData(); });

    $( "#bsm-search", panel ).addEventListener("input", (e) => {
      currentFilter.query = e.target.value.trim().toLowerCase();
      renderList();
      updateSelectAllState();
    });

    $( "#bsm-select-all", panel ).addEventListener("change", applySelectAll);

    $( "#bsm-batch-cancel", panel ).addEventListener("click", batchCancel);
    $( "#bsm-batch-cancel-all", panel ).addEventListener("click", cancelAll);
    $( "#bsm-cancel-pause", panel ).addEventListener("click", () => {
      batchState.stopFlag = true;
      toast("已停止，点击「取消全部」可继续未完成的", "warn");
      const btn = $( "#bsm-batch-cancel-all" );
      if (btn) btn.disabled = false;
      const pauseBtn = $( "#bsm-cancel-pause" );
      if (pauseBtn) pauseBtn.style.display = "none";
    });
    $( "#bsm-batch-tag", panel ).addEventListener("click", batchTag);
    $( "#bsm-tag-add", panel ).addEventListener("click", addTagDialog);
    $( "#bsm-tag-all", panel ).addEventListener("click", () => {
      currentFilter.tag = null;
      reloadTagsList();
      renderList();
      updateSelectAllState();
    });
  }

  // ============ 数据加载 ============
  function visibleData() {
    return currentTab === "seasons" ? seasonsData : foldersData;
  }
  function totalCount() {
    return currentTab === "seasons" ? seasonsCount : foldersCount;
  }
  function pageSize() {
    return PAGE_SIZE;
  }

  async function loadData() {
    const list = $( "#bsm-list" );
    list.innerHTML = '<div class="bsm-loading">正在加载…</div>';
    $( "#bsm-stats" ).innerHTML = "";
    $( "#bsm-paginator" ).innerHTML = "";
    try {
      const mid = getMid();
      if (!mid) {
        list.innerHTML = '<div class="bsm-empty">请先登录 B 站</div>';
        return;
      }
      $( "#bsm-uid" ).textContent = `UID: ${mid}`;
      if (currentTab === "seasons") {
        const data = await API.getSubscribedSeasons(mid, currentPage, pageSize());
        if (data && data.code === 0 && data.data) {
          seasonsData = (data.data.list || []).map((s) => padSeason(s));
          seasonsCount = data.data.page ? data.data.page.count : seasonsData.length;
        } else {
          // 兜底：从 favlist 页面 DOM 解析
          const domResult = parseSeasonsFromDOM();
          if (domResult && domResult.length > 0) {
            seasonsData = domResult;
            seasonsCount = domResult.length;
            toast("⚠ API 无数据，已从页面 DOM 解析（取消关注需先手动点进详情以获取 season_id）", "warn");
          } else {
            seasonsData = [];
            seasonsCount = 0;
            toast(`加载失败：${data?.message || "未知"}`, "err");
          }
        }
      } else {
        const data = await API.getOwnFolders(mid, currentPage, pageSize());
        if (data && data.code === 0 && data.data) {
          foldersData = (data.data.folder_list || []).map((f) => padFolder(f));
          foldersCount = data.data.count || foldersData.length;
        } else {
          foldersData = [];
          foldersCount = 0;
          toast(`加载失败：${data?.message || "未知"}`, "err");
        }
      }
      renderStats();
      renderList();
      renderPaginator();
    } catch (e) {
      list.innerHTML = `<div class="bsm-empty">加载异常：${escapeHTML(e.message)}</div>`;
    }
  }

  // 兜底：从 favlist 页面 DOM 解析订阅列表
  function parseSeasonsFromDOM() {
    if (!document.querySelector(".space-favlist")) return [];
    const items = [];
    // 遍历 "我追的合集/收藏夹" 折叠区块里的 sidebar-item
    document.querySelectorAll(".vui_collapse_item_header").forEach((h) => {
      if (!h.innerText.includes("我追的合集")) return;
      const wrapper = h.closest(".vui_collapse_item");
      if (!wrapper) return;
      wrapper.querySelectorAll(".fav-sidebar-item").forEach((el) => {
        const title = (el.getAttribute("title") || el.innerText).trim();
        // 尝试从 title 提取数字当作 season_id（不可靠）
        const idMatch = title.match(/(\d{5,})/);
        const id = idMatch ? Number(idMatch[1]) : null;
        const text = el.innerText.trim();
        const countMatch = text.match(/(\d+)/g);
        const videoCount = countMatch ? Number(countMatch[countMatch.length - 1]) : 0;
        items.push({
          id, // 可能为 null
          title,
          cover: "",
          author: "",
          authorMid: 0,
          videoCount,
          publishTime: "",
          type: "season",
          raw: { _fromDOM: true },
        });
      });
    });
    return items;
  }

  function padSeason(s) {
    return {
      id: s.season_id || s.id,
      title: s.title || "",
      cover: s.cover || "",
      author: s.author && s.author.name ? s.author.name : (s.up_name || ""),
      authorMid: s.author && s.author.mid ? s.author.mid : (s.up_mid || 0),
      videoCount: s.ep_count || s.total || 0,
      publishTime: s.publish_time || s.time || "",
      type: "season",
      raw: s,
    };
  }

  function padFolder(f) {
    return {
      id: f.fid,
      title: f.title || "",
      cover: f.cover || "",
      author: "我",
      authorMid: 0,
      videoCount: f.media_count || 0,
      publishTime: f.fid ? `${f.fid}` : "",
      type: "folder",
      raw: f,
    };
  }

  function renderStats() {
    const total = totalCount();
    const visible = visibleData().filter(matchesFilter).length;
    $( "#bsm-stats" ).innerHTML = `共 ${total} 项 · 当前页 ${visible} 项（${currentTab === "seasons" ? "订阅合集" : "自有收藏"}）`;
  }

  function matchesFilter(item) {
    if (currentFilter.tag) {
      const tags = TagStore.getTags();
      if (!TagStore.hasTag(item.type, item.id, tags)) return false;
    }
    if (currentFilter.query) {
      return (
        item.title.toLowerCase().includes(currentFilter.query) ||
        (item.author && item.author.toLowerCase().includes(currentFilter.query))
      );
    }
    return true;
  }

  // ============ 渲染列表 ============
  function renderList() {
    const list = $( "#bsm-list" );
    const items = visibleData().filter(matchesFilter);
    if (items.length === 0) {
      list.innerHTML = `<div class="bsm-empty">${
        totalCount() === 0 ? "空空如也~" : "没有匹配的结果"
      }</div>`;
      return;
    }
    list.innerHTML = items
      .map(
        (it) => `
      <div class="bsm-item" data-type="${it.type}" data-id="${it.id}">
        <label class="bsm-item-check">
          <input type="checkbox" class="bsm-item-cb" />
          <span class="bsm-cb-box"></span>
        </label>
        <div class="bsm-item-cover" ${it.cover ? `style="background-image:url('${escapeHTML(it.cover)}')"` : `class="no-cover"`}></div>
        <div class="bsm-item-main">
          <div class="bsm-item-title">${escapeHTML(it.title)}</div>
          <div class="bsm-item-meta">
            <span class="bsm-item-author">${escapeHTML(it.author || "未知")}</span>
            <span class="bsm-sep">·</span>
            <span class="bsm-item-ep">视频 ${fmtNum(it.videoCount)}</span>
            ${it.type === "season" ? `<span class="bsm-sep">·</span><span class="bsm-item-id">sid ${it.id}</span>` : ``}
          </div>
          <div class="bsm-item-tags" data-type="${it.type}" data-id="${it.id}"></div>
        </div>
        <div class="bsm-item-actions">
          <button class="bsm-op-btn" data-action="detail" title="打开详情">
            <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>
          </button>
          <button class="bsm-op-btn bsm-op-danger" data-action="cancel" title="取消关注/删除">
            <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          </button>
        </div>
      </div>`
      ).join("");

    // 渲染每个 item 的标签 & 事件
    list.querySelectorAll(".bsm-item").forEach((row) => {
      const type = row.dataset.type;
      const id = Number(row.dataset.id);
      // 标签
      const tags = TagStore.getTags();
      const tagEls = row.querySelectorAll(`.bsm-item-tags[data-id="${id}"]`);
      tagEls.forEach((el) => {
        const existing = tags.filter((t) =>
          (t.items || []).some((i) => i.type === type && i.id === id)
        );
        el.innerHTML = existing.map((t) => `<span class="bsm-chip bsm-chip-tag" data-tag="${escapeHTML(t.name)}">${escapeHTML(t.name)}<span class="bsm-chip-close">×</span></span>`).join("");
        el.querySelectorAll(".bsm-chip-close").forEach((c) =>
          c.addEventListener("click", (e) => {
            e.stopPropagation();
            const tag = c.parentElement.dataset.tag;
            const newTags = TagStore.getTags();
            TagStore.removeItemTag(type, id, tag, newTags);
            renderList();
            reloadTagsList();
          })
        );
      });
      // 单选
      row.querySelector(".bsm-item-cb").addEventListener("change", () => {
        row.classList.toggle("selected", row.querySelector(".bsm-item-cb").checked);
        updateSelectedCount();
        updateSelectAllState();
      });
      // 详情
      row.querySelector('[data-action="detail"]').addEventListener("click", (e) => {
        e.stopPropagation();
        openDetail({ type, id, title: (row.querySelector(".bsm-item-title").textContent || ""),
          author: itFromRow(row).author, videoCount: itFromRow(row).videoCount });
      });
      // 单个取消
      row.querySelector('[data-action="cancel"]').addEventListener("click", async (e) => {
        e.stopPropagation();
        const item = itFromRow(row);
        if (
          !confirm(`确定要取消【${item.title}】吗？`)
        ) return;
        const ok = await doCancel(item.type, item.id);
        if (ok) {
          toast(`已取消：${item.title}`, "ok");
          currentPage = 1;
          loadData();
        }
      });
      // 行点击 → 打勾
      row.addEventListener("click", (e) => {
        if (e.target.closest("button") || e.target.closest("input") || e.target.closest(".bsm-chip-close")) return;
        const cb = row.querySelector(".bsm-item-cb");
        cb.checked = !cb.checked;
        row.classList.toggle("selected", cb.checked);
        cb.dispatchEvent(new Event("change"));
      });
    });
    updateSelectedCount();
  }

  function itFromRow(row) {
    return {
      type: row.dataset.type,
      id: Number(row.dataset.id),
      title: row.querySelector(".bsm-item-title").textContent,
      author: row.querySelector(".bsm-item-author").textContent,
      videoCount: row.querySelector(".bsm-item-ep").textContent,
    };
  }

  function renderPaginator() {
    const total = totalCount();
    const maxPage = Math.max(1, Math.ceil(total / pageSize()));
    const cur = Math.max(1, Math.min(currentPage, maxPage));
    $( "#bsm-paginator" ).innerHTML =
      maxPage <= 1
        ? ""
        : `
      <button class="bsm-page-btn" ${cur <= 1 ? "disabled" : ""}>‹ 上一页</button>
      <span class="bsm-page-info">${cur} / ${maxPage}</span>
      <button class="bsm-page-btn" ${cur >= maxPage ? "disabled" : ""}>下一页 ›</button>
    `;
    const prev = $( "#bsm-paginator .bsm-page-btn:nth-child(1)" );
    const next = $( "#bsm-paginator .bsm-page-btn:nth-child(3)" );
    if (prev && !prev.disabled) prev.addEventListener("click", () => { currentPage--; loadData(); });
    if (next && !next.disabled) next.addEventListener("click", () => { currentPage++; loadData(); });
  }

  function updateSelectAllState() {
    const all = $( "#bsm-select-all" );
    if (!all) return;
    const items = $$( ".bsm-item" );
    if (items.length === 0) {
      all.checked = false;
      all.indeterminate = false;
      return;
    }
    const cbs = items.map((r) => r.querySelector(".bsm-item-cb"));
    const checked = cbs.filter((c) => c.checked).length;
    all.checked = checked === items.length;
    all.indeterminate = checked > 0 && checked < items.length;
  }

  function updateSelectedCount() {
    const items = $$( ".bsm-item" );
    const checked = items.filter((r) => r.querySelector(".bsm-item-cb").checked).length;
    $( "#bsm-selected-count" ).textContent = `已选 ${checked}`;
  }

  function applySelectAll() {
    const all = $( "#bsm-select-all" ).checked;
    $$( ".bsm-item" ).forEach((r) => {
      const cb = r.querySelector(".bsm-item-cb");
      cb.checked = all;
      r.classList.toggle("selected", all);
    });
    updateSelectedCount();
  }

  function getChecked() {
    return $$( ".bsm-item" )
      .filter((r) => r.querySelector(".bsm-item-cb").checked)
      .map((r) => ({ type: r.dataset.type, id: Number(r.dataset.id), title: r.querySelector(".bsm-item-title").textContent }));
  }

  // ============ 进度条 ============
  function showProgress(total, progress, ok, fail) {
    const wrap = $( "#bsm-progress-wrap" );
    const fill = $( "#bsm-progress-fill" );
    const text = $( "#bsm-progress-text" );
    if (!wrap) return;
    wrap.style.display = "block";
    const pct = total > 0 ? Math.round((progress / total) * 100) : 0;
    fill.style.width = pct + "%";
    text.innerHTML = `
      <span>已处理 ${progress} / ${total}</span>
      <span class="ok">✓ ${ok}</span>
      <span class="fail">✗ ${fail}</span>
      <span class="speed">${pct}%</span>
    `;
  }
  function hideProgress() {
    const wrap = $( "#bsm-progress-wrap" );
    if (wrap) wrap.style.display = "none";
  }
  function showPauseBtn(show) {
    const b = $( "#bsm-cancel-pause" );
    if (b) b.style.display = show ? "inline-flex" : "none";
  }

  // 并发状态：用于暂停/继续
  const batchState = { stopFlag: false, done: false };

  // 拉取某一页数据
  async function fetchPage(mid, page) {
    const data = await API.getSubscribedSeasons(mid, page, PAGE_SIZE);
    if (data && data.code === 0 && data.data && data.data.list) {
      return { list: data.data.list.map(padSeason), page: data.data.page, count: data.data.list.length };
    }
    return { list: [], page: null, count: 0 };
  }

  // 拉取所有页的 season id
  async function fetchAllSeasonIds(mid, onProgress, onCancel) {
    let total = null;
    const all = [];
    let page = 1;
    while (true) {
      if (onCancel()) break;
      const { list, pageInfo, count } = await fetchPage(mid, page);
      if (pageInfo) {
        if (total === null) total = pageInfo.count;
      }
      if (list.length === 0) break;
      all.push(...list);
      onProgress(page, all.length, total);
      if (count < PAGE_SIZE) break;
      page++;
      await new Promise((r) => setTimeout(r, 200));
    }
    return all;
  }

  // ============ 操作：批量取消（并发 + 重试） ============
  const LS_CONCURRENCY = "bsm_concurrency";
  function getConcurrency() {
    try { return Math.max(1, Math.min(10, Number(localStorage.getItem(LS_CONCURRENCY) || 5))); } catch { return 5; }
  }

  async function batchCancel() {
    const items = getChecked();
    if (items.length === 0) {
      toast("请先勾选要取消的条目", "warn");
      return;
    }
    if (
      !confirm(`确定要批量取消 ${items.length} 个条目吗？此操作不可撤销。`)
    ) return;

    const useConcurrency = getConcurrency();
    const btn = $( "#bsm-batch-cancel" );
    btn.disabled = true;
    const statusEl = $( "#bsm-stats" );
    const start = Date.now();
    let processed = 0;

    const queue = [...items];
    const okItems = [];
    const failItems = [];

    function progress() {
      statusEl.textContent =
        `批量取消中… 已处理 ${processed}/${items.length} · 成功 ${okItems.length} · 失败 ${failItems.length} · 并发 ${useConcurrency}`;
    }

    async function worker() {
      while (queue.length > 0) {
        const it = queue.shift();
        const result = await doCancelWithRetry(it.type, it.id, useConcurrency);
        processed++;
        if (result) okItems.push(it);
        else failItems.push(it);
        progress();
      }
    }

    await Promise.all(Array.from({ length: useConcurrency }, () => worker()));

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    btn.disabled = false;
    toast(
      `完成：成功 ${okItems.length}，失败 ${failItems.length}，耗时 ${elapsed}s`,
      okItems.length > 0 ? "ok" : "err"
    );
    currentPage = 1;
    loadData();
  }

  // ============ 取消全部（自动翻页） ============
  const LS_CANCEL_ALL_DONE = new Set();

  function setAllCancelDone(id, type) {
    const key = `${type}:${id}`;
    LS_CANCEL_ALL_DONE.add(key);
  }
  function isAllCancelDone(id, type) {
    return LS_CANCEL_ALL_DONE.has(`${type}:${id}`);
  }
  function clearAllCancelDone() {
    LS_CANCEL_ALL_DONE.clear();
  }

  async function cancelAll() {
    if (
      !confirm("⚠ 此操作将自动拉取你所有订阅合集（含分页），然后逐个取消关注。\n\n此操作不可撤销！确定继续？")
    ) return;

    batchState.stopFlag = false;
    batchState.done = false;

    const useConcurrency = getConcurrency();
    const mid = getMid();
    if (!mid) { toast("请先登录", "err"); return; }

    const statusEl = $( "#bsm-stats" );
    showPauseBtn(true);
    showProgress(0, 0, 0, 0);

    const cancelAllBtn = $( "#bsm-batch-cancel-all" );
    cancelAllBtn.disabled = true;

    const failedSet = new Set();
    const start = Date.now();

    // 阶段 1：拉取全部
    statusEl.textContent = "正在拉取所有订阅合集…";
    let page = 1;
    let totalAll = 0;
    const allItems = [];
    while (batchState.stopFlag === false) {
      const { list, page: pageInfo, count } = await fetchPage(mid, page);
      if (pageInfo) {
        totalAll = (pageInfo.count || pageInfo.total || 0) || totalAll;
      }
      const newBefore = allItems.length;
      allItems.push(...list.filter((it) => !isAllCancelDone(it.id, it.type)));
      if (allItems.length === newBefore) break;
      page++;
      showProgress(Math.max(totalAll, allItems.length), allItems.length, 0, 0);
      statusEl.textContent = `已拉取 ${allItems.length} 条，继续翻页…`;
      await new Promise((r) => setTimeout(r, 200));
      if (count < PAGE_SIZE) break;
    }

    if (allItems.length === 0) {
      toast("没有可取消的订阅合集", "info");
      cancelAllBtn.disabled = false;
      showPauseBtn(false);
      return;
    }

    const totalToProcess = allItems.length;
    showProgress(totalToProcess, 0, 0, 0);
    statusEl.textContent = `开始取消 ${totalToProcess} 条合集…`;

    // 阶段 2：并发取消（每个 worker 独立计数，最后合并，避免并发竞态）
    const queue = [...allItems];
    const results = await Promise.all(Array.from({ length: useConcurrency }, () =>
      (async () => {
        let ok = 0, fail = 0, processed = 0;
        while (queue.length > 0 && batchState.stopFlag === false) {
          const it = queue.shift();
          if (!it) continue;
          if (await doCancelWithRetry(it.type, it.id, useConcurrency)) {
            ok++;
            setAllCancelDone(it.id, it.type);
          } else {
            fail++;
            failedSet.add(it.id);
          }
          processed++;
          showProgress(totalToProcess, processed, ok, fail);
        }
        return { ok, fail, processed };
      })()
    ));
    let totalProcessed = 0, totalOk = 0, totalFail = 0;
    for (const r of results) {
      totalProcessed += r.processed;
      totalOk += r.ok;
      totalFail += r.fail;
    }

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    batchState.done = true;
    cancelAllBtn.disabled = false;
    showPauseBtn(false);

    toast(
      `全部取消完成：共处理 ${totalProcessed}，成功 ${totalOk}，失败 ${totalFail}，耗时 ${elapsed}s`,
      totalOk > 0 ? "ok" : "warn"
    );

    currentPage = 1;
    loadData();
  }

  async function doCancelWithRetry(type, id, concurrency) {
    const maxRetries = 6;
    const baseDelay = Math.max(150, 400 - concurrency * 30);
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const r = await doCancel(type, id);
        if (r.ok) return true;
        // 永久失败（如 404 已取消），不再重试
        if (r.permanent) return false;
      } catch (_e) {
        // 网络错误，重试
      }
      if (attempt === maxRetries - 1) return false;
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 200;
      await new Promise((r) => setTimeout(r, delay));
    }
    return false;
  }

  async function doCancel(type, id) {
    try {
      if (type === "season") {
        const r = await API.cancelSeason(id);
        if (r && r.code === 404) return { ok: false, permanent: true, msg: r.message };
        return { ok: !!(r && r.code === 0) };
      }
      if (type === "folder") {
        const r = await API.deleteFolder(id);
        if (r && r.code === 404) return { ok: false, permanent: true, msg: r.message };
        return { ok: !!(r && r.code === 0) };
      }
      return { ok: false };
    } catch (e) {
      throw e; // 网络错误向上抛，由重试逻辑捕获
    }
  }

  // ============ 操作：打标签 ============
  function batchTag() {
    const items = getChecked();
    if (items.length === 0) {
      toast("请先勾选要打标签的条目", "warn");
      return;
    }
    const tags = TagStore.getTags();
    const name = prompt("给选中条目打标签（新标签名）：", "");
    if (!name || !name.trim()) return;
    const tag = name.trim();
    let tagsArr = TagStore.getTags();
    if (!tagsArr.find((t) => t.name === tag)) {
      tagsArr.push({ name: tag, items: [] });
    }
    let applied = 0;
    items.forEach((it) => {
      if (TagStore.addItemTag(it.type, it.id, tag, tagsArr)) applied++;
    });
    TagStore.saveTags(tagsArr);
    toast(`标签「${tag}」已应用到 ${applied} 个条目`, "ok");
    renderList();
    reloadTagsList();
  }

  function reloadTagsList() {
    const tags = TagStore.getTags();
    const last = localStorage.getItem(LS_KEYS.LAST_TAG);
    currentFilter.tag = last || null;
    const wrap = $( "#bsm-tag-list" );
    wrap.innerHTML = tags
      .map((t) => {
        const cnt = (t.items || []).length;
        const active = currentFilter.tag === t.name;
        return `<button class="bsm-tag-btn ${active ? "active" : ""}" data-tag="${escapeHTML(t.name)}">${escapeHTML(t.name)} <em>${cnt}</em></button>`;
      })
      .join("");
    wrap.querySelectorAll(".bsm-tag-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const t = b.dataset.tag;
        currentFilter.tag = currentFilter.tag === t ? null : t;
        localStorage.setItem(LS_KEYS.LAST_TAG, currentFilter.tag || "");
        reloadTagsList();
        renderList();
        updateSelectAllState();
      });
    });
    // "全部"按钮高亮
    $( "#bsm-tag-all" ).classList.toggle("active", !currentFilter.tag);
  }

  function addTagDialog() {
    const name = prompt("新标签名：", "");
    if (!name || !name.trim()) return;
    const tag = name.trim();
    const tags = TagStore.getTags();
    if (tags.find((t) => t.name === tag)) {
      toast(`标签「${tag}」已存在`, "warn");
      return;
    }
    tags.push({ name: tag, items: [] });
    TagStore.saveTags(tags);
    reloadTagsList();
    toast(`标签「${tag}」已创建`, "ok");
  }

  function openDetail(item) {
    const { type, id, title, author, videoCount } = item;
    const url =
      type === "season"
        ? `https://www.bilibili.com/list/${id}`
        : `https://space.bilibili.com/3546855247973216/favlist?fid=${id}&ftype=create`;
    window.open(url, "_blank");
    toast(`已打开详情：${title}`, "info");
  }

  function searchChanged(reload) {
    if (reload) loadData();
    else renderList();
    updateSelectAllState();
  }

  // ============ Toast ============
  function toast(msg, type = "info") {
    const wrap = $( "#bsm-toast-wrap" );
    const el = document.createElement("div");
    el.className = `bsm-toast bsm-toast-${type}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 300);
    }, 3000);
  }

  // ============ 面板显隐 ============
  function togglePanel() {
    const p = $(PANEL_ID);
    if (p.classList.contains("bsm-hidden")) {
      openPanel();
    } else {
      closePanel();
    }
  }
  function openPanel() {
    const p = $(PANEL_ID);
    p.classList.remove("bsm-hidden");
    currentPage = 1;
    currentFilter = { tag: null, query: "" };
    reloadTagsList();
    loadData();
    $( "#bsm-search" ).value = "";
  }
  function closePanel() {
    $(PANEL_ID).classList.add("bsm-hidden");
  }

  // 键盘快捷键
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "S") {
      e.preventDefault();
      togglePanel();
    }
    if (e.key === "Escape") {
      const p = $(PANEL_ID);
      if (!p.classList.contains("bsm-hidden")) closePanel();
    }
  });

  // ============ 初始化 ============
  // 等 body 就绪后再挂载
  function init() {
    mountStyles();
    mountTrigger();
    mountPanel();
  }

  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
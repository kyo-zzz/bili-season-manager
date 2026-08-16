<div align="center">
  <img src="screenshots/preview.png" alt="B站订阅合集管理器 界面预览" width="720" />
  <p><strong>B站订阅合集管理器</strong> — 批量管理 B 站"我追的合集/收藏夹"与"我创建的收藏夹"</p>
  <p>
    <a href="https://www.gnu.org/licenses/gpl-3.0"><img src="https://img.shields.io/badge/license-GPL--3.0-orange.svg" alt="license"></a>
    <a href="https://github.com/kyo-zzz/bili-season-manager/releases"><img src="https://img.shields.io/github/v/tag/kyo-zzz/bili-season-manager?label=version&color=00a1d6" alt="version"></a>
    <a href="https://github.com/kyo-zzz/bili-season-manager/stargazers"><img src="https://img.shields.io/github/stars/kyo-zzz/bili-season-manager?style=social" alt="stars"></a>
  </p>
</div>

## ✨ 特性

- **批量取消关注 / 删除**：勾选条目后一键取消，告别逐页手动操作
- **取消全部（自动翻页）**：自动拉取你**所有**订阅合集（含分页），并发批量取消，进度条实时显示
- **关键字搜索**：快速定位订阅项
- **本地标签分类**：自定义标签打点筛选，纯本地存储不上传
- **CSV 导出**：批量导出订阅列表为 CSV
- **暂停 / 继续**：中途暂停不影响已处理进度，恢复后自动跳过已完成项
- **键盘快捷键**：`Ctrl+Shift+S` 呼出面板，`Esc` 关闭

---

## 📦 安装

> 需已安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)

### 一键安装（推荐）

点击下面的链接，浏览器会自动检测 `.user.js` 并弹出油猴安装弹窗：

[![安装到油猴](https://img.shields.io/badge/🦝-一键安装-00979D?style=for-the-badge)](https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js)

安装链接：`https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js`

### 手动安装

如果一键安装不生效（比如 raw.githubusercontent.com 被墙）：

油猴 → 新建脚本 → 粘贴 [Raw 脚本源码](https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js) 的全部内容 → 保存

---

## 🖥 界面预览

<div align="center">
  <img src="screenshots/preview.png" alt="运行截图" width="640" />
  <p><em>「批量管理订阅」面板 · 关键字搜索 + 批量取消 / 导出 CSV</em></p>
</div>

---

## ⚙️ 使用指南

### 呼出面板
- 打开任意 `*.bilibili.com` 页面 → 点右下角 B 站渐变小圆按钮，或按 `Ctrl+Shift+S`

### 双 tab 切换
- **追的合集/收藏夹**：你订阅的 UP 主合集
- **我创建的收藏夹**：你自己创建的收藏夹（可批量删除）

### 批量取消
1. 勾选要取消的条目 → 点 **「取消选中」** 按钮（红色）
2. 或点 **「取消全部（自动翻页）」** → 自动拉取所有页 → 并发取消（有进度条）

### 取消全部注意事项
- 会先弹确认框："此操作不可撤销"
- 取消过程中点 **「停止」** 可中途暂停
- 再次点「取消全部」会**跳过已完成的**，不会重复取消
- 并发数可在代码里调 `LS_CONCURRENCY` 默认 5

### 打标签
- 勾选条目 → 点 **「打标签」** → 输入标签名
- 顶部标签栏可按标签筛选

---

## 🔧 自定义

脚本使用 `localStorage` 持久化以下配置，可在代码顶部 `LS_KEYS` 区域调整：

| Key | 含义 | 默认值 |
|-----|------|--------|
| `bsm_concurrency` | 批量操作并发数 | `5` |
| `bsm_tags` | 本地标签列表 | `[]` |
| `bsm_last_tag` | 上次使用的标签筛选 | `null` |

---

## 📜 更新日志

### v1.1.0
- 新增「取消全部（自动翻页）」红色关键按钮
- 新增进度条 UI（渐变条 + 成功/失败/速度实时文本）
- 新增「停止」按钮，支持中途暂停
- 修复批量取消的并发计数竞态 bug
- 修复重试逻辑：仅对网络错误重试，404 永久失败立即放弃
- 优化「批量取消」默认不带并发度 prompt

### v1.0.0
- 初始版本：批量取消关注/删除、搜索、本地标签分类

---

## 🐛 反馈

有任何问题欢迎提 [Issue](https://github.com/kyo-zzz/bili-season-manager/issues)。

---

## 📄 License

[GPL-3.0](https://www.gnu.org/licenses/gpl-3.0) © kyo-zzz

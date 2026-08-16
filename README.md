# B站订阅合集管理器 (bili-season-manager)

> Tampermonkey 用户脚本：用美观 UI 批量管理 B 站"我追的合集/收藏夹"与"我创建的收藏夹"。

B 站官方空间页只能一个一个手动取消关注，这个脚本给你：

- **批量取消关注 / 批量删除收藏夹**（勾选 + 一键操作）
- **搜索**标题 / UP 主
- **本地标签分类**（自己打 tag，筛选查看）
- **按 UP 主过滤**
- **分页加载**大量订阅
- 键盘快捷键 `Ctrl+Shift+S` 呼出，`Esc` 关闭

---

## 安装

两种方式任选：

### ① 一键安装

点击安装链接（需已装 Tampermonkey / Violentmonkey）：

- ### ① 从油猴导入（推荐）

油猴里新建脚本 → 从下面的 Raw 链接复制全部内容 → 保存：

**Raw 链接：** `https://raw.githubusercontent.com/kyo-zzz/bili-season-manager/main/bili-season-manager.user.js`

> 注：官方 `install.tampermonkey.org` 域名已过期，无法用一键安装链接，请用 Raw 直链方式。

![安装步骤](https://img.shields.io/badge/🦝-从Raw安装-00979D?style=for-the-badge)

### ② 手动安装

1. 打开油猴面板 → 新建脚本
2. 复制 `bili-season-manager.user.js` 全部内容粘贴进去，保存
3. 打开任意 `*.bilibili.com` 页面即可生效（右下角出现 B 站渐变小圆按钮）

---

## 使用

1. 登录 B 站后，打开任意 bilibili.com 页面
2. 点右下角圆按钮，或按 `Ctrl+Shift+S`，弹出管理面板
3. 切到 **「追的合集/收藏夹」** 或 **「我创建的收藏夹」** tab
4. 勾选要处理的条目 → 点 **「批量取消关注/删除」** → 确认
5. 想给条目分类：勾选 → **「打标签」** 输入标签名；顶部标签栏可筛选
6. 列表支持关键词搜索，底部可翻页

---

## 技术说明

- 使用 B 站公开 API 获取列表（`x/season/user/list`、`x/v3/fav/folder/collected` 等）
- 若 API 被风控，脚本会尝试从 B 站空间页的 DOM 兜底解析列表
- 所有标签数据存储在浏览器 `localStorage`，**仅本地**，不上传任何服务器
- 使用油猴 `@match` 注入，**零服务端、零额外权限**

### 已知局限

- API 端点未 100% 确认：B 站 2026 年收紧了相关接口，如果"追的合集"tab 加载为空，请在油猴控制台执行 `await API.getSubscribedSeasons(你的UID)` 或手动打开网络面板查看你浏览器实际请求的端点，反馈给我修复
- "删除自己创建的收藏夹"端点同样需实测确认
- 油猴脚本无法绕过 CORS 直连子域 API，依赖同源页面 `fetch`

---

## 反馈

在 [GitHub Issues](https://github.com/kyo-zzz/bili-season-manager/issues) 提 Bug 或建议。

---

## License

MIT

# 部署到 iPhone 可用网页 App

这个版本是 PWA，适合没有 Mac 的情况。你把整个 `dating-reply-assistant` 文件夹部署到 HTTPS 网页地址后，就可以在 iPhone Safari 里添加到主屏幕。

## 最省事：用 GitHub Pages

1. 注册或登录 GitHub。
2. 新建一个公开仓库，比如 `reply-assistant`。
3. 上传本文件夹里的所有文件：
   - `index.html`
   - `styles.css`
   - `app.js`
   - `manifest.webmanifest`
   - `sw.js`
   - `icons/icon.svg`
4. 打开仓库的 Settings -> Pages。
5. Source 选择 `Deploy from a branch`。
6. Branch 选择 `main`，目录选择 `/root`。
7. 等 1 到 3 分钟，GitHub 会给你一个网址。

## iPhone 上安装

1. 用 Safari 打开 GitHub Pages 给你的网址。
2. 点底部分享按钮。
3. 点“添加到主屏幕”。
4. 主屏幕会出现“心动回话”图标。

## 使用方式

1. 在微信或短信里复制对方消息。
2. 打开心动回话。
3. 粘贴消息，生成回复。
4. 复制喜欢的回复，再回到聊天 App 粘贴发送。

这个版本不会读取你的聊天 App 内容，也不会上传聊天内容；生成逻辑都在浏览器本地完成。

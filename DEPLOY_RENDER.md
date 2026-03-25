# 镜 API 正式 HTTPS 部署

这套后端当前最适合走 `Render + Neon Postgres`。

## 1. 先准备

- 已经把代码推到 GitHub
- Neon 数据库可用
- 本地已验证 `/api/health` 正常

## 2. 在 Render 创建服务

1. 打开 [Render](https://render.com/)
2. 选择 `New +`
3. 选择 `Blueprint`
4. 连接你的 GitHub 仓库
5. 选中本项目仓库
6. Render 会自动识别根目录下的 [render.yaml](/Users/fff/Documents/算命大师/render.yaml)

## 3. 配环境变量

至少填这些：

- `DATABASE_URL`
  - 使用 Neon 提供的 `postgresql://...` 连接串
- `OPENROUTER_API_KEY`
  - 使用 OpenRouter 提供的 API Key

可选：

- `OPENROUTER_MODEL`
  - 默认已写成 `openai/gpt-5`
- `OPENROUTER_SITE_URL`
  - 默认已写成 GitHub 仓库地址
- `OPENROUTER_APP_NAME`
  - 默认已写成 `镜`
- `WX_APPID`
- `WX_APP_SECRET`
- `WX_SUBSCRIBE_TEMPLATE_DAILY`
- `WX_SUBSCRIBE_TEMPLATE_PREMIUM`
- `WX_PAY_MCHID`
- `WX_PAY_CERT_SERIAL`
- `WX_PAY_PRIVATE_KEY_PATH`
- `WX_PAY_NOTIFY_URL`

## 4. 首次部署成功的判断

Render 日志里应看到服务启动，访问：

- `/api/health`

应返回类似：

```json
{"ok":true,"provider":"openrouter","model":"openai/gpt-5","hasKey":true,"dbConnected":true}
```

如果 `dbConnected` 是 `false`，优先检查 `DATABASE_URL`。

## 5. 拿到正式 HTTPS 域名后

Render 会给你一个正式 HTTPS 域名，形如：

- `https://mirror-lake-api.onrender.com`

然后把 iOS 工程 Release 的 `APIBaseURL` 改成这个域名。

相关位置：

- [APIClient.swift](/Users/fff/Documents/算命大师/ios/MirrorLakeBook/APIClient.swift)
- [project.pbxproj](/Users/fff/Documents/算命大师/ios/MirrorLakeBook.xcodeproj/project.pbxproj)

## 6. 真机 / TestFlight 注意点

- 本地调试仍然可用 `Debug -> http://127.0.0.1:8787`
- 对外分享时必须使用 `Release -> Render HTTPS 域名`
- 如果你之前已经暴露过 Neon 连接串，建议在 Neon 后台重置数据库密码后再部署

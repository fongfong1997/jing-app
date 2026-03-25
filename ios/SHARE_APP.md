# 镜 iOS 分享与发布说明

这份工程已经改成：

- `Debug` 默认连接本地后端：`http://127.0.0.1:8787`
- `Release` 默认读取发布后端地址：`APIBaseURL`
- `Release` 默认要求 `HTTPS`

## 1. 发布前必须完成

### 1. 部署后端

把当前 Node 服务部署到一台外网服务器，并提供 HTTPS 域名，例如：

- `https://api.your-domain.com`

确认这些接口可访问：

- `GET /api/health`
- `POST /api/auth/dev-login`
- `GET /api/config`
- `POST /api/bazi/chart`
- `POST /api/agent/bazi-reading`
- `POST /api/agent/useful-gods`

### 2. 修改 iOS Release 后端地址

打开：

- `ios/MirrorLakeBook.xcodeproj`

在 target `MirrorLakeBook` 的 `Build Settings` 或 `Signing & Capabilities` 对应生成的 Info 配置里，
把 `Release` 的：

- `APIBaseURL = https://api.your-domain.com`

改成你自己的正式 HTTPS 域名。

当前默认占位值是：

- `https://api.your-domain.com`

不改的话，分享版会提示后端地址仍是占位值。

## 2. 真机安装

### 自己手机调试

1. 连接 iPhone 到 Mac
2. 在 Xcode 里打开工程
3. 选择 target：`MirrorLakeBook`
4. 在 `Signing & Capabilities` 里勾选：
   - `Automatically manage signing`
5. 选择你的 `Team`
6. 选中真机设备
7. `Run`

## 3. 分享给别人

### 推荐方式：TestFlight

1. 选择运行目标：
   - `Any iOS Device (arm64)`
2. 菜单：
   - `Product -> Archive`
3. Archive 完成后，在 Organizer 里：
   - `Distribute App`
   - `App Store Connect`
   - `Upload`
4. 上传成功后，到 App Store Connect 创建 TestFlight 测试
5. 邀请别人安装

### 不推荐方式：直接导出 ipa

可以导出 `ipa`，但普通用户安装门槛更高。除企业分发或 MDM 外，不如 TestFlight 方便。

## 4. 现在工程里的关键配置

### Debug

- `APIBaseURL = http://127.0.0.1:8787`
- 适合模拟器、本机联调

### Release

- `APIBaseURL = https://api.your-domain.com`
- 要求正式 HTTPS 后端

## 5. 当前已完成的发布基础

- App 名称：`镜`
- 已接入 App Icon
- iOS 端 API 地址支持按构建配置切换
- Release 不再默认依赖本机 `127.0.0.1`

## 6. 还建议你补的两件事

### 1. 正式后端登录策略

当前 iOS 用的是 `dev-login`，适合测试和原型阶段。若要长期对外分享，建议后面补：

- Apple 登录
- 手机号登录
- 游客设备登录的正式风控策略

### 2. 后端持久化与监控

建议补上：

- 正式数据库备份
- HTTPS 证书续期
- 错误日志与报警
- 请求频控

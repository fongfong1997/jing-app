# Neon Postgres 接入说明

当前后端已经从 SQLite 改成了 Postgres 版本。

你现在只要给服务提供 `DATABASE_URL`，启动时会自动建表。

## 1. 在 Neon 创建数据库

1. 打开 [Neon](https://neon.tech)
2. 新建一个 Project
3. 创建数据库后，复制连接串

连接串通常长这样：

```env
postgres://user:password@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

## 2. 在本地配置环境变量

在：

- `server/.env`

写入：

```env
DATABASE_URL=postgres://user:password@host:5432/database?sslmode=require
PG_POOL_SIZE=5
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5
PORT=8787
```

其余微信支付、小程序配置按你现有需要继续保留。

## 3. 启动后端

在项目根目录执行：

```bash
cd /Users/fff/Documents/算命大师
npm run dev:ai
```

正常会看到：

```bash
fortune-ai-server listening on http://127.0.0.1:8787
```

## 4. 检查数据库是否连通

启动后请求：

```bash
curl http://127.0.0.1:8787/api/health
```

如果成功，你会看到：

```json
{
  "ok": true,
  "model": "gpt-5",
  "hasKey": true,
  "dbConnected": true
}
```

重点看：

- `"dbConnected": true`

如果是 `false`，说明：

- `DATABASE_URL` 填错了
- Neon 网络或证书有问题
- 数据库用户权限不对

## 5. 自动建表

当前后端启动时会自动创建这些表：

- `users`
- `life_readings`
- `subscriptions`
- `orders`

所以第一轮不需要你手动跑 migration。

## 6. 接下来你可以做什么

数据库接通以后，下一步建议：

1. 本地把 iOS App 跑起来，确认登录、命盘、喜用神、解惑都正常
2. 再把这套后端部署到正式 HTTPS 域名
3. 最后把 iOS `Release` 的 `APIBaseURL` 改成正式域名

## 7. 注意

当前后端已经不再使用：

- `server/mirror-lake.db`

这些 SQLite 文件只是历史遗留，不会被新版本读取。

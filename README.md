# centrifugo-proxy-web

centrifugo-proxy 动态路由管理的 Web UI，对接后端 Admin HTTP API。

> 对应后端：[centrifugo-proxy](../centrifugo-proxy) —— `admin.enabled: true` 后暴露 `:9001` 端口的 Admin API。

## 功能

| 页面 | 路由 | 功能 |
|------|------|------|
| 仪表盘 | `/` | 版本 / NATS 状态 / Handlers 数 / Routes 数 / 健康徽章（15s 自动刷新） |
| 路由列表 | `/routes` | 表格展示全部路由，支持行内 Enable 开关 + 编辑 + 删除（二次确认） |
| 新增路由 | `/routes/new` | 完整表单：name/source/priority/match(4 种)/subject/fan-out，regex 本地预验证 |
| 编辑路由 | `/routes/:name/edit` | 同新增表单，路由名锁定 |

## 技术栈

| 模块 | 技术 |
|---|---|
| 框架 | Vue 3 + Vite |
| 语言 | TypeScript |
| 路由 | vue-router |
| 状态 | Pinia |
| UI | naive-ui |
| 图标 | lucide-vue-next |
| 网络 | fetch（薄封装，统一错误处理 + 10s 超时） |

## 快速开始

### 1. 确保后端 Admin API 可用

```bash
# centrifugo-proxy 后端目录
./centrifugo-proxy serve --config configs/config.example.yaml
# 需要 config 中 admin.enabled: true
# Admin HTTP 监听 http://localhost:9001
curl -s http://localhost:9001/healthz
```

### 2. 启动前端

```bash
pnpm install
pnpm dev
# → http://localhost:5173
```

Vite dev server 已配置代理：`/api`、`/healthz`、`/status` 自动转发到 `http://localhost:9001`。

### 3. 切换 API 地址（多环境）

顶部导航栏右侧的 Admin URL 输入框，默认 `http://localhost:9001`。修改后点击"保存"写入 localStorage（键名 `cp_admin_base_url`），刷新后仍然生效。

### 4. 生产构建

```bash
pnpm build
# 产物在 dist/ 目录（纯静态，可部署到任意静态服务器）
pnpm preview  # 本地预览 dist
```

```bash
# 也可以直接嵌入 Go —— 后端 centrifugo-proxy 的 Admin server 后续可用 embed.FS 挂载 dist/
```

## 目录结构

```
centrifugo-proxy-web/
├── index.html
├── package.json
├── vite.config.ts              # 端口 5173 + /api proxy → :9001
├── tsconfig.json               # strict + @/* → src/*
└── src/
    ├── main.ts                 # Vue + Pinia + Router + Naive UI 挂载
    ├── App.vue                 # 顶部栏 + 路由视图 + AdminUrlInput
    ├── router.ts               # 4 条路由
    ├── style.css               # CSS 变量 + 布局
    ├── api/
    │   ├── types.ts            # Route / Match / Target / ApiResponse<T>
    │   ├── client.ts            # fetch 封装（baseURL / 超时 / {ok:false} 处理）
    │   └── admin.ts             # 7 个 Admin API 函数
    ├── stores/
    │   └── admin.ts             # Pinia：baseURL + status + handlers + routes + error
    ├── views/
    │   ├── Dashboard.vue
    │   ├── RoutesList.vue
    │   ├── RouteForm.vue
    │   └── NotFound.vue
    └── components/
        ├── AdminUrlInput.vue   # 顶部 API 地址输入 + localStorage
        └── MatchConfig.vue     # 4 种 match.type 的 pattern 编辑器
```

## 对接后端 Admin API

| 方法 | 路径 | 前端函数 |
|------|------|---------|
| GET | `/healthz` | `getHealthz()` |
| GET | `/status` | `getStatus()` |
| GET | `/status/handlers` | `getHandlers()` |
| GET | `/api/admin/routes` | `listRoutes()` |
| POST | `/api/admin/routes` | `createRoute(route)` |
| PUT | `/api/admin/routes` | `updateRoute(route)` |
| DELETE | `/api/admin/routes?name=xxx` | `deleteRoute(name)` |

后端返回统一 envelope：
```json
{
  "ok": true,
  "data": { "...": "..." },
  "error": null
}
```

前端 `client.ts` 在 `ok=false` 或 HTTP >= 400 时 throw `ApiError(status, code, message)`。

## CORS 说明

centrifugo-proxy Admin Server 默认**未开启 CORS**：

- 开发环境：Vite dev proxy 自动绕开，无需改动
- 生产同源部署（Go embed）：无需 CORS
- 跨域部署：需要后端 Admin server 加 `Access-Control-Allow-Origin` 头（规划在后续迭代）

## 路由 JSON 格式

```jsonc
{
  "name": "device-event",
  "enabled": true,
  "source": "publish",                // 空 = 匹配所有 proxy type
  "priority": 100,                    // 高先匹配
  "match": {
    "type": "template",               // exact | prefix | template | regex
    "pattern": "$device:{device_id}:event"
  },
  "target": {
    "subject": "device.{device_id}.event"
  },
  "continue_on_match": false           // false=first-wins, true=fan-out
}
```

## License

仅供内部使用。

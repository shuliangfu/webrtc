# 变更日志

@dreamer/webrtc 的所有重要变更均记录于此。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

---

## [未发布]

包版本仍为 1.1.0。1.2.0 预留给确认后再发布的版本，本次不打标签、不发 JSR。

### 新增

- **WebSocket 信令传输**：`SignalingServer` 与 `RTCClient` 支持
  `transport: "websocket" | "socket.io"`，默认仍为
  `"socket.io"`，现有调用方兼容。
- WebSocket 传输使用已有的 `@dreamer/websocket`，可挂到 dweb 已集成的
  `/ws`：传入 `websocketServer`（例如 `getWebSocketServer(container)`）或容器
  key `"websocketServer"`。挂载模式下 `listen()` 不再占端口，`close()`
  也不会关闭共享 Server。
- 客户端通过 `transport: "websocket"` 与可选 `path: "/ws"` 连接同一路径。

### 文档

- 已同步更新 README（中/英）、示例、JSDoc 与测试报告：WebSocket 传输、挂到 dweb
  `/ws` 的规则、默认 `/socket.io/` 与 `/ws` 路径，以及不变的 exports。

---

## [1.1.0] - 2026-07-23

### 新增

- **Node.js 22+ 兼容**：服务端包（SignalingServer、WebRTCManager、RTCClient）
  现可在 Node.js 22+ 上运行。源码无 `Deno.*` API、无 `IS_NODE` 分支——所有运行时
  差异经 `@dreamer/runtime-adapter` 抽象。client
  子路径（`@dreamer/webrtc/client`） 仍仅限浏览器。

### 变更

- 升级 `@dreamer/runtime-adapter` 至 ^1.2.2（IS_NODE 支持，serve() 在 Node 返回
  Promise）。
- 升级 `@dreamer/socket-io` 至 ^1.2.0——关键：socket-io 1.2.0 在 `connect()` 中
  懒加载 mongodb，修复 `src/server/server.ts` 中 `import { Server }` 触发的 Bun
  `NotImplementedError: node:v8 isBuildingSnapshot`（bson CJS 模块）。
- 升级 `@dreamer/service` 至 ^1.1.0、`@dreamer/i18n` 至 ^1.1.2、
  `@dreamer/logger` 至 ^1.1.0、`@dreamer/test` 至 ^1.2.3。
- `deno.json` `compilerOptions.lib` 加入 `deno.ns` + `esnext`（防止
  `nodeModulesDir: "auto"` 加载 `@types/node` 覆盖 `ImportMeta`）。

### 基础设施

- 9-job CI 矩阵：3 Deno v2.9 + 3 Bun + 3 Node 22（Linux/macOS/Windows），无
  Chromium、无 Playwright、无外部服务。
- `tsconfig.json`（Bundler 模式，供 tsx/Node 使用）。
- `test-node.mjs`——Node 测试运行器，主进程内执行（不带 `--test` 标志→无
  fork/IPC， 避免 logger 输出污染 stdout）。
- `--minimum-dependency-age=0` 用于 JSR 依赖解析。
- 浏览器测试（`tests/browser-playwright.test.ts`，需 Playwright）排除出 CI；CI
  仅跑 10 个单元/集成测试文件。
- `package.json` `engines.node >= 22`、`test:node` 脚本；`.npmrc` @jsr
  registry。
- `tests/test-utils.ts`：`getAvailablePortAsync` 改为 `await serve(...)`——在
  Node 上 `serve()` 返回 `Promise<ServeHandle>`（端口绑定异步完成）；不加
  `await` 则 `handle.shutdown()` 报 "handle.shutdown is not a function"。

---

## [1.0.0] - 2026-02-20

### 新增

- **初始发布**：@dreamer/webrtc 首个稳定版本，提供稳定的公开 API。

- **信令服务端**（`jsr:@dreamer/webrtc/server`）：
  - 基于 Socket.IO 的信令服务器，用于 WebRTC 连接建立与协商。
  - 可配置端口、主机、路径、CORS 及 Socket.IO 选项。
  - 房间管理：创建/删除房间、加入/离开、获取房间列表与用户列表。
  - STUN/TURN 服务器配置（ICEServer 列表）。
  - 同一房间内对等端之间的信令消息转发。
  - 服务端生命周期：`listen()`、`close()` 及事件处理。
  - 方法：`getRoom()`、`getUser()`、`getAllRooms()`、`getRoomUsers()` 用于
    房间与用户查询。

- **WebRTC 客户端**（`jsr:@dreamer/webrtc/client`）：
  - 用于浏览器端 WebRTC 连接的 `RTCClient` 类。
  - 连接信令服务器，支持可配置 URL 与自动连接。
  - 房间操作：`joinRoom(roomId, userId?, multiPeer?)`、`leaveRoom()`。
  - 媒体：`getUserMedia()`、`getDisplayMedia()`，通过 `getLocalStream()`、
    `getRemoteStream()` 获取本地/远端流。
  - 数据通道：`createDataChannel(label, options?)` 支持文本与二进制数据。
  - 连接池：可配置的 RTCPeerConnection 实例池大小。
  - 质量自适应：根据网络状况自动调整媒体质量（低/中/高）。
  - 网络质量：`getNetworkStats()` 提供带宽、丢包率、RTT 及质量等级。
  - 自动重连：可配置 `reconnect`、`reconnectInterval`、`maxReconnectAttempts`。
  - 事件：`connection-state-change`、`ice-connection-state-change`、`stream`、
    `data-channel`、`error`；多人房间下 payload 在适用处包含 `userId`。
  - 统计：`getStats()`、`resetStats()` 用于收发消息数、错误数、重连次数。
  - 在无 `RTCPeerConnection` 环境（如 Node/Bun 非浏览器）下优雅降级：
    `connect()` 将状态设为 `failed` 且不建立信令连接。

- **架构模式**：
  - **Mesh**：小规模房间（默认 &lt; 10 人）的点对点连接。
  - **SFU**：大规模房间（可配置阈值，默认 10）的服务器转发。
  - **Auto**：根据房间人数在 Mesh 与 SFU 之间自动切换。
  - 客户端与服务端均支持模式与阈值配置。

- **WebRTCManager 与服务集成**：
  - `WebRTCManager` 用于管理多套信令服务器配置。
  - `createWebRTCManager(options?)` 工厂函数，便于依赖注入。
  - 与 `@dreamer/service` 的 `ServiceContainer` 集成：按名称注册与解析
    WebRTCManager。
  - WebRTCManager API：`registerServer()`、`getServer()`、`hasServer()`、
    `removeServer()`、`getServerNames()`、`close()`、`getName()`、
    `setContainer()`、`getContainer()`、`fromContainer()`。

- **国际化（i18n）**：
  - 服务端文案（如未找到信令服务器配置）提供 **en-US** 与 **zh-CN**，基于
    `@dreamer/i18n`。
  - 通过环境变量 `LANGUAGE`、`LC_ALL`、`LANG` 检测语言。
  - 从 `./i18n.ts` 导出：`$tr`、`setWebrtcLocale`、`detectLocale`。
  - 客户端模块暂不翻译（仅浏览器端）。

- **包导出**：
  - 主入口：`jsr:@dreamer/webrtc`（再导出与共享类型）。
  - 客户端：`jsr:@dreamer/webrtc/client`（RTCClient 及客户端类型）。
  - 服务端：`jsr:@dreamer/webrtc/server`（SignalingServer、WebRTCManager、
    createWebRTCManager、服务端类型）。

- **依赖**：
  - `@dreamer/socket-io` 用于信令传输。
  - `@dreamer/runtime-adapter` 用于 Deno/Bun 兼容。
  - `@dreamer/service` 用于可选的服务容器集成。
  - `@dreamer/i18n` 用于服务端 i18n。
  - `@dreamer/logger` 用于日志。

### 兼容性

- **Deno** 2.6+
- **Bun** 1.3.5+
- **浏览器**：支持 WebRTC 的现代浏览器（Chrome、Firefox、Safari、Edge）用于
  客户端模块；服务端运行于 Deno 或 Bun。

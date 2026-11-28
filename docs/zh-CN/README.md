# @dreamer/webrtc

> WebRTC 实时音视频通信库，提供完整的信令服务器和客户端。信令默认使用
> Socket.IO，也可选用原生 WebSocket（`@dreamer/websocket`），从而挂到 dweb
> 已有的 `/ws`。兼容 Deno、Bun 和 Node.js 22+。

**English**: [README](../../README.md) · **Test report (EN)**:
[en-US/TEST_REPORT.md](../en-US/TEST_REPORT.md)

[![JSR](https://jsr.io/badges/@dreamer/webrtc)](https://jsr.io/@dreamer/webrtc)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](../../LICENSE)
[![Tests](https://img.shields.io/badge/tests-179%20passed-brightgreen)](./TEST_REPORT.md)

---

## 🎯 功能

WebRTC 实时音视频通信库，提供完整的信令服务器和客户端。信令传输默认是
Socket.IO；设置 `transport: "websocket"` 即可使用 `@dreamer/websocket`，并挂到
dweb 已有的 `/ws`，不必再占一个端口。支持一对一和多人房间通话。支持 Mesh、SFU
和自动切换（Auto）三种架构模式，可根据房间人数自动选择最优架构（小规模使用 Mesh
点对点连接，大规模使用 SFU
服务器转发）。提供连接池管理、质量自适应、网络质量监控、自动重连等高级功能，兼容
Deno、Bun、Node.js 22+ 运行时和现代浏览器环境。

---

## 🌍 环境兼容性

| 环境        | 版本要求   | 状态                                                            |
| ----------- | ---------- | --------------------------------------------------------------- |
| **Deno**    | 2.6+       | ✅ 完全支持                                                     |
| **Bun**     | 1.3.5      | ✅ 完全支持                                                     |
| **Node.js** | 22+        | ✅ 完全支持（服务端；client 子路径仅浏览器）                    |
| **服务端**  | -          | ✅ 支持（兼容 Deno、Bun、Node.js 运行时，提供信令服务器）       |
| **浏览器**  | 现代浏览器 | ✅ 支持（Chrome、Firefox、Safari、Edge 等，提供 WebRTC 客户端） |

---

## 📦 安装

### Deno

```bash
deno add jsr:@dreamer/webrtc
```

### Bun

```bash
bunx jsr add @dreamer/webrtc
```

### Node.js 22+

```bash
npx jsr add @dreamer/webrtc
```

### 客户端（浏览器环境）

在浏览器中使用客户端包：

```typescript
import { RTCClient } from "jsr:@dreamer/webrtc/client";
```

对外导出路径不变：`jsr:@dreamer/webrtc`、`jsr:@dreamer/webrtc/client`、
`jsr:@dreamer/webrtc/server`。

---

## ✨ 特性

- **核心功能**：
  - 信令服务器：默认 Socket.IO（路径 `/socket.io/`），也可使用原生
    WebSocket（路径 `/ws`）。可通过 `websocketServer` / `getWebSocketServer`
    挂到 dweb 已有的 `/ws`；挂载模式下不要调用 `listen()`。Mesh 信令事件不变
  - WebRTC 客户端：浏览器端的 WebRTC 客户端，支持音视频通话
  - 房间管理：支持多人房间，自动处理连接建立
  - STUN/TURN 支持：支持 STUN 和 TURN 服务器配置
  - 媒体流管理：自动管理本地和远程媒体流
  - 数据通道：支持 WebRTC 数据通道，用于传输文本和二进制数据
- **服务容器集成**：
  - 支持 `@dreamer/service` 依赖注入
  - WebRTCManager 管理多个信令服务器
  - 提供 `createWebRTCManager` 工厂函数
- **高级特性**：
  - 连接池管理：自动管理 RTCPeerConnection 连接池，优化资源使用
  - 质量自适应：根据网络状况自动调整媒体流质量（低/中/高）
  - 网络质量监控：实时监控带宽、丢包率、RTT 等网络指标
  - 自动重连：支持自动重连机制，提高连接稳定性
  - 多人房间模式：支持 Mesh、SFU 和自动切换（Auto）三种架构模式
    - Mesh 模式：小规模房间（< 10 人）的点对点连接
    - SFU 模式：大规模房间（> 10 人）的服务器转发架构
    - Auto 模式：根据房间人数自动在 Mesh 和 SFU 之间切换
  - 事件系统：完整的事件监听机制，支持连接状态、媒体流等事件
- **扩展支持**：
  - 跨运行时兼容：兼容 Deno、Bun、Node.js 22+ 运行时
  - 类型安全：完整的 TypeScript 类型定义
  - 灵活配置：支持丰富的配置选项，满足不同场景需求

---

## 🎯 使用场景

- **实时音视频通话**：一对一或多人视频通话
- **在线会议**：多人视频会议系统
- **在线教育**：实时互动教学
- **远程协作**：远程办公和协作工具
- **游戏语音**：多人游戏的语音通信
- **直播互动**：实时直播和互动

---

## 💡 适用场景

### 什么时候应该使用 @dreamer/webrtc？

#### ✅ 适合使用的场景

1. **需要实时音视频通信的应用**
   - 视频会议系统
   - 在线教育平台
   - 远程医疗咨询
   - 在线客服系统
   - 社交应用（视频聊天）

2. **需要点对点通信的应用**
   - 一对一视频通话
   - 文件传输（通过数据通道）
   - 实时协作工具
   - 屏幕共享应用

3. **需要多人房间功能的场景**
   - 多人视频会议（Mesh/SFU/Auto 架构）
   - 在线游戏语音
   - 虚拟活动/聚会
   - 团队协作空间
   - 大规模在线活动（使用 SFU 架构）

4. **需要跨运行时兼容的项目**
   - 需要在 Deno、Bun、Node.js 之间切换的项目
   - 需要服务端和客户端统一代码库的项目
   - 需要灵活的部署选项的项目

5. **需要完整信令服务器的场景**
   - 需要自定义信令逻辑
   - 需要房间管理功能
   - 需要用户管理功能
   - 需要统计和监控功能

---

## 🚀 快速开始

### 服务端：创建信令服务器

```typescript
import { SignalingServer } from "jsr:@dreamer/webrtc/server";

// 创建信令服务器
const server = new SignalingServer({
  port: 3000,
  host: "0.0.0.0",
  // transport 默认为 "socket.io"；path 默认为 "/socket.io/"
  stunServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
  // 可选：TURN 服务器配置
  // turnServers: [
  //   {
  //     urls: "turn:turn.example.com:3478",
  //     username: "user",
  //     credential: "pass",
  //   },
  // ],
});

// 启动服务器（独立监听）。挂到 dweb 已有 /ws 时不要再调用 listen()。
await server.listen();
console.log("WebRTC 信令服务器运行在 http://localhost:3000");
```

### 挂到 dweb 已有的 `/ws`（不另占端口）

dweb 在 `socket.adapter` 为 `"websocket"` 时，会把 `@dreamer/websocket` 挂到同一
HTTP 端口。将 SignalingServer 挂到该实例上即可；**不要**再调用 `listen()`（挂载
模式下它是空操作，不会再占端口）。`close()` 也不会关闭这个共享 WebSocket 服务。

```typescript
// config/main.ts（dweb AppConfig）
import type { AppConfig } from "@dreamer/dweb";

export default {
  socket: {
    adapter: "websocket",
    path: "/ws",
  },
} satisfies AppConfig;
```

```typescript
// main.ts
import { App, getWebSocketServer } from "@dreamer/dweb";
import { SignalingServer } from "jsr:@dreamer/webrtc/server";

const app = new App();
app.on("init", () => {
  if (app.container.has("websocketServer")) {
    const signaling = new SignalingServer({
      transport: "websocket",
      websocketServer: getWebSocketServer(app.container),
      // path 沿用已有服务（一般为 /ws）
    });
    // 不要调用 signaling.listen() — dweb 已在本 HTTP 端口提供 /ws
    app.container.registerSingleton("SignalingServer", () => signaling);
  }
});
app.start();
```

客户端（同一主机和端口，WebSocket 路径 `/ws`）：

```typescript
import { RTCClient } from "jsr:@dreamer/webrtc/client";

const client = new RTCClient({
  signalingUrl: "http://127.0.0.1:8014",
  transport: "websocket",
  path: "/ws", // transport 为 "websocket" 时的默认值
  autoConnect: true,
});
```

`transport` 默认仍为 `"socket.io"`，现有调用方无需改动。

### 独立 WebSocket 服务（自有端口）

若不是挂到 dweb，`transport: "websocket"` 仍会调用 `listen()`，默认路径为
`/ws`：

```typescript
import { SignalingServer } from "jsr:@dreamer/webrtc/server";
import { RTCClient } from "jsr:@dreamer/webrtc/client";

const server = new SignalingServer({
  transport: "websocket",
  port: 3000,
  path: "/ws", // transport 为 "websocket" 时的默认值
});
await server.listen();

const client = new RTCClient({
  signalingUrl: "http://localhost:3000", // 会转为 ws://localhost:3000/ws
  transport: "websocket",
  path: "/ws",
});
```

若 `signalingUrl` 已包含路径，则以该路径为准。`http://` 转为 `ws://`，`https://`
转为 `wss://`。

### 客户端：建立 WebRTC 连接

```typescript
import { RTCClient } from "jsr:@dreamer/webrtc/client";

// 创建 WebRTC 客户端
const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  // transport 默认为 "socket.io"
  autoConnect: true,
});

// 监听连接状态变化
client.on("connection-state-change", (state) => {
  console.log("连接状态:", state);
});

// 监听 ICE 连接状态变化
client.on("ice-connection-state-change", (state) => {
  console.log("ICE 连接状态:", state);
});

// 监听远程媒体流
client.on("stream", (stream) => {
  console.log("收到远程媒体流");
  // 将流绑定到 video 元素
  const videoElement = document.getElementById(
    "remote-video",
  ) as HTMLVideoElement;
  if (videoElement) {
    videoElement.srcObject = stream;
  }
});

// 监听本地媒体流
client.on("stream", (stream) => {
  console.log("收到本地媒体流");
  // 将流绑定到 video 元素
  const videoElement = document.getElementById(
    "local-video",
  ) as HTMLVideoElement;
  if (videoElement) {
    videoElement.srcObject = stream;
  }
});

// 监听网络质量变化（质量自适应功能）
setInterval(() => {
  const networkStats = client.getNetworkStats();
  console.log(
    `网络质量: ${networkStats.quality}, 带宽: ${
      (networkStats.bandwidth / 1000).toFixed(0)
    } Kbps, 丢包率: ${networkStats.packetLoss.toFixed(2)}%, RTT: ${
      networkStats.rtt.toFixed(0)
    }ms`,
  );
}, 5000);

// 加入房间
await client.joinRoom("room-123", "user-456");

// 离开房间
// await client.leaveRoom();

// 断开连接
// await client.disconnect();
```

---

## 📊 测试报告

完整报告见 [TEST_REPORT.md](./TEST_REPORT.md)。加入 WebSocket
传输后，最近一次本地跑测（2026-11-26，Asia/Shanghai）：

- **Deno**：179 通过，0 失败（`deno task test`）
- **Bun**：162 通过，0 失败（CI 文件列表，含
  `tests/websocket-transport.test.ts`）
- **Node.js 22**：11/11 个测试文件通过（`deno task test:node`）

CI 现跑 **11** 个单元/集成文件（仍排除
`tests/browser-playwright.test.ts`）。新增覆盖包括默认 `socket.io` 兼容、独立
`/ws` 监听、挂到已有服务（不另占端口；`close()` 不关闭共享服务），以及
`RTCClient` 的 `transport: "websocket"`。

查看完整测试报告：[TEST_REPORT.md](./TEST_REPORT.md)

---

## 📚 API 文档

### SignalingServer

WebRTC 信令服务器类。

**构造函数**：

```typescript
new SignalingServer(options?: SignalingServerOptions)
```

**选项**：

- `port?: number`: 端口号（默认：3000）。挂到 dweb `/ws` 时无需传入
- `host?: string`: 主机地址（默认："0.0.0.0"）
- `path?: string`: 传输路径（socket.io 默认 `/socket.io/`，websocket 默认
  `/ws`）
- `transport?: "socket.io" | "websocket"`: 默认 `"socket.io"`，保持兼容
- `websocketServer?: WebSocketServerLike`: 已有的 `@dreamer/websocket`
  Server（例如 `getWebSocketServer(container)`）。挂载模式：不再 listen，close
  也不会关闭该共享服务
- `container?`: 当 `transport` 为 `"websocket"` 且未传 `websocketServer`
  时，复用容器中的 `"websocketServer"`（dweb 注册名）
- `cors?: CorsOptions`: CORS 配置
- `stunServers?: ICEServer[]`: STUN 服务器列表
- `turnServers?: ICEServer[]`: TURN 服务器列表

**方法**：

- `listen(): Promise<void>`: 启动服务器。挂载到已有 WebSocket
  服务时为空操作，不另占端口
- `close(): Promise<void>`: 关闭服务器。不会关闭共享的 `websocketServer`
- `getTransport(): "socket.io" | "websocket"`: 当前传输类型
- `isAttached(): boolean`: 是否挂在已有 WebSocket 服务上
- `getPath(): string`: 传输路径
- `getPort(): number | undefined`: 独立监听或底层服务的实际端口
- `getWebSocketServer(): WebSocketServerLike | undefined`: 底层
  `@dreamer/websocket` Server
- `handleUpgrade(request: Request): Response`: 仅 websocket 可用；使用
  `getWebSocketServer` 时 dweb 已注册升级
- `getRoom(roomId: string): RoomInfo | undefined`: 获取房间信息
- `getUser(userId: string): UserInfo | undefined`: 获取用户信息
- `getAllRooms(): RoomInfo[]`: 获取所有房间
- `getRoomUsers(roomId: string): string[]`: 获取房间内的用户列表

### 辅助 API

- `DWEB_WEBSOCKET_SERVER_KEY`（`"websocketServer"`）：dweb 容器 key，从
  `@dreamer/webrtc/server` 导出
- `resolveWebSocketSignalingUrl(signalingUrl, path?)`：从
  `@dreamer/webrtc/client` 导出。将 `http(s)://host:port` 转为
  `ws(s)://host:port/ws`（或指定 `path`）。若 `signalingUrl` 已带路径则保留。

### RTCClient

WebRTC 客户端类。

**构造函数**：

```typescript
new RTCClient(options: RTCClientOptions)
```

**选项**：

- `signalingUrl: string`: 信令服务器 URL（必需）
- `transport?: "socket.io" | "websocket"`: 默认 `"socket.io"`。挂到 dweb `/ws`
  时设为 `"websocket"`
- `path?: string`: WebSocket 路径（transport 为 `"websocket"` 时默认 `/ws`）。若
  `signalingUrl` 已包含路径则优先生效
- `roomId?: string`: 房间 ID（可选）
- `userId?: string`: 用户 ID（可选）
- `rtcConfiguration?: RTCConfiguration`: WebRTC 配置选项
- `mediaConstraints?: MediaStreamConstraints`: 媒体流约束
- `autoConnect?: boolean`: 是否自动连接（默认：true）
- `reconnect?: boolean`: 是否自动重连（默认：true）
- `reconnectInterval?: number`: 重连间隔（默认：1000ms）
- `maxReconnectAttempts?: number`: 最大重连次数（默认：5）
- `connectionPoolSize?: number`: 连接池大小（默认：5）
- `enableQualityAdaptation?: boolean`: 是否启用质量自适应（默认：true）

**方法**：

- `connect(): void`: 连接到信令服务器。若当前环境没有 `RTCPeerConnection`（如
  Node/Bun 非浏览器），会立即将状态置为 `failed`
  并返回；若信令在约定时间内未连上，会超时置为 `failed` 并断开，避免无限等待。
- `disconnect(): void`: 断开连接
- `joinRoom(roomId: string, userId?: string, multiPeer?: boolean): Promise<void>`:
  加入房间（支持多人房间模式）
- `leaveRoom(): void`: 离开房间
- `getUserMedia(constraints?: MediaStreamConstraints): Promise<MediaStream>`:
  获取用户媒体
- `getDisplayMedia(constraints?: MediaStreamConstraints): Promise<MediaStream>`:
  获取屏幕共享
- `createDataChannel(label: string, options?: RTCDataChannelInit): RTCDataChannel | null`:
  创建数据通道
- `getLocalStream(): MediaStream | undefined`: 获取本地媒体流
- `getRemoteStream(): MediaStream | undefined`: 获取远程媒体流（点对点模式）
- `getConnectionState(): ConnectionState`: 获取连接状态
- `getICEConnectionState(): ICEConnectionState`: 获取 ICE 连接状态
- `getStats(): { messagesSent, messagesReceived, errors, reconnections }`:
  获取连接统计信息
- `resetStats(): void`: 重置统计信息
- `getNetworkStats(): { bandwidth, packetLoss, rtt, quality }`:
  获取网络质量统计信息
- `on(event: RTCEvent, callback: EventCallback): void`: 监听事件
- `off(event: RTCEvent, callback?: EventCallback): void`: 移除事件监听器

**事件**：

- `connection-state-change`: 连接状态变化
- `ice-connection-state-change`: ICE 连接状态变化
- `stream`: 收到媒体流（本地或远程）。多人房间模式下，事件数据为
  `{ userId, stream }`
- `data-channel`: 收到数据通道。多人房间模式下，事件数据为 `{ userId, channel }`
- `error`: 发生错误

**多人房间模式**：

```typescript
// 启用多人房间模式（Mesh 架构）
await client.joinRoom("room-123", "user-456", true);

// 监听多人房间的流
client.on("stream", ({ userId, stream }) => {
  console.log(`收到用户 ${userId} 的流`);
  // 将流绑定到对应的 video 元素
});
```

---

## 🎨 使用示例

### 示例 1：一对一视频通话

```typescript
import { RTCClient } from "jsr:@dreamer/webrtc/client";

const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  autoConnect: true,
});

// 获取本地媒体流
const localStream = await client.getUserMedia({ video: true, audio: true });

// 加入房间
await client.joinRoom("room-123", "user-456");

// 监听远程媒体流
client.on("stream", (stream) => {
  const videoElement = document.getElementById(
    "remote-video",
  ) as HTMLVideoElement;
  if (videoElement) {
    videoElement.srcObject = stream;
  }
});
```

### 示例 2：多人房间通话

```typescript
import { RTCClient } from "jsr:@dreamer/webrtc/client";

const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  autoConnect: true,
});

// 启用多人房间模式
await client.joinRoom("room-123", "user-456", true);

// 监听多人房间的流
client.on("stream", ({ userId, stream }) => {
  console.log(`收到用户 ${userId} 的流`);
  // 将流绑定到对应的 video 元素
  const videoElement = document.getElementById(
    `video-${userId}`,
  ) as HTMLVideoElement;
  if (videoElement) {
    videoElement.srcObject = stream;
  }
});
```

### 示例 3：数据通道通信

```typescript
import { RTCClient } from "jsr:@dreamer/webrtc/client";

const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  autoConnect: true,
});

await client.joinRoom("room-123", "user-456");

// 创建数据通道
const dataChannel = client.createDataChannel("chat");

dataChannel.onopen = () => {
  // 发送文本消息
  dataChannel.send("Hello, World!");

  // 发送二进制数据
  const buffer = new ArrayBuffer(8);
  dataChannel.send(buffer);
};

dataChannel.onmessage = (event) => {
  console.log("收到消息:", event.data);
};
```

---

## 🔧 高级配置

### 连接池配置

```typescript
const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  connectionPoolSize: 10, // 连接池大小
});
```

### 质量自适应配置

```typescript
const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  enableQualityAdaptation: true, // 启用质量自适应
});
```

### 自动重连配置

```typescript
const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  reconnect: true, // 启用自动重连
  reconnectInterval: 2000, // 重连间隔（毫秒）
  maxReconnectAttempts: 10, // 最大重连次数
});
```

### STUN/TURN 服务器配置

```typescript
const client = new RTCClient({
  signalingUrl: "http://localhost:3000",
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    {
      urls: "turn:turn.example.com:3478",
      username: "user",
      credential: "pass",
    },
  ],
});
```

---

## 📈 架构对比与容量说明

### SFU vs Mesh 对比

| 指标                   | Mesh 架构            | SFU 架构                 |
| ---------------------- | -------------------- | ------------------------ |
| **单个房间最大人数**   | 10-20 人             | 100-1,000+ 人            |
| **客户端连接数**       | (N-1) 个             | 1 个                     |
| **客户端带宽（下行）** | (N-1) × 流大小       | 可控制（只订阅需要的流） |
| **服务器连接数**       | N 个（信令）         | N 个（媒体）             |
| **服务器带宽**         | 低（只处理信令）     | 高（需要转发媒体流）     |
| **服务器 CPU**         | 低                   | 中                       |
| **延迟**               | 最低（P2P 直连）     | 低（增加一跳）           |
| **灵活性**             | 低（必须接收所有流） | 高（可以选择性订阅）     |

### 单 SFU 服务器容量

| 服务器配置                                 | 并发用户数     | 房间数（每房间 50 人） | 说明         |
| ------------------------------------------ | -------------- | ---------------------- | ------------ |
| **低配**（4 核 CPU，8 GB 内存，1 Gbps）    | 500-800 人     | 10-16 个房间           | 适合中小规模 |
| **中配**（8 核 CPU，16 GB 内存，10 Gbps）  | 1,000-2,000 人 | 20-40 个房间           | 适合中大规模 |
| **高配**（16 核 CPU，32 GB 内存，10 Gbps） | 2,000-5,000 人 | 40-100 个房间          | 适合大规模   |
| **集群**（多台服务器）                     | 10,000+ 人     | 200+ 个房间            | 适合超大规模 |

### 单个房间容量

| 房间人数 | 客户端连接数    | 服务器连接数 | 服务器负载 | 可行性                    |
| -------- | --------------- | ------------ | ---------- | ------------------------- |
| 10 人    | 每个客户端 1 个 | 10 个        | 低         | ✅ 完全可行               |
| 50 人    | 每个客户端 1 个 | 50 个        | 中         | ✅ 完全可行               |
| 100 人   | 每个客户端 1 个 | 100 个       | 中         | ✅ 完全可行               |
| 500 人   | 每个客户端 1 个 | 500 个       | 高         | ✅ 可行（需要高配服务器） |
| 1,000 人 | 每个客户端 1 个 | 1,000 个     | 很高       | ⚠️ 需要集群或高配服务器   |
| 5,000 人 | 每个客户端 1 个 | 5,000 个     | 极高       | ⚠️ 需要集群部署           |

---

## 🔗 ServiceContainer 集成

### 使用 createWebRTCManager 工厂函数

```typescript
import { ServiceContainer } from "@dreamer/service";
import { createWebRTCManager, WebRTCManager } from "@dreamer/webrtc/server";

// 创建服务容器
const container = new ServiceContainer();

// 注册 WebRTCManager
container.registerSingleton(
  "webrtc:main",
  () => createWebRTCManager({ name: "main" }),
);

// 获取 WebRTCManager
const manager = container.get<WebRTCManager>("webrtc:main");

// 注册信令服务器配置
manager.registerServer("production", {
  port: 3000,
  stunServers: [{ urls: "stun:stun.l.google.com:19302" }],
});

// 获取服务器并启动
const server = manager.getServer("production");
await server.listen();
```

### WebRTCManager API

| 方法                              | 说明                 |
| --------------------------------- | -------------------- |
| `getName()`                       | 获取管理器名称       |
| `setContainer(container)`         | 设置服务容器         |
| `getContainer()`                  | 获取服务容器         |
| `fromContainer(container, name?)` | 从服务容器获取实例   |
| `registerServer(name, config)`    | 注册信令服务器配置   |
| `getServer(name)`                 | 获取或创建信令服务器 |
| `hasServer(name)`                 | 检查服务器是否存在   |
| `removeServer(name)`              | 移除服务器           |
| `getServerNames()`                | 获取所有服务器名称   |
| `close()`                         | 关闭所有服务器       |

---

## 🚀 性能优化

- **连接池管理**：自动管理 RTCPeerConnection 连接池，减少创建和销毁开销
- **质量自适应**：根据网络状况自动调整媒体流质量，优化带宽使用
- **批量 ICE 候选**：批量发送 ICE 候选，减少信令消息数量
- **网络质量监控**：实时监控网络质量，及时调整策略
- **资源清理**：自动清理不再使用的连接和资源，防止内存泄漏

---

## 📝 注意事项

- **信令传输**：默认 `"socket.io"`。挂到 dweb `/ws` 时，服务端和客户端都要设
  `transport: "websocket"`。挂载模式下不要调用
  `listen()`（空操作，不会另占端口）。 `close()` 不会关闭共享的
  `websocketServer`。Mesh 事件（`join-room`、
  `leave-room`、`signaling`、`user-joined`、`room-joined`、`ice-servers`）不变。
- **浏览器环境**：客户端代码需要在浏览器环境中运行。在 Node/Bun 等无
  `RTCPeerConnection` 的环境下，`connect()` 会立即将状态置为
  `failed`，不会发起信令连接，调用 `joinRoom` 等会因缺少 WebRTC 能力而失败。
- **HTTPS 要求**：在生产环境中，WebRTC 需要 HTTPS 连接（localhost 除外）
- **STUN/TURN 服务器**：对于 NAT 穿透，建议配置 STUN
  服务器；对于复杂网络环境，需要配置 TURN 服务器
- **媒体权限**：浏览器会请求摄像头和麦克风权限

---

## 变更日志

- **[1.2.0]** (2026-11-28) — 可选 WebSocket 信令传输（默认仍为
  Socket.IO）；可挂到 dweb `/ws` 而不再 `listen()` 占端口。详见
  [CHANGELOG.md](./CHANGELOG.md)。
- **[1.1.0]** (2026-07-23) — 兼容 Node.js 22+。
- **[1.0.0]** (2026-02-20) — 首个稳定版。信令服务端、WebRTC
  客户端、房间管理、连接池、质量自适应等。

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

## 📄 许可证

Apache License 2.0 - 详见 [LICENSE](../../LICENSE)

---

<div align="center">

**Made with ❤️ by Dreamer Team**

</div>

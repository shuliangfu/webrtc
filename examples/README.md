# Examples

English | [中文](#中文)

These examples show the shipped API. Signaling **defaults to Socket.IO** (`path`
`/socket.io/`). Native WebSocket is opt-in.

| File                                                                                   | Transport                | Notes                                                                                                                                                                         |
| -------------------------------------------------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `basic-server.ts`                                                                      | Socket.IO (default)      | Standalone `listen()` on port 3000                                                                                                                                            |
| `basic-client.html`                                                                    | Socket.IO (default)      | Browser client; connect to the basic server                                                                                                                                   |
| `architecture-mode-server.ts` / `architecture-mode.html`                               | Socket.IO (default)      | Mesh / SFU / Auto                                                                                                                                                             |
| `sfu-server.ts` / `sfu-client.html`                                                    | Socket.IO (default)      | SFU signaling only                                                                                                                                                            |
| `multi-room.html`, `data-channel-chat.html`, `screen-share.html`, `network-stats.html` | Socket.IO (default)      | Feature demos                                                                                                                                                                 |
| `websocket-server.ts`                                                                  | `transport: "websocket"` | Standalone listen, default path `/ws`                                                                                                                                         |
| `websocket-dweb-server.ts`                                                             | `transport: "websocket"` | Attach to an existing `@dreamer/websocket` server (same API as dweb `/ws`). Do **not** rely on `listen()` to bind a new port; `close()` does not shut down the shared server. |

## dweb `/ws`

In a dweb app (`socket.adapter: "websocket"`, `path: "/ws"`):

```typescript
import { App, getWebSocketServer } from "@dreamer/dweb";
import { SignalingServer } from "jsr:@dreamer/webrtc/server";

const app = new App();
app.on("init", () => {
  if (app.container.has("websocketServer")) {
    const signaling = new SignalingServer({
      transport: "websocket",
      websocketServer: getWebSocketServer(app.container),
    });
    // Do not call signaling.listen()
  }
});
app.start();
```

Client:

```typescript
import { RTCClient } from "jsr:@dreamer/webrtc/client";

const client = new RTCClient({
  signalingUrl: "http://127.0.0.1:8014",
  transport: "websocket",
  path: "/ws",
});
```

`http://` is converted to `ws://` (and `https://` to `wss://`). If
`signalingUrl` already includes a path, that path is kept. Public exports stay
`.`, `./client`, and `./server`. Mesh events are unchanged.

HTML demos still import a published JSR bundle and therefore use the default
Socket.IO transport unless you point them at a build that includes WebSocket
support.

Test and example participant names, when used: 张三, 李四, 王五.

---

## 中文

这些示例与当前已落地的 API 一致。信令**默认仍是 Socket.IO**（路径
`/socket.io/`）。原生 WebSocket 为可选项。

| 文件                                                     | 传输                     | 说明                                                                                                                     |
| -------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `basic-server.ts`                                        | Socket.IO（默认）        | 独立 `listen()`，端口 3000                                                                                               |
| `basic-client.html`                                      | Socket.IO（默认）        | 浏览器客户端，连接基础服务端                                                                                             |
| `architecture-mode-server.ts` / `architecture-mode.html` | Socket.IO（默认）        | Mesh / SFU / Auto                                                                                                        |
| `sfu-server.ts` / `sfu-client.html`                      | Socket.IO（默认）        | 仅 SFU 信令                                                                                                              |
| `multi-room.html` 等                                     | Socket.IO（默认）        | 功能演示                                                                                                                 |
| `websocket-server.ts`                                    | `transport: "websocket"` | 独立监听，默认路径 `/ws`                                                                                                 |
| `websocket-dweb-server.ts`                               | `transport: "websocket"` | 挂到已有 `@dreamer/websocket` 服务（与 dweb `/ws` 同一套 API）。不要靠 `listen()` 再占端口；`close()` 不会关闭共享服务。 |

dweb 应用里配置 `socket.adapter: "websocket"`、`path: "/ws"`，在
`app.on("init")` 中把 `getWebSocketServer(app.container)` 传给
`websocketServer`，**不要**再调用 `signaling.listen()`。客户端设
`transport: "websocket"`、`path: "/ws"`， `signalingUrl` 指向同一 HTTP
端口即可（`http://` 会转为 `ws://`）。

HTML 示例仍引用已发布的 JSR 包，因此默认走 Socket.IO；若要试
WebSocket，请改用已包含该能力的构建。

测试和示例中的人物名：张三、李四、王五。

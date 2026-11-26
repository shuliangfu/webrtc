/**
 * 将 SignalingServer 挂到已有的 @dreamer/websocket 服务（dweb 的 /ws 即为此模式）。
 *
 * dweb 侧在 AppConfig 中配置：
 *   socket: { adapter: "websocket", path: "/ws" }
 * 然后在 app.on("init") 里：
 *   new SignalingServer({
 *     transport: "websocket",
 *     websocketServer: getWebSocketServer(app.container),
 *   })
 * 不要调用 signaling.listen()。close() 也不会关闭共享的 WebSocket 服务。
 *
 * 下面用本地 @dreamer/websocket Server 演示同一套挂载 API，无需启动完整 dweb。
 * 示例人物：张三、李四、王五（与测试一致）。
 */

import { Server as WebSocketServer } from "@dreamer/websocket";
import { SignalingServer } from "../src/server/server.ts";

const ws = new WebSocketServer({
  path: "/ws",
  port: 3000,
  host: "0.0.0.0",
});
await ws.listen();

const signaling = new SignalingServer({
  transport: "websocket",
  websocketServer: ws,
  stunServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
});
// 即使误调用 listen() 也不会再占端口；挂载模式下这是空操作。
await signaling.listen();

console.log("已挂载信令到现有 WebSocket 服务 ws://localhost:3000/ws");
console.log(
  'RTCClient: { signalingUrl: "http://localhost:3000", transport: "websocket", path: "/ws" }',
);
console.log("signaling.close() 不会关闭共享的 /ws；进程退出时再关掉 ws。");

Deno.addSignalListener("SIGINT", async () => {
  console.log("\n正在关闭...");
  await signaling.close();
  await ws.close();
  Deno.exit(0);
});

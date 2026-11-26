/**
 * WebRTC 信令：独立 WebSocket 传输示例。
 * 默认路径 /ws。若要挂到 dweb 已有的 /ws，请看 websocket-dweb-server.ts，不要用本文件再 listen()。
 */

import { SignalingServer } from "../src/server/server.ts";

const server = new SignalingServer({
  transport: "websocket",
  port: 3000,
  host: "0.0.0.0",
  path: "/ws",
  stunServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
});

await server.listen();
console.log("WebRTC WebSocket 信令运行在 ws://localhost:3000/ws");
console.log(
  '客户端请使用 transport: "websocket"，signalingUrl 指向 http://localhost:3000',
);

Deno.addSignalListener("SIGINT", async () => {
  console.log("\n正在关闭服务器...");
  await server.close();
  Deno.exit(0);
});

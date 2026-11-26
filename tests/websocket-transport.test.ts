/**
 * @fileoverview WebSocket 信令传输测试
 * 验证默认仍为 Socket.IO；websocket 可独立监听或挂到已有 /ws，且不另占端口。
 * 示例人物使用 张三、李四、王五。
 */

import { afterEach, describe, expect, it } from "@dreamer/test";
import { ServiceContainer } from "@dreamer/service";
import { Client as WebSocketClient } from "@dreamer/websocket/client";
import { Server as WebSocketServer } from "@dreamer/websocket";
import { resolveWebSocketSignalingUrl, RTCClient } from "../src/client/mod.ts";
import {
  DWEB_WEBSOCKET_SERVER_KEY,
  SignalingServer,
} from "../src/server/mod.ts";
import {
  delay,
  getAvailablePortAsync,
  waitForPortRelease,
} from "./test-utils.ts";

function waitForEvent<T = unknown>(
  client: WebSocketClient,
  event: string,
  timeoutMs = 5000,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`等待事件超时: ${event}`));
    }, timeoutMs);
    client.on(event, (data?: unknown) => {
      clearTimeout(timer);
      resolve(data as T);
    });
  });
}

async function connectClient(url: string): Promise<WebSocketClient> {
  const client = new WebSocketClient({
    url,
    autoReconnect: false,
  });
  if (!client.connected) {
    await waitForEvent(client, "open", 5000);
  }
  return client;
}

describe("resolveWebSocketSignalingUrl", () => {
  it("应将 http 地址转为 ws 并补上 /ws", () => {
    expect(resolveWebSocketSignalingUrl("http://127.0.0.1:8014")).toBe(
      "ws://127.0.0.1:8014/ws",
    );
    expect(resolveWebSocketSignalingUrl("https://example.com")).toBe(
      "wss://example.com/ws",
    );
  }, { timeout: 15000 });

  it("应保留已有路径，并支持自定义 path", () => {
    expect(resolveWebSocketSignalingUrl("http://127.0.0.1:8014/ws")).toBe(
      "ws://127.0.0.1:8014/ws",
    );
    expect(
      resolveWebSocketSignalingUrl("http://127.0.0.1:8014", "/signal"),
    ).toBe("ws://127.0.0.1:8014/signal");
  }, { timeout: 15000 });
});

describe("SignalingServer 默认传输", () => {
  it("默认应为 socket.io，以保持现有调用方兼容", async () => {
    const server = new SignalingServer();
    expect(server.getTransport()).toBe("socket.io");
    expect(server.isAttached()).toBe(false);
    expect(server.getPath()).toBe("/socket.io/");
    await server.close();
  }, { timeout: 15000 });

  it("传入 websocketServer 时应推断为 websocket 挂载模式", async () => {
    const ws = new WebSocketServer({ path: "/ws" });
    const server = new SignalingServer({ websocketServer: ws });
    expect(server.getTransport()).toBe("websocket");
    expect(server.isAttached()).toBe(true);
    expect(server.getPath()).toBe("/ws");
    await server.close();
    // 共享 Server 在 signaling.close() 后仍可 prepare，说明未被关闭
    await ws.prepare();
    await ws.close();
  }, { timeout: 15000 });
});

describe("WebSocket 独立监听", () => {
  let server: SignalingServer | undefined;
  let testPort = 0;

  afterEach(async () => {
    await delay(200);
    if (server) {
      await server.close();
      server = undefined;
    }
    if (testPort) {
      await waitForPortRelease(testPort);
      testPort = 0;
    }
  });

  it(
    "应能在 /ws 上独立 listen，并完成 张三、李四 的进房与信令转发",
    async () => {
      testPort = await getAvailablePortAsync();
      server = new SignalingServer({
        transport: "websocket",
        port: testPort,
        host: "127.0.0.1",
        path: "/ws",
        stunServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });
      expect(server.getTransport()).toBe("websocket");
      expect(server.isAttached()).toBe(false);
      await server.listen();
      await delay(200);

      const wsUrl = `ws://127.0.0.1:${testPort}/ws`;
      const zhangsan = await connectClient(wsUrl);
      const lisi = await connectClient(wsUrl);

      const zhangsanJoined = waitForEvent<{
        roomId: string;
        userId: string;
        users: string[];
      }>(zhangsan, "room-joined");
      zhangsan.emit("join-room", { roomId: "room-demo", userId: "张三" });
      const zhangsanRoom = await zhangsanJoined;
      expect(zhangsanRoom.userId).toBe("张三");
      expect(zhangsanRoom.roomId).toBe("room-demo");

      const lisiJoined = waitForEvent<{
        roomId: string;
        userId: string;
        users: string[];
      }>(lisi, "room-joined");
      const zhangsanSawLisi = waitForEvent<{ userId: string; roomId: string }>(
        zhangsan,
        "user-joined",
      );
      lisi.emit("join-room", { roomId: "room-demo", userId: "李四" });
      const lisiRoom = await lisiJoined;
      const joinedNotice = await zhangsanSawLisi;
      expect(lisiRoom.userId).toBe("李四");
      expect(lisiRoom.users).toContain("张三");
      expect(joinedNotice.userId).toBe("李四");

      const room = server.getRoom("room-demo");
      expect(room).toBeTruthy();
      expect(room?.users).toContain("张三");
      expect(room?.users).toContain("李四");

      const offer = {
        type: "offer",
        from: "张三",
        to: "李四",
        roomId: "room-demo",
        data: { sdp: "v=0-zhangsan-offer" },
      };
      const lisiGotOffer = waitForEvent<typeof offer>(lisi, "signaling");
      zhangsan.emit("signaling", offer);
      const delivered = await lisiGotOffer;
      expect(delivered.type).toBe("offer");
      expect(delivered.from).toBe("张三");
      expect(delivered.to).toBe("李四");
      expect(delivered.data?.sdp).toBe("v=0-zhangsan-offer");

      zhangsan.disconnect();
      lisi.disconnect();
      await delay(200);
    },
    { sanitizeOps: false, sanitizeResources: false, timeout: 20000 },
  );
});

describe("挂载到已有 /ws（dweb 风格，不 listen）", () => {
  let ws: WebSocketServer | undefined;
  let server: SignalingServer | undefined;
  let testPort = 0;

  afterEach(async () => {
    await delay(200);
    if (server) {
      await server.close();
      server = undefined;
    }
    if (ws) {
      await ws.close();
      ws = undefined;
    }
    if (testPort) {
      await waitForPortRelease(testPort);
      testPort = 0;
    }
  });

  it(
    "应挂到已有 WebSocket 服务的 /ws，listen 不另占端口，close 不关闭共享服务",
    async () => {
      // 用已在监听的 @dreamer/websocket Server 模拟 dweb 已挂好的 /ws。
      // 不另起一套 HTTP serve（Node 下 runtime-adapter serve 不便做升级）。
      testPort = await getAvailablePortAsync();
      ws = new WebSocketServer({
        path: "/ws",
        port: testPort,
        host: "127.0.0.1",
      });
      await ws.listen();

      server = new SignalingServer({
        transport: "websocket",
        websocketServer: ws,
        stunServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });
      expect(server.isAttached()).toBe(true);
      expect(typeof server.handleUpgrade).toBe("function");

      // 即使误调用 listen()，也不得再 bind 端口（否则会 AddrInUse）
      await server.listen();

      const wsUrl = `ws://127.0.0.1:${ws.getPort()}/ws`;
      const wangwu = await connectClient(wsUrl);
      const joined = waitForEvent<{ userId: string; roomId: string }>(
        wangwu,
        "room-joined",
      );
      wangwu.emit("join-room", { roomId: "room-attach", userId: "王五" });
      const roomJoined = await joined;
      expect(roomJoined.userId).toBe("王五");
      expect(server.getRoom("room-attach")?.users).toContain("王五");

      wangwu.disconnect();
      await delay(200);

      // signaling.close() 不得关掉共享 WS：随后新连接仍应能升级
      await server.close();
      server = undefined;

      const stillAlive = await connectClient(wsUrl);
      stillAlive.disconnect();
    },
    { sanitizeOps: false, sanitizeResources: false, timeout: 20000 },
  );

  it("应从 dweb 容器 key websocketServer 解析已有实例", async () => {
    ws = new WebSocketServer({ path: "/ws" });
    const container = new ServiceContainer();
    container.registerSingleton(DWEB_WEBSOCKET_SERVER_KEY, () => ws!);

    server = new SignalingServer({
      transport: "websocket",
      container,
    });
    expect(server.isAttached()).toBe(true);
    expect(server.getWebSocketServer()).toBe(ws);
    await server.close();
    server = undefined;
    await ws.close();
    ws = undefined;
  }, { timeout: 15000 });
});

describe("RTCClient WebSocket 传输选择", () => {
  it("autoConnect: false 时不应立刻连接已有 /ws", async () => {
    const testPort = await getAvailablePortAsync();
    const ws = new WebSocketServer({
      port: testPort,
      host: "127.0.0.1",
      path: "/ws",
    });
    await ws.listen();
    const server = new SignalingServer({
      transport: "websocket",
      websocketServer: ws,
    });
    try {
      const client = new RTCClient({
        signalingUrl: `http://127.0.0.1:${testPort}`,
        transport: "websocket",
        path: "/ws",
        autoConnect: false,
        reconnect: false,
      });
      await delay(300);
      // 未 connect 时不应有用户进房或占用信令连接
      expect(server.getAllRooms().length).toBe(0);
      client.disconnect();
    } finally {
      await server.close();
      await ws.close();
      await waitForPortRelease(testPort);
    }
  }, { sanitizeOps: false, sanitizeResources: false, timeout: 20000 });
});

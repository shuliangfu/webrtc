/**
 * @module @dreamer/webrtc/server/transport
 *
 * @fileoverview 信令传输适配：Socket.IO（默认）与 @dreamer/websocket。
 * WebSocket 可挂到已有 Server（例如 dweb 的 /ws），不必再 listen() 占端口。
 */

import type { SocketIOSocket } from "@dreamer/socket-io";
import { Server as SocketIOServer } from "@dreamer/socket-io";
import { Server as WebSocketServer } from "@dreamer/websocket";
import type {
  SignalingServerOptions,
  SignalingTransportType,
  WebSocketServerLike,
} from "../types.ts";

/** dweb 在服务容器中注册 @dreamer/websocket Server 使用的 key */
export const DWEB_WEBSOCKET_SERVER_KEY = "websocketServer";

/**
 * 信令侧使用的 Socket 子集（Socket.IO 与 @dreamer/websocket 均具备）。
 */
export interface SignalingSocket {
  readonly id: string;
  on(event: string, listener: (data?: unknown) => void): void;
  emit(event: string, data?: unknown): void;
  join(room: string): void;
  leave(room: string): void;
  to(room: string): { emit(event: string, data?: unknown): void };
}

/**
 * 信令传输服务器抽象。
 */
export interface SignalingTransport {
  /** 实际使用的传输类型 */
  readonly type: SignalingTransportType;
  /**
   * 是否挂载到调用方已有的 WebSocket 服务。
   * 为 true 时 listen() 不会占新端口，close() 也不会关闭共享 Server。
   */
  readonly attached: boolean;
  /** 端口（独立监听时使用；挂载模式下可能为空） */
  readonly port?: number;
  /** 传输路径 */
  readonly path: string;
  onConnection(listener: (socket: SignalingSocket) => void): void;
  listen(): Promise<void>;
  close(): Promise<void>;
  getSocket(socketId: string): SignalingSocket | undefined;
  /**
   * 将 HTTP 升级请求交给底层 @dreamer/websocket Server。
   * 仅 websocket 传输可用；用于挂到已有 HTTP 服务器（dweb 风格）。
   */
  handleUpgrade?(request: Request): Response;
  /** 挂载模式下预初始化适配器（不 listen） */
  prepare?(): Promise<void>;
  /** 独立监听后的实际端口（port 0 时由系统分配） */
  getPort?(): number;
  /** 底层 @dreamer/websocket Server（仅 websocket 传输） */
  getWebSocketServer?(): WebSocketServerLike | undefined;
}

function asSignalingSocket(socket: SignalingSocket): SignalingSocket {
  return socket;
}

function resolveTransportType(
  options: SignalingServerOptions,
): SignalingTransportType {
  if (options.transport) return options.transport;
  if (options.websocketServer) return "websocket";
  if (options.container?.has(DWEB_WEBSOCKET_SERVER_KEY)) return "websocket";
  return "socket.io";
}

function resolveWebSocketServer(
  options: SignalingServerOptions,
): WebSocketServerLike | undefined {
  if (options.websocketServer) return options.websocketServer;
  const container = options.container;
  if (container?.has(DWEB_WEBSOCKET_SERVER_KEY)) {
    return container.get<WebSocketServerLike>(DWEB_WEBSOCKET_SERVER_KEY);
  }
  return undefined;
}

class SocketIOSignalingTransport implements SignalingTransport {
  readonly type: SignalingTransportType = "socket.io";
  readonly attached = false;
  readonly port: number;
  readonly path: string;
  private readonly io: SocketIOServer;
  private readonly sockets: Map<string, SignalingSocket> = new Map();

  constructor(options: SignalingServerOptions) {
    this.port = options.port || 3000;
    this.path = options.path || "/socket.io/";
    this.io = new SocketIOServer({
      port: this.port,
      host: options.host || "0.0.0.0",
      path: this.path,
      cors: options.cors,
    });
  }

  onConnection(listener: (socket: SignalingSocket) => void): void {
    this.io.on("connection", (socket: SocketIOSocket) => {
      const signalingSocket = asSignalingSocket(
        socket as unknown as SignalingSocket,
      );
      this.sockets.set(signalingSocket.id, signalingSocket);
      socket.on("disconnect", () => {
        this.sockets.delete(signalingSocket.id);
      });
      listener(signalingSocket);
    });
  }

  async listen(): Promise<void> {
    await this.io.listen();
  }

  async close(): Promise<void> {
    this.sockets.clear();
    await this.io.close();
  }

  getSocket(socketId: string): SignalingSocket | undefined {
    const cached = this.sockets.get(socketId);
    if (cached) return cached;
    const namespace = this.io.of("/");
    const sockets = namespace.getSockets();
    const found = sockets.get(socketId);
    return found
      ? asSignalingSocket(found as unknown as SignalingSocket)
      : undefined;
  }
}

class WebSocketSignalingTransport implements SignalingTransport {
  readonly type: SignalingTransportType = "websocket";
  readonly attached: boolean;
  readonly port?: number;
  readonly path: string;
  private readonly server: WebSocketServerLike;
  private readonly ownsServer: boolean;
  private closed = false;
  private readonly sockets: Map<string, SignalingSocket> = new Map();

  constructor(options: SignalingServerOptions, existing?: WebSocketServerLike) {
    this.attached = existing != null;
    this.ownsServer = existing == null;
    this.port = options.port;
    this.path = options.path || existing?.options.path || "/ws";
    this.server = existing ?? new WebSocketServer({
      port: options.port || 3000,
      host: options.host || "0.0.0.0",
      path: this.path,
    });
    // 复用已有实例时，以其实际 path 为准（dweb 已在 /ws 挂载）
    if (existing?.options.path) {
      this.path = existing.options.path;
    }
  }

  onConnection(listener: (socket: SignalingSocket) => void): void {
    this.server.on("connection", (socket) => {
      if (this.closed) return;
      const signalingSocket = asSignalingSocket(
        socket as unknown as SignalingSocket,
      );
      this.sockets.set(signalingSocket.id, signalingSocket);
      socket.on("disconnect", () => {
        this.sockets.delete(signalingSocket.id);
      });
      listener(signalingSocket);
    });
  }

  async listen(): Promise<void> {
    if (this.attached) {
      await this.server.prepare();
      return;
    }
    const listen = this.server.listen;
    if (typeof listen !== "function") {
      throw new Error(
        "SignalingServer: standalone websocket transport requires listen()",
      );
    }
    await listen.call(this.server, this.server.options.host, this.port);
  }

  async close(): Promise<void> {
    this.closed = true;
    this.sockets.clear();
    // 挂载到共享 Server 时不得关闭它（dweb /ws 还要给其它业务用）
    if (!this.ownsServer) return;
    await this.server.close();
  }

  getSocket(socketId: string): SignalingSocket | undefined {
    const cached = this.sockets.get(socketId);
    if (cached) return cached;
    const sockets = this.server.of("/").getSockets();
    const list = Array.isArray(sockets)
      ? sockets
      : Array.from(sockets.values());
    const found = list.find((socket: { id: string }) => socket.id === socketId);
    return found
      ? asSignalingSocket(found as unknown as SignalingSocket)
      : undefined;
  }

  handleUpgrade(request: Request): Response {
    return this.server.handleUpgrade(request);
  }

  async prepare(): Promise<void> {
    await this.server.prepare();
  }

  getPort(): number {
    return this.server.getPort();
  }

  getWebSocketServer(): WebSocketServerLike {
    return this.server;
  }
}

/**
 * 根据选项创建信令传输。
 * 默认 socket.io；提供 websocketServer / 容器中的 websocketServer 时使用 websocket。
 */
export function createSignalingTransport(
  options: SignalingServerOptions = {},
): SignalingTransport {
  const type = resolveTransportType(options);
  if (type === "websocket") {
    return new WebSocketSignalingTransport(
      options,
      resolveWebSocketServer(options),
    );
  }
  if (options.websocketServer) {
    throw new Error(
      'SignalingServer: websocketServer is only valid when transport is "websocket"',
    );
  }
  return new SocketIOSignalingTransport(options);
}

/**
 * @module @dreamer/webrtc/client/transport
 *
 * @fileoverview 客户端信令传输：Socket.IO（默认）与 @dreamer/websocket。
 */

import { Client as SocketIOClient } from "@dreamer/socket-io/client";
import { Client as WebSocketClient } from "@dreamer/websocket/client";
import type { SignalingTransportType } from "../types.ts";

/**
 * 客户端信令传输，统一 connect / disconnect / on / emit。
 * WebSocket 客户端的 "open"/"close" 会映射为 "connect"/"disconnect"。
 */
export interface SignalingClient {
  on(event: string, listener: (data?: unknown) => void): void;
  emit(event: string, data?: unknown): void;
  connect(): void | Promise<void>;
  disconnect(): void;
}

export interface CreateSignalingClientOptions {
  transport?: SignalingTransportType;
  signalingUrl: string;
  /** websocket 传输的路径，默认 "/ws"；若 signalingUrl 已含路径则优先生效 */
  path?: string;
  autoReconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

/**
 * 将 HTTP(S) 信令地址转为 WebSocket URL，并在无路径时补上默认 /ws。
 *
 * @example
 * ```ts
 * resolveWebSocketSignalingUrl("http://127.0.0.1:8014")
 * // -> "ws://127.0.0.1:8014/ws"
 * resolveWebSocketSignalingUrl("https://example.com/ws")
 * // -> "wss://example.com/ws"
 * ```
 */
export function resolveWebSocketSignalingUrl(
  signalingUrl: string,
  path: string = "/ws",
): string {
  const trimmed = signalingUrl.trim();
  let raw = trimmed;
  if (raw.startsWith("http://")) {
    raw = "ws://" + raw.slice("http://".length);
  } else if (raw.startsWith("https://")) {
    raw = "wss://" + raw.slice("https://".length);
  } else if (!raw.startsWith("ws://") && !raw.startsWith("wss://")) {
    raw = `ws://${raw}`;
  }

  const url = new URL(raw);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (url.pathname === "/" || url.pathname === "") {
    url.pathname = normalizedPath;
  }
  return url.toString();
}

function mapClientEvent(event: string): string {
  if (event === "connect") return "open";
  if (event === "disconnect") return "close";
  return event;
}

/**
 * 延迟创建 @dreamer/websocket Client：其构造函数会立刻 connect()，
 * 须等 RTCClient 按 autoConnect 决定后再实例化，以免 autoConnect: false 时抢连。
 */
class WebSocketSignalingClient implements SignalingClient {
  private client?: WebSocketClient;
  private readonly pending: Array<
    [string, (data?: unknown) => void]
  > = [];
  private readonly url: string;
  private readonly autoReconnect: boolean;
  private readonly reconnectInterval: number;
  private readonly maxReconnectAttempts: number;

  constructor(options: CreateSignalingClientOptions) {
    this.url = resolveWebSocketSignalingUrl(
      options.signalingUrl,
      options.path || "/ws",
    );
    this.autoReconnect = options.autoReconnect !== false;
    this.reconnectInterval = options.reconnectInterval || 1000;
    this.maxReconnectAttempts = options.maxReconnectAttempts ?? 5;
  }

  on(event: string, listener: (data?: unknown) => void): void {
    const mapped = mapClientEvent(event);
    this.pending.push([mapped, listener]);
    this.client?.on(mapped, listener);
    if (mapped === "open" && this.client?.connected) {
      queueMicrotask(() => listener());
    }
  }

  emit(event: string, data?: unknown): void {
    if (!this.client) return;
    this.client.emit(event, data);
  }

  connect(): void {
    if (!this.client) {
      this.client = new WebSocketClient({
        url: this.url,
        autoReconnect: this.autoReconnect,
        reconnectInterval: this.reconnectInterval,
        maxReconnectAttempts: this.maxReconnectAttempts,
      });
      for (const [event, listener] of this.pending) {
        this.client.on(event, listener);
      }
      if (this.client.connected) {
        for (const [event, listener] of this.pending) {
          if (event === "open") {
            queueMicrotask(() => listener());
          }
        }
      }
      return;
    }
    this.client.connect();
  }

  disconnect(): void {
    this.client?.disconnect();
  }
}

class SocketIOSignalingClient implements SignalingClient {
  private readonly client: SocketIOClient;

  constructor(options: CreateSignalingClientOptions) {
    this.client = new SocketIOClient({
      url: options.signalingUrl,
      autoConnect: false,
      autoReconnect: options.autoReconnect,
      reconnectionDelay: options.reconnectInterval,
      reconnectionDelayMax: (options.reconnectInterval || 1000) * 5,
      reconnectionAttempts: options.maxReconnectAttempts,
    });
  }

  on(event: string, listener: (data?: unknown) => void): void {
    this.client.on(event, listener);
  }

  emit(event: string, data?: unknown): void {
    this.client.emit(event, data);
  }

  connect(): void | Promise<void> {
    return this.client.connect();
  }

  disconnect(): void {
    this.client.disconnect();
  }
}

/**
 * 按 transport 创建客户端信令连接。默认 socket.io。
 */
export function createSignalingClient(
  options: CreateSignalingClientOptions,
): SignalingClient {
  const transport = options.transport ?? "socket.io";
  if (transport === "websocket") {
    return new WebSocketSignalingClient(options);
  }
  return new SocketIOSignalingClient(options);
}

/**
 * @module @dreamer/webrtc/server
 *
 * @fileoverview WebRTC 信令服务器模块
 * 提供基于 WebSocket 的信令服务器，用于 WebRTC 连接建立和协商
 */

export * from "./server.ts";
export * from "../types.ts";
export {
  createSignalingTransport,
  DWEB_WEBSOCKET_SERVER_KEY,
} from "./transport.ts";
export type { SignalingSocket, SignalingTransport } from "./transport.ts";

/**
 * @module @dreamer/webrtc/client
 *
 * @fileoverview WebRTC 客户端模块
 * 提供浏览器端的 WebRTC 客户端功能。信令默认 Socket.IO，也可选 transport: "websocket" 连接同一 /ws。
 */

export * from "../types.ts";
export * from "./client.ts";
export * from "./sfu-adapter.ts";
export {
  createSignalingClient,
  resolveWebSocketSignalingUrl,
} from "./transport.ts";
export type {
  CreateSignalingClientOptions,
  SignalingClient,
} from "./transport.ts";

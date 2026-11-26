# Changelog

All notable changes to @dreamer/webrtc are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

Package version remains 1.1.0. 1.2.0 is reserved for a later confirmed release;
this change does not retag or publish to JSR.

### Added

- **WebSocket signaling transport**: `SignalingServer` and `RTCClient` accept
  `transport: "websocket" | "socket.io"`. Default remains `"socket.io"` so
  existing callers keep working.
- WebSocket transport uses the existing `@dreamer/websocket` package and can
  attach to dweb's `/ws`: pass `websocketServer` (for example
  `getWebSocketServer(container)`) or container key `"websocketServer"`. In
  attach mode `listen()` does not bind another port, and `close()` does not shut
  down the shared server.
- Clients connect to the same path with `transport: "websocket"` and optional
  `path: "/ws"`.

### Documentation

- README (en + zh-CN), examples, JSDoc, and test reports updated for the
  WebSocket transport, dweb `/ws` attach rules, default `/socket.io/` vs `/ws`
  paths, and unchanged exports.

---

## [1.1.0] - 2026-07-23

### Added

- **Node.js 22+ compatibility**: The server-side package (SignalingServer,
  WebRTCManager, RTCClient) now runs on Node.js 22+. Source uses no `Deno.*`
  APIs and no `IS_NODE` branches — all runtime differences are abstracted via
  `@dreamer/runtime-adapter`. The client subpath (`@dreamer/webrtc/client`)
  remains browser-only.

### Changed

- Bumped `@dreamer/runtime-adapter` to ^1.2.2 (IS_NODE support, serve() returns
  Promise on Node).
- Bumped `@dreamer/socket-io` to ^1.2.0 — critical: socket-io 1.2.0 lazy-loads
  mongodb in `connect()`, fixing Bun's
  `NotImplementedError: node:v8
  isBuildingSnapshot` (bson CJS module) when
  `import { Server }` was used in `src/server/server.ts`.
- Bumped `@dreamer/service` to ^1.1.0, `@dreamer/i18n` to ^1.1.2,
  `@dreamer/logger` to ^1.1.0, `@dreamer/test` to ^1.2.3.
- `deno.json` `compilerOptions.lib` now includes `deno.ns` + `esnext` (prevents
  `nodeModulesDir: "auto"` loading `@types/node` and overriding `ImportMeta`).

### Infrastructure

- 9-job CI matrix: 3 Deno v2.9 + 3 Bun + 3 Node 22 (Linux/macOS/Windows), no
  Chromium, no Playwright, no external services.
- `tsconfig.json` (Bundler mode for tsx/Node).
- `test-node.mjs` — Node test runner running in the main process (no `--test`
  flag → no fork/IPC, avoiding stdout pollution from logger output).
- `--minimum-dependency-age=0` for JSR dependency resolution.
- Browser test (`tests/browser-playwright.test.ts`, needs Playwright) excluded
  from CI; CI runs 10 unit/integration files only.
- `package.json` `engines.node >= 22`, `test:node` script; `.npmrc` @jsr
  registry.
- `tests/test-utils.ts`: `getAvailablePortAsync` now `await serve(...)` — on
  Node, `serve()` returns `Promise<ServeHandle>` (async port binding); without
  `await`, `handle.shutdown()` fails with "handle.shutdown is not a function".

---

## [1.0.0] - 2026-02-20

### Added

- **Initial release**: First stable release of @dreamer/webrtc with a stable
  public API.

- **Signaling server** (`jsr:@dreamer/webrtc/server`):
  - Socket.IO-based signaling server for WebRTC connection setup and
    negotiation.
  - Configurable port, host, path, CORS, and Socket.IO options.
  - Room management: create/delete rooms, join/leave, list rooms and users.
  - STUN/TURN server configuration support (ICEServer list).
  - Forwarding of signaling messages between peers in the same room.
  - Server lifecycle: `listen()`, `close()`, and event handling.
  - Methods: `getRoom()`, `getUser()`, `getAllRooms()`, `getRoomUsers()` for
    room and user inspection.

- **WebRTC client** (`jsr:@dreamer/webrtc/client`):
  - `RTCClient` class for browser-based WebRTC connections.
  - Connection to signaling server with configurable URL and auto-connect.
  - Room operations: `joinRoom(roomId, userId?, multiPeer?)`, `leaveRoom()`.
  - Media: `getUserMedia()`, `getDisplayMedia()`, local/remote stream access via
    `getLocalStream()`, `getRemoteStream()`.
  - Data channel: `createDataChannel(label, options?)` for text and binary data.
  - Connection pool: configurable pool size for RTCPeerConnection instances.
  - Quality adaptation: automatic media quality adjustment (low/medium/high)
    based on network conditions.
  - Network quality: `getNetworkStats()` for bandwidth, packet loss, RTT, and
    quality level.
  - Auto-reconnect: configurable `reconnect`, `reconnectInterval`, and
    `maxReconnectAttempts`.
  - Events: `connection-state-change`, `ice-connection-state-change`, `stream`,
    `data-channel`, `error`; multi-room payloads include `userId` where
    applicable.
  - Stats: `getStats()`, `resetStats()` for messages sent/received, errors,
    reconnections.
  - Graceful behavior when `RTCPeerConnection` is unavailable (e.g. Node/Bun
    non-browser): `connect()` sets state to `failed` and does not open
    signaling.

- **Architecture modes**:
  - **Mesh**: Peer-to-peer connections for small rooms (default &lt; 10
    participants).
  - **SFU**: Server relay for large rooms (configurable threshold, default 10).
  - **Auto**: Automatically switch between Mesh and SFU based on room size.
  - Configurable mode and threshold on client and server.

- **WebRTCManager and service integration**:
  - `WebRTCManager` for managing multiple signaling server configurations.
  - `createWebRTCManager(options?)` factory for dependency injection.
  - Integration with `@dreamer/service` `ServiceContainer`: register and resolve
    WebRTCManager by name.
  - WebRTCManager API: `registerServer()`, `getServer()`, `hasServer()`,
    `removeServer()`, `getServerNames()`, `close()`, `getName()`,
    `setContainer()`, `getContainer()`, `fromContainer()`.

- **Internationalization (i18n)**:
  - Server-side messages (e.g. signaling server config not found) in **en-US**
    and **zh-CN** via `@dreamer/i18n`.
  - Locale detection from `LANGUAGE`, `LC_ALL`, `LANG` environment variables.
  - Exports from `./i18n.ts`: `$tr`, `setWebrtcLocale`, `detectLocale`.
  - Client module remains untranslated (browser-only).

- **Package exports**:
  - Main: `jsr:@dreamer/webrtc` (re-exports and shared types).
  - Client: `jsr:@dreamer/webrtc/client` (RTCClient and client types).
  - Server: `jsr:@dreamer/webrtc/server` (SignalingServer, WebRTCManager,
    createWebRTCManager, server types).

- **Dependencies**:
  - `@dreamer/socket-io` for signaling transport.
  - `@dreamer/runtime-adapter` for Deno/Bun compatibility.
  - `@dreamer/service` for optional service container integration.
  - `@dreamer/i18n` for server-side i18n.
  - `@dreamer/logger` for logging.

### Compatibility

- **Deno** 2.6+
- **Bun** 1.3.5+
- **Browsers**: Modern browsers with WebRTC support (Chrome, Firefox, Safari,
  Edge) for the client module; server runs on Deno or Bun.

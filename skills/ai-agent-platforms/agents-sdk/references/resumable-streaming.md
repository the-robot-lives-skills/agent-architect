# Resumable Streaming

Fetch https://developers.cloudflare.com/agents/communication-channels/chat/chat-agents/ for complete documentation. (Resumable streaming is documented under the chat-agents page — there is no standalone page.)

Enabled by default in `@cloudflare/ai-chat`. When a stream is active, all chunks are buffered to SQLite as they are generated. If the client disconnects, the server keeps streaming and buffering; on reconnect the client receives all buffered chunks, then live streaming continues.

## How It Works

WebSocket protocol messages (handled automatically by `useAgentChat`):

| Message | Direction | Purpose |
|---------|-----------|---------|
| `CF_AGENT_STREAM_RESUMING` | server → client | Server has a resumable stream |
| `CF_AGENT_STREAM_RESUME_REQUEST` | client → server | Client asks to resume |
| `CF_AGENT_STREAM_RESUME_ACK` | server → client | Server replays buffer from cursor |
| `CF_AGENT_STREAM_RESUME_NONE` | server → client | No resumable stream exists |

## Options

```tsx
const { messages, stop } = useAgentChat({ agent }); // resume: true by default
```

- **`resume`** (default `true`) — disable with `resume: false`
- **`cancelOnClientAbort`** (default `false`) — when `true`, a generic browser abort/cleanup cancels the server turn; when `false`, the server turn keeps running and its output is buffered. An explicit `stop()` always cancels server work regardless.

```tsx
const { messages } = useAgentChat({ agent, resume: false });
```

## What Resume Does NOT Cover

Resume is **client reconnect recovery only**. If the Worker process or Durable Object is evicted mid-model-call, the stream is gone. That case is handled by the `chatRecovery` / `onChatRecovery` system using `runFiber()` — see [durable-execution.md](durable-execution.md).

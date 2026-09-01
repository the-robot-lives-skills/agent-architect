# Client Tools

Fetch https://developers.cloudflare.com/agents/harnesses/think/client-tools/ for complete documentation. (Documented under the Think harness.)

Client-side tools execute in the browser while the schema is registered with the server — used for things only the user's device knows: clipboard, timezone, geolocation, local files.

## Declaring Client-Executed Tools

In `useAgentChat`, a tool with an `execute` function is registered with the server as a client-executed tool; the execution stays in the browser:

```tsx
const { messages, sendMessage } = useAgentChat({
  agent,
  tools: {
    getUserTimezone: {
      description: "Get the user's timezone from their browser",
      parameters: {},
      execute: async () => Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  }
});
```

Server-side tools simply omit `execute`.

## `onToolCall` — Server-Declared Tools, Manual Execution

Preferred for most apps: declare tools server-side, handle browser execution via `onToolCall`. This is also where approval gates go:

```tsx
useAgentChat({
  agent,
  onToolCall: async ({ toolCall, addToolOutput }) => {
    if (toolCall.toolName === "read") {
      const result = await readFromBrowser(toolCall.input);
      addToolOutput({ toolCallId: toolCall.toolCallId, output: result });
    }
  }
});
```

## Auto-Continuation

After a client tool result, the agent continues the conversation without a new user message (always-on in Think — there is no `autoContinueAfterToolResult` option). The continuation turn has `continuation: true` in its `TurnContext`, usable in `beforeTurn` to adjust model/tool selection. With multiple concurrent client tool calls, the agent waits for **all** results before one continuation turn.

## RPC Path (`chat()`)

For sub-agent delegation without a WebSocket, pass per-turn client tools to `chat()`:

```typescript
await child.chat(message, callback, {
  clientTools: [
    { name: "get_user_timezone", description: "...", parameters: { type: "object" } }
  ],
  onClientToolCall: async ({ toolName, input }) => runClientTool(toolName, input)
});
```

`clientTools` are per-turn only (never persisted); `onClientToolCall` must return JSON-serializable output.

Note: the WebSocket approval flow (`needsApproval`) does not apply on the RPC `chat()` path.

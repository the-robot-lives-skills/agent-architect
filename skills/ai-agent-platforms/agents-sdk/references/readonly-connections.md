# Readonly Connections

Fetch https://developers.cloudflare.com/agents/runtime/communication/readonly-connections/ for complete documentation.

Let some connections receive state updates without being able to modify Agent state — viewers, guests, read-only dashboards.

## `shouldConnectionBeReadonly`

Override this hook to evaluate each connection at connect time (default: `false` — all connections writable). It runs before the initial state is sent, so the connection is readonly from the first message:

```typescript
export class MyAgent extends Agent<Env> {
  override shouldConnectionBeReadonly(connection: Connection, ctx: ConnectionContext) {
    const url = new URL(ctx.request.url);
    return url.searchParams.get("role") === "viewer";
  }
}
```

## Dynamic Control

```typescript
this.setConnectionReadonly(connection, true);   // lock (readonly defaults to true)
this.setConnectionReadonly(connection, false);  // unlock

this.isConnectionReadonly(connection);          // check current status
```

## What Readonly Blocks

| Action | Allowed? |
|--------|----------|
| Receive state broadcasts | Yes |
| Call `@callable()` methods that don't write state | Yes |
| Call `@callable()` methods that call `this.setState()` | No |
| Send state updates via client-side `setState()` | No |

Enforcement happens inside `this.setState()` itself — the framework throws `Error("Connection is readonly")`.

## Client Error Paths

- **Client-side `setState()`** — server sends a `cf_agent_state_error` message; handle via `onStateUpdateError` on `useAgent` / `AgentClient` options.
- **`@callable()`** — the RPC call rejects; handle with `try`/`catch` around `agent.call()`.

```tsx
const agent = useAgent({
  agent: "MyAgent",
  name: "instance",
  onStateUpdateError: (error) => setError(error)
});
```

## Caveat: Side Effects

The readonly check happens inside `this.setState()`, not at the callable's start — side effects before the state write still execute. Put `setState()` first in callables so blocked connections throw immediately.

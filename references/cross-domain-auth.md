# Cross-Domain Authentication

Fetch https://developers.cloudflare.com/agents/runtime/operations/cross-domain-authentication/ for complete documentation.

Authenticating WebSocket connections to an agent hosted on a different domain (e.g. app on `app.example.com`, agent on `my-agent.example.workers.dev`). WebSockets are not HTTP: you **cannot** send custom headers or `Authorization: Bearer` during the upgrade. Instead, put a signed, short-lived token in the connection URL as query parameters — never raw secrets.

## Client — `useAgent` with `host` + `query`

```tsx
const agent = useAgent({
  agent: "my-agent",
  host: "https://my-agent.example.workers.dev",
  query: async () => ({
    token: await getAuthToken(),      // fresh short-lived JWT
    userId: (await getCurrentUser()).id
  })
});
```

- `query` may be a plain object or an **async function** — the function is resolved before connecting and re-evaluated on reconnect (fresh tokens each time).
- Async `query` requires wrapping the consumer in `<Suspense>` with a fallback UI.

## Server — Verify in `onConnect`

```typescript
export class SecureAgent extends Agent<Env> {
  override onConnect(connection: Connection, ctx: ConnectionContext) {
    const url = new URL(ctx.request.url);
    const token = url.searchParams.get("token");
    const userId = url.searchParams.get("userId");

    if (!token || !this.verifyToken(token, userId)) {
      connection.close(4001, "Unauthorized");
      return;
    }
    connection.setState({ userId, authenticated: true });
  }

  private verifyToken(token: string, userId: string) {
    // e.g. verify JWT signature with this.env.JWT_SECRET,
    // payload.sub === userId, payload.exp > Date.now() / 1000
  }
}
```

## Rules

- Always validate in `onConnect` — every connection, every reconnect — not just once.
- Gate message handling on `connection.state?.authenticated` in `onMessage`.
- Use JWTs or signed tokens with short expiration; never place raw secrets in URLs.

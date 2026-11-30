# pubsub-monitor

Per-member inbound pubsub watcher for Claude Code agents on the tobor npl-mcp platform ("tobor.locker"): follow roster channels with PubSub_Follow, arm the scripts/watch.sh Monitor loop plus a background Notifications_Poll long-poll, drain channels with PubSub_FetchAll → seq-deduped action → PubSub_Ack, and answer Notify pings with pong_to.

## Install

**1. Clone — the repo root IS the skill directory, so this works directly:**

```bash
git clone https://github.com/the-robot-lives-skills/pubsub-monitor ~/.claude/skills/pubsub-monitor
```

**2. Copy:** copy this directory's contents into `~/.claude/skills/pubsub-monitor/`.

**3. Plugin / marketplace:** aggregation of the `the-robot-lives-skills` organization
into a plugin/marketplace package is planned — no date promised.

---

*Mirror of a subtree in the-robot-lives/skills — development happens upstream; PRs here are absorbed via subtree pull.*

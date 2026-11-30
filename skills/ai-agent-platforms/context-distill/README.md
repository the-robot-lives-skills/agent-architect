# context-distill

Turn an assigned ticket into a ≤60-line role-tailored context brief BEFORE execution: the assignee spawns a haiku contextualizer subagent that reads the ticket, its AC doc, the parent big-picture, linked-doc summaries, and team_member memory, then posts the brief as a Ticket_Comment — a durable cold-resume artifact the executor works from instead of raw docs.

## Install

**1. Clone — the repo root IS the skill directory, so this works directly:**

```bash
git clone https://github.com/the-robot-lives-skills/context-distill ~/.claude/skills/context-distill
```

**2. Copy:** copy this directory's contents into `~/.claude/skills/context-distill/`.

**3. Plugin / marketplace:** aggregation of the `the-robot-lives-skills` organization
into a plugin/marketplace package is planned — no date promised.

---

*Mirror of a subtree in the-robot-lives/skills — development happens upstream; PRs here are absorbed via subtree pull.*

# FR-24 — the 0.2.0 auth channel: tokens cannot be scoped, cannot be minted unattended, are not audited, and one is painted into the page

**Status:** OPEN (2026-12-17) — filed from `provident-electron@0.2.0` (registry `gitHead` = tree `6af5c5a`, tree **0.2.0**)
**Priority:** **P1 for P2 (unattended minting)** and **P1 for P4 (token in the DOM)**; P2 for scoping/expiry/audit.
**Consumer evidence:** the review of 0.2.0 against a nine-module MCP-driven app; consumer obligations C1–C6 in `FOUNDATION-UPDATE.md`'s adoption note.
**Blocks:** our Unit c (per-agent tokens instead of the flat grant) and any scoped/unattended agent credential.

---

## P2 (P1) — a per-agent token cannot be created without an admin RENDERER session, and dies at restart

`issueAgentToken` requires an admin **session** (`service.ts:351-353`) reached only over `IPC_AUTH_AGENT_ISSUE` (`main.ts:1339`); tokens live in an in-memory `Map` (`service.ts:108`) — *"Tokens are in memory; a restart revokes them"* — with no expiry field (`shared/auth.ts:293-302`). Consequence: **no unattended consumer can use the documented per-user credential.** A battery that spawns its own app cannot mint one, and a token it minted would not survive the spawn. The only usable unattended credential is the **shared** security token, which is admin.
**Ask:** a seedable token (a CLI/flag/env, or a `users.json`/settings field written before boot), and a persisted issuance record so a restart does not silently revoke the operator's automation.

## P1 (P2) — a token carries ROLES, never a subset of tools or data

`roles: [...sessionRoles]` (`service.ts:360`) — an admin-issued token is `['guest','user','admin',…]`, identical authority to stdio over `dispatch`, `data.*`, `code.*`, `module.install`. The only granularity is the **app-wide** `enabled` group set (`security.ts:238-240`), which is global.
**Ask:** an optional token scope (`groups`/`tools`/`resources` allow-list) so "read + dispatch but not `code`" is expressible. For an agent-driven app, `code` is the difference between "may look" and "may execute".

## P3 (P2) — issuance and revocation are unaudited

`issueAgentToken`/`revokeAgentToken`/`setProviderSecret` write no log line, emit no `auth.changed`, append nothing to the broker journal (`service.ts:318-376`). The only record is the in-memory map, erased on restart — "who minted an admin bearer, when, for what" is unanswerable after the fact.
**Ask:** an audit row per issue/revoke/secret-write (the journal is the obvious home), carrying the issuing session, the label and the timestamp.

## P4 (P1) — the issued bearer is painted into the page DOM, and `code` can read it

`out.textContent = answer.issued.token` (`renderer/auth-admin.ts:53-61`). The admin panel is graph-isolated, not DOM-isolated: any handler body running in the page — and an agent holding the `code` group can author one — reads `#auth-admin-token-out`.
**Ask:** never render a bearer after the moment of issue (write-to-clipboard-once, or a download), or render it inside a shadow root the app graph cannot query. As shipped, `code` + one open admin panel = the operator's next token.

## P5 (P2) — stdio is admin unconditionally, contradicting the plan

`mcp-server.ts:1061` sets `stdioRoles = ADMIN_ROLES` with no session check and no override (`main.ts` passes neither), while `auth-channel-plan.md:90` says *"stdio inherits the operator's local session"*. In enforced mode with a logged-out operator, any local process that spawns the app on that profile is admin, and nothing prevents a second instance beside the operator's window.
**Ask:** either make stdio honour the session (as documented) or state plainly that the guest gate defends against remote/browser origins and **not** a local process.

## P10 (minor) — a bad bearer is not rejected loudly

An unrecognised token returns `null` from `httpAgentRoles` and falls through to the shared-token check; with `token:null` the request is then answered **200 as guest** with a near-empty tool set (`main.ts:1116-1121`). A typo'd credential looks like a broken app. The scheme match is also case-sensitive (`'Bearer '` only).
**Ask:** answer 401 with a named reason for a presented-but-unknown bearer.

## Consumer obligations we are taking (not asks)

- **C1:** our nine modules declare no `capabilities.auth`, so **a guest HTTP caller can invoke every module tool** — `delete_document`, `import_markdown`, `cascade_commit`. The release supplies the mechanism, not the default; we will gate the mutating tools.
- **C2/C3/C6:** never ship `--remote-debugging-port` outside batteries (CDP sees the admin panel); treat `code` as the operator's session; `provident-security.json` is imported **once**, so a token must be seeded at profile creation, never added to a standing profile.

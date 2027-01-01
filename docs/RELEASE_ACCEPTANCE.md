# Public 2.0 release candidate — acceptance boundaries

Public base: GitHub wake0506/Dots-Agent-Workspace commit 42971cb889ccecf75a54acc0fd4c41dcfff17c7d. Intended full release tag: v2.0.0 **only after required gates pass**. This source candidate is not evidence of a remotely published or fully live release. No private deployment, health/chat history, authentication files, original copyrighted private scene, or account quota is included.

Independent gate mapping (before any real Windows/account acceptance):

| Gate | Evidence / current limit |
|---|---|
| Fresh local task/chat/report/health empty, no original personal material | Public regression and freshly initialized synthetic local configuration/SQLite; active owner-only health API and separate grant, no imported personal data or asset. |
| No WebGL/offline workbench | Actual public viewer no-WebGL2 fixture, Chat-first zero 3D preload, verified classic data and new responsive lite renders, isolated actual browser HQ interaction and optional neutral; no hardware rendering guarantee. |
| Fresh Windows x64, Unicode+space folder, no separately installed Node | Official checked Electron PE/packaged self-test entry; Earlier candidate initialized a synthetic SQLite schema but the complete Windows runtime self-test failed; a Node fetch/bridge mismatch was independently reproduced and corrected. **New exact Windows candidate must pass the full test**. |
| Real 1.2 old task/event/category/identity copy, idempotent schema, blocked old-running source, single workspace lock | SQLite integrity/backup, source SHA unchanged, seeded actual 1.2 schema and repeated startup, source port blocked refusal; legacy archive rows and schema retained exactly; owner-only health view works, while general task/search/model planes remain blocked; fixtures only. |
| Official OAuth state/nonce/issuer/audience, wrong account, decline, rotation/logout | 37 independent connector fixture cases, including two actual local callback listeners, concurrent duplicate callback, timeout/late cancellation, account isolation and token rotation; see local/openai-connector.test.mjs. No real sign-in claimed. |
| Both release shapes genuine login/restart/available model/complete explicit text | **HOLD: user-authorized official login and actual provider response needed.** No hidden allocation or automatic provider request. |
| Provider errors, partial/unknown, repeated request | Fixture 401/403/429/503/failed/partial/unknown and exact durable request deduplication; do not infer unsupported provider behavior. |
| Zero boot/idle/poll/scene inference; no hidden data | Connector fixture startup/refresh has no inference; separate chat sends only the explicitly entered text, scoped session + profile-specific usage acknowledgment. |
| Real Dot pairing, designated harmless task, correct receipt and repeat/revoke | Actual HTTP/MCP loopback challenge, subprocess CLI, rejected browser-shaped requests, owner/bridge separation and dual-store revocation; synthetic ordinary taskless Chat, native request queue/current-epoch authorization, multi-role one-use intent and observed receipt, actual local aggregate projection, explicit task continuation/promotion, restart/lease HOLD, exact review/receipt deduplication and hostile scope tests. **Real authorized external Dot actor and user-designated task not established.** |
| Disconnected state is not work | Pairing shows verified local bridge only, stale/revoked/unsupported truthfully; no remote wake or native identity. |
| No implicit personal archive/history/scene context | Only current user-entered text to official provider; app-specific direct text and task-event store separate. |
| Scene data-only/no arbitrary script, unauthorized origin/loopback and altered credentials fail | Exact shipped viewer pin+integrity and correctly hashed hostile JS rejection; session/Origin, separate owner MCP versus narrow bridge. |
| Privacy, licenses, hashes, package contents | Exact tracked public source, official Electron ZIP/PE/version, classical prior-public data pins and LDraw attribution/scope notices; independent privacy and rights review required on final archive. |
| Actual final binary startup, controls, close, upgrade/rollback on device | **HOLD: native window interaction, GPU and real device lifecycle must be measured.** No source/mock proof substituted. |

P0 safeguards: local one-time session; fixed trusted viewer/data-only scene; local OS-protected credentials never delivered to UI/logs/release; distinct revocable narrow bridge; no generic external URL/proxy; durable request identity and unknown-state recovery; copy-only local migration and single-workspace lease; explicit public-only packaging and license retention; truthful local/authorized/unknown/stale status; actual granted usage scope and user-confirmed plan intro, no automatic inference or assumed subscription eligibility.

Windows runtime is the official Electron 45.8.3 release, Node.js 24.24.0, Chromium 156.0.8078.159, official Windows-x64 ZIP SHA-256 ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600; the repackaging is not signed by the project author. Sources are separate ordinary files in resources/app (not asar or obfuscated); protection derives from the scoped local server and sandboxed isolated renderer, not a claim of binary tamper-proofing. No Electron fuse change claimed. Public source mode requires Node >=22.16.

Official references:
- https://releases.electronjs.org/release/v45.8.3
- https://github.com/electron/electron/releases/tag/v45.8.3
- https://www.electronjs.org/docs/latest/tutorial/security
- https://www.electronjs.org/docs/latest/tutorial/window-customization
- https://nodejs.org/api/sqlite.html#sqlitebackup-sourcedb-path-options
- https://developers.openai.com/siwc/token-sharing-open-source/sign-in
- https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations

Run npm test, then use the actual Windows packaged --self-test to check embedded Node, synthetic SQLite, authenticated loopback, protected OS credential round trip, separate narrow bridge, browser denial and one-time replay, route-specific service HMAC proof before credentials or approved payloads, empty owner archive, one-use scoped health grant, empty TVA and unavailable model catalog until reported, and bundled classic data (optional neutral separately). Fixed-stage diagnostics identify startup/service/HTTP/credential/confirmation failures without printing paths or secrets. An earlier candidate was not accepted; the actual scoped native RPC repair is covered by a true HTTP/CLI regression and independent archive review, not by silently changing bridge permissions. The self-test makes no model calls and opens no real account workspace. Use independent real GUI acceptance and actual user-authorized login before declaring the complete release ready.

For actual native window testing, the explicit --synthetic-gui-test switch uses a random local port and separate temporary synthetic configuration and database, with no provider connector. It opens the genuine packaged Electron window and native interaction path without modifying the ordinary user workspace. It is a QA entry, not an account or real Dot proof.

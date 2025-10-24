# SHING HASIBU SHING — GLOBAL MULTIPLAYER APP SPECIFICATION (v1.0)

This file contains full implementation instructions for a coder-bot to autonomously build a real-time, cross-platform multiplayer game app named “Shing Hasibu Shing.”

## Overview
Goal: Create an online multiplayer game app enabling players around the world to connect and play Shing Hasibu Shing following the defined ruleset, backend architecture, APIs, and data models.

---
[Absolutely—here’s a **tight, unambiguous build spec** you can hand to a coder-bot. It defines the game, protocols, data models, APIs, and acceptance tests so the bot can implement the app end-to-end with minimal discretion.

---

# Product Objective (Do Not Deviate)

Build a **real-time, cross-platform multiplayer app** where players worldwide can discover tables, match with others, and play **Shing Hasabu Shing** using the rules below. The app must support Web, iOS, and Android from a single codebase, with one authoritative backend.

---

# Game Definition (Authoritative Ruleset v1.0)

## Core Terms

* **Round**: One cycle of ante → betting → (optional) call → reveal → payout.
* **Dealer**: Player who hosts the hidden card for the round (rotates clockwise).
* **Pot**: Chips contributed this round; resets each round.
* **Card Set**: 8 cards: `1x SHING`, `7x BLANK`.

## Setup

* Table size: `min=4`, `max=8`.
* Each player starts with **5 chips** per match (configurable at table creation; default 5).
* Dealer shuffles 8 cards server-side; server randomly selects 1 card into the **Bag** (hidden). The remaining cards are discarded.

## Round Flow (State Machine)

1. **ANTE**: All seated players auto-ante `1` chip to pot. If a player cannot ante → they are auto-eliminated from the match.
2. **BETTING**: Turns go clockwise from the player left of Dealer.

   * On your turn choose exactly one action:

     * `BET`: Add `1` chip to pot **and** publicly declare “I’m Shing” (asserts the hidden card is SHING).
     * `PASS`: Do nothing.
   * **Immediate Win Rule**: If a player **Bets** and no one **Calls** before the betting phase ends → that bettor **immediately wins the pot**; round ends; advance Dealer; start next round.
3. **CALL WINDOW**: Any **non-bettor** may **CALL** the most recent **BET** (only the latest active bet can be called). Call requires matching chips equal to the bettor’s last wager amount (here: `1`).
4. **SHOWDOWN** (triggered only if a Call occurred):

   * Server requests **simultaneous declarations** from **all players who placed a BET or CALL this round**:

     * Declare `SHING` or `NOT_SHING`.
   * Server reveals Bag:

     * If Bag is **SHING** → all players who declared **SHING** split the pot equally (rounding favoring earliest bettor by seat order for remainders).
     * If Bag is **BLANK** → all players who declared **NOT_SHING** split the pot equally (same tie-break).
   * All unmatched bet/call chips remain in pot and are included in the payout logic above (i.e., the pot is the sum of antes + bets + calls).
5. **ROTATE**: Dealer seat advances +1; start next round at **ANTE**.
6. **END OF MATCH**: Match ends when:

   * Only one player has chips remaining, **or**
   * A fixed number of rounds is reached (default `10`). Highest chips wins; ties resolve by most round wins, then earlier seat.

### Timeouts

* Action timeout: **20s** per turn; default to **PASS** if no input (or **FOLD** of call rights if in call window).
* Declaration timeout: **10s**; missing declaration defaults to **NOT_SHING**.

### Anti-Cheat Randomness

* Use **commit-reveal** each round:

  * Server generates `card = SHING|BLANK` and `nonce`.
  * Publish `hash = SHA256(card || nonce || roundId)`.
  * On reveal, publish `card` and `nonce`. Client verifies `hash`.

---

# Non-Functional Requirements (Strict)

* **Latency**: p95 end-to-end event delivery < **200ms** within region; < **450ms** cross-region.
* **Scale**: 25k concurrent tables, 150k concurrent players.
* **Uptime**: 99.9% monthly.
* **Security**: OAuth2.1 + short-lived JWT access tokens (15m) + refresh (7d). TLS 1.3 only.
* **Privacy**: No real-money gambling. Virtual chips only, no cash-out. COPPA-safe: min age 13; parental gate under 16 where required.
* **Data**: PII encrypted at rest (AES-256-GCM). Secrets via KMS. Audit logs immutable (WORM).

---

# Tech Stack (Mandatory Choices Unless Equivalent Is Justified)

* **Client**: Flutter (stable channel), null-safety on, target iOS/Android/Web. State: Riverpod. WebSocket via `web_socket_channel`. Localization via `flutter_localizations`.
* **Server**: TypeScript + NestJS. Real-time via native `ws`. REST via Nest controllers.
* **DB**: PostgreSQL 15 (RDS/Cloud SQL). **Redis** for pub/sub + matchmaking + ephemeral game state.
* **Infra**: Kubernetes (GKE/EKS), NGINX ingress, Horizontal Pod Autoscaler. CDN (CloudFront/Fastly) for static/web builds.
* **CI/CD**: GitHub Actions; trunk-based; blue-green deploys; feature flags via ConfigCat/Unleash.

---

# High-Level Architecture

* **Gateway Service**: Auth, rate-limit, WebSocket upgrade.
* **Matchmaking Service**: Regions → queues → assign table → emit seat tokens.
* **Game Orchestrator (Authoritative)**: Room lifecycle, round state machine, RNG commit-reveal, pot/accounting.
* **User Service**: Profiles, cosmetics, friends, presence.
* **Inventory/Chips Service**: Virtual chips ledger (no payments).
* **Telemetry**: OpenTelemetry traces; Prometheus metrics; Loki logs; Grafana dashboards; PagerDuty alerts.

---

# Data Model (PostgreSQL, snake_case)

```sql
CREATE TABLE app_user (
  id UUID PRIMARY KEY,
  handle TEXT UNIQUE NOT NULL CHECK (char_length(handle) BETWEEN 3 AND 16),
  country_code CHAR(2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE profile (
  user_id UUID PRIMARY KEY REFERENCES app_user(id) ON DELETE CASCADE,
  avatar_url TEXT,
  bio TEXT,
  language_code TEXT NOT NULL DEFAULT 'en'
);

CREATE TABLE chip_wallet (
  user_id UUID PRIMARY KEY REFERENCES app_user(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL CHECK (balance >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE match (
  id UUID PRIMARY KEY,
  region TEXT NOT NULL,
  ruleset_version TEXT NOT NULL,
  max_players SMALLINT NOT NULL CHECK (max_players BETWEEN 4 AND 8),
  round_limit SMALLINT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);

CREATE TABLE seat (
  match_id UUID REFERENCES match(id) ON DELETE CASCADE,
  seat_index SMALLINT NOT NULL,
  user_id UUID REFERENCES app_user(id),
  PRIMARY KEY (match_id, seat_index)
);

CREATE TABLE round (
  id UUID PRIMARY KEY,
  match_id UUID REFERENCES match(id) ON DELETE CASCADE,
  round_num SMALLINT NOT NULL,
  dealer_seat SMALLINT NOT NULL,
  commit_hash TEXT NOT NULL,
  reveal_card TEXT CHECK (reveal_card IN ('SHING','BLANK')),
  reveal_nonce TEXT,
  pot INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL, -- ANTE|BETTING|CALL_WINDOW|SHOWDOWN|ROTATE|END
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);

CREATE TABLE action_log (
  id BIGSERIAL PRIMARY KEY,
  round_id UUID REFERENCES round(id) ON DELETE CASCADE,
  user_id UUID REFERENCES app_user(id),
  action TEXT NOT NULL, -- ANTE|BET|PASS|CALL|DECLARE_SHING|DECLARE_NOT_SHING|TIMEOUT
  amount INTEGER NOT NULL DEFAULT 0,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

# Real-Time Protocol (WebSocket, JSON)

All messages are **server-timestamped**; clients must display latency estimates and resync deltas.

## Envelope

```json
{
  "t": 1730000000123,   // server milliseconds
  "op": "EVENT|REQ|ACK|ERR",
  "type": "string",
  "rid": "optional-request-id",
  "data": { }
}
```

## Auth

* Client opens WS → sends `REQ auth.login` with `{ jwt }`.
* Server responds `ACK auth.login` with `{ userId, region, presenceToken }`.
* Heartbeat every **10s** (`ping`/`pong`); disconnect after **30s** silence.

## Matchmaking

* `REQ mm.join` `{ region, tableSize }` → `ACK mm.join` `{ queueId }`
* `EVENT mm.seated` `{ matchId, seatIndex, tableToken, seats[] }`
* Client reconnect uses `REQ room.resume` `{ matchId, tableToken }`.

## Room/Gameplay Events

* `EVENT room.state` → full snapshot (idempotent).
* `REQ act.bet` `{ roundId }`
* `REQ act.pass` `{ roundId }`
* `REQ act.call` `{ roundId }`
* `REQ act.declare` `{ roundId, choice: "SHING"|"NOT_SHING" }`
* Server broadcasts:

  * `EVENT round.phase` `{ phase }`
  * `EVENT round.timer` `{ msRemaining }`
  * `EVENT round.commit` `{ hash }`
  * `EVENT round.reveal` `{ card, nonce }`
  * `EVENT pot.update` `{ pot }`
  * `EVENT chips.update` `{ userId, delta, balance }`
  * `EVENT seat.rotate` `{ dealerSeat }`
  * `EVENT room.end` `{ reason, winners[] }`

## Error Codes

* `ERR/400` invalid_action
* `ERR/401` auth_required
* `ERR/409` not_your_turn
* `ERR/410` round_closed
* `ERR/422` insufficient_chips
* `ERR/429` rate_limited
* `ERR/500` server_error

---

# REST API (for non-RT operations)

* `POST /v1/auth/refresh` → `{ accessJwt, refreshJwt }`
* `GET /v1/profile/me`
* `PATCH /v1/profile/me`
* `GET /v1/leaderboard/global?period=daily|weekly|all`
* `GET /v1/match/{id}/history` → paginated actions
* `POST /v1/bug-report`

All responses include `requestId`, `serverTime`.

---

# Client UX (Minimum)

* **Home**: Play (Quick Match), Create Table (public/private, table size, round limit), Friends.
* **Lobby**: Region auto-selected by RTT; allow override.
* **Table**: seats, dealer indicator, pot, per-player chip stacks, turn timer, action buttons, event log, ping ms.
* **Reconnect**: Seamless; resume from snapshot.
* **I18N**: en, es, pt-BR, hi, zh-Hans (ARB files). RTL safe.
* **Accessibility**: Large text mode; screen reader labels; no color-only cues.

---

# Deterministic Round Logic (Authoritative Pseudocode)

```ts
function runRound(ctx: RoundCtx) {
  state = 'ANTE'
  pot = anteAll(ctx) // auto-ante or eliminate if <1
  publishCommit(ctx) // hash only

  state = 'BETTING'
  lastBetBy = null
  for (turn of seatOrderFromLeftOfDealer(ctx)) {
    if (!turn.canAct) continue
    choice = await inputOrTimeout(turn, 20_000, default='PASS')
    if (choice == 'BET') { pot += 1; log('BET', turn); lastBetBy = turn; broadcastPot(pot) }
    if (choice == 'PASS') { log('PASS', turn) }
  }

  if (lastBetBy && !anyCallMade(ctx)) {
    payoutImmediate(ctx, winner=lastBetBy, pot)
    rotateDealer(ctx)
    return
  }

  state = 'CALL_WINDOW'
  caller = await waitForCallOrTimeout(ctx, 20_000) // default = none
  if (!caller) {
    // No call after last bet already handled by earlier branch
  } else {
    debit(caller, 1); pot += 1; log('CALL', caller); broadcastPot(pot)
  }

  state = 'SHOWDOWN'
  declarations = await collectDeclarations(ctx.participantsOfBetCall(), 10_000, default='NOT_SHING')
  reveal = revealCard(ctx) // send {card, nonce}
  winners = calcWinners(reveal.card, declarations)
  splitPot(ctx, winners, pot)
  rotateDealer(ctx)
}
```

---

# Matchmaking Rules

* Regions: `NA-W`, `NA-E`, `EU`, `APAC`, `SA`.
* Queue buckets by `tableSize` and **Elo-like casual rating** (for retention): ±200 band, widen by 50 every 5s.
* If queue > 15s, allow cross-region if measured RTT < 250ms.

---

# Security & Abuse Controls

* WS **IP + user rate limits** (leaky bucket): 60 msgs/10s; burst 30.
* Action signature: each action includes client monotonic counter; server rejects duplicates/out-of-order.
* Spectator mode: **read-only**; never receives commit **reveal** until after payouts (to avoid ghosting).
* Chat filters, block/mute, report endpoint → mod queue.

---

# Telemetry (must implement)

* Metrics:

  * `rtt_ms_p50/p95`
  * `tables_active`, `players_online`
  * `match_duration_sec`
  * `disconnects_per_min`
  * `errors_by_code`
  * `cheat_hash_mismatch_count`
* Logs: Structured (JSON), correlation id = `requestId`.
* Traces: WS message flow spans (gateway → orchestrator).

---

# Testing & Acceptance (Coder-Bot Must Auto-Run)

## Unit

* RNG commit-reveal hash validity (1000 rounds).
* Pot splitting with remainders (round-robin seat order).
* Timeout defaults (betting → PASS; declare → NOT_SHING).
* Insufficient chips elimination.

## Integration (Simulated 8 players via headless clients)

1. **Immediate Win Case**: One BET, no CALL → bettor gets full pot.
2. **Called Showdown SHING**: Mixed declarations; verify only `SHING` decs paid when card=SHING.
3. **Called Showdown BLANK**: Verify only `NOT_SHING` decs paid when card=BLANK.
4. **Reconnect** mid-round → snapshot matches authoritative state within 1s.
5. **Commit Hash** verified by clients post-reveal.

## Load

* 150k concurrent players; p95 < 200ms intra-region.
* Spike test: +10k players in 60s; no data loss, backpressure OK.

## Security

* JWT tamper → 401.
* Action replays/out-of-order → 409.
* Region hopping → allowed only if new RTT < 250ms.

**Release Gate:** All the above must pass in CI. If any fail, block deployment.

---

# Build & Repo Structure

```
/repo
  /client_flutter
    /lib
      main.dart
      app.dart
      screens/
      widgets/
      services/ws_client.dart
      state/
      l10n/
    /test
  /server
    /src
      main.ts
      gateway/ (ws, auth, rate-limit)
      mm/      (matchmaking)
      game/    (state machine, commit-reveal)
      users/
      chips/
      telemetry/
    /test
  /infra
    k8s/ (deployment.yaml, hpa.yaml, ingress.yaml, configmap.yaml)
    grafana/ dashboards.json
  /.github/workflows/ci.yml
```

---

# Configuration (Environment)

* `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_ACCESS_TTL=15m`, `JWT_REFRESH_TTL=7d`
* `POSTGRES_URL`, `REDIS_URL`
* `WS_RATE_LIMIT=60/10s`
* `ROUND_LIMIT_DEFAULT=10`, `ACTION_TIMEOUT_MS=20000`, `DECLARE_TIMEOUT_MS=10000`

---

# Localization Keys (Sample)

```
table.bet=Bet (I’m Shing)
table.pass=Pass
table.call=Call
table.declareShing=Declare: SHING
table.declareNotShing=Declare: NOT SHING
table.yourTurn=Your turn
table.waiting=Waiting for other players…
```

---

# Hard Constraints for the Coder-Bot

1. Implement the **exact** rules and timeouts above; **no** extra game logic.
2. Use the schemas, endpoints, and event names as written.
3. Implement commit-reveal hashing and client verification.
4. Do not introduce any monetization, ads, or real-money flows.
5. All CI tests (unit/integration/load/security) must pass before build artifacts are produced.

---

If you want, I can generate:

* A **Postman collection** for REST + WS examples.
* A **Flutter starter project** and a **NestJS scaffolding** with the round state machine stubbed.
  Just say the word and I’ll drop the code scaffolds.
]

# Lab 2: Context Engineering — Reduce Noise

**Module:** 3 — Context Engineering
**Prerequisites:** `claude-code-labs/` with CLAUDE.md from Lab 1

---

## Objective

See how prompt precision affects Claude's ability to find bugs, and what happens to knowledge after compaction.

---

## Part A: Vague vs Precise Prompts

### Step 1: Open the project

```bash
cd claude-code-labs
claude
```

### Step 2: Vague prompt

```
Are there any bugs in this project?
```

Watch: Claude reads many files, takes a while, and may find some bugs but miss others.

### Step 3: Precise prompt

```
The Player.winRate getter in src/models/player.js crashes when a player has zero games. Find the bug and fix it.
```

Watch: Claude goes straight to the file, finds the division-by-zero bug, and fixes it in seconds.

**Takeaway:** A precise prompt with file path and symptom = Claude fixes it immediately. A vague prompt = Claude wanders through 18 files hoping to spot something.

---

## Part B: What Survives /compact

### Step 1: Ask Claude to investigate

```
Explain exactly how the scoring system works — streak bonuses, rank calculation, and point penalties.
```

Claude reads `scoring.js`, `settings.js`, and gives a detailed answer. Good.

### Step 2: Ask about a bug

```
The applyPoints function in scoring.js can make a player's total points go negative. Is that intended?
```

Claude explains the bug. Now you have context about two topics.

### Step 3: Compact and test

Run `/compact`.

Now ask:

```
What are the build commands for this project?
```

Claude answers correctly — from CLAUDE.md (survived).

```
How does the streak bonus calculation work?
```

Claude gives a vague or recalculated answer — the detailed explanation was lost.

**Takeaway:** Anything important should be in CLAUDE.md, not just in conversation. Conversation is temporary.

---

## Completion Criteria

- [ ] Saw vague prompt waste time vs precise prompt fix bug instantly
- [ ] Observed what survives `/compact` vs what gets lost
- [ ] Understand: CLAUDE.md = permanent, conversation = temporary


```text
● Compact summary
  ⎿  This session is being continued from a previous conversation that ran
      out of context. The summary below covers the earlier portion of the
     conversation.

     Summary:
     1. Primary Request and Intent:
        - Run `/init` to create CLAUDE.md for the repository
        - Execute labs 1-4 progressively from the `labs/` folder,
     one-by-one
        - Critical constraint: Never install axios due to supply chain
     attack (versions 1.14.1 and 0.30.4 compromised via hijacked
     maintainer npm credentials injecting fake dependency
     "plain-crypto-js" v4.2.1)
        - Fix "cannot find express module" error when running `npm start`
        - Change server port from 3000 to 30001
        - Seed the database after seeing "No players yet" on the dashboard

     2. Key Technical Concepts:
        - CLAUDE.md as a "collaboration contract" — permanent knowledge
     for Claude Code sessions
        - Context engineering: precise prompts vs. vague prompts; what
     survives `/compact`
        - Claude Code hooks: PostToolUse hooks in `.claude/settings.json`
     for auto-formatting
        - Subagents: spawning agents to audit entire codebases while
     keeping main context clean
        - Supply chain security: axios npm package compromised, must use
     alternatives (node-fetch, undici, built-in fetch)
        - Express.js REST API with JSON file persistence
        - Custom test runner (no Jest/Mocha) using simple assert-based
     pattern

     3. Files and Code Sections:
        - **`CLAUDE.md`** — Created via `/init` then updated to match lab
     template exactly. Defines build commands, architecture map, coding
     conventions, NEVER rules (no stack traces, no direct data/*.json
     edits, no deps without asking), and verification steps.
        - **`src/middleware/errorHandler.js`** — Lab 1 fix: removed
     `stack: err.stack` from JSON response to stop leaking stack traces to
      API clients.
          ```js
          res.status(err.status || 500).json({
            error: err.message || 'Internal server error'
          })
          ```
        - **`src/models/player.js`** — Lab 2 fix: winRate getter returned
     NaN when totalGames === 0.
          ```js
          get winRate() {
            if (this.totalGames === 0) return 0
            return Math.round((this.wins / this.totalGames) * 100)
          }
          ```
        - **`src/services/scoring.js`** — Lab 2 fix: applyPoints allowed
     player points to go negative.
          ```js
          function applyPoints(player, points) {
            player.points = Math.max(0, player.points + points)
            player.rank = calculateRank(player.points)
            player.lastActiveAt = new Date().toISOString()
            return player
          }
          ```
        - **`.claude/settings.json`** — Created in Lab 3. Auto-format hook
      that triggers Prettier on every Write/Edit/MultiEdit tool use.
          ```json
          {
            "hooks": {
              "PostToolUse": [
                {
                  "matcher": "Write|Edit|MultiEdit",
                  "hooks": [
                    {
                      "type": "command",
                      "command": "jq -r '.tool_input.file_path' | xargs
     npx prettier --write 2>/dev/null",
                      "statusMessage": "Auto-formatting..."
                    }
                  ]
                }
              ]
            }
          }
          ```
        - **`tests/run.js`** — Lab 3 addition: new test case for the
     negative-points fix.
          ```js
          test('applyPoints never drops below zero', () => {
            const p = new Player('test')
            p.points = 10
            applyPoints(p, -50)
            assert(p.points === 0, `Expected 0, got ${p.points}`)
          })
          ```
        - **`src/models/season.js`** — Lab 4 fix: isActive() only checked
     the active flag, not the end date.
          ```js
          isActive() {
            return this.active && this.endDate === null
          }
          ```
        - **`src/services/store.js`** — Lab 4 fix: findByField used loose
     equality `==` instead of strict `===`.
          ```js
          function findByField(collection, field, value) {
            return collection.find((item) => item[field] === value)
          }
          ```
        - **`config/settings.js`** — Port changed from 3000 to 30001.
          ```js
          port: process.env.PORT || 30001,
          ```
        - **`memory/feedback_no_axios.md`** — Saved user constraint about
     never installing axios.

     4. Errors and fixes:
        - **`npm start` → "cannot find express module"**: Dependencies not
      installed. Checked `package.json` first to confirm no axios present
     (only express, eslint, prettier), then ran `npm install` — 159
     packages installed, 0 vulnerabilities.
        - **Port 3000 EADDRINUSE**: After `npm install`, tried to start
     server but port 3000 was already in use by a previous instance.
     Server was already running — no fix needed. User then asked to change
      port to 30001.
        - **User denied first `npm install` attempt**: User interrupted to
      verify no axios would be installed. Checked `package.json` first,
     confirmed clean, then re-ran with approval.

     5. Problem Solving:
        - All 5 intentional bugs in the codebase were identified and fixed
      across Labs 1-4
        - Lab 4 subagent audit found 15 additional issues (2 critical, 6
     high, 7 medium) beyond the 5 known bugs, including missing input
     validation on `limit` params, silent JSON parse failure in store.js,
     and case-sensitive username duplicates
        - Port conflict resolved by changing default port to 30001 in
     config/settings.js
        - Database populated via seed script after empty dashboard was
     reported

     6. All user messages:
        - `/init` command (via skill invocation)
        - "Start progressive workings by reading each files in the labs/
     folders and execute one-by-one. When npm install is needed ensure no
     axios install as there are reported to be supply chain attacked. e.g
     Versions 1.14.1 and 0.30.4 of Axios have been found to inject
     'plain-crypto-js' version 4.2.1 as a fake dependency..."
        - "npm start report cannot find express module"
        - "[Request interrupted by user for tool use] ensure no axios
     packages install" (interrupted first npm install attempt)
        - "change backend to port to 30001"
        - "# Player  Rank  Points  Wins  Win Rate  Streak / No players
     yet. Seed the database with: node src/utils/seed.js"
        - (Current) Request for conversation summary

     7. Pending Tasks:
        - `labs/homework-quiz-arena.md` — The take-home homework lab was
     read during the initial explore but never executed. It involves
     building a Quiz Web App using React or Vanilla JS with Claude Code.
     This was not explicitly requested to be run as part of the lab
     sequence that was completed.

     8. Current Work:
        The most recent work was seeding the database. User reported the
     dashboard showed "No players yet. Seed the database with: node
     src/utils/seed.js". Ran the seed command which produced: "Created 16
     players, Recorded 46 matches, Seed complete!" The server is running
     on port 30001 and the dashboard at `http://localhost:30001` should
     now display the leaderboard with populated data.

     9. Optional Next Step:
        No explicit next step was requested after the seed completed. The
     user's last message was reporting an empty dashboard, which was
     resolved. If continuing, the next logical step would be to ask the
     user whether they want to proceed with the homework lab
     (`labs/homework-quiz-arena.md`) — building a Quiz Web App — as that
     is the only remaining lab not yet executed. However, this should be
     confirmed with the user first since it is a larger take-home project,
      not a quick in-session lab.
```
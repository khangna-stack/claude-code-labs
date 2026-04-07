# Claude Code Labs

Sample projects used in the **Agentic Coding with Claude Code** workshop.

---

## Projects

### 1. Game Leaderboard API
An Express REST API with rankings, achievements, seasons, and a live dashboard — used as the base project for labs 1–4.

### 2. Quiz Arena (`quiz-app/`)
A single-page quiz web app built entirely by Claude Code as a homework assignment. Open `quiz-app/index.html` in any browser — no server or build step needed.

**Features:** 10 randomized questions · 15 s countdown timer · streak bonus (2× / 3×) · top-10 leaderboard (localStorage) · difficulty levels · progress bar · confetti animations

---

## Game Leaderboard API — Setup

```bash
npm install
npm start          # http://localhost:3000
npm run dev        # auto-reload
node src/utils/seed.js   # seed 16 players + ~50 matches
```

### API Endpoints

```
GET    /api/health
GET    /api/players
POST   /api/players          { username, displayName }
GET    /api/players/:id
GET    /api/players/:id/matches

POST   /api/matches          { player1Id, player2Id, result }
GET    /api/matches

GET    /api/leaderboard
GET    /api/leaderboard/rank/:rank

GET    /api/seasons
POST   /api/seasons          { name }
POST   /api/seasons/:id/end
```

### Development

```bash
npm test          # run tests
npm run lint      # ESLint
npm run format    # Prettier
```

### Architecture

```
src/
├── server.js
├── routes/          players · matches · leaderboard · seasons
├── models/          Player · Match · Season
├── services/        store · scoring · achievements · matchmaking
├── middleware/       validate · errorHandler
└── utils/           format · seed
```

### Intentional bugs (used in training exercises)

| File | Bug |
|---|---|
| `player.js` | `winRate` returns `NaN` when no games played |
| `store.js` | `findByField` uses `==` instead of `===` |
| `scoring.js` | `applyPoints` allows negative total |
| `errorHandler.js` | leaks stack trace to client |
| `season.js` | `isActive()` doesn't check end date |

---

## Labs

| Lab | Topic |
|---|---|
| `labs/lab-1-claude-md.md` | Writing effective CLAUDE.md files |
| `labs/lab-2-context.md` | Context management & subagents |
| `labs/lab-3-hooks.md` | Hooks & automated workflows |
| `labs/lab-4-mcp.md` | MCP servers |
| `labs/homework-quiz-arena.md` | Take-home: build Quiz Arena |

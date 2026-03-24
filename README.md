# Sportz Frontend

A production-ready React frontend for the **Sportz** real-time match data demo.  
Connects to the Sportz backend via REST API + WebSocket for live match updates and commentary.

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 18 (functional components + hooks) |
| Styling | Tailwind CSS v3 |
| Icons | Lucide React |
| HTTP | Axios |
| Routing | React Router v6 |
| Real-time | Native WebSocket API |
| Build | Vite |
| Font | Space Grotesk (Google Fonts) |

---

## Project Structure

```
src/
├── components/
│   ├── Header.jsx            # Yellow brand header + connection status badge
│   ├── MatchCard.jsx         # Individual match card (score, sport, status, CTA)
│   ├── CommentaryPanel.jsx   # Right-panel live commentary feed
│   ├── CommentaryEntry.jsx   # Single commentary item with event badge
│   ├── AddCommentaryPanel.jsx # Collapsible form to post commentary (live matches)
│   └── NewMatchModal.jsx     # Modal form for creating a new match
├── pages/
│   └── Home.jsx              # Main layout: match grid + commentary panel
├── hooks/
│   ├── useMatches.js         # Matches state + WS real-time additions
│   └── useCommentary.js      # Commentary state + WS subscription management
├── context/
│   └── WSContext.jsx         # WebSocket provider + connection state
├── services/
│   ├── api.js                # Axios-based REST API client
│   └── websocket.js          # SportzWebSocket singleton with reconnect logic
├── utils/
│   └── format.js             # Time formatting, badge color helpers
├── App.jsx                   # Root with Router + WSProvider
├── main.jsx                  # React entry point
└── index.css                 # Tailwind directives + custom animations
```

---

## Features

- **Live match grid** — 2-column card layout, newest matches first
- **Real-time match adds** — WS `match_created` events appear instantly with a dismissable banner
- **Live commentary feed** — selecting any match loads its commentary and subscribes via WebSocket
- **Real-time commentary** — new `commentary` WS events animate in at the top of the feed
- **Create match** — modal form with sport selector, team names, scores, and time pickers
- **Add commentary** — collapsible form (live matches only) with event type chips
- **Sport filter** — filter the match grid by sport
- **Connection status** — header badge shows LIVE CONNECTED / CONNECTING / OFFLINE
- **Auto-reconnect** — WebSocket reconnects with exponential backoff
- **Loading + error states** — every async operation has proper feedback
- **Responsive** — fluid layout down to tablet widths

---

## Getting Started

### 1. Start the Sportz backend

```bash
cd sportz-backend-main
cp .env.example .env      # Fill in DATABASE_URL etc.
npm install
npm run dev
# → Server running on http://localhost:8000
# → WebSocket on ws://localhost:8000/ws
```

### 2. Install frontend dependencies

```bash
cd sportz-frontend
npm install
```

### 3. Configure environment

```bash
cp .env.example .env.local
# For local development, leave VITE_API_BASE_URL and VITE_WS_URL empty.
# The Vite dev server proxies /api and /ws to http://localhost:8000.
```

### 4. Run the dev server

```bash
npm run dev
# → http://localhost:5173
```

### 5. Build for production

```bash
npm run build
npm run preview    # Test the production build locally
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `""` | REST API base URL. Empty = use Vite proxy. |
| `VITE_WS_URL` | `""` | WebSocket URL. Empty = auto-detect from host. |

For production deployment set:
```
VITE_API_BASE_URL=https://api.yourdomain.com
VITE_WS_URL=wss://api.yourdomain.com/ws
```

---

## API Integration

### REST Endpoints Used

| Method | URL | Description |
|---|---|---|
| `GET` | `/api/matches?limit=50` | Fetch all matches |
| `POST` | `/api/matches` | Create a new match |
| `GET` | `/api/matches/:id/commentary` | Fetch commentary for a match |
| `POST` | `/api/matches/:id/commentary` | Add commentary to a match |

### WebSocket Protocol

```
Connect:  ws://localhost:8000/ws
Subscribe:   { "type": "subscribe",   "matchId": 25 }
Unsubscribe: { "type": "unsubscribe", "matchId": 25 }

Server events:
  { "type": "Welcome" }
  { "type": "match_created", "data": { ...match } }
  { "type": "commentary",    "data": { ...commentaryEntry } }
```

---

## Commentary Event Types & Colours

| Event | Badge Colour |
|---|---|
| `WICKET` | Red |
| `SIX` | Yellow |
| `FOUR` / `BOUNDARY` | Blue |
| `RUN` | Green |
| `OVER_END` | Gray |
| `GOAL` | Orange |
| `SHOT` | Purple |
| `HALFTIME` / `FULLTIME` | Dark gray |
| `SUBSTITUTION` | Teal |

---

## Design Notes

The UI closely mirrors the provided Figma/design screenshots:

- **Yellow `#F5C800` header** with black border — brand identity
- **Score boxes** — bold bordered rectangles with large numerals
- **Live dot** — animated red dot on live match cards
- **Commentary panel** — light blue header (`#BFE7F8`), scrollable feed with yellow timeline dots
- **Match card selected state** — yellow border with yellow glow shadow
- **New matches banner** — slides in from top with yellow background

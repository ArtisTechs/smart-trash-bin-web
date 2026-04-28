# Smart Trash Bin Web

Very simple React + Vite web UI for Smart Trash Bin controls.

## Setup

1. Copy `.env.example` to `.env`.
2. Update values if needed:
   - `VITE_API_BASE_URL` (default: `http://localhost:8000`)
   - `VITE_WEB_INPUT_API_KEY` (sent as `x-api-key`)

## Run

```bash
npm install
npm run dev
npm run build
```

## Features

- Backend status check (`GET /api/health`)
- Bin controls (`POST /api/controls/bin`)
- Motor controls (`POST /api/controls/motor`)
- Simple request log and message output
- Buttons/controls disabled while request is running

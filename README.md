# Smart Trash Bin Web

Very simple React + Vite web UI for Smart Trash Bin controls.

## Setup

1. Create a `.env` file in the project root.
2. Add:
   - `VITE_API_BASE_URL=http://localhost:8000`
   - `VITE_WEB_INPUT_API_KEY=your-web-secret`
3. For production (GitHub Pages), create `.env.production` and set:
   - `VITE_API_BASE_URL=https://your-backend-domain.com`
   - `VITE_WEB_INPUT_API_KEY=your-web-secret`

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

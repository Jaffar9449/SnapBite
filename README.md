# SnapBite

SnapBite is a minimal, mobile-first, completely stateless AI food utility built with React, Vite, Tailwind CSS, Node.js, Express, and Groq.

- **Snap & Know**: Take or upload a photo of a meal to get an instant calorie estimate, macronutrient breakdown, health score, and nutrition tip.
- **Cook With What I Have**: Enter available ingredients with optional dietary, time, and cuisine filters to get 4–5 tailored, step-by-step recipe ideas with per-serving nutrition estimates.
- **Stateless by design**: No database, no accounts, no `localStorage`, and no history. Every action lives strictly in React state and disappears on refresh.

---

## Project Structure

```text
SnapBite/
├── package.json              # Root scripts (`npm run dev` runs client + server)
├── README.md
├── client/                   # Vite + React + React Router + Tailwind CSS
│   ├── .env.example          # Optional VITE_API_URL for split production hosting
│   ├── vercel.json           # SPA rewrite for Vercel
│   ├── public/_redirects     # SPA rewrite for Netlify
│   ├── vite.config.js        # Proxies `/api` requests to Express on port 5001
│   └── src/
│       ├── components/       # Layout, Toast, MacroBar, RecipeCard, SkeletonCard
│       ├── pages/            # Home (`/`), Snap (`/snap`), Cook (`/cook`)
│       ├── services/api.js   # Fetch wrappers for backend endpoints
│       └── utils/            # Client-side canvas image resizer (~1024px)
└── server/                   # Node.js + Express stateless AI proxy
    ├── .env.example
    └── src/
        ├── app.js            # CORS, JSON limits, rate limiter, error handler
        ├── routes/           # `/api` route definitions
        ├── controllers/      # Request handling and response headers
        ├── services/         # Groq SDK integration + realistic mock fallback
        └── middleware/       # Origin guard, input validation, rate limiting, global errors
```

---

## Running on Any Laptop (macOS, Windows, Linux)

### Prerequisites
- **Node.js 18.11+** (Node **20 LTS** or newer recommended, verified on Node `v20.19.6` + npm `10.8.2`).
- A free **Groq API Key** from [console.groq.com](https://console.groq.com) *(optional — SnapBite includes automatic demo fallback responses if the key is omitted).*

### 1. Download & Install Dependencies
From the `SnapBite` root folder:
```bash
npm run install:all
```

### 2. Configure Environment Variables
Create `server/.env` from `server/.env.example`:

- **macOS / Linux**:
  ```bash
  cp server/.env.example server/.env
  ```
- **Windows (PowerShell)**:
  ```powershell
  Copy-Item server/.env.example server/.env
  ```

Edit `server/.env`:
```env
PORT=5001
GROQ_API_KEY=your_groq_api_key_here
CLIENT_ORIGIN=http://localhost:5173
```

> **Note on Demo / Fallback Mode:** If `GROQ_API_KEY` is left as the placeholder or the Groq API is unreachable, SnapBite automatically serves realistic mock responses (`X-SnapBite-Mode: mock`) so the UI and workflows remain fully demonstrable.

### 3. Start Both Servers
Start both the Express API (`http://localhost:5001`) and Vite dev server (`http://localhost:5173`) together:
```bash
npm run dev
```
Then open **http://localhost:5173** in your browser.

### 4. Production Build Check
```bash
npm run build
```

---

## Hosting Guide (Recommended Free-Tier Stack)

Because SnapBite has a React frontend (`/client`) and a Node/Express AI proxy (`/server`) with no database, the cleanest setup is hosting them together on **Vercel + Render** (both offer free tiers):

1. **Backend (`/server`) → Render** *(or Railway / Fly.io)*
   - Connect your GitHub repo on [render.com](https://render.com) → **New Web Service**.
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     - `GROQ_API_KEY` = your real Groq API key
     - `CLIENT_ORIGIN` = your deployed frontend URL (e.g., `https://snapbite.vercel.app`; supports comma-separated origins for multiple domains, and `/api/analyze-food` + `/api/suggest-recipes` reject requests whose `Origin`/`Referer` doesn't match)

2. **Frontend (`/client`) → Vercel** *(or Netlify)*
   - Import the same GitHub repo on [vercel.com](https://vercel.com) → **Add New Project**.
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite` (`npm run build`, output `dist`)
   - **Environment Variable**:
     - `VITE_API_URL` = your deployed Render backend URL (e.g., `https://snapbite-api.onrender.com`)
   - `client/vercel.json` (and `client/public/_redirects` for Netlify) are already included so direct visits or refreshes on `/snap` and `/cook` work cleanly.

---

## API Reference

All endpoints are prefixed with `/api` and protected by CORS and `express-rate-limit` (30 requests/minute per IP).

### `GET /api/health`
Health check endpoint.

**Response (`200 OK`)**
```json
{
  "status": "ok",
  "service": "snapbite-api"
}
```

### `POST /api/analyze-food`
Analyzes a base64-encoded food image using Groq Vision (`qwen/qwen3.8-27b`) in strict JSON mode. Maximum decoded image size: **5 MB**.

**Request Body**
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Success Response (`200 OK`)**
```json
{
  "dishName": "Grilled Chicken Quinoa Bowl",
  "servingSize": "1 bowl (380g)",
  "calories": 520,
  "protein_g": 42,
  "carbs_g": 48,
  "fat_g": 16,
  "fiber_g": 8,
  "sugar_g": 5,
  "healthScore": 9,
  "tip": "Well-balanced macros with lean protein and high fiber."
}
```

**Error Responses**
- `400 Bad Request`: Missing, empty, or malformed image payload / unsupported MIME type.
- `413 Payload Too Large`: Image exceeds the 5 MB limit.
- `422 Unprocessable Entity`: Image is not food (`{ "error": "This doesn't look like food, try again", "code": "NOT_FOOD" }`).

### `POST /api/suggest-recipes`
Generates 4 to 5 recipes with per-serving nutrition from user-supplied ingredients using Groq (`openai/gpt-oss-120b`) with strict `json_schema` structured outputs.

**Request Body**
```json
{
  "ingredients": ["onion", "tomato", "paneer", "garlic"],
  "filters": {
    "diet": "veg",
    "maxTime": "30 mins",
    "cuisine": "Indian"
  }
}
```

**Success Response (`200 OK`)**
```json
[
  {
    "name": "Golden Paneer & Tomato Skillet",
    "time": "20 mins",
    "difficulty": "Easy",
    "ingredientsUsed": ["paneer", "onion", "tomato", "garlic"],
    "missingIngredients": ["cumin", "chili powder"],
    "steps": [
      "Cube the paneer and dice the onions and tomatoes evenly.",
      "Sauté aromatics in a warm pan until fragrant."
    ],
    "approxCalories": 420,
    "nutrition": {
      "calories": 420,
      "protein_g": 24,
      "carbs_g": 14,
      "fat_g": 29,
      "fiber_g": 3,
      "sugar_g": 6
    }
  }
]
```

**Error Responses**
- `400 Bad Request`: Empty or invalid `ingredients` array (1–30 items allowed).

---

## Architecture Overview (For Project Report)

SnapBite follows a **two-tier stateless client-proxy architecture**:

1. **Presentation Layer (`/client`)**: Built as a Single Page Application (SPA) with React 18, React Router, and Tailwind CSS. It uses a mobile-first layout (bottom tab navigation on viewports under `768px` and a top navigation bar on desktop) with GPU-composited animations (`transform`/`opacity`) and `prefers-reduced-motion` support. All session data—selected images, nutrition metrics, ingredient tags, and recipe cards—is held ephemerally in React component state (`useState`), ensuring zero client-side persistence. Before uploading a meal image, the browser uses an offscreen HTML5 `<canvas>` (`imageResize.js`) to scale photos down to a maximum of `1024px` on the longest edge and re-encode them as JPEG, keeping payloads fast and well under the 5 MB ceiling.
2. **API Proxy Layer (`/server`)**: An Express.js server organized into routes, controllers, middleware, and services. Its sole responsibility is to validate inputs, enforce rate limits and CORS rules, protect the `GROQ_API_KEY` server-side, prompt Groq's multimodal (`qwen/qwen3.8-27b`) and text (`openai/gpt-oss-120b`) models using JSON mode and strict `json_schema` structured outputs, and sanitize the structured JSON output before returning it to the client.
3. **Graceful Degradation**: If the API key is unconfigured or an upstream inference request fails, `groq.service.js` transparently delegates to `mock.service.js` and tags the response header (`X-SnapBite-Mode: mock`), allowing uninterrupted UI testing and demonstrations without external dependencies.

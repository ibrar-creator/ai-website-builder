# AI Website Builder

A full-stack website builder with a Next.js client and an Express API. Website content is generated with Gemini when an API key is configured; without a key, the API provides a local template generator so the app still works for development.

## Project structure

```text
client/
  src/app/                 Next.js page, layout, and styles
server/
  src/
    config/                Environment and database configuration
    controllers/           HTTP request handlers
    middleware/            Error and not-found handlers
    routes/                API route definitions
    schemas/               Request and generated-content validation
    services/              Website generation and provider integration
    utils/                 Shared errors and async route wrapper
```

## Run locally

Install dependencies in both apps:

```bash
cd client
npm install
cd ../server
npm install
```

Copy `server/.env.example` to `server/.env`. Add a Gemini API key to enable AI-generated content. The local generator works without a key.

In separate terminals, start the API and client:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

The client runs at `http://localhost:3000`; the API runs at `http://localhost:5000`.

## API

- `GET /api/health` — API and database connection status.
- `POST /api/generate` — Generate website preview content.

Example request:

```json
{
  "prompt": "A calm, editorial website for a sustainable skincare brand"
}
```

The generation response contains a validated website name, hero copy, navigation labels, accent color, and benefits. Set `NEXT_PUBLIC_API_URL` in the client environment to use a non-default API URL.

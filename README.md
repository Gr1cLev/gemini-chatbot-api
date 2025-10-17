# Gemini Chatbot API

Node.js + Express chatbot that proxies requests to Google Gemini and serves a minimal vanilla-JS front-end for chatting in the browser.

## Prerequisites
- Node.js 18+ (for native `fetch` and ES modules)
- A Google AI Studio API key with access to the Gemini models

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the example environment file and add your credentials:
   ```bash
   cp .env.example .env
   ```
   Update the value of `GEMINI_API_KEY` in `.env` with your actual key.

## Run the App
```bash
node index.js
```
The server listens on the port defined by `PORT` (defaults to `3000`). Visit `http://localhost:3000` to open the chat UI.

## How It Works
- `index.js` exposes a `POST /api/chat` endpoint that forwards the full conversation history to Gemini and returns the model response.
- The front-end (`public/script.js`) submits user prompts, keeps track of follow-up context, and renders responses in the chat window.
- Static assets are served from the `public/` directory so the web UI and API run from the same Express instance.

> ⚠️ The `.env` file is git-ignored. Never commit your real API key—use `.env.example` when sharing the project.

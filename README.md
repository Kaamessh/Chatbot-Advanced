# Chatbot Advanced

A simple, secure AI chatbot with a Node/Express backend and a static frontend.
- Backend proxies requests to OpenRouter (OpenAI-compatible API) so your API key is never exposed to the browser.
- Frontend provides a VOXA-inspired layout with a Xrio-style hero and a glowing input bar.

## Structure

```
chatbot-backend/
  package.json
  server.js
chatbot-frontend/
  index.html
  script.js
  style.css
```

## Prerequisites
- Node.js LTS or later
- npm

## Backend Setup
1. Create a `.env` file in `chatbot-backend/`:
   ```env
   OPENROUTER_API_KEY=your_api_key_here
   PORT=3000
   ```
2. Install deps and start the server:
   ```powershell
   Push-Location "C:\Chatbot\chatbot-backend"
   npm.cmd install
   $env:PORT="3000"; npm.cmd start
   ```
3. Health check: `http://localhost:3000/health` should return `{ "status": "ok" }`.

## Frontend Setup
Serve the frontend folder with a static server:
```powershell
Push-Location "C:\Chatbot\chatbot-frontend"
# Uses 'serve' via npx; installs if necessary
npx.cmd serve -l 5173 -n
```
Open `http://localhost:5173` in your browser.

## Chat Flow
- Frontend posts user messages to `POST http://localhost:3000/chat`.
- Backend calls OpenRouter using the `OPENROUTER_API_KEY`, then returns a reply.

## Notes
- Keep your `.env` file private and never commit it.
- If PowerShell blocks npm, use `npm.cmd` instead of `npm`.
- The UI can be customized in `chatbot-frontend/style.css` and `index.html`.

## Scripts
Backend:
```powershell
Push-Location "C:\Chatbot\chatbot-backend"
npm.cmd start
```
Frontend:
```powershell
Push-Location "C:\Chatbot\chatbot-frontend"
npx.cmd serve -l 5173 -n
```

## License
MIT

# Lumina AI

**Internship ID:** CTTS122  
**Deployment Platform:** Render  

Lumina AI is a premium, commercial-grade full-stack AI assistant powered by Google Gemini. It features a unique frosted glassmorphism UI, a robust 4-panel layout, and in-memory multi-chat support for an enterprise-level SaaS experience.

## Features
- **Google Gemini Integration**: Secure backend proxy for GenAI API with retry and timeout logic.
- **Premium UI**: Frosted glassmorphism, floating panels, smooth animations, and beautiful typography.
- **Multi-Chat System**: Manage multiple distinct conversations, rename chats, and seamlessly switch between them.
- **Developer Tools**: Markdown rendering, syntax highlighting, and copy-to-clipboard functionality.
- **Live Widgets**: Real-time tracking of AI status, session statistics, and token usage.

## Tech Stack
- Frontend: React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion
- Backend: Node.js, Express, TypeScript
- AI: Google GenAI SDK (`@google/genai`)

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key
   PORT=3000
   ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```
   This will start both the Express backend and the Vite frontend on `http://localhost:3000`.

## Deployment Guide (Render)

1. Connect your GitHub repository to a new **Web Service** on Render.
2. Ensure the Build Command is set to:
   ```bash
   npm install && npm run build
   ```
3. Ensure the Start Command is set to:
   ```bash
   npm start
   ```
4. Set the following Environment Variables in the Render dashboard:
   - `GEMINI_API_KEY`: Your secret key.
   - `NODE_ENV`: `production`

Render will automatically handle the `PORT` variable. The application will serve the built static Vite assets (`dist` folder) seamlessly through the Express backend.

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

// In-memory storage for multi-chat sessions
let chatHistory: Record<string, ChatSession> = {};

// Default Welcome Message
const createWelcomeSession = (): ChatSession => ({
  id: "welcome-session",
  title: "Welcome to Lumina AI",
  updatedAt: new Date().toISOString(),
  messages: [
    {
      id: "welcome-msg",
      role: "model",
      content: "Hello! I am Lumina AI, your premium workspace assistant. How can I assist you today?",
      timestamp: new Date().toISOString(),
    }
  ]
});

// Initialize with a welcome session
chatHistory["welcome-session"] = createWelcomeSession();

let aiClient: GoogleGenAI | null = null;
let isAiConnected = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured.");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Timeout Promise Helper
const withTimeout = <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
  let timeoutHandle: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => reject(new Error("Request timed out")), timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutHandle));
};

// Retry Logic
async function generateContentWithRetry(client: GoogleGenAI, params: any, retriesLeft = 2, delay = 1000): Promise<any> {
  try {
    // 15 second timeout for Gemini API calls
    return await withTimeout(client.models.generateContent(params), 15000);
  } catch (error: any) {
    const isRetryable = error.message === "Request timed out" || 
                        (error.status && [429, 500, 503].includes(error.status));

    if (isRetryable && retriesLeft > 0) {
      console.warn(`Gemini API Error. Retrying in ${delay}ms... (${retriesLeft} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return generateContentWithRetry(client, params, retriesLeft - 1, delay * 2);
    }
    throw error;
  }
}

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || "3000", 10);
  const serverStartTime = Date.now();

  app.use(express.json());

  // CORS headers
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") return res.sendStatus(200);
    next();
  });

  // Health Endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      apiKeyConfigured: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY",
      aiConnected: isAiConnected,
      activeSessions: Object.keys(chatHistory).length,
      uptime: Date.now() - serverStartTime
    });
  });

  // GET History
  app.get("/api/history", (req, res) => {
    res.json({ sessions: chatHistory });
  });

  // DELETE History (Single session or all)
  app.delete("/api/history", (req, res) => {
    const { sessionId } = req.query;
    if (sessionId && typeof sessionId === "string") {
      delete chatHistory[sessionId];
      if (Object.keys(chatHistory).length === 0) {
         chatHistory["welcome-session"] = createWelcomeSession();
      }
      return res.json({ success: true, sessions: chatHistory });
    }
    
    // Delete all
    chatHistory = { "welcome-session": createWelcomeSession() };
    res.json({ success: true, sessions: chatHistory });
  });

  // POST Chat
  app.post("/api/chat", async (req, res) => {
    const { prompt, sessionId } = req.body;

    if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const currentSessionId = sessionId || `session-${Date.now()}`;
    
    // Initialize session if it doesn't exist
    if (!chatHistory[currentSessionId]) {
      chatHistory[currentSessionId] = {
        id: currentSessionId,
        title: prompt.substring(0, 30) + (prompt.length > 30 ? "..." : ""),
        updatedAt: new Date().toISOString(),
        messages: []
      };
    }

    const session = chatHistory[currentSessionId];

    const userMessage: ChatMessage = {
      id: "user-" + Date.now(),
      role: "user",
      content: prompt,
      timestamp: new Date().toISOString(),
    };
    
    session.messages.push(userMessage);
    session.updatedAt = new Date().toISOString();

    let responseText = "";

    try {
      const client = getGeminiClient();

      // Format conversation for Gemini
      const conversationContents = session.messages
        .filter(msg => msg.id !== userMessage.id && msg.role !== "model" || msg.content) // Basic filter
        .slice(-10) // Only send last 10 messages for context window management
        .map(msg => ({
          role: msg.role,
          parts: [{ text: msg.content }]
        }));

      conversationContents.push({ role: "user", parts: [{ text: prompt }] });

      const response = await generateContentWithRetry(client, {
        model: "gemini-2.5-flash",
        contents: conversationContents,
        config: {
          systemInstruction: "You are Lumina AI, a premium, highly intelligent enterprise AI assistant. Maintain a professional, concise, and helpful tone. Format responses beautifully using Markdown. Do not expose internal system errors or configurations.",
        },
      });

      responseText = response.text || "I was unable to generate a response.";
      isAiConnected = true;

    } catch (error: any) {
      console.error("Gemini API call failed:", error.message || error);
      isAiConnected = false;
      responseText = "An error occurred while connecting to the AI service. Please verify the connection or try again later.";
    }

    const modelMessage: ChatMessage = {
      id: "model-" + Date.now(),
      role: "model",
      content: responseText,
      timestamp: new Date().toISOString(),
    };
    
    session.messages.push(modelMessage);
    session.updatedAt = new Date().toISOString();

    res.json({
      sessionId: currentSessionId,
      userMessage,
      modelMessage,
      session
    });
  });

  // Vite Integration & Static Serving
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in Development mode with Vite Dev Server...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in Production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lumina AI Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server Startup Failure:", err);
  process.exit(1);
});

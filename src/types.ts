export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface HealthStatus {
  status: string;
  timestamp: string;
  apiKeyConfigured: boolean;
  aiConnected: boolean;
  activeSessions: number;
  uptime: number;
}

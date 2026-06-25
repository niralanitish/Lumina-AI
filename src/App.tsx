import React, { useState, useEffect, useCallback } from "react";
import TopNav from "./components/TopNav";
import LeftSidebar from "./components/LeftSidebar";
import MainWorkspace from "./components/MainWorkspace";
import RightPanel from "./components/RightPanel";
import { ChatSession, HealthStatus } from "./types";

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/history");
      if (res.ok) {
        const data = await res.json();
        const sessionArray = Object.values(data.sessions) as ChatSession[];
        // Sort by updatedAt descending
        sessionArray.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        setSessions(sessionArray);
        
        // Auto-select welcome session if nothing is selected and it exists
        if (!currentSessionId && sessionArray.length > 0) {
          setCurrentSessionId(sessionArray[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to fetch chat history:", err);
    }
  }, [currentSessionId]);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        setHealth(await res.json());
      }
    } catch (err) {
      console.error("Health check error:", err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, [fetchHistory, checkHealth]);

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setInputValue("");
  };

  const handleDeleteSession = async (id: string) => {
    try {
      await fetch(`/api/history?sessionId=${id}`, { method: "DELETE" });
      if (currentSessionId === id) {
        setCurrentSessionId(null);
      }
      fetchHistory();
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  };

  const handleSubmit = async () => {
    const trimmedPrompt = inputValue.trim();
    if (!trimmedPrompt || loading) return;

    setLoading(true);
    setInputValue("");

    // Optimistic UI update
    const tempSessionId = currentSessionId || `temp-${Date.now()}`;
    const userMsg = {
      id: `temp-msg-${Date.now()}`,
      role: "user" as const,
      content: trimmedPrompt,
      timestamp: new Date().toISOString()
    };

    setSessions(prev => {
      const existing = prev.find(s => s.id === currentSessionId);
      if (existing) {
        return prev.map(s => s.id === currentSessionId ? { ...s, messages: [...s.messages, userMsg] } : s);
      } else {
        const newSession: ChatSession = {
          id: tempSessionId,
          title: trimmedPrompt,
          updatedAt: new Date().toISOString(),
          messages: [userMsg]
        };
        return [newSession, ...prev];
      }
    });

    if (!currentSessionId) setCurrentSessionId(tempSessionId);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmedPrompt, sessionId: currentSessionId }),
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentSessionId(data.sessionId);
        await fetchHistory();
        checkHealth();
      }
    } catch (err) {
      console.error("Chat error:", err);
      fetchHistory(); // Revert on failure
    } finally {
      setLoading(false);
    }
  };

  const currentSession = sessions.find(s => s.id === currentSessionId) || null;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#F8FAFC]">
      <TopNav />
      
      <div className="flex flex-1 overflow-hidden relative">
        <LeftSidebar 
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={setCurrentSessionId}
          onNewChat={handleNewChat}
          onDeleteSession={handleDeleteSession}
        />
        
        <MainWorkspace 
          session={currentSession}
          inputValue={inputValue}
          onInputChange={setInputValue}
          onSubmit={handleSubmit}
          loading={loading}
        />
        
        <RightPanel 
          health={health}
          totalConversations={sessions.length}
        />
      </div>
    </div>
  );
}

import React from "react";
import { Plus, MessageSquare, Star, Bookmark, Settings, Wrench, Trash2 } from "lucide-react";
import { ChatSession } from "../types";

interface LeftSidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
}

export default function LeftSidebar({ sessions, currentSessionId, onSelectSession, onNewChat, onDeleteSession }: LeftSidebarProps) {
  return (
    <aside className="w-64 glass-panel border-r border-white/40 flex flex-col shrink-0 h-full relative z-0">
      <div className="p-4">
        <button 
          onClick={onNewChat}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 text-white rounded-xl shadow-md shadow-indigo-200 flex items-center justify-center space-x-2 font-medium transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-6 custom-scrollbar">
        {/* Chat History */}
        <div>
          <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Chat History</h3>
          <div className="space-y-1">
            {sessions.map(session => (
              <div 
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                  currentSessionId === session.id 
                    ? "bg-indigo-50 text-indigo-700 font-medium" 
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center space-x-2 overflow-hidden">
                  <MessageSquare className={`h-4 w-4 shrink-0 ${currentSessionId === session.id ? "text-indigo-500" : "text-slate-400 group-hover:text-slate-600"}`} />
                  <span className="text-sm truncate">{session.title || "New Chat"}</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 text-slate-400 hover:text-red-500 rounded transition-all"
                  title="Delete Chat"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Workspace Tools */}
        <div>
          <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Workspace</h3>
          <div className="space-y-1">
            <button className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors">
              <Star className="h-4 w-4 text-slate-400" />
              <span className="text-sm">Favorites</span>
            </button>
            <button className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors">
              <Bookmark className="h-4 w-4 text-slate-400" />
              <span className="text-sm">Saved Prompts</span>
            </button>
            <button className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors">
              <Wrench className="h-4 w-4 text-slate-400" />
              <span className="text-sm">AI Tools</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 mt-auto border-t border-slate-200/50">
        <button className="w-full flex items-center space-x-2 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors font-medium">
          <Settings className="h-4 w-4 text-slate-500" />
          <span className="text-sm">Settings</span>
        </button>
      </div>
    </aside>
  );
}

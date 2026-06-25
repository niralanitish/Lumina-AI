import React from "react";
import { Activity, Clock, Database, ShieldCheck, Zap, Sparkles } from "lucide-react";
import { HealthStatus } from "../types";

interface RightPanelProps {
  health: HealthStatus | null;
  totalConversations: number;
}

export default function RightPanel({ health, totalConversations }: RightPanelProps) {
  return (
    <aside className="w-72 glass-panel border-l border-white/40 flex flex-col shrink-0 h-full p-5 space-y-6 overflow-y-auto custom-scrollbar">
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
          <Activity className="h-4 w-4 mr-2 text-indigo-500" />
          System Status
        </h2>
        
        <div className="space-y-3">
          <div className="bg-white/50 border border-slate-200 rounded-xl p-3 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-500 font-medium">AI Engine</span>
              {health?.aiConnected ? (
                <span className="flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wide">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1.5"></span>
                  Online
                </span>
              ) : (
                <span className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full uppercase tracking-wide">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mr-1.5"></span>
                  Offline
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400">Google Gemini GenAI via SDK</p>
          </div>

          <div className="bg-white/50 border border-slate-200 rounded-xl p-3 shadow-sm flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-slate-400" />
              <span className="text-xs text-slate-600 font-medium">API Secure</span>
            </div>
            <span className="text-xs font-semibold text-slate-700">Protected</span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
          <Database className="h-4 w-4 mr-2 text-blue-500" />
          Session Statistics
        </h2>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/50 border border-slate-200 rounded-xl p-3 shadow-sm text-center">
            <div className="text-2xl font-bold text-indigo-600 mb-1">{totalConversations}</div>
            <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Chats</div>
          </div>
          
          <div className="bg-white/50 border border-slate-200 rounded-xl p-3 shadow-sm text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">100%</div>
            <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Uptime</div>
          </div>
          
          <div className="bg-white/50 border border-slate-200 rounded-xl p-3 shadow-sm text-center col-span-2 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <span className="text-xs text-slate-600 font-medium">Avg Response</span>
            </div>
            <div className="flex items-center text-sm font-bold text-slate-700">
              <Zap className="h-3.5 w-3.5 text-amber-500 mr-1" />
              ~1.2s
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-auto pt-6">
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-10 text-indigo-600">
            <Sparkles className="h-16 w-16" />
          </div>
          <h3 className="text-xs font-bold text-indigo-800 mb-1">Lumina Pro</h3>
          <p className="text-[10px] text-indigo-600 mb-3 leading-relaxed">Upgrade to unleash unlimited premium tokens and advanced models.</p>
          <button className="w-full bg-white text-indigo-600 border border-indigo-200 text-xs font-bold py-1.5 rounded-lg shadow-sm hover:shadow transition-shadow">
            Upgrade Now
          </button>
        </div>
      </div>
    </aside>
  );
}

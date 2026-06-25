import React from "react";
import { Search, Moon, Sun, UserCircle, Sparkles } from "lucide-react";

export default function TopNav() {
  return (
    <header className="glass-header h-16 w-full flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center space-x-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-200">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-slate-800 tracking-tight text-lg leading-tight">Lumina AI</h1>
          <p className="text-[10px] font-semibold text-indigo-500 uppercase tracking-widest">Enterprise</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search conversations..." 
            className="pl-9 pr-4 py-2 w-64 bg-slate-100/50 border border-slate-200 rounded-full text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all text-slate-700 placeholder-slate-400"
          />
        </div>
        
        <button className="h-10 w-10 rounded-full flex items-center justify-center bg-slate-100/50 border border-slate-200 text-slate-600 hover:bg-slate-200/50 transition-colors">
          <Moon className="h-4 w-4" />
        </button>
        
        <button className="h-10 w-10 rounded-full flex items-center justify-center bg-gradient-to-r from-indigo-100 to-blue-100 border border-indigo-200 text-indigo-700 hover:shadow-md transition-all">
          <UserCircle className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}

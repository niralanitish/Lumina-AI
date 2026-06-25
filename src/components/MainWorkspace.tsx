import React, { useRef, useEffect, useState } from "react";
import { Send, Sparkles, User, Bot, Copy, Check, TerminalSquare, FileCode, Wand2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkGfm from "remark-gfm";
import { ChatSession } from "../types";
import { motion, AnimatePresence } from "framer-motion";

interface MainWorkspaceProps {
  session: ChatSession | null;
  inputValue: string;
  onInputChange: (val: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

const SUGGESTED_PROMPTS = [
  { icon: TerminalSquare, text: "Write a React login component" },
  { icon: FileCode, text: "Explain how closures work in JS" },
  { icon: Wand2, text: "Draft a professional follow-up email" },
];

export default function MainWorkspace({ session, inputValue, onInputChange, onSubmit, loading }: MainWorkspaceProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [session?.messages, loading]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const messages = session?.messages || [];
  const isWelcome = !session || messages.length <= 1;

  return (
    <main className="flex-1 flex flex-col relative overflow-hidden bg-white/40">
      <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
        {isWelcome ? (
          <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-8 animate-fade-in pb-20">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="h-20 w-20 rounded-3xl bg-gradient-to-tr from-indigo-500 via-blue-500 to-cyan-400 flex items-center justify-center shadow-xl shadow-indigo-200"
            >
              <Sparkles className="h-10 w-10 text-white" />
            </motion.div>
            <div className="space-y-3">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight">
                Welcome to <span className="text-gradient">Lumina AI</span>
              </h1>
              <p className="text-slate-500 text-sm md:text-base max-w-md mx-auto">
                Your premium enterprise intelligence workspace. How can I assist you with your projects today?
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mt-8">
              {SUGGESTED_PROMPTS.map((prompt, i) => {
                const Icon = prompt.icon;
                return (
                  <motion.button
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    key={i}
                    onClick={() => {
                      onInputChange(prompt.text);
                    }}
                    className="flex flex-col items-center text-center p-4 bg-white/70 border border-slate-200 rounded-2xl hover:bg-white hover:shadow-lg hover:border-indigo-200 transition-all group"
                  >
                    <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mb-3 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-slate-600">{prompt.text}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-8 pb-10">
            {messages.map((msg, idx) => {
              const isModel = msg.role === "model";
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id || idx} 
                  className={`flex items-start gap-4 ${isModel ? "justify-start" : "justify-end flex-row-reverse"}`}
                >
                  <div className={`shrink-0 h-10 w-10 rounded-xl flex items-center justify-center shadow-md ${
                    isModel ? "bg-gradient-to-tr from-indigo-500 to-blue-500 text-white" : "bg-white border border-slate-200 text-slate-600"
                  }`}>
                    {isModel ? <Bot className="h-5 w-5" /> : <User className="h-5 w-5" />}
                  </div>

                  <div className={`max-w-[85%] rounded-2xl p-5 shadow-sm border ${
                    isModel ? "bg-white border-slate-200" : "bg-indigo-50 border-indigo-100"
                  }`}>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {isModel ? "Lumina AI" : "You"}
                      </span>
                      {isModel && (
                        <button 
                          onClick={() => handleCopy(msg.content, msg.id)}
                          className="ml-auto text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      )}
                    </div>
                    
                    <div className="markdown-body text-slate-700">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ node, inline, className, children, ...props }: any) {
                            const match = /language-(\w+)/.exec(className || "");
                            return !inline && match ? (
                              <SyntaxHighlighter
                                style={oneLight}
                                language={match[1]}
                                PreTag="div"
                                {...props}
                              >
                                {String(children).replace(/\n$/, "")}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            {loading && (
              <div className="flex items-start gap-4 justify-start">
                <div className="shrink-0 h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-blue-500 text-white flex items-center justify-center shadow-md animate-pulse">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-indigo-400 animate-bounce"></div>
                  <div className="h-2 w-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        )}
      </div>

      <div className="p-4 md:p-6 bg-white/60 backdrop-blur-md border-t border-white/40">
        <div className="max-w-4xl mx-auto relative">
          <div className="relative flex items-end bg-white border border-slate-200 rounded-2xl shadow-sm focus-within:shadow-md focus-within:border-indigo-300 transition-all">
            <textarea
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSubmit();
                }
              }}
              placeholder="Ask Lumina anything..."
              className="w-full bg-transparent px-5 py-4 outline-none resize-none text-slate-700 text-sm placeholder-slate-400 max-h-40 min-h-[56px] custom-scrollbar"
              rows={1}
              disabled={loading}
            />
            <div className="p-2">
              <button
                onClick={onSubmit}
                disabled={loading || !inputValue.trim()}
                className="h-10 w-10 flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50 disabled:shadow-none"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="text-center text-slate-400 text-[10px] mt-2 font-medium">
            Lumina AI may produce inaccurate information about people, places, or facts.
          </div>
        </div>
      </div>
    </main>
  );
}

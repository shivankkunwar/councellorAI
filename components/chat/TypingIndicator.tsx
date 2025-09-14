"use client";

import { Bot } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function TypingIndicator() {
  return (
    <div className="flex gap-3 py-4 px-4 animate-fade-in">
      {/* Avatar */}
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarFallback className="bg-slate-700">
          <Bot className="w-4 h-4" />
        </AvatarFallback>
      </Avatar>

      {/* Typing Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-slate-400">AI Assistant</span>
          <span className="text-xs text-slate-500">typing...</span>
        </div>

        <div className="bg-white/8 text-slate-200 rounded-2xl px-4 py-3 mr-8 max-w-fit">
          <div className="flex items-center gap-1">
            <div className="typing-dot w-2 h-2 bg-slate-400 rounded-full"></div>
            <div className="typing-dot w-2 h-2 bg-slate-400 rounded-full"></div>
            <div className="typing-dot w-2 h-2 bg-slate-400 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}


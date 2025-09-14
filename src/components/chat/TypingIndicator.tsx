"use client";

import { Leaf } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function TypingIndicator() {
  return (
    <div className="flex w-full justify-start py-2.5 sm:py-4 px-0.5 sm:px-4 animate-fade-in">
      {/* Typing Content */}
      <div className="flex flex-col items-start max-w-[98%] sm:max-w-[78ch]">
        {/* Avatar, Name and timestamp above the bubble */}
        <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
          <Avatar className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0">
            <AvatarFallback className="bg-muted text-muted-foreground">
              <Leaf className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </AvatarFallback>
          </Avatar>
          <span className="text-[10px] sm:text-xs font-medium text-slate-400">Counselor</span>
          <span className="text-[10px] sm:text-xs text-slate-500">typing...</span>
        </div>

        <div className="bubble-ai text-secondary-foreground rounded-2xl px-2 sm:px-4 py-2 sm:py-3 w-full">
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


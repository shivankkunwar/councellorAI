"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble, type Message as MessageBubbleType } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { MessageCircle } from "lucide-react";

export interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  createdAt: Date;
}

interface TranscriptProps {
  messages: Message[];
  isHistoryLoading?: boolean;
  isReplying?: boolean;
}

export function Transcript({ messages, isHistoryLoading, isReplying }: TranscriptProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (endRef.current) {
      endRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  if (isHistoryLoading && messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-8 px-5 text-center sm:py-12 sm:px-8">
        <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <ScrollArea className="min-h-0 overflow-y-auto" ref={scrollRef}>
      <div className="min-h-full pb-2 sm:pb-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 px-5 text-center sm:py-12 sm:px-8">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <MessageCircle className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-medium text-slate-200 mb-2">
              Start a conversation
            </h3>
            <p className="text-slate-400 max-w-md text-sm sm:text-base">
              Ask a question to begin your AI-powered career counseling.
            </p>
            <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 w-full max-w-md">
              <div className="p-2 sm:p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-300">
                &quot;How do I transition to a tech career?&quot;
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-300">
                &quot;What skills should I focus on?&quot;
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-300">
                &quot;Help me prepare for interviews&quot;
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-300">
                &quot;How to negotiate salary?&quot;
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[1100px] px-1 sm:px-4 space-y-3 sm:space-y-4 py-4">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message as MessageBubbleType} />
            ))}
            {isReplying && <TypingIndicator />}
            <div ref={endRef} />
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

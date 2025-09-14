"use client";

import ReactMarkdown from "react-markdown";
import { Copy, User, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/utils";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Use copied state to show feedback
  const copyButtonText = copied ? "Copied!" : "Copy";

  return (
    <div className={`group flex w-full items-start gap-2 sm:gap-3 py-3 sm:py-4 px-2 sm:px-4 hover:bg-white/2 ${isUser ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <Avatar className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0">
        <AvatarFallback className={isUser ? "bg-violet-600" : "bg-slate-700"}>
          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
        </AvatarFallback>
      </Avatar>

      {/* Message Content */}
      <div className={`flex-1 min-w-0 ${isUser ? "text-right" : "text-left"}`}>
        <div className="flex items-center gap-2 mb-0.5 sm:mb-1">
          <span className="text-[10px] sm:text-xs font-medium text-slate-400">
            {isUser ? "You" : "AI Assistant"}
          </span>
          <span className="text-[10px] sm:text-xs text-slate-500">
            {formatTime(message.createdAt)}
          </span>
        </div>

        <div
          className={`relative inline-block max-w-[94%] sm:max-w-[78ch] break-words rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 text-[0.92rem] sm:text-[0.95rem] leading-relaxed shadow-sm hairline ${
            isUser
              ? "bubble-glass-user text-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          {isUser ? (
            <div className="whitespace-pre-wrap">{message.content}</div>
          ) : (
            <div className="prose prose-sm prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                  ul: ({ children }) => <ul className="mb-2 ml-4 list-disc last:mb-0">{children}</ul>,
                  ol: ({ children }) => <ol className="mb-2 ml-4 list-decimal last:mb-0">{children}</ol>,
                  li: ({ children }) => <li className="mb-1">{children}</li>,
                  code: ({ children }) => (
                    <code className="rounded bg-white/10 px-1 py-0.5 text-sm font-mono">
                      {children}
                    </code>
                  ),
                  pre: ({ children }) => (
                    <pre className="mb-2 overflow-x-auto rounded bg-white/10 p-3 text-sm">
                      {children}
                    </pre>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Copy Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 hover:bg-black/70"
            onClick={handleCopy}
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}

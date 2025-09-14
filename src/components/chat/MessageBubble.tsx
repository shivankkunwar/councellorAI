"use client";

import ReactMarkdown from "react-markdown";
import { Copy, User, Leaf, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/utils";
import { useState, useRef } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/lib/toast-context";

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
  const [showCopyButton, setShowCopyButton] = useState(false);
  const isUser = message.role === "user";
  const { showToast } = useToast();
  const copyButtonRef = useRef<HTMLButtonElement>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      showToast("Message copied to clipboard!", "success");

      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy text:", error);
      showToast("Failed to copy message. Please try again.", "error");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Only handle keyboard events on the message bubble itself, not on child elements
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.stopPropagation();
      handleCopy();
    }
  };

  const handleMouseEnter = () => {
    setShowCopyButton(true);
  };

  const handleMouseLeave = () => {
    setShowCopyButton(false);
  };

  const handleFocus = () => {
    setShowCopyButton(true);
  };

  const handleBlur = () => {
    setShowCopyButton(false);
  };

  return (
    <div className={`group flex w-full py-2.5 sm:py-4 px-0.5 sm:px-4 hover:bg-white/2 ${isUser ? "justify-end" : "justify-start"}`}>
      {/* Message Content */}
      <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} max-w-[98%] sm:max-w-[78ch]`}>
        {/* Avatar, Name and timestamp above the bubble */}
        <div className={`flex items-center gap-1.5 sm:gap-2 mb-1 ${isUser ? "flex-row-reverse" : ""}`}>
          <Avatar className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0">
            <AvatarFallback className={isUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}>
              {isUser ? <User className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" /> : <Leaf className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
            </AvatarFallback>
          </Avatar>
          <span className="text-[10px] sm:text-xs font-medium text-slate-400">
            {isUser ? "You" : "Counselor"}
          </span>
          <span className="text-[10px] sm:text-xs text-slate-500">
            {formatTime(message.createdAt)}
          </span>
        </div>

        <div
          className={`relative w-full break-words rounded-2xl px-2 sm:px-4 py-2 sm:py-3 text-[0.92rem] sm:text-[0.95rem] leading-relaxed shadow-sm hairline cursor-pointer transition-all hover:shadow-md focus:ring-2 focus:ring-violet-500/50 focus:outline-none ${
            isUser
              ? "bubble-glass-user text-foreground"
              : "bubble-ai text-secondary-foreground"
          }`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          tabIndex={0}
          role="button"
          aria-label={`Message from ${isUser ? "you" : "AI Assistant"}. Press Enter or Space to copy.`}
          onKeyDown={handleKeyDown}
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
            ref={copyButtonRef}
            variant="ghost"
            size="icon"
            className={`absolute -top-2 h-6 w-6 transition-all duration-200 bg-black/70 hover:bg-black/90 border border-white/20 ${
              showCopyButton ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
            } ${isUser ? "-left-2" : "-right-2"}`}
            onClick={handleCopy}
            aria-label={copied ? "Message copied!" : "Copy message"}
            title={copied ? "Message copied!" : "Click to copy message"}
          >
            {copied ? (
              <Check className="h-3 w-3 text-green-400" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Search, MessageCircle, Trash2, Edit3, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  lastMessageAt: Date;
  messageCount: number;
}

interface SidebarProps {
  sessions: ChatSession[];
  totalSessions?: number;
  hasMoreSessions?: boolean;
  activeId?: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
}

export function Sidebar({
  sessions,
  totalSessions = 0,
  hasMoreSessions = false,
  activeId,
  onSelect,
  onDelete,
  onRename,
  onLoadMore,
  isLoadingMore = false
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const filteredSessions = sessions.filter((session) =>
    session.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRename = (session: ChatSession) => {
    setEditingId(session.id);
    setEditTitle(session.title);
  };

  const confirmRename = (id: string) => {
    if (editTitle.trim()) {
      onRename(id, editTitle.trim());
    }
    setEditingId(null);
    setEditTitle("");
  };

  return (
    <div className="flex h-full flex-col">
      {/* Search */}
      <div className="p-3 pb-2 border-b border-white/10 sticky top-0 z-10 bg-black/30 backdrop-blur supports-[backdrop-filter]:bg-black/20">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 focus-ring"
          />
        </div>
      </div>

      {/* Sessions List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {filteredSessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <MessageCircle className="h-8 w-8 text-slate-500 mb-2" />
              <p className="text-sm text-slate-400">
                {searchQuery ? "No matching conversations" : "No conversations yet"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {!searchQuery && "Start a new chat to begin"}
              </p>
            </div>
          ) : (
            filteredSessions.map((session) => (
              <div
                key={session.id}
                className={`group relative rounded-xl p-3 cursor-pointer transition-colors hover:bg-white/5 ${
                  activeId === session.id ? "bg-white/10 ring-1 ring-ring/40" : ""
                }`}
                onClick={() => onSelect(session.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0 mr-2">
                    {editingId === session.id ? (
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={() => confirmRename(session.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            confirmRename(session.id);
                          } else if (e.key === "Escape") {
                            setEditingId(null);
                            setEditTitle("");
                          }
                        }}
                        className="h-6 text-sm"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <h3 className="font-medium text-sm text-slate-200 truncate mb-1">
                        {session.title}
                      </h3>
                    )}
                    
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{formatDate(session.lastMessageAt)}</span>
                      <span>•</span>
                      <span>{session.messageCount} messages</span>
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => handleRename(session)}>
                        <Edit3 className="mr-2 h-4 w-4" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => onDelete(session.id)}
                        className="text-red-400 focus:text-red-300"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))
          )}

          {/* Load More Button */}
          {hasMoreSessions && onLoadMore && !searchQuery && (
            <div className="px-2 py-3 border-t border-white/10">
              <Button
                variant="ghost"
                size="sm"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                className="w-full text-slate-400 hover:text-slate-200 hover:bg-white/5 h-8"
              >
                {isLoadingMore ? (
                  <>
                    <div className="w-3 h-3 border border-slate-400 border-t-transparent rounded-full animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3 mr-2" />
                    Load More ({totalSessions - sessions.length} remaining)
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

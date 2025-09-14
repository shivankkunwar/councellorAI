"use client";

import { MoreHorizontal, Edit3, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ChatHeaderProps {
  title: string;
  messageCount?: number;
  onRename?: () => void;
  onDelete?: () => void;
}

export function ChatHeader({ title, messageCount = 0, onRename, onDelete }: ChatHeaderProps) {
  return (
    <div className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-white/10 px-4 backdrop-blur supports-[backdrop-filter]:bg-black/20">
      <div className="flex-1 min-w-0">
        <h1 className="truncate font-medium text-slate-200">{title}</h1>
        {messageCount > 0 && (
          <p className="text-xs text-slate-500">{messageCount} messages</p>
        )}
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 focus-ring"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={onRename}>
            <Edit3 className="mr-2 h-4 w-4" />
            Rename conversation
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={onDelete}
            className="text-red-400 focus:text-red-300"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete conversation
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

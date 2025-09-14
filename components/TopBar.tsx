"use client";

import { Moon, Sun, Plus, Settings, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface TopBarProps {
  onNewChat: () => void;
}

export function TopBar({ onNewChat }: TopBarProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex w-full items-center gap-2">
      {/* Brand */}
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
          <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
        </div>
        <div className="font-semibold tracking-tight text-slate-200 text-sm sm:text-base">
          Career Counselor
        </div>
      </div>

      {/* New Chat Button */}
      <div className="ml-2 sm:ml-4">
        <Button size="sm" variant="secondary" className="focus-ring hidden xs:inline-flex sm:inline-flex" onClick={onNewChat}>
          <Plus className="mr-1 h-4 w-4" /> New Chat
        </Button>
        <Button size="icon" variant="ghost" className="focus-ring sm:hidden" onClick={onNewChat}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Right Actions */}
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Button
          size="icon"
          variant="ghost"
          className="focus-ring"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
        
        <Button size="icon" variant="ghost" className="focus-ring hidden sm:inline-flex">
          <Settings className="h-4 w-4" />
        </Button>

        <Avatar className="w-7 h-7 sm:w-8 sm:h-8">
          <AvatarFallback className="bg-violet-600 text-white text-xs">
            U
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}

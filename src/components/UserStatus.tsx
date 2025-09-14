"use client";

import { User, LogIn, UserPlus, Shield, Info, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { trpc } from "@/utils/trpc";

interface UserStatusProps {
  conversationCount?: number;
  isAuthenticated?: boolean;
  user?: { name: string; email: string } | null;
  token?: string | null;
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
  onLogoutClick?: () => void;
}

export function UserStatus({
  conversationCount = 0,
  isAuthenticated = false,
  user,
  token,
  onLoginClick,
  onRegisterClick,
  onLogoutClick
}: UserStatusProps) {
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogout = async () => {
    try {
      if (token) {
        await logoutMutation.mutateAsync({ token });
      }
      onLogoutClick?.();
    } catch (error) {
      console.error("Logout failed:", error);
      // Still call onLogoutClick even if API fails
      onLogoutClick?.();
    }
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 focus-ring"
          title={isAuthenticated ? user?.name || "User" : "Sign In"}
        >
          <User className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        {isAuthenticated && user ? (
          <>
            <div className="px-2 py-1.5">
              <div className="flex items-center gap-2 mb-1">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-medium text-sm">{user.name}</span>
              </div>
              <p className="text-xs text-slate-500">
                {conversationCount} conversation{conversationCount !== 1 ? 's' : ''}
              </p>
            </div>

            <DropdownMenuSeparator />

            <DropdownMenuItem className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <div className="flex flex-col">
                <span className="text-sm">Account Settings</span>
                <span className="text-xs text-slate-500">{user.email}</span>
              </div>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className={`flex items-center gap-2 text-destructive focus:text-destructive ${
                logoutMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <LogOut className="h-4 w-4" />
              <span className="text-sm">
                {logoutMutation.isPending ? "Signing out..." : "Sign Out"}
              </span>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <div className="px-2 py-1.5">
              <div className="flex items-center gap-2 mb-1">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-medium text-sm">Guest User</span>
              </div>
              <p className="text-xs text-slate-500">
                {conversationCount} conversation{conversationCount !== 1 ? 's' : ''}
              </p>
            </div>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={onLoginClick} className="flex items-center gap-2">
              <LogIn className="h-4 w-4" />
              <span className="text-sm">Sign In</span>
            </DropdownMenuItem>

            <DropdownMenuItem onClick={onRegisterClick} className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              <span className="text-sm">Create Account</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              <div className="flex flex-col">
                <span className="text-sm">How it works</span>
                <span className="text-xs text-slate-500">AI-powered career guidance</span>
              </div>
            </DropdownMenuItem>

            <div className="px-2 py-1.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                💡 <strong>Tip:</strong> Sign in to save your conversations across devices.
              </p>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

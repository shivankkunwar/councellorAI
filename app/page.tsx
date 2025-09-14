"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Sidebar } from "@/components/Sidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { Transcript } from "@/components/chat/Transcript";
import { Composer } from "@/components/chat/Composer";
import { UserStatus } from "@/components/UserStatus";
import { AuthModal } from "@/components/auth/AuthModal";
import { useAuth } from "@/lib/auth-context";
import { trpc } from "@/utils/trpc";

export default function Home() {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Always call useAuth but handle SSR gracefully
  const { user, token, isAuthenticated, logout } = useAuth();

  // tRPC hooks
  const utils = trpc.useUtils();
  const { data: sessionsData } = trpc.chat.listSessions.useQuery();
  const { data: messagesData, isLoading: messagesLoading } = trpc.chat.listMessages.useQuery(
    { sessionId: activeSessionId! },
    { enabled: !!activeSessionId }
  );
  const createSessionMutation = trpc.chat.createSession.useMutation();
  const sendMessageMutation = trpc.chat.sendMessage.useMutation();
  const renameSessionMutation = trpc.chat.renameSession.useMutation();
  const deleteSessionMutation = trpc.chat.deleteSession.useMutation();

  const sessions = (sessionsData?.items || [])
    .filter((s: any) => ((s?.messageCount ?? 0) > 0))
    .map(session => ({
      ...session,
      createdAt: new Date(session.createdAt),
      lastMessageAt: new Date(session.lastMessageAt),
    }));
  const currentMessages = messagesData?.items?.filter((msg): msg is typeof msg & { role: "user" | "assistant" } => msg.role !== "system").map(msg => ({
    ...msg,
    createdAt: new Date(msg.createdAt),
  })) || [];
  const activeSession = sessions.find(s => s.id === activeSessionId);
  const isLoading = sendMessageMutation.isPending || messagesLoading;

  // Reset to a fresh state without creating a session
  const handleNewChat = () => {
    setActiveSessionId(null);
  };

  // Handle selecting a session
  const handleSelectSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
    // Close any open dropdowns/modals by triggering a state update
    // The Sidebar component should handle closing its own dropdowns
  };

  // Handle deleting a session
  const handleDeleteSession = async (sessionId: string) => {
    if (!confirm("Are you sure you want to delete this conversation?")) return;

    try {
      await deleteSessionMutation.mutateAsync({ sessionId });
      // Refresh sessions list
      utils.chat.listSessions.invalidate();

      // If we deleted the active session, select another one
      if (activeSessionId === sessionId) {
        const remainingSessions = sessions.filter(s => s.id !== sessionId);
        setActiveSessionId(remainingSessions[0]?.id || null);
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  // Handle renaming a session
  const handleRenameSession = async (sessionId: string, newTitle: string) => {
    try {
      await renameSessionMutation.mutateAsync({ sessionId, title: newTitle });
      // Refresh sessions list
      utils.chat.listSessions.invalidate();
    } catch (error) {
      console.error("Failed to rename session:", error);
    }
  };

  // Handle sending a message
  const handleSendMessage = async (content: string) => {
    // Check if user is authenticated (for guest users, show auth modal)
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    try {
      let sessionId = activeSessionId;
      if (!sessionId) {
        const newSession = await createSessionMutation.mutateAsync({ title: "New Conversation" });
        sessionId = newSession.id;
        setActiveSessionId(sessionId);
      }

      await sendMessageMutation.mutateAsync({ sessionId, content });

      // Refresh messages and sessions
      if (sessionId) {
        utils.chat.listMessages.invalidate({ sessionId });
      }
      utils.chat.listSessions.invalidate();
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  // Authentication handlers
  const handleAuthSuccess = () => {
    setShowAuthModal(false);
  };

  const handleLoginClick = () => {
    setShowAuthModal(true);
  };

  const handleRegisterClick = () => {
    setShowAuthModal(true);
  };

  return (
    <AppShell
      topbar={
        <div className="flex w-full items-center gap-2">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary">
              <span className="text-sm sm:text-base">⚡</span>
            </div>
            <div className="font-semibold tracking-tight text-slate-200 text-sm sm:text-base">
              Career Counselor
            </div>
          </div>

          {/* New Chat Button */}
          <div className="ml-2 sm:ml-4">
            <button
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 h-8 px-2 sm:px-3 text-xs sm:text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <span className="text-sm">+</span>
              <span className="hidden xs:inline">New Chat</span>
            </button>
          </div>

          {/* Right Actions */}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <UserStatus
              conversationCount={sessions.length}
              isAuthenticated={isAuthenticated}
              user={user}
              token={token}
              onLoginClick={handleLoginClick}
              onRegisterClick={handleRegisterClick}
              onLogoutClick={logout}
            />
          </div>
        </div>
      }
      sidebar={
        <Sidebar
          sessions={sessions}
          activeId={activeSessionId}
          onSelect={handleSelectSession}
          onDelete={handleDeleteSession}
          onRename={handleRenameSession}
        />
      }
    >
      {activeSession ? (
        <div className="grid h-full grid-rows-[auto_1fr_auto]">
          <ChatHeader
            title={activeSession.title}
            messageCount={currentMessages.length}
            onRename={() => {
              const newTitle = prompt("Enter new conversation title:", activeSession.title);
              if (newTitle && newTitle.trim()) {
                handleRenameSession(activeSession.id, newTitle.trim());
              }
            }}
            onDelete={() => {
              if (confirm("Are you sure you want to delete this conversation?")) {
                handleDeleteSession(activeSession.id);
              }
            }}
          />
          <Transcript messages={currentMessages} isLoading={isLoading} />
          <Composer key={activeSessionId || "new"} onSend={handleSendMessage} disabled={isLoading} />
        </div>
      ) : (
        <div className="grid h-full grid-rows-[1fr_auto]">
          <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-2xl mx-auto">
            <div className="mb-8">
              <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                <span className="text-3xl">🎯</span>
              </div>
              <h2 className="text-2xl font-semibold text-slate-200 mb-3">
                Start a conversation
              </h2>
              <p className="text-slate-400 text-lg mb-6 leading-relaxed">
                Ask me about career guidance, job searching, skill development, or any professional advice you need.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 w-full max-w-lg">
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4 text-left">
                <div className="text-accent-foreground mb-2">💼</div>
                <h3 className="font-medium text-slate-200 mb-1">Career Guidance</h3>
                <p className="text-sm text-slate-400">Get advice on career paths and transitions</p>
              </div>
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4 text-left">
                <div className="text-accent-foreground mb-2">📋</div>
                <h3 className="font-medium text-slate-200 mb-1">Interview Prep</h3>
                <p className="text-sm text-slate-400">Practice interviews and get feedback</p>
              </div>
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4 text-left">
                <div className="text-accent-foreground mb-2">💰</div>
                <h3 className="font-medium text-slate-200 mb-1">Salary Negotiation</h3>
                <p className="text-sm text-slate-400">Learn negotiation strategies</p>
              </div>
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4 text-left">
                <div className="text-accent-foreground mb-2">📈</div>
                <h3 className="font-medium text-slate-200 mb-1">Skill Development</h3>
                <p className="text-sm text-slate-400">Plan your learning journey</p>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              All conversations are private and stored securely
            </p>
          </div>
          <Composer key="new" onSend={handleSendMessage} disabled={isLoading} />
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </AppShell>
  );
}

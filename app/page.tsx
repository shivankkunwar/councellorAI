"use client";

// Runtime rendering flags are defined in layout.tsx

import { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { AppShell } from "@/components/AppShell";
import { Sidebar } from "@/components/Sidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { Transcript } from "@/components/chat/Transcript";
import { Composer } from "@/components/chat/Composer";
import { UserStatus } from "@/components/UserStatus";
import { AuthModal } from "@/components/auth/AuthModal";
import { useAuth } from "@/lib/auth-context";
import { trpc } from "@/utils/trpc";

function HomeContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [localMessages, setLocalMessages] = useState<Array<{
    sessionId: string;
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: Date;
  }>>([]);
  const [sessionsLimit, setSessionsLimit] = useState(20);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [awaitingAssistant, setAwaitingAssistant] = useState(false);
  const [awaitingSessionId, setAwaitingSessionId] = useState<string | null>(null);

  // Always call useAuth but handle SSR gracefully
  const { user, token, isAuthenticated, logout } = useAuth();

  // Effect to set initial session from URL on mount
  useEffect(() => {
    const sessionIdFromUrl = searchParams.get('sessionId');
    if (sessionIdFromUrl) {
      setActiveSessionId(sessionIdFromUrl);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Effect to update URL when activeSessionId changes
  useEffect(() => {
    const currentParams = new URLSearchParams(Array.from(searchParams.entries()));
    if (activeSessionId) {
      currentParams.set('sessionId', activeSessionId);
    } else {
      currentParams.delete('sessionId');
    }
    const search = currentParams.toString();
    const query = search ? `?${search}` : "";
    router.replace(`${pathname}${query}`, { scroll: false });
  }, [activeSessionId, pathname, router, searchParams]);

  // tRPC hooks
  const utils = trpc.useUtils();
  const { data: sessionsData } = trpc.chat.listSessions.useQuery({
    limit: sessionsLimit,
    offset: 0
  });

  const isValidSessionId = !!activeSessionId && !activeSessionId.startsWith("temp-");
  const { data: messagesData, isLoading: isHistoryLoading } = trpc.chat.listMessages.useQuery(
    { sessionId: activeSessionId as string },
    { enabled: isValidSessionId }
  );

  // Clear only local (optimistic) messages that have been echoed by the server
  useEffect(() => {
    if (!isValidSessionId || !messagesData?.items) return;

    const serverKeys = new Set(
      messagesData.items
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => `${m.role}__${m.content.trim()}`)
    );

    const hasLocalForSession = localMessages.some((m) => m.sessionId === activeSessionId);
    if (!hasLocalForSession) return;

    setLocalMessages((prev) => {
      let changed = false;
      const next = prev.filter((m) => {
        if (m.sessionId !== activeSessionId) return true;
        const key = `${m.role}__${m.content.trim()}`;
        const shouldRemove = serverKeys.has(key);
        if (shouldRemove) changed = true;
        return !shouldRemove;
      });
      return changed ? next : prev;
    });
  }, [messagesData, localMessages, activeSessionId, isValidSessionId]);

  const createSessionMutation = trpc.chat.createSession.useMutation();
  const sendMessageMutation = trpc.chat.sendMessage.useMutation();
  const renameSessionMutation = trpc.chat.renameSession.useMutation();
  const deleteSessionMutation = trpc.chat.deleteSession.useMutation();

  // Clear typing indicator when sendMessage completes (success or error)
  useEffect(() => {
    if (sendMessageMutation.isSuccess || sendMessageMutation.isError) {
      // Give a small delay to allow the server response to be processed first
      const timer = setTimeout(() => {
        setAwaitingAssistant(false);
        setAwaitingSessionId(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [sendMessageMutation.isSuccess, sendMessageMutation.isError]);

  const sessions = (sessionsData?.items || [])
    .filter((s: { messageCount?: number }) => ((s?.messageCount ?? 0) > 0))
    .map(session => ({
      ...session,
      createdAt: new Date(session.createdAt),
      lastMessageAt: new Date(session.lastMessageAt),
    }));

  const totalSessions = sessionsData?.total ?? 0;
  const hasMoreSessions = sessionsData?.hasMore ?? false;
  const serverMessages = useMemo(() =>
    messagesData?.items?.filter((msg): msg is typeof msg & { role: "user" | "assistant" } => msg.role !== "system").map(msg => ({
      ...msg,
      createdAt: new Date(msg.createdAt),
    })) || [],
    [messagesData?.items]
  );

  const currentMessages = [
    ...serverMessages,
    ...localMessages.filter((localMsg) => localMsg.sessionId === activeSessionId),
  ].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const activeSession = sessions.find(s => s.id === activeSessionId);
  const isSending = sendMessageMutation.isPending;
  const isReplying = isSending || (awaitingAssistant && activeSessionId === awaitingSessionId);

  // Keep typing indicator visible until the first assistant message arrives
  useEffect(() => {
    if (!awaitingAssistant) return;
    if (!activeSessionId || activeSessionId !== awaitingSessionId) return;

    const lastAssistant = [...serverMessages].reverse().find((m) => m.role === "assistant");
    if (lastAssistant) {
      // Clear typing indicator when we receive an assistant message for this session
      setAwaitingAssistant(false);
      setAwaitingSessionId(null);
    }
  }, [serverMessages, awaitingAssistant, activeSessionId, awaitingSessionId]);

  // Fallback: Clear typing indicator after 30 seconds to prevent infinite loading
  useEffect(() => {
    if (!awaitingAssistant) return;

    const timeout = setTimeout(() => {
      console.warn("Typing indicator timeout - clearing after 30 seconds");
      setAwaitingAssistant(false);
      setAwaitingSessionId(null);
    }, 30000); // 30 second timeout

    return () => clearTimeout(timeout);
  }, [awaitingAssistant]);

  // Reset to a fresh state without creating a session
  const handleNewChat = () => {
    setActiveSessionId(null);
    setLocalMessages([]);
    setSessionsLimit(20);
    setAwaitingAssistant(false);
    setAwaitingSessionId(null);
  };

  // Handle selecting a session
  const handleSelectSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
    setLocalMessages([]);
    // Always clear typing indicator when switching sessions
    setAwaitingAssistant(false);
    setAwaitingSessionId(null);
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!confirm("Are you sure you want to delete this conversation?")) return;

    try {
      await deleteSessionMutation.mutateAsync({ sessionId });
      utils.chat.listSessions.invalidate();

      if (activeSessionId === sessionId) {
        const remainingSessions = sessions.filter(s => s.id !== sessionId);
        setActiveSessionId(remainingSessions[0]?.id || null);
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  const handleRenameSession = async (sessionId: string, newTitle: string) => {
    try {
      await renameSessionMutation.mutateAsync({ sessionId, title: newTitle });
      utils.chat.listSessions.invalidate();
    } catch (error) {
      console.error("Failed to rename session:", error);
    }
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMoreSessions) {
      setIsLoadingMore(true);
      setSessionsLimit(prev => prev + 20);
      // Let the query refetch handle setting isLoadingMore back to false
      // This is simpler than manual state management here
    }
  };

  useEffect(() => {
    if (sessionsData) {
      setIsLoadingMore(false);
    }
  }, [sessionsData]);

  // When auth status changes, reset view and refetch sessions for the current identity
  useEffect(() => {
    // Clear current view to avoid showing previous user's/guest's sessions
    setActiveSessionId(null);
    setLocalMessages([]);
    setSessionsLimit(20);
    setAwaitingAssistant(false);
    setAwaitingSessionId(null);
    // Refetch the sessions list for the new auth state
    utils.chat.listSessions.invalidate();
  }, [isAuthenticated, utils.chat.listSessions]);

  // Clear typing indicator when switching sessions
  useEffect(() => {
    if (awaitingAssistant && awaitingSessionId && activeSessionId !== awaitingSessionId) {
      setAwaitingAssistant(false);
      setAwaitingSessionId(null);
    }
  }, [activeSessionId, awaitingAssistant, awaitingSessionId]);

  const handleSendMessage = async (content: string) => {
    if (isReplying) return;
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    let currentSessionId = activeSessionId;
    const isNewSession = !currentSessionId;

    if (isNewSession) {
      const tempId = `temp-${Date.now()}`;
      setActiveSessionId(tempId);
      currentSessionId = tempId;
    }

    const userMessage = {
      sessionId: currentSessionId as string,
      id: `temp-msg-${Date.now()}`,
      role: "user" as const,
      content,
      createdAt: new Date(),
    };
    setLocalMessages((prev) => [...prev, userMessage]);
    setAwaitingAssistant(true);
    setAwaitingSessionId(currentSessionId as string);

    try {
      let finalSessionId = currentSessionId;
      if (isNewSession) {
        const newSession = await createSessionMutation.mutateAsync({ title: "New Conversation" });
        finalSessionId = newSession.id;

        setLocalMessages((prev) =>
          prev.map((m) => (m.sessionId === currentSessionId ? { ...m, sessionId: finalSessionId! } : m))
        );
        setActiveSessionId(finalSessionId);
        // Update awaiting session id from temp to final id
        setAwaitingSessionId(finalSessionId);
      }

      await sendMessageMutation.mutateAsync({ sessionId: finalSessionId as string, content });
      utils.chat.listMessages.invalidate({ sessionId: finalSessionId as string });
      utils.chat.listSessions.invalidate();
    } catch (error) {
      console.error("Failed to send message:", error);
      setLocalMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      // Clear typing indicator immediately on error
      setAwaitingAssistant(false);
      setAwaitingSessionId(null);
    }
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
          totalSessions={totalSessions}
          hasMoreSessions={hasMoreSessions}
          activeId={activeSessionId}
          onSelect={handleSelectSession}
          onDelete={handleDeleteSession}
          onRename={handleRenameSession}
          onLoadMore={handleLoadMore}
          isLoadingMore={isLoadingMore}
        />
      }
    >
      {activeSessionId ? (
        <div className="grid h-full grid-rows-[auto_1fr_auto]">
          <ChatHeader
            title={activeSession?.title ?? "New Conversation"}
            messageCount={currentMessages.length}
            onRename={activeSession ? () => {
              const newTitle = prompt("Enter new conversation title:", activeSession.title);
              if (newTitle && newTitle.trim()) {
                handleRenameSession(activeSession.id, newTitle.trim());
              }
            } : undefined}
            onDelete={activeSession ? () => {
              if (confirm("Are you sure you want to delete this conversation?")) {
                handleDeleteSession(activeSession.id);
              }
            } : undefined}
          />
          <Transcript messages={currentMessages} isHistoryLoading={isHistoryLoading} isReplying={isReplying} />
          <Composer key={activeSessionId || "new"} onSend={handleSendMessage} disabled={isSending} />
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
          <Composer key="new" onSend={handleSendMessage} disabled={isSending} />
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </AppShell>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}

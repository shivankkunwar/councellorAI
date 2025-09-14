"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { TopBar } from "@/components/TopBar";
import { Sidebar } from "@/components/Sidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { Transcript } from "@/components/chat/Transcript";
import { Composer } from "@/components/chat/Composer";
import { trpc } from "@/utils/trpc";

export default function Home() {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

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

  const sessions = sessionsData?.items?.map(session => ({
    ...session,
    createdAt: new Date(session.createdAt),
    lastMessageAt: new Date(session.lastMessageAt),
  })) || [];
  const currentMessages = messagesData?.items?.filter((msg): msg is typeof msg & { role: "user" | "assistant" } => msg.role !== "system").map(msg => ({
    ...msg,
    createdAt: new Date(msg.createdAt),
  })) || [];
  const activeSession = sessions.find(s => s.id === activeSessionId);
  const isLoading = sendMessageMutation.isPending || messagesLoading;

  // Handle creating a new chat session
  const handleNewChat = async () => {
    try {
      const newSession = await createSessionMutation.mutateAsync({
        title: "New Conversation"
      });
      setActiveSessionId(newSession.id);
      // Refresh sessions list
      utils.chat.listSessions.invalidate();
    } catch (error) {
      console.error("Failed to create session:", error);
    }
  };

  // Handle selecting a session
  const handleSelectSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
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
    if (!activeSessionId) return;

    try {
      await sendMessageMutation.mutateAsync({
        sessionId: activeSessionId,
        content
      });

      // Refresh messages and sessions
      utils.chat.listMessages.invalidate({ sessionId: activeSessionId });
      utils.chat.listSessions.invalidate();
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  return (
    <AppShell
      topbar={<TopBar onNewChat={handleNewChat} />}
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
          <Composer onSend={handleSendMessage} disabled={isLoading} />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
          <div className="mb-6">
            <div className="w-16 h-16 bg-violet-600/10 rounded-full flex items-center justify-center mb-4 mx-auto">
              <span className="text-2xl">💬</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-200 mb-2">
              Welcome to Career Counselor
            </h2>
            <p className="text-slate-400 max-w-md">
              Start a new conversation to get personalized career guidance and advice from our AI counselor.
            </p>
          </div>
          <button
            onClick={handleNewChat}
            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Start New Conversation
          </button>
        </div>
      )}
    </AppShell>
  );
}

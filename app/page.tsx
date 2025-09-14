"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { TopBar } from "@/components/TopBar";
import { Sidebar, type ChatSession } from "@/components/Sidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { Transcript } from "@/components/chat/Transcript";
import { Composer } from "@/components/chat/Composer";
import type { Message } from "@/components/chat/MessageBubble";
import {
  mockSessions,
  mockMessages,
  generateMockAIResponse,
  createNewSession,
  createMessage,
} from "@/lib/mock-data";

export default function Home() {
  const [sessions, setSessions] = useState<ChatSession[]>(mockSessions);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(mockSessions[0]?.id || null);
  const [messages, setMessages] = useState<Record<string, Message[]>>(mockMessages);
  const [isLoading, setIsLoading] = useState(false);

  const activeSession = sessions.find(s => s.id === activeSessionId);
  const currentMessages = activeSessionId ? messages[activeSessionId] || [] : [];

  // Handle creating a new chat session
  const handleNewChat = () => {
    const newSession = createNewSession();
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setMessages(prev => ({ ...prev, [newSession.id]: [] }));
  };

  // Handle selecting a session
  const handleSelectSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
  };

  // Handle deleting a session
  const handleDeleteSession = (sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    setMessages(prev => {
      const { [sessionId]: _, ...rest } = prev;
      return rest;
    });
    
    // If we deleted the active session, select another one
    if (activeSessionId === sessionId) {
      const remainingSessions = sessions.filter(s => s.id !== sessionId);
      setActiveSessionId(remainingSessions[0]?.id || null);
    }
  };

  // Handle renaming a session
  const handleRenameSession = (sessionId: string, newTitle: string) => {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, title: newTitle }
        : session
    ));
  };

  // Handle sending a message
  const handleSendMessage = async (content: string) => {
    if (!activeSessionId) return;

    const userMessage = createMessage("user", content);
    
    // Add user message
    setMessages(prev => ({
      ...prev,
      [activeSessionId]: [...(prev[activeSessionId] || []), userMessage]
    }));

    // Update session stats
    setSessions(prev => prev.map(session => 
      session.id === activeSessionId
        ? { 
            ...session, 
            lastMessageAt: new Date(),
            messageCount: session.messageCount + 1,
            // Auto-generate title from first message if it's still "New Conversation"
            title: session.title === "New Conversation" && session.messageCount === 0
              ? content.slice(0, 50) + (content.length > 50 ? "..." : "")
              : session.title
          }
        : session
    ));

    // Show loading state
    setIsLoading(true);

    // Simulate AI response delay
    setTimeout(() => {
      const aiResponse = generateMockAIResponse(content);
      const assistantMessage = createMessage("assistant", aiResponse);
      
      setMessages(prev => ({
        ...prev,
        [activeSessionId]: [...(prev[activeSessionId] || []), userMessage, assistantMessage]
      }));

      // Update session stats for AI message
      setSessions(prev => prev.map(session => 
        session.id === activeSessionId
          ? { 
              ...session, 
              lastMessageAt: new Date(),
              messageCount: session.messageCount + 1
            }
          : session
      ));

      setIsLoading(false);
    }, 1500 + Math.random() * 1000); // 1.5-2.5 second delay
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

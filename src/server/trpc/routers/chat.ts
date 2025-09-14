import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { chatSessions, messages } from "../../db/schema";
import { eq, and, desc, asc, count } from "drizzle-orm";
import { getAssistantReply } from "../../ai/openrouter";

export const chatRouter = router({
  // Create a new chat session
  createSession: publicProcedure
    .input(z.object({
      title: z.string().min(1).optional()
    }).optional())
    .mutation(async ({ ctx, input }) => {
      const [session] = await ctx.db.insert(chatSessions).values({
        title: input?.title ?? "New Conversation",
        anonId: ctx.anonId,
        lastMessageAt: new Date(),
      }).returning({
        id: chatSessions.id,
        title: chatSessions.title,
        createdAt: chatSessions.createdAt,
      });

      return session;
    }),

  // Get all sessions for the current user
  listSessions: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(50)
    }).optional())
    .query(async ({ ctx, input }) => {
      const sessions = await ctx.db
        .select({
          id: chatSessions.id,
          title: chatSessions.title,
          createdAt: chatSessions.createdAt,
          lastMessageAt: chatSessions.lastMessageAt,
          messageCount: chatSessions.id, // We'll count messages separately
        })
        .from(chatSessions)
        .where(eq(chatSessions.anonId, ctx.anonId))
        .orderBy(desc(chatSessions.lastMessageAt))
        .limit(input?.limit ?? 50);

      // Get message counts for each session
      const sessionsWithCounts = await Promise.all(
        sessions.map(async (session) => {
          const result = await ctx.db
            .select({ value: count() })
            .from(messages)
            .where(eq(messages.sessionId, session.id));

          const messageCount = Number(result[0]?.value ?? 0);

          return {
            ...session,
            messageCount,
          };
        })
      );

      return { items: sessionsWithCounts };
    }),

  // Get messages for a specific session
  listMessages: publicProcedure
    .input(z.object({
      sessionId: z.string().uuid(),
      limit: z.number().min(1).max(200).default(200)
    }))
    .query(async ({ ctx, input }) => {
      // First verify the session belongs to this user
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.anonId, ctx.anonId)
        ));

      if (!session) {
        throw new Error("Session not found or access denied");
      }

      const messageList = await ctx.db
        .select({
          id: messages.id,
          role: messages.role,
          content: messages.content,
          createdAt: messages.createdAt,
        })
        .from(messages)
        .where(eq(messages.sessionId, input.sessionId))
        .orderBy(asc(messages.createdAt))
        .limit(input.limit);

      return { items: messageList };
    }),

  // Send a message and get AI response
  sendMessage: publicProcedure
    .input(z.object({
      sessionId: z.string().uuid(),
      content: z.string().min(1).max(2000)
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify session ownership
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.anonId, ctx.anonId)
        ));

      if (!session) {
        throw new Error("Session not found or access denied");
      }

      // Save user message
      await ctx.db.insert(messages).values({
        sessionId: input.sessionId,
        role: "user",
        content: input.content,
      });

      // Get AI response
      const aiResponse = await getAssistantReply(input.sessionId, input.content);

      // Save AI response
      const [aiMessage] = await ctx.db.insert(messages).values({
        sessionId: input.sessionId,
        role: "assistant",
        content: aiResponse,
      }).returning({
        id: messages.id,
        content: messages.content,
        createdAt: messages.createdAt,
      });

      // Update session's last message timestamp
      await ctx.db
        .update(chatSessions)
        .set({
          lastMessageAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(chatSessions.id, input.sessionId));

      return aiMessage;
    }),

  // Rename a session
  renameSession: publicProcedure
    .input(z.object({
      sessionId: z.string().uuid(),
      title: z.string().min(1).max(100)
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify session ownership
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.anonId, ctx.anonId)
        ));

      if (!session) {
        throw new Error("Session not found or access denied");
      }

      await ctx.db
        .update(chatSessions)
        .set({
          title: input.title,
          updatedAt: new Date(),
        })
        .where(eq(chatSessions.id, input.sessionId));

      return { success: true };
    }),

  // Delete a session
  deleteSession: publicProcedure
    .input(z.object({
      sessionId: z.string().uuid()
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify session ownership
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(and(
          eq(chatSessions.id, input.sessionId),
          eq(chatSessions.anonId, ctx.anonId)
        ));

      if (!session) {
        throw new Error("Session not found or access denied");
      }

      // Delete the session (messages will be cascade deleted due to foreign key constraint)
      await ctx.db
        .delete(chatSessions)
        .where(eq(chatSessions.id, input.sessionId));

      return { success: true };
    }),
});

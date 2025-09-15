import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { chatSessions, messages } from "../../db/schema";
import { eq, and, desc, asc, count, isNull } from "drizzle-orm";
import { getAssistantReply } from "../../ai/openrouter";

// Helper function to extract a meaningful title from the user's first message
function extractTitleFromMessage(content: string): string {
  // Clean the content and extract key topics
  const cleanContent = content.trim().toLowerCase();

  // Common career-related keywords and their corresponding titles
  const careerKeywords = [
    { keywords: ['software engineer', 'developer', 'programming', 'coding', 'tech'], title: 'Software Engineering' },
    { keywords: ['data science', 'data analyst', 'machine learning', 'ai', 'analytics'], title: 'Data Science & Analytics' },
    { keywords: ['product manager', 'product management', 'pm'], title: 'Product Management' },
    { keywords: ['design', 'ux', 'ui', 'designer'], title: 'Design & UX' },
    { keywords: ['marketing', 'digital marketing', 'seo'], title: 'Marketing' },
    { keywords: ['sales', 'business development'], title: 'Sales & Business' },
    { keywords: ['finance', 'accounting', 'financial'], title: 'Finance & Accounting' },
    { keywords: ['hr', 'human resources', 'recruiting'], title: 'HR & Recruiting' },
    { keywords: ['consulting', 'consultant'], title: 'Consulting' },
    { keywords: ['management', 'leadership', 'executive'], title: 'Leadership & Management' },
    { keywords: ['career change', 'switch careers', 'pivot'], title: 'Career Transition' },
    { keywords: ['interview', 'job interview'], title: 'Interview Preparation' },
    { keywords: ['resume', 'cv', 'cover letter'], title: 'Resume & Applications' },
    { keywords: ['salary', 'compensation', 'negotiation'], title: 'Salary & Negotiation' },
    { keywords: ['startup', 'entrepreneur'], title: 'Entrepreneurship' },
    { keywords: ['freelance', 'freelancing'], title: 'Freelancing' },
  ];

  // Check for career keywords
  for (const { keywords, title } of careerKeywords) {
    if (keywords.some(keyword => cleanContent.includes(keyword))) {
      return title;
    }
  }

  // If no specific keywords found, try to extract a meaningful phrase
  // Look for question starters or common patterns
  const questionPatterns = [
    'how to',
    'what should i',
    'should i',
    'i want to',
    'i\'m interested in',
    'i\'m thinking about',
    'help with',
    'advice on',
    'career in',
    'job in',
    'work in'
  ];

  for (const pattern of questionPatterns) {
    const index = cleanContent.indexOf(pattern);
    if (index !== -1) {
      // Extract the phrase after the pattern
      const phrase = content.slice(index).split(/[.!?]/)[0].trim();
      if (phrase.length > 10 && phrase.length < 50) {
        // Capitalize first letter and clean up
        return phrase.charAt(0).toUpperCase() + phrase.slice(1);
      }
    }
  }

  // Fallback: use first meaningful sentence or truncate the content
  const firstSentence = content.split(/[.!?]/)[0].trim();
  if (firstSentence.length > 10) {
    return firstSentence.length > 40
      ? firstSentence.slice(0, 37) + '...'
      : firstSentence;
  }

  // Final fallback
  return content.length > 40
    ? content.slice(0, 37) + '...'
    : content;
}

export const chatRouter = router({
  // Create a new chat session
  createSession: publicProcedure
    .input(z.object({
      title: z.string().min(1).optional()
    }).optional())
    .mutation(async ({ ctx, input }) => {
      // Use userId if authenticated, otherwise use anonId
      const sessionData: {
        title: string;
        lastMessageAt: Date;
        userId?: string;
        anonId?: string;
      } = {
        title: input?.title ?? "New Conversation",
        lastMessageAt: new Date(),
      };

      if (ctx.user) {
        sessionData.userId = ctx.user.userId;
      } else {
        sessionData.anonId = ctx.anonId;
      }

      const [session] = await ctx.db.insert(chatSessions).values(sessionData).returning({
        id: chatSessions.id,
        title: chatSessions.title,
        createdAt: chatSessions.createdAt,
      });

      return session;
    }),

  // Get all sessions for the current user
  listSessions: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0)
    }).optional())
    .query(async ({ ctx, input }) => {
      const limit = input?.limit ?? 20;
      const offset = input?.offset ?? 0;

      // Build where clause based on authentication status
      const whereClause = ctx.user 
        ? eq(chatSessions.userId, ctx.user.userId)
        : and(eq(chatSessions.anonId, ctx.anonId), isNull(chatSessions.userId));

      // Get total count first
      const totalResult = await ctx.db
        .select({ value: count() })
        .from(chatSessions)
        .where(whereClause);

      const total = Number(totalResult[0]?.value ?? 0);

      // Get paginated sessions
      const sessions = await ctx.db
        .select({
          id: chatSessions.id,
          title: chatSessions.title,
          createdAt: chatSessions.createdAt,
          lastMessageAt: chatSessions.lastMessageAt,
          messageCount: chatSessions.id, // We'll count messages separately
        })
        .from(chatSessions)
        .where(whereClause)
        .orderBy(desc(chatSessions.lastMessageAt))
        .limit(limit)
        .offset(offset);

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

      return {
        items: sessionsWithCounts,
        total,
        hasMore: offset + limit < total
      };
    }),

  // Get messages for a specific session
  listMessages: publicProcedure
    .input(z.object({
      sessionId: z.string().uuid(),
      limit: z.number().min(1).max(200).default(200)
    }))
    .query(async ({ ctx, input }) => {
      // Build where clause based on authentication status to verify session ownership
      const sessionWhereClause = ctx.user 
        ? and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.userId, ctx.user.userId)
          )
        : and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.anonId, ctx.anonId),
            isNull(chatSessions.userId)
          );

      // First verify the session belongs to this user
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(sessionWhereClause);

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
      // Build where clause based on authentication status to verify session ownership
      const sessionWhereClause = ctx.user 
        ? and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.userId, ctx.user.userId)
          )
        : and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.anonId, ctx.anonId),
            isNull(chatSessions.userId)
          );

      // Verify session ownership
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(sessionWhereClause);

      if (!session) {
        throw new Error("Session not found or access denied");
      }

      // Check if this is the first message in the conversation
      const existingMessages = await ctx.db
        .select({ count: count() })
        .from(messages)
        .where(eq(messages.sessionId, input.sessionId));

      const isFirstMessage = existingMessages[0].count === 0;

      // Save user message
      await ctx.db.insert(messages).values({
        sessionId: input.sessionId,
        role: "user",
        content: input.content,
      });

      // Get AI response - enhance with context if it's the first message
      let enhancedContent = input.content;
      if (isFirstMessage) {
        enhancedContent = `Hello! I'm your AI Career Counselor. I'd be happy to help you with: ${input.content}

Please start with a friendly introduction like "Hello! I'm your AI Career Counselor, ready to help you navigate your career journey." Then provide personalized career guidance and advice based on their question. Be professional, encouraging, and practical in your response.`;
      }

      const aiResponse = await getAssistantReply(input.sessionId, enhancedContent);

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

      // Extract title from first message if this is the first interaction
      let titleUpdate = {};
      if (isFirstMessage && session.title === "New Conversation") {
        const extractedTitle = extractTitleFromMessage(input.content);
        titleUpdate = { title: extractedTitle };
      }

      // Update session's last message timestamp and potentially title
      await ctx.db
        .update(chatSessions)
        .set({
          lastMessageAt: new Date(),
          updatedAt: new Date(),
          ...titleUpdate,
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
      // Build where clause based on authentication status to verify session ownership
      const sessionWhereClause = ctx.user 
        ? and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.userId, ctx.user.userId)
          )
        : and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.anonId, ctx.anonId),
            isNull(chatSessions.userId)
          );

      // Verify session ownership
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(sessionWhereClause);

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
      // Build where clause based on authentication status to verify session ownership
      const sessionWhereClause = ctx.user 
        ? and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.userId, ctx.user.userId)
          )
        : and(
            eq(chatSessions.id, input.sessionId),
            eq(chatSessions.anonId, ctx.anonId),
            isNull(chatSessions.userId)
          );

      // Verify session ownership
      const [session] = await ctx.db
        .select()
        .from(chatSessions)
        .where(sessionWhereClause);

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

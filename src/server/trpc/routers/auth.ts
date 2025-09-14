import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { db } from "../../db";
import { users } from "../../db/schema";
import { eq } from "drizzle-orm";
import { AuthService } from "../../../lib/auth";

export const authRouter = router({
  // Register a new user
  register: publicProcedure
    .input(z.object({
      email: z.string().email().toLowerCase().trim(),
      password: z.string().min(6).max(100),
      name: z.string().min(1).max(100).trim()
    }))
    .mutation(async ({ input }) => {
      // Check if user already exists
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email));

      if (existingUser) {
        throw new Error("User with this email already exists");
      }

      // Hash password
      const passwordHash = await AuthService.hashPassword(input.password);

      // Create new user
      const [newUser] = await db.insert(users).values({
        email: input.email,
        name: input.name,
        passwordHash,
      }).returning({
        id: users.id,
        email: users.email,
        name: users.name,
        createdAt: users.createdAt,
      });

      // Create session
      const token = await AuthService.createSession(newUser.id);

      return {
        user: newUser,
        token,
        message: "Account created successfully"
      };
    }),

  // Login user
  login: publicProcedure
    .input(z.object({
      email: z.string().email().toLowerCase().trim(),
      password: z.string().min(1).max(100)
    }))
    .mutation(async ({ input }) => {
      // Find user
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email));

      if (!user) {
        throw new Error("Invalid email or password");
      }

      // Verify password
      const isValidPassword = await AuthService.verifyPassword(input.password, user.passwordHash);
      if (!isValidPassword) {
        throw new Error("Invalid email or password");
      }

      // Create session
      const token = await AuthService.createSession(user.id);

      // Return user data (without password hash)
      const { passwordHash, ...userWithoutPassword } = user;
      return {
        user: userWithoutPassword,
        token,
        message: "Login successful"
      };
    }),

  // Get current user from token
  getCurrentUser: publicProcedure
    .input(z.object({
      token: z.string().optional()
    }).optional())
    .query(async ({ input }) => {
      if (!input?.token) return null;

      const payload = await AuthService.validateSession(input.token);
      if (!payload) return null;

      const [user] = await db
        .select({
          id: users.id,
          email: users.email,
          name: users.name,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.id, payload.userId));

      return user || null;
    }),

  // Logout user
  logout: publicProcedure
    .input(z.object({
      token: z.string()
    }))
    .mutation(async ({ input }) => {
      await AuthService.revokeSession(input.token);
      return { message: "Logged out successfully" };
    }),

  // Refresh token
  refreshToken: publicProcedure
    .input(z.object({
      token: z.string()
    }))
    .mutation(async ({ input }) => {
      const payload = await AuthService.validateSession(input.token);
      if (!payload) {
        throw new Error("Invalid or expired token");
      }

      // Revoke old token
      await AuthService.revokeSession(input.token);

      // Create new token
      const newToken = await AuthService.createSession(payload.userId);

      return {
        token: newToken,
        message: "Token refreshed successfully"
      };
    })
});

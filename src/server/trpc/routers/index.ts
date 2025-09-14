import { router } from "../trpc";
import { chatRouter } from "./chat";
import { authRouter } from "./auth";

export const appRouter = router({
  chat: chatRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;

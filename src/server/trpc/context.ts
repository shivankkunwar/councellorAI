import type { inferAsyncReturnType } from "@trpc/server";
import { db } from "../db";
import { getOrSetAnonId } from "../auth/anon";

export async function createContext() {
  const anonId = await getOrSetAnonId();
  return {
    db,
    anonId,
  };
}

export type Context = inferAsyncReturnType<typeof createContext>;

import type { inferAsyncReturnType } from "@trpc/server";
import { headers } from "next/headers";
import { db } from "../db";
import { getOrSetAnonId } from "../auth/anon";
import { AuthService } from "@/lib/auth";

export async function createContext() {
  const anonId = await getOrSetAnonId();
  
  // Get JWT token from Authorization header
  const headerList = await headers();
  const authHeader = headerList.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  
  let user = null;
  if (token) {
    user = await AuthService.validateSession(token);
  }
  
  return {
    db,
    anonId,
    user,
    token,
  };
}

export type Context = inferAsyncReturnType<typeof createContext>;

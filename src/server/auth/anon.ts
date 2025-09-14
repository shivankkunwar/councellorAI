import { cookies } from "next/headers";
import { randomUUID } from "crypto";

export async function getOrSetAnonId(): Promise<string> {
  const jar = await cookies();
  let anonId = jar.get("anon_id")?.value;

  if (!anonId) {
    anonId = randomUUID();
    jar.set("anon_id", anonId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  }

  return anonId;
}

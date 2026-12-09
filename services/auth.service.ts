import { createHash } from "crypto";
import { cookies } from "next/headers";
import { connectDB } from "@backend/config/db";
import { env } from "@backend/config/env";
import { AdminUserModel } from "@backend/models/admin-user.model";

// ─── Auth service — sha256 password + signed session cookie ───

export const SESSION_COOKIE = "pf_session";

export function hashPassword(pw: string): string {
  return createHash("sha256")
    .update(`${env.sessionSecret}:${pw}`)
    .digest("hex");
}

export function tokenFor(passwordHash: string): string {
  return createHash("sha256")
    .update(`session:${env.sessionSecret}:${passwordHash}`)
    .digest("hex");
}

/** Admin user laao (pehli run pe default ban jata hai). */
export async function getAdminUser() {
  await connectDB();
  let user = await AdminUserModel.findById("main");
  if (!user) {
    user = await AdminUserModel.create({
      _id: "main",
      username: env.adminUsername,
      password: hashPassword(env.adminDefaultPassword),
    });
  }
  return user;
}

export async function verifyPassword(pw: string): Promise<boolean> {
  const user = await getAdminUser();
  return hashPassword(pw) === user.password;
}

export async function setSession(resTokenValue: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, resTokenValue, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  const user = await getAdminUser();
  return token === tokenFor(user.password);
}

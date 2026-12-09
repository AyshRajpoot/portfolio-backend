import { NextResponse } from "next/server";
import {
  SESSION_COOKIE, tokenFor, verifyPassword, setSession, clearSession,
  getAdminUser, hashPassword,
} from "@backend/services/auth.service";

// ─── Auth controller ───

export async function login(password: unknown) {
  if (!password || typeof password !== "string") {
    return NextResponse.json({ error: "Password required" }, { status: 400 });
  }
  const ok = await verifyPassword(password);
  if (!ok) {
    return NextResponse.json({ error: "Galat password — dobara koshish karein" }, { status: 401 });
  }
  const user = await getAdminUser();
  await setSession(tokenFor(user.password));
  return NextResponse.json({ ok: true });
}

export async function logout() {
  await clearSession();
  return NextResponse.json({ ok: true });
}

export async function session() {
  const authed = await (await import("@backend/services/auth.service")).isAuthenticated();
  return NextResponse.json({ authenticated: authed });
}

export async function changePassword(current: unknown, next: unknown) {
  if (!current || !next || typeof current !== "string" || typeof next !== "string") {
    return NextResponse.json({ error: "Current aur naya password zaroori hai" }, { status: 400 });
  }
  if (String(next).length < 6) {
    return NextResponse.json({ error: "Naya password kam az kam 6 characters ka ho" }, { status: 400 });
  }
  const ok = await verifyPassword(current);
  if (!ok) {
    return NextResponse.json({ error: "Current password galat hai" }, { status: 401 });
  }
  const user = await getAdminUser();
  user.password = hashPassword(next);
  await user.save();
  // purane sessions invalid — naya token set
  await setSession(tokenFor(user.password));
  return NextResponse.json({ ok: true });
}

export { SESSION_COOKIE };

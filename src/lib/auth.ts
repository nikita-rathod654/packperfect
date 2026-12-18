import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

export const USER_COOKIE_NAME = "pp_user_session";
export const ADMIN_COOKIE_NAME = "pp_admin_session";

export interface SessionPayload {
  userId: string;
  username: string;
  fullName: string;
  role: "CUSTOMER" | "ADMIN";
}

function getSecretKey() {
  const secret = process.env.AUTH_SECRET || "packperfect-dev-fallback-secret-key-2026";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.username || !payload.role) return null;
    return {
      userId: String(payload.userId),
      username: String(payload.username),
      fullName: String(payload.fullName || payload.username),
      role: payload.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    };
  } catch {
    return null;
  }
}

export async function getUserSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

export async function getAnySession(): Promise<SessionPayload | null> {
  const userSession = await getUserSession();
  if (userSession) return userSession;
  return getAdminSession();
}

import "server-only";

import { jwtVerify, SignJWT } from "jose";

import { cookies } from "next/headers";
import { Role } from "./type";

export type Session = {
  user: {
    id: string;
    email: string;
    role: Role;
  };
  accessToken: string;
  refreshToken: string;
};

const secretKey = process.env.SESSION_SECRET_KEY!;
const encodedKey = new TextEncoder().encode(secretKey);

export async function createSession(payload: Session) {
  const expiredAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  const session = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);

  const cookieConst = await cookies();
  cookieConst.set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiredAt,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function getSession(): Promise<Session | null> {
  try {
    const cookieStore = await cookies()
    const cookie = cookieStore.get('session')?.value

    if (!cookie) return null
    const { payload } = await jwtVerify(cookie, encodedKey)
    return payload as unknown as Session
  } catch (err) {
    console.error('Failed to verify the session:', err)
    return null
  }
}

export async function deleteSession() {
  (await cookies()).delete("session");

}

export async function updateTokens({
  accessToken,
  refreshToken,
}: {
  accessToken: string;
  refreshToken: string;
}) {
  const cookieConst = await cookies();
  const cookie = cookieConst.get("session")?.value;
  if (!cookie) return null;

  const { payload } = await jwtVerify<Session>(
    cookie,
    encodedKey
  );

  if (!payload) throw new Error("Session not found");

  const newPayload: Session = {
    user: {
      ...payload.user,
    },
    accessToken,
    refreshToken,
  };

  await createSession(newPayload);
}
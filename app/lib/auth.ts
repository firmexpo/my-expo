import { createHash, randomBytes } from "crypto";
import type { AdminRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  ADMIN_SESSION_TTL_MS,
} from "./auth-config";

const DUMMY_PASSWORD_HASH =
  "$2b$12$ZF1lLBcoAIcaUXWtyxiqqug0AkBlXMmyY/5YZ4FmRMzhXObOaRGmC";

export type AdminSessionUser = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
};

export type AdminSessionInfo = {
  user: AdminSessionUser;
  sessionId: string;
  expiresAt: Date;
};

type SessionMetadata = {
  ipAddress?: string | null;
  userAgent?: string | null;
};

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

function getCookieOptions(expires?: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(expires
      ? { expires }
      : { maxAge: ADMIN_SESSION_MAX_AGE_SECONDS }),
  };
}

export async function validateAdminCredentials(
  emailInput: string,
  password: string
): Promise<AdminSessionUser | null> {
  const email = emailInput.trim().toLowerCase();
  if (!email || !password) return null;

  const user = await prisma.adminUser.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
      isActive: true,
    },
  });

  const passwordMatches = await bcrypt.compare(
    password,
    user?.passwordHash || DUMMY_PASSWORD_HASH
  );

  if (!user || !user.isActive || !passwordMatches) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function createAdminSession(
  userId: string,
  metadata: SessionMetadata = {}
): Promise<{ token: string; expiresAt: Date }> {
  const token = createSessionToken();
  const tokenHash = hashSessionToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_SESSION_TTL_MS);

  await prisma.$transaction([
    prisma.adminSession.deleteMany({
      where: { expiresAt: { lte: now } },
    }),
    prisma.adminSession.create({
      data: {
        tokenHash,
        userId,
        expiresAt,
        ipAddress: metadata.ipAddress?.slice(0, 45) || null,
        userAgent: metadata.userAgent?.slice(0, 255) || null,
      },
    }),
    prisma.adminUser.update({
      where: { id: userId },
      data: { lastLoginAt: now },
    }),
  ]);

  return { token, expiresAt };
}

export async function setAdminSessionCookie(
  token: string,
  expiresAt: Date
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, getCookieOptions(expiresAt));
}

export async function getAdminSession(): Promise<AdminSessionInfo | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: {
      id: true,
      expiresAt: true,
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  const now = new Date();
  if (!session || !session.user.isActive || session.expiresAt <= now) {
    if (session) {
      await prisma.adminSession
        .deleteMany({ where: { id: session.id } })
        .catch(() => undefined);
    }
    return null;
  }

  return {
    sessionId: session.id,
    expiresAt: session.expiresAt,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
    },
  };
}

export async function requireAdminSession(): Promise<AdminSessionInfo> {
  const session = await getAdminSession();
  if (!session) redirect("/login");
  return session;
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  cookieStore.set(ADMIN_SESSION_COOKIE, "", getCookieOptions(new Date(0)));

  if (!token) return;

  try {
    await prisma.adminSession.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    });
  } catch (error) {
    console.error("Failed to delete admin session from database:", error);
  }
}

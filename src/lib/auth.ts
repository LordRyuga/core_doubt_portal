import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { AuthSession } from './types';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'empower-csc399-community-outreach-secret-key-2026'
);

export const COOKIE_NAME = 'empower_session';

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(session: AuthSession): Promise<string> {
  return new SignJWT({
    userId: session.userId,
    username: session.username,
    displayName: session.displayName,
    role: session.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<AuthSession | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (!payload.userId || !payload.role) {
      return null;
    }
    return {
      userId: payload.userId as string,
      username: payload.username as string,
      displayName: payload.displayName as string,
      role: payload.role as 'mentor' | 'admin',
    };
  } catch (error) {
    return null;
  }
}

export async function getSessionFromCookies(cookieHeader: string | null): Promise<AuthSession | null> {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';').map((c) => c.trim());
  const sessionCookie = cookies.find((c) => c.startsWith(`${COOKIE_NAME}=`));

  if (!sessionCookie) return null;

  const token = sessionCookie.substring(COOKIE_NAME.length + 1);
  return verifySessionToken(token);
}

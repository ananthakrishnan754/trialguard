import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config';

export function generateToken(userId: string): string {
  const options: SignOptions = {
    expiresIn: config.jwt.expiresIn as any,
  };
  return jwt.sign({ userId }, config.jwt.secret, options);
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, config.jwt.secret) as { userId: string };
  } catch {
    return null;
  }
}

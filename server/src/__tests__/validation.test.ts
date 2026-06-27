import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema, updateProfileSchema } from '../utils/validation';

describe('registerSchema', () => {
  it('should accept valid registration data', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('should reject short name', () => {
    const result = registerSchema.safeParse({
      name: 'J',
      email: 'john@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('should reject invalid email', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'not-an-email',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('should reject short password', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'short',
    });
    expect(result.success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('should accept valid login data', () => {
    const result = loginSchema.safeParse({
      email: 'john@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('should reject empty password', () => {
    const result = loginSchema.safeParse({
      email: 'john@example.com',
      password: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('updateProfileSchema', () => {
  it('should accept partial updates', () => {
    const result = updateProfileSchema.safeParse({
      name: 'New Name',
    });
    expect(result.success).toBe(true);
  });

  it('should accept full profile update', () => {
    const result = updateProfileSchema.safeParse({
      name: 'John Doe',
      timezone: 'America/New_York',
      currency: 'USD',
      notificationPreferences: {
        email: true,
        inApp: true,
        reminderDaysBefore: [7, 3, 1],
      },
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid notification preferences', () => {
    const result = updateProfileSchema.safeParse({
      notificationPreferences: {
        email: 'not-boolean',
      },
    });
    expect(result.success).toBe(false);
  });
});

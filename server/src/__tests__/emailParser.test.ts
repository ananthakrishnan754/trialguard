import { describe, it, expect } from 'vitest';
import { parseEmailSignal } from '../services/emailParser';

describe('parseEmailSignal', () => {
  it('should parse a Netflix subscription email', () => {
    const result = parseEmailSignal(
      'Your Netflix subscription starts today',
      'Netflix <info@netflix.com>',
      'Your Netflix Premium plan at $15.99 per month starts today. Your next billing date is January 15, 2025.',
      new Date('2024-12-15'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('Netflix');
    expect(result?.amount).toBe(15.99);
    expect(result?.currency).toBe('USD');
    expect(result?.confidence).toBe('high');
    expect(result?.confidenceScore).toBeGreaterThanOrEqual(70);
    expect(result?.matchedKeywords).toContain('subscription');
  });

  it('should parse a Spotify free trial', () => {
    const result = parseEmailSignal(
      'Your Spotify Premium free trial is ending',
      'Spotify <no-reply@spotify.com>',
      'Your free trial of Spotify Premium ends in 3 days. After that, you will be charged $9.99 per month.',
      new Date('2025-01-01'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('Spotify');
    expect(result?.amount).toBe(9.99);
    expect(result?.trialEndDate).toBeDefined();
    expect(result?.confidence).toBe('high');
    expect(result?.matchedKeywords).toContain('free trial');
  });

  it('should parse an Adobe cancellation confirmation', () => {
    const result = parseEmailSignal(
      'We have cancelled your Adobe Creative Cloud subscription',
      'Adobe <adobe@adobe.com>',
      'Your Adobe Creative Cloud subscription has been cancelled. No further payments will be made.',
      new Date('2025-02-01'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('Adobe');
    expect(result?.matchedKeywords).toContain('subscription');
  });

  it('should parse a payment receipt with amount', () => {
    const result = parseEmailSignal(
      'Payment receipt from Notion',
      'Notion <billing@notion.so>',
      'Thank you for your payment of $10.00 for Notion Plus plan. Your next billing date is March 1, 2025.',
      new Date('2025-02-01'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('Notion');
    expect(result?.amount).toBe(10.0);
    expect(result?.confidence).toBe('high');
  });

  it('should return null for non-billing email', () => {
    const result = parseEmailSignal(
      'Meeting tomorrow at 3pm',
      'Friend <friend@gmail.com>',
      'Hey, just confirming our meeting tomorrow at 3pm. See you there!',
      new Date('2025-01-01'),
    );

    expect(result).toBeNull();
  });

  it('should parse amount in EUR', () => {
    const result = parseEmailSignal(
      'Invoice from Figma',
      'Figma <billing@figma.com>',
      'Your Figma Professional plan: €12.00 per editor per month. Next invoice: 15 Feb 2025.',
      new Date('2025-01-15'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('Figma');
    expect(result?.amount).toBe(12.0);
    expect(result?.currency).toBe('EUR');
  });

  it('should detect trial ending date', () => {
    const result = parseEmailSignal(
      'Your Canva Pro trial ends soon',
      'Canva <canva@canva.com>',
      'Your Canva Pro free trial ends on February 10, 2025. Upgrade to keep your designs.',
      new Date('2025-02-01'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('Canva');
    expect(result?.trialEndDate).toBeDefined();
    expect(result?.matchedKeywords).toContain('trial');
  });

  it('should handle Amazon Prime renewal notice', () => {
    const result = parseEmailSignal(
      'Your Amazon Prime membership will renew',
      'Amazon <auto-confirm@amazon.com>',
      'Your Amazon Prime membership renews on March 15, 2025 at $14.99 per month.',
      new Date('2025-03-01'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('Amazon Prime');
    expect(result?.amount).toBe(14.99);
    expect(result?.confidence).toBe('high');
  });

  it('should extract merchant from email address when subject is vague', () => {
    const result = parseEmailSignal(
      'Your receipt',
      'GitHub <receipts@github.com>',
      'Thanks for your payment. Your GitHub Team plan is active.',
      new Date('2025-01-01'),
    );

    expect(result).not.toBeNull();
    expect(result?.merchantNormalized).toBe('GitHub');
  });

  it('should handle low confidence for vague billing mentions', () => {
    const result = parseEmailSignal(
      'Thanks for your payment',
      'some-service@domain.com',
      'Thanks! Your payment went through.',
      new Date('2025-01-01'),
    );

    expect(result).not.toBeNull();
    expect(result?.confidence).toBe('low');
    expect(result?.confidenceScore).toBeLessThan(40);
  });
});

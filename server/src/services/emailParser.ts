// Deterministic email parser using regex and keyword matching
// No AI — pure rule-based extraction

interface ParsedSignal {
  merchantName: string;
  merchantNormalized: string;
  amount?: number;
  currency: string;
  billingDate?: string;
  trialEndDate?: string;
  renewalDate?: string;
  confidence: 'high' | 'medium' | 'low';
  confidenceScore: number;
  matchedKeywords: string[];
}

const SUBSCRIPTION_KEYWORDS = [
  'trial', 'subscription', 'invoice', 'receipt', 'renewal', 'payment',
  'free trial', 'trial ends', 'renews on', 'your subscription',
  'payment receipt', 'cancelled your subscription', 'billing',
  'auto-renew', 'auto renew', 'next billing', 'monthly subscription',
  'yearly subscription', 'premium', 'pro plan', 'plus plan',
];

const KNOWN_MERCHANTS: Record<string, string> = {
  'netflix': 'Netflix',
  'spotify': 'Spotify',
  'adobe': 'Adobe',
  'apple': 'Apple',
  'google': 'Google',
  'amazon prime': 'Amazon Prime',
  'amazon': 'Amazon',
  'prime': 'Amazon Prime',
  'canva': 'Canva',
  'notion': 'Notion',
  'figma': 'Figma',
  'youtube': 'YouTube',
  'discord': 'Discord',
  'slack': 'Slack',
  'github': 'GitHub',
  'gitlab': 'GitLab',
  'medium': 'Medium',
  'patreon': 'Patreon',
  'dropbox': 'Dropbox',
  'zoom': 'Zoom',
  'microsoft': 'Microsoft',
  'linkedin': 'LinkedIn',
  'hbo': 'HBO',
  'disney': 'Disney+',
  'hulu': 'Hulu',
  'peacock': 'Peacock',
  'paramount': 'Paramount+',
  'apple music': 'Apple Music',
  'apple tv': 'Apple TV+',
  'icloud': 'iCloud',
  'evernote': 'Evernote',
  'todoist': 'Todoist',
  'trello': 'Trello',
  'asana': 'Asana',
  'jira': 'Jira',
  'datadog': 'Datadog',
  'digitalocean': 'DigitalOcean',
  'vercel': 'Vercel',
  'netlify': 'Netlify',
  'namecheap': 'Namecheap',
  'godaddy': 'GoDaddy',
  'shopify': 'Shopify',
  'wix': 'Wix',
  'squarespace': 'Squarespace',
  'wordpress': 'WordPress',
  'vimeo': 'Vimeo',
  'calendly': 'Calendly',
  'typeform': 'Typeform',
  'mailchimp': 'Mailchimp',
  'sendgrid': 'SendGrid',
  'twilio': 'Twilio',
  'aws': 'AWS',
  'azure': 'Azure',
  'gcp': 'Google Cloud',
  'openai': 'OpenAI',
  'midjourney': 'Midjourney',
  'chatgpt': 'ChatGPT',
  'claude': 'Claude',
};

function normalizeMerchant(name: string): string {
  const lower = name.toLowerCase().trim();
  // Sort by longest key first to match multi-word entries
  const sorted = Object.entries(KNOWN_MERCHANTS).sort((a, b) => b[0].length - a[0].length);
  for (const [key, normalized] of sorted) {
    if (lower.includes(key)) return normalized;
  }
  return name.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

function extractAmount(text: string): { amount?: number; currency: string } {
  const patterns = [
    /(\$|USD|US\$)\s*(\d+(?:[.,]\d{1,2})?)/i,
    /(\d+(?:[.,]\d{1,2})?)\s*(USD|US\$)/i,
    /(€|EUR)\s*(\d+(?:[.,]\d{1,2})?)/i,
    /(£|GBP)\s*(\d+(?:[.,]\d{1,2})?)/i,
    /(\d+(?:[.,]\d{1,2})?)\s*(€|EUR|£|GBP)/i,
    /(\d+(?:[.,]\d{1,2})?)\s*(INR|₹)/i,
    /(₹|INR)\s*(\d+(?:[.,]\d{1,2})?)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const currencyMap: Record<string, string> = {
        '$': 'USD', 'USD': 'USD', 'US$': 'USD',
        '€': 'EUR', 'EUR': 'EUR',
        '£': 'GBP', 'GBP': 'GBP',
        '₹': 'INR', 'INR': 'INR',
      };
      const symbol = match[1] || match[2];
      const amountStr = (match[1] && currencyMap[match[1]] ? match[2] : match[1]) || '';
      if (currencyMap[symbol]) {
        const amount = parseFloat(amountStr.replace(',', '.'));
        if (!isNaN(amount) && amount > 0) return { amount, currency: currencyMap[symbol] };
      }
    }
  }
  return { currency: 'USD' };
}

function extractDate(text: string): Date | null {
  const datePatterns = [
    /(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(\d{1,2}),?\s+(\d{4})/i,
    /(\d{4})[-/](\d{1,2})[-/](\d{1,2})/,
    /(\d{1,2})[-/](\d{1,2})[-/](\d{4})/,
    /(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(\d{4})/i,
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      const m = match[1] || match[2] || '';
      const d = match[2] || match[3] || '';
      const y = match[3] || match[1] || '';
      const dateStr = `${m} ${d}, ${y}`;
      if (m.length > 3) {
        const capitalized = m.charAt(0).toUpperCase() + m.slice(1);
        const parsed = new Date(`${capitalized} ${d}, ${y}`);
        if (!isNaN(parsed.getTime())) return parsed;
      }
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime())) return parsed;
    }
  }

  const relativePatterns: [RegExp, number][] = [
    [/(\d+)\s*days?\s*(later|after|from now)/i, 1],
    [/in\s+(\d+)\s*days?/i, 1],
    [/next\s+(\w+)/i, 0],
  ];

  for (const [pattern, groupIdx] of relativePatterns) {
    const match = text.match(pattern);
    if (match && groupIdx > 0) {
      const num = parseInt(match[groupIdx]);
      if (!isNaN(num)) {
        const d = new Date();
        d.setDate(d.getDate() + num);
        return d;
      }
    }
  }

  return null;
}

function extractMerchantName(subject: string, from: string, snippet: string): string {
  const subjectLower = subject.toLowerCase();

  const fromMatch = from.match(/<(.+)>/);
  const fromEmail = fromMatch ? fromMatch[1] : from;
  const fromName = from.replace(/<.+>/, '').trim();

  const emailPrefix = fromEmail.split('@')[0]?.replace(/[._-]/g, ' ') || '';

  const fullText = `${subject} ${fromName} ${snippet}`.toLowerCase();

  for (const [key, name] of Object.entries(KNOWN_MERCHANTS)) {
    if (fullText.includes(key)) return name;
  }

  if (fromName && fromName.length > 0 && fromName.length < 50) {
    return fromName;
  }

  return emailPrefix || 'Unknown Service';
}

function extractAllDates(text: string): Date[] {
  const dates: Date[] = [];
  const monthPattern = '(?:january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)';
  const patterns = [
    new RegExp(`(${monthPattern})\\s+(\\d{1,2}),?\\s+(\\d{4})`, 'gi'),
    new RegExp(`(\\d{1,2})\\s+(${monthPattern})\\s+(\\d{4})`, 'gi'),
  ];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const month = (match[1] || match[2] || '').toLowerCase();
      const day = (match[2] || match[1] || '').replace(',', '');
      const year = match[3] || '';
      if (!month || !day || !year) continue;
      const monthNum = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']
        .indexOf(month.substring(0, 3));
      if (monthNum >= 0) {
        const d = new Date(parseInt(year), monthNum, parseInt(day));
        if (!isNaN(d.getTime())) dates.push(d);
      }
    }
  }
  return dates;
}

function formatDateShort(date: Date): string {
  const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function parseEmailSignal(
  subject: string,
  from: string,
  snippet: string,
  emailDate: Date
): ParsedSignal | null {
  const fullText = `${subject} ${snippet}`.toLowerCase();

  const matchedKeywords = SUBSCRIPTION_KEYWORDS.filter((kw) => fullText.includes(kw));

  if (matchedKeywords.length === 0) return null;

  const merchantName = extractMerchantName(subject, from, snippet);
  const merchantNormalized = normalizeMerchant(merchantName);
  const { amount, currency } = extractAmount(fullText);

  const trialEndMatch = fullText.match(/(?:trial\s+)?ends?\s+(?:on\s+|:?\s*)?(.+?)(?:\.|,|$)/i);
  const renewMatch = fullText.match(/(?:renew|billing|next\s+charge)\s+(?:on\s+|:?\s*)?(.+?)(?:\.|,|$)/i);

  let trialEndDate: string | undefined;
  let renewalDate: string | undefined;

  // Try to extract dates from full text directly
  const allDates = extractAllDates(fullText);
  const trialKeywords = ['trial ends', 'free trial', 'trial end'];
  const renewKeywords = ['renews on', 'next billing', 'next payment', 'will renew', 'renewal on'];

  for (const date of allDates) {
    const dateStr = date.toISOString();
    // Check if there's a trial-related keyword near this date
    for (const kw of trialKeywords) {
      const idx = fullText.indexOf(kw);
      if (idx >= 0) {
        const dateStrPos = fullText.indexOf(formatDateShort(date));
        if (dateStrPos >= 0 && Math.abs(dateStrPos - idx) < 80) {
          trialEndDate = dateStr;
          break;
        }
      }
    }
    for (const kw of renewKeywords) {
      const idx = fullText.indexOf(kw);
      if (idx >= 0) {
        const dateStrPos = fullText.indexOf(formatDateShort(date));
        if (dateStrPos >= 0 && Math.abs(dateStrPos - idx) < 80) {
          renewalDate = dateStr;
          break;
        }
      }
    }
  }

  // Fallback to regex-based extraction
  if (!trialEndDate && trialEndMatch) {
    const date = extractDate(trialEndMatch[1]);
    if (date) trialEndDate = date.toISOString();
  }
  if (!renewalDate && renewMatch) {
    const date = extractDate(renewMatch[1]);
    if (date) renewalDate = date.toISOString();
  }

  let confidenceScore = matchedKeywords.length * 20;
  if (amount) confidenceScore += 30;
  if (trialEndDate) confidenceScore += 20;
  if (renewalDate) confidenceScore += 20;
  if (merchantNormalized !== 'Unknown Service') confidenceScore += 15;

  confidenceScore = Math.min(confidenceScore, 100);

  let confidence: 'high' | 'medium' | 'low';
  if (confidenceScore >= 70) confidence = 'high';
  else if (confidenceScore >= 40) confidence = 'medium';
  else confidence = 'low';

  return {
    merchantName,
    merchantNormalized,
    amount,
    currency,
    billingDate: emailDate.toISOString(),
    trialEndDate,
    renewalDate,
    confidence,
    confidenceScore,
    matchedKeywords,
  };
}

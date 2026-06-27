import { getAuthenticatedGmailClient, GMAIL_SEARCH_QUERIES } from './gmailService';
import { parseEmailSignal } from './emailParser';
import { EmailScan } from '../models/EmailScan';
import { EmailSignal } from '../models/EmailSignal';
import { User } from '../models/User';

interface ScanResult {
  scanId: string;
  totalProcessed: number;
  candidatesFound: number;
}

export async function scanGmailEmails(userId: string): Promise<ScanResult> {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const gmail = await getAuthenticatedGmailClient(userId);

  const scan = await EmailScan.create({
    userId,
    query: GMAIL_SEARCH_QUERIES.join(' OR '),
    status: 'running',
    startedAt: new Date(),
  });

  let totalProcessed = 0;
  let candidatesFound = 0;

  try {
    for (const query of GMAIL_SEARCH_QUERIES) {
      let pageToken: string | undefined;

      do {
        const response: any = await gmail.users.messages.list({
          userId: 'me',
          q: query,
          maxResults: 50,
          pageToken,
        });

        const messages = response.data.messages || [];

        for (const message of messages) {
          totalProcessed++;

          const existing = await EmailSignal.findOne({
            userId,
            emailId: message.id,
          });
          if (existing) continue;

          const msgResponse: any = await gmail.users.messages.get({
            userId: 'me',
            id: message.id,
            format: 'metadata',
            metadataHeaders: ['Subject', 'From', 'Date'],
          });

          const headers = msgResponse.data.payload?.headers || [];
          const subject = headers.find((h: any) => h.name === 'Subject')?.value || '';
          const from = headers.find((h: any) => h.name === 'From')?.value || '';
          const dateStr = headers.find((h: any) => h.name === 'Date')?.value || '';
          const snippet = msgResponse.data.snippet || '';
          const emailDate = new Date(dateStr);

          const parsed = parseEmailSignal(subject, from, snippet, emailDate);

          if (parsed) {
            candidatesFound++;
            await EmailSignal.create({
              userId,
              scanId: scan._id,
              emailId: message.id,
              emailSubject: subject.substring(0, 500),
              emailSnippet: snippet.substring(0, 1000),
              emailDate,
              emailFrom: from,
              merchantName: parsed.merchantName,
              merchantNormalized: parsed.merchantNormalized,
              amount: parsed.amount,
              currency: parsed.currency,
              billingDate: parsed.billingDate ? new Date(parsed.billingDate) : undefined,
              trialEndDate: parsed.trialEndDate ? new Date(parsed.trialEndDate) : undefined,
              renewalDate: parsed.renewalDate ? new Date(parsed.renewalDate) : undefined,
              confidence: parsed.confidence,
              confidenceScore: parsed.confidenceScore,
              matchedKeywords: parsed.matchedKeywords,
              status: 'pending',
            });
          }
        }

        pageToken = response.data.nextPageToken;
      } while (pageToken);
    }

    scan.status = 'completed';
    scan.totalEmailsProcessed = totalProcessed;
    scan.candidatesFound = candidatesFound;
    scan.completedAt = new Date();
    await scan.save();

    user.lastScanAt = new Date();
    user.emailScanEnabled = true;
    await user.save();

  } catch (error: any) {
    scan.status = 'failed';
    scan.errorMessage = error.message;
    await scan.save();
    throw error;
  }

  return {
    scanId: scan._id.toString(),
    totalProcessed,
    candidatesFound,
  };
}

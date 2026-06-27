import { google } from 'googleapis';
import { OAuthAccount } from '../models/OAuthAccount';
import { config } from '../config';

const SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];

export function getGmailOAuth2Client() {
  return new google.auth.OAuth2(
    config.gmail.clientId,
    config.gmail.clientSecret,
    config.gmail.callbackUrl
  );
}

export function getGmailAuthUrl(): string {
  const oauth2Client = getGmailOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  });
}

export async function getGmailTokens(code: string) {
  const oauth2Client = getGmailOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

export async function getAuthenticatedGmailClient(userId: string) {
  const oauthAccount = await OAuthAccount.findOne({
    userId,
    provider: 'gmail',
  });

  if (!oauthAccount) {
    throw new Error('Gmail not connected');
  }

  const accessToken = oauthAccount.getDecryptedAccessToken();
  const refreshToken = oauthAccount.getDecryptedRefreshToken();

  const oauth2Client = getGmailOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  oauth2Client.on('tokens', async (tokens) => {
    if (tokens.access_token) {
      oauthAccount.accessToken = tokens.access_token;
    }
    if (tokens.refresh_token) {
      oauthAccount.refreshToken = tokens.refresh_token;
    }
    if (tokens.expiry_date) {
      oauthAccount.expiryDate = new Date(tokens.expiry_date);
    }
    await oauthAccount.save();
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

export const GMAIL_SEARCH_QUERIES = [
  'subject:(trial OR subscription OR invoice OR receipt OR renewal OR payment)',
  '"trial ends"',
  '"free trial"',
  '"renews on"',
  '"your subscription"',
  '"payment receipt"',
  'invoice',
  '"cancelled your subscription"',
  '"billing statement"',
  '"auto-renew"',
  '"next payment"',
  '"subscription confirmation"',
];

import { readSessionValue, writeSessionValue } from '../services/storage';

const TOKEN_KEY = 'cyber-blaze-session';

export function sessionToken(): string {
  let token = readSessionValue(TOKEN_KEY);
  if (!token) {
    token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '').slice(0, 48);
    writeSessionValue(TOKEN_KEY, token);
  }
  return token;
}

export function rememberSessionToken(token: string): void {
  writeSessionValue(TOKEN_KEY, token);
}

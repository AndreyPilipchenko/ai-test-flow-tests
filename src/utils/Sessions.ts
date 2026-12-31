// Chatwoot allows 5 sign-ins in 5 minutes from one address, so the setup signs each user in once and tests share the session.
// The files hold access tokens: Git ignores the folder, and tokens must never appear in titles, checks or attachments.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { type APIResponse } from '@playwright/test';
import { applications } from '../config/applications';

export type SessionUser = keyof typeof applications.app.users;

const FOLDER = path.join(__dirname, '../../playwright/.auth');

const fileOf = (user: SessionUser) => path.join(FOLDER, `${user}.json`);

export function saveSession(user: SessionUser, signIn: APIResponse): void {
  const headers = signIn.headers();
  const session = { 'access-token': headers['access-token'], client: headers['client'], uid: headers['uid'] };
  fs.mkdirSync(FOLDER, { recursive: true });
  fs.writeFileSync(fileOf(user), JSON.stringify(session), { mode: 0o600 });
}

export function readSession(user: SessionUser): Record<string, string> {
  return JSON.parse(fs.readFileSync(fileOf(user), 'utf8'));
}

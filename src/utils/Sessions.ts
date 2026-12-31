// Chatwoot allows 5 sign-ins in 5 minutes from one address, so the setup signs each user in once and tests share the session.
// The files hold access tokens: Git ignores the folder, and tokens must never appear in titles, checks or attachments.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { type APIResponse, type Browser, type BrowserContext, type Page } from '@playwright/test';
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

/** Signs the user in without the login page: Chatwoot's web application keeps its session in this cookie. */
export async function useSession(context: BrowserContext, user: SessionUser): Promise<void> {
  await context.addCookies([{ name: 'cw_d_session_info', value: encodeURIComponent(JSON.stringify(readSession(user))), url: applications.app.url }]);
}

/** Every user needs an own context, because the application also remembers things such as recent searches. */
export async function openPageAs(browser: Browser, user: SessionUser): Promise<Page> {
  const context = await browser.newContext();
  await useSession(context, user);
  return await context.newPage();
}

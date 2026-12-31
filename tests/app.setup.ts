// If this fails, every test is reported as blocked, not as a product defect.
import { expect, test } from '@playwright/test';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import { applications } from '../src/config/applications';
import { saveSession, type SessionUser } from '../src/utils/Sessions';

test('Chatwoot is healthy and runs the expected version', async ({ request }) => {
  const expected = process.env['AUT_VERSION'];
  expect(expected, 'AUT_VERSION must name the version under test').toBeTruthy();
  const response = await request.get('/api');
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    version: expected!.replace(/^v/, ''),
    queue_services: 'ok',
    data_services: 'ok',
  });
});

for (const [user, email] of Object.entries(applications.app.users)) {
  test(`${user} can sign in`, async ({ request }) => {
    const response = await request.post('/auth/sign_in', { data: { email, password: applications.app.login.password } });
    expect(response.status(), `The sign-in of ${user} must be accepted`).toBe(200);
    saveSession(user as SessionUser, response);
  });
}

// Tests use conversation numbers of account B that account A must not have. Other tests create conversations
// in account A at the same time, at most 4 in a run, so the numbers of account B start far enough ahead.
test('The conversation numbers of account B are ahead of account A', async ({ request }) => {
  const newestOfAccountA = await new ApisChatwoot(request, 'adminA').readNewestConversationNumber(1);
  const run = Date.now();
  await new ApisChatwoot(request, 'adminB').raiseConversationNumbersAbove(2, newestOfAccountA + 20, `Setup contact ${run}`, `setup.${run}@customers.example.test`);
});

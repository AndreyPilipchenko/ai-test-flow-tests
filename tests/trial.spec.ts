import { expect, test } from '@playwright/test';

test('trial', { tag: '@TC-001' }, () => {
  expect(1).toBe(1);
});

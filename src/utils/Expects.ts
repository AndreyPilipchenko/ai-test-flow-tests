// Checks whose step title names the subject and the expected value, so the report reads without the code.
// Never pass a secret: expected values appear in titles.
import { expect, type Locator } from '@playwright/test';

export function expectToBe<T>(subject: string, actual: T, expected: T): void {
  expect(actual, `Expect ${subject} to be ${JSON.stringify(expected)}`).toBe(expected);
}

export function expectToContain<T>(subject: string, actual: string | T[], expected: T): void {
  expect(actual, `Expect ${subject} to contain ${JSON.stringify(expected)}`).toContain(expected);
}

export function expectNotToContain<T>(subject: string, actual: string | T[], unexpected: T): void {
  expect(actual, `Expect ${subject} not to contain ${JSON.stringify(unexpected)}`).not.toContain(unexpected);
}

export function expectToBeGreaterThan(subject: string, actual: number, limit: number): void {
  expect(actual, `Expect ${subject} to be greater than ${limit}`).toBeGreaterThan(limit);
}

export async function expectToBeVisible(subject: string, locator: Locator): Promise<void> {
  await expect(locator, `Expect ${subject} to be visible`).toBeVisible();
}

export async function expectToBeHidden(subject: string, locator: Locator): Promise<void> {
  await expect(locator, `Expect ${subject} not to be visible`).toBeHidden();
}

export async function expectToHaveValue(subject: string, locator: Locator, expected: string): Promise<void> {
  await expect(locator, `Expect ${subject} to be ${JSON.stringify(expected)}`).toHaveValue(expected);
}

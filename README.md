# ai-test-flow-tests

Playwright tests for [Chatwoot](https://github.com/chatwoot/chatwoot) Community Edition, the test part of [ai-test-flow](https://github.com/AndreyPilipchenko/ai-test-flow).

> **Status: early work.** Ten tests exist, one for each approved case. TC-001 and TC-002 check emailed conversation transcripts: the agent's private address, and the sender name of a professional inbox. TC-003 to TC-010 check that the application and the API neither show nor change another account's contacts and conversations, also not by search, bulk actions and macros.

## Two repositories

| Repository | Decides | Holds |
|---|---|---|
| **ai-test-flow-tests** (this one) | What to test, and how | Specs, test cases, tests, page classes, test data, the harness |
| **[ai-test-flow](https://github.com/AndreyPilipchenko/ai-test-flow)** | What counts as a result | Findings, Chatwoot setup, the rules that judge a run |

They are separate so that a change to a test cannot loosen the rules that judge it.

## Set up

Requires Node.js 24, Docker and a clone of ai-test-flow.

1. In ai-test-flow, [start Chatwoot](https://github.com/AndreyPilipchenko/ai-test-flow/tree/main/aut/chatwoot) v4.20.3.
2. Here, copy `.env.example` to `.env`. Set `APP_LOGIN_PASSWORD` to the value of `SEED_USER_PASSWORD` in the `.env` of ai-test-flow.
3. Install:

```sh
npm ci --ignore-scripts
npx playwright install chromium
npx --no pom-harness setup       # only for writing tests with the harness
```

## Run

```sh
node --env-file=.env node_modules/@playwright/test/cli.js test
npm run typecheck
```

The health check runs first and signs in the users that tests share. If it fails, the other tests do not run. Chatwoot allows 5 sign-ins in 5 minutes, and one run uses 4, so wait 5 minutes before the next run.

These runs are for writing tests. They store no report, trace, picture or video, because those could hold passwords.

## Structure

| Path | Purpose |
|---|---|
| `specs/` | Approved requirements and test cases |
| `tests/` | Tests and the health check |
| `src/` | Page classes, the reader for captured email, addresses and shared checks |
| `resources/` | Test data. The folders for API collections and database queries are empty for now |
| `harness/` | Our copy of the harness: skills and tools for writing tests |
| `.harness/` | Harness settings |
| `.github/workflows/` | Checks for pull requests, the merge of a spec change approved in Slack, and the rerun of a failed run after a press in Slack |
| `playwright.config.ts` | Settings for writing tests |
| `CLAUDE.md`, `AGENTS.md` | Rules for AI agents |

## Rules for changes

- Each test covers one approved test case and carries its number as a tag, for example `@TC-001`.
- Playwright decides pass or fail, never AI.
- Repairing a test never changes its assertions or expected values, and adds no skips, retries or longer timeouts.
- Use synthetic data and local Docker only.
- Every change arrives as a pull request, and the owner reviews and merges it.

## Credits and licence

Tests are written with our own copy of [iTestFlow-Harness](https://github.com/iTestFlow/iTestFlow-Harness) 5.1.0 ([MIT](harness/LICENSE)), kept in `harness/`. [OUR-CHANGES.md](harness/OUR-CHANGES.md) lists what differs. Chatwoot is a separate project; this repository is not affiliated with it.

[MIT](LICENSE)

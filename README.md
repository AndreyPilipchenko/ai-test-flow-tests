# ai-test-flow-tests

Playwright tests for [Chatwoot](https://github.com/chatwoot/chatwoot) Community Edition. Part of [ai-test-flow](https://github.com/AndreyPilipchenko/ai-test-flow), which holds the specs, the test cases and the rules that judge a test run.

The tests are written with [iTestFlow-Harness](https://github.com/iTestFlow/iTestFlow-Harness) 5.1.0 (MIT). Its release archive is kept in `.harness/vendor/`.

## Use

Start Chatwoot as described in ai-test-flow, copy `.env.example` to `.env` and fill in the password of the synthetic user. Then:

```text
npm ci --ignore-scripts
node --env-file=.env node_modules/@playwright/test/cli.js test
```

This is for writing tests. Results that count, and the report, come from ai-test-flow.

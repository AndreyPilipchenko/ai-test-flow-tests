# What differs from the release

This is a copy of [iTestFlow-Harness](https://github.com/iTestFlow/iTestFlow-Harness) 5.1.0, MIT licence. It is not updated from there automatically.

Release archive `playwright-pom-harness-5.1.0.tgz`, SHA-256 `a60596e64b738e6c829f443578c0f6aa23c41b18fcff41366ea4bb63ebfc0da0`.

| Change | Why |
|---|---|
| `node_modules`, `docs/assets`, `docs/archive` and `.github` left out | Not needed to use it. Some links in `docs/` lead nowhere |
| `bundleDependencies` removed from `package.json` | npm expects these packages inside the folder and otherwise skips them |
| `harness-tests/release.test.mjs` removed | It tests building upstream's release archive, which needs `bundleDependencies` |
| Commands removed: `publish-results`, `tag-workitem`, `relink-story`, `pr`, `edit-cases`, `execute file-bugs`, `execute publish-results`, `execute update-bug`, `bug-report file`, `requirements post`, `test-case-design publish`, `test-case-design reconcile --execute` | Test cases change only through a pull request |
| `scripts/lib/integrations/read-only.mjs` | Every request to Azure DevOps, Jira, Xray or Zephyr passes it, and it refuses anything but reading. The code behind the removed commands is still here, but cannot change anything on a real server. Previews that ask the server to check a new item are refused too |
| Skills no longer publish, file or update anything | Same reason |
| `setup` and `check` no longer ask for the release archive | It would replace this copy |
| Skill `test-case-design` rewritten, new command `cases` with `check` and `write` | The original did not know our specs and criteria, and asked for approval records that an AI could write itself. Our approval is the merge. The code of `test-case-design` stays, because other parts use it |
| Start message of the hooks | It named a table and a branch rule that this project does not have |
| No advice to skip or retry tests, and no retries in the example settings | A repair must not hide a failure |

Pages in `docs/` that describe removed commands start with a note.

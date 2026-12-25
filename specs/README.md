# Specs

One folder per spec, containing `spec.md` and `test-cases.md`. A spec counts as approved only after a person approves its pull request. A pull request that changes a spec or a case changes no other file, except to delete it. Tests follow in a second pull request.

The checks of [ai-test-flow](https://github.com/AndreyPilipchenko/ai-test-flow) read these formats:

- Folder `SPEC-001-short-name`, with a `spec.md` that starts with `# SPEC-001: `
- Criteria in `spec.md`: `- **AC-1:** text`
- Cases in `test-cases.md`: a table row `| TC-001 | title | AC-1, AC-2 | ...`
- Tests carry the case as a tag: `{ tag: '@TC-001' }`

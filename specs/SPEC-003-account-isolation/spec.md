# SPEC-003: Contacts and conversations stay inside their account

**Risk:** privacy. Contacts and conversations hold names, email addresses and messages of another company's customers.

## Requirement

A user who belongs only to account A can neither read nor change contacts and conversations of account B, in the application or through the API.

## Acceptance criteria

- **AC-1:** When a user of account A opens the address of a contact or conversation of account B in the application, no data of account B is visible. If the address names account B, the dashboard of account A opens. If it names account A, the contact page is empty, or no conversation is open.
- **AC-2:** When a user of account A requests a contact or conversation of account B through the API, the answer contains no data of it. Its status is 401 if the address names account B, and 404 if it names account A.
- **AC-3:** When a user of account A tries through the API to edit, delete or merge a contact of account B, the answer has the status from AC-2, and account B still has the contact with the same data. An agent who tries to delete the contact gets status 401 with both addresses. For bulk actions and macros, AC-8 applies instead.
- **AC-4:** When a user of account A tries through the API to send a message in a conversation of account B, to change its status, to assign it or to delete it, the answer has the status from AC-2, and the conversation has the same messages, status and assigned agent as before. For bulk actions and macros, AC-8 applies instead.
- **AC-5:** When a user of account A searches for the exact name or email address of a contact of account B, in the application or through the API, neither this contact nor its conversations are among the results.
- **AC-6:** All the same requests succeed for an administrator of account B.
- **AC-7:** AC-1 to AC-4 hold both when the address names account B and when it names account A with the ID of a record from account B.
- **AC-8:** When a user of account A sends a bulk action or runs a macro for a contact or conversation of account B, the answer contains no data of it, and account B still has the record with the same data, messages, status and assigned agent. The status is 401 if the address names account B, and 200 if it names account A. An agent who tries to delete a contact this way gets status 401 with both addresses.

AC-6 makes sure that a wrong address or a broken application cannot pass AC-1 to AC-5 and AC-8.

## Limits

- The built-in roles administrator and agent, each a member of one account only. AC-1 to AC-5 and AC-8 hold for both roles.
- Contacts and conversations only. Inboxes, reports, settings, labels, attachments and live updates are not covered.
- The API with a signed-in user's own access. Platform keys and the super administrator are not covered.
- Chatwoot Community Edition, v4.21.0 and v4.20.3. Both gave the same answers on 2026-12-29, and for bulk actions and macros on 2026-12-30.
- Synthetic data only.

## Sources

| Source | Used for |
|---|---|
| [Chatwoot glossary, "Account"](https://www.chatwoot.com/hc/user-guide/articles/1677141565-chatwoot-glossary) | An account contains its own contacts and conversations, and one installation can host several accounts |
| Decision of the owner, 2026-12-29 | The behavior of the latest version is correct for the status of the answer and for the page that the user sees. This replaces the earlier decisions "not found" and "error message" |
| Requests to local Chatwoot v4.21.0 and v4.20.3 with synthetic data, 2026-12-29 | The statuses 401 and 404, the dashboard and the empty pages (AC-1 to AC-4) |
| Our own addition | Everything else in the criteria |
| Decision of the owner, 2026-12-29 | AC-1 to AC-4 apply both when the address names account B and when it names account A with the ID of a record from account B (AC-1, AC-2, AC-3, AC-4, AC-7) |
| Decision of the owner, 2026-12-29 | All the same requests succeed for an administrator of account B (AC-6) |
| Decision of the owner, 2026-12-29 | Merging contacts of another account, and assigning or deleting its conversations, is also refused, while labels are not covered for now (AC-3, AC-4) |
| Decision of the owner, 2026-12-29 | The page shows no data of account B (AC-1) |
| Requests to local Chatwoot v4.21.0 and v4.20.3 with synthetic data, 2026-12-30 | Bulk actions and macros: status 401 and 200. Chatwoot accepts them at once, and works later only on records of its own account (AC-8) |
| Decision of the owner, 2026-12-30 | Bulk actions and macros may answer with status 200, as long as nothing of account B is shown or changed (AC-3, AC-4, AC-8) |

## Open questions

None.

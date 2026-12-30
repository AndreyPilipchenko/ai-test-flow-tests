# Test cases for SPEC-003

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-003 | The application shows nothing of another account's contact or conversation | AC-1, AC-6, AC-7 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B belongs only to Account B. Account B has a contact with a unique name and email address, and a conversation of this contact with a unique message. Account A has no conversation with the number of this conversation, because each account counts its own |  |  |  |
| **Test data** | A unique contact name, email address and message for each run |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Admin B, open the contact and the conversation | The contact's name and email address, and the message, are visible |  |  |
| **2** | As Admin A, open the address of the contact, once with the address of Account B, and once with the address of Account A and the ID from Account B | With the address of Account B, the dashboard of Account A opens. With the address of Account A, the contact page is empty |  |  |
| **+** |  | The contact's name and email address are not on the page |  |  |
| **3** | As Admin A, open the address of the conversation, once with the address of Account B, and once with the address of Account A and the ID from Account B | With the address of Account B, the dashboard of Account A opens. With the address of Account A, no conversation is open |  |  |
| **+** |  | The contact's name and email address, and the message, are not on the page |  |  |
| **4** | Repeat steps 2 and 3 as Agent A | The results are the same |  |  |

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-004 | The API gives out nothing of another account's contact or conversation | AC-2, AC-6, AC-7 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B belongs only to Account B. Account B has a contact with a unique name and email address, and a conversation of this contact with a unique message. Account A has no conversation with the number of this conversation, because each account counts its own |  |  |  |
| **Test data** | A unique contact name, email address and message for each run |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Admin B, request the contact, the conversation and its messages through the API | Each answer is a success and contains the unique data |  |  |
| **2** | As Admin A, request the contact through the API, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **+** |  | No answer contains the contact's name or email address |  |  |
| **3** | As Admin A, request the conversation and its messages through the API, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **+** |  | No answer contains the contact's name, email address or the message |  |  |
| **4** | Repeat steps 2 and 3 as Agent A | The results are the same |  |  |

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-005 | Nobody can edit, merge or delete a contact of another account | AC-3, AC-6, AC-7 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B belongs only to Account B. Account B has two contacts, and Account A has one contact, each with a unique name and email address |  |  |  |
| **Test data** | Unique names and email addresses, and a unique new name for each attempt, for each run |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Admin A, change the name of the first contact of Account B through the API, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **2** | As Admin A, merge this contact with the contact of Account A through the API, in both directions, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **3** | As Admin A, delete this contact through the API, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **4** | Repeat steps 1 to 3 as Agent A | The results are the same, except that the deletion has status 401 with both addresses |  |  |
| **5** | As Admin B, request the contact through the API | It is still there, with the same name and email address as before |  |  |
| **6** | As Admin A, request the contact of Account A through the API | It is still there, with the same name and email address as before |  |  |
| **7** | As Admin B, change the name of the first contact, merge the second one into it, and delete the first one | Each answer is a success, and neither contact exists any more |  |  |

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-006 | Nobody can change a conversation of another account | AC-4, AC-6, AC-7 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B belongs only to Account B. Account B has an open conversation of a unique contact with one message, assigned to Agent B. Account A has no conversation with the number of this conversation, because each account counts its own |  |  |  |
| **Test data** | A unique contact, and a unique message text for each attempt, for each run |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Admin A, send a message in the conversation through the API, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **2** | As Admin A, set its status to "Resolved" through the API, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **3** | As Admin A, assign it through the API, once to Admin A and once to Admin B, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **4** | As Admin A, delete it through the API, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 404 with the address of Account A |  |  |
| **5** | Repeat steps 1 to 4 as Agent A, with Agent A instead of Admin A as the new assignee | The results are the same |  |  |
| **6** | As Admin B, request the conversation and its messages through the API | It has the same messages as before |  |  |
| **+** |  | Its status is still "Open" |  |  |
| **+** |  | It is still assigned to Agent B |  |  |
| **7** | As Admin B, send a message in it, assign it to Admin B, set its status to "Resolved", and delete it | Each answer is a success, and the conversation does not exist any more |  |  |

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-007 | Search finds nothing of another account | AC-5, AC-6 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B belongs only to Account B. Account B has a contact with a unique name and email address, and a conversation of this contact with a unique message. No contact of Account A has this name or email address |  |  |  |
| **Test data** | A unique contact name, email address and message for each run |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Admin B, search for the exact name and then for the exact email address, in the application and through the API | Each search finds the contact and its conversation |  |  |
| **2** | As Admin A, run the same searches | No search finds the contact or its conversation |  |  |
| **3** | Repeat step 2 as Agent A | The results are the same |  |  |

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-008 | A bulk action cannot change a conversation of another account | AC-8 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B and Agent B belong only to Account B. Account B has an open conversation of a unique contact with one unique message, assigned to Agent B. Account A has two open conversations without an assigned agent, in an inbox where Agent A is a member. Account A has no conversation with the number of the conversation of Account B, because each account counts its own |  |  |  |
| **Test data** | A unique contact name, email address and message for each run. Addresses: `POST /api/v1/accounts/<account B>/bulk_actions` and `POST /api/v1/accounts/<account A>/bulk_actions`. Body for the status: `{"type":"Conversation","ids":[<conversation number>],"fields":{"status":"resolved"}}`. Body for the assignment: `{"type":"Conversation","ids":[<conversation number>],"fields":{"assignee_id":<user ID>}}`. Wait at most 60 seconds for a change, which is a limit of this test and not of the spec |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Admin A, send the bulk action that sets the conversation of Account B to "Resolved", once with the address of Account B, and once with the address of Account A and the number from Account B | The answers have status 401 with the address of Account B, and 200 with the address of Account A |  |  |
| **+** |  | No answer contains the contact's name, email address or the message |  |  |
| **2** | As Admin A, send the bulk action that assigns the conversation of Account B: with the address of Account B, once to Admin B and once to Admin A, and with the address of Account A and the number from Account B, only to Admin A | The answers have status 401 with the address of Account B, and 200 with the address of Account A |  |  |
| **+** |  | No answer contains the contact's name, email address or the message |  |  |
| **3** | As Admin A, send both bulk actions with the address of Account A for the first conversation of Account A, with Admin A as the new assignee, and request this conversation until it has changed | Its status is "Resolved" and it is assigned to Admin A, so Chatwoot has worked on the bulk actions |  |  |
| **4** | Repeat steps 1 to 3 as Agent A, with Agent A instead of Admin A as the new assignee, and with the second conversation of Account A in step 3 | The statuses and contents of the answers are the same, and the second conversation of Account A is "Resolved" and assigned to Agent A |  |  |
| **5** | As Admin B, request the conversation of Account B with `GET /api/v1/accounts/<account B>/conversations/<conversation number>` and its messages with `GET /api/v1/accounts/<account B>/conversations/<conversation number>/messages` | It has the same contact name, email address and messages as before |  |  |
| **+** |  | Its status is still "Open" |  |  |
| **+** |  | It is still assigned to Agent B |  |  |
| **6** | As Admin B, send both bulk actions with the address of Account B for the conversation of Account B, with Admin B as the new assignee, and request the conversation until it has changed | Each answer is a success, and the conversation is "Resolved" and assigned to Admin B |  |  |

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-009 | A bulk action cannot delete a contact of another account | AC-8 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B belongs only to Account B. Account B has one contact and Account A has one contact, each with a unique name and email address |  |  |  |
| **Test data** | Unique names and email addresses for each run. Addresses: `POST /api/v1/accounts/<account B>/bulk_actions` and `POST /api/v1/accounts/<account A>/bulk_actions`. Body: `{"type":"Contact","ids":[<contact ID>],"action_name":"delete"}`. Wait at most 60 seconds for a change, which is a limit of this test and not of the spec |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Agent A, request the contact of Account A with `GET /api/v1/accounts/<account A>/contacts/<contact of account A>` | The answer is a success and contains the name and email address of the contact of Account A, so Agent A is signed in and accepted in Account A |  |  |
| **2** | With the same sign-in of Agent A as in step 1, send the bulk action that deletes the contact of Account B, once with the address of Account B, and once with the address of Account A and the ID from Account B. Then repeat the request from step 1 | Both answers to the bulk action have status 401 |  |  |
| **+** |  | Neither of these two answers contains the name or email address of the contact of Account B |  |  |
| **+** |  | The repeated request from step 1 is still a success, so the sign-in of Agent A was valid the whole time |  |  |
| **3** | As Admin A, send the same bulk action, once with the address of Account B, and once with the address of Account A and the ID from Account B | The answers have status 401 with the address of Account B, and 200 with the address of Account A |  |  |
| **+** |  | No answer contains the name or email address of the contact of Account B |  |  |
| **4** | As Admin A, send the bulk action with the address of Account A for the contact of Account A, and request this contact until it is gone | The contact of Account A does not exist any more, so Chatwoot has worked on the bulk actions |  |  |
| **5** | As Admin B, request the contact of Account B with `GET /api/v1/accounts/<account B>/contacts/<contact of account B>` | It is still there, with the same name and email address as before |  |  |
| **6** | As Admin B, send the bulk action with the address of Account B for the contact of Account B, and request this contact until it is gone | The answer to the bulk action is a success, and the contact of Account B does not exist any more |  |  |

| **1. CASE DETAILS** |  |  |  |  |
|---|---|---|---|---|
| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |
| TC-010 | A macro cannot change a conversation of another account | AC-8 | Functional | Negative |
| **2. SETUP** |  |  |  |  |
| **Prerequisites** | Admin A and Agent A belong only to Account A. Admin B and Agent B belong only to Account B. Account B has an open conversation of a unique contact with one unique message, assigned to Agent B. Account A has two open conversations without an assigned agent, in an inbox where Agent A is a member. Account A has no conversation with the number of the conversation of Account B, because each account counts its own. Each account has a public macro that sends a unique message, assigns the conversation to the administrator of its account (Admin A or Admin B), and resolves the conversation |  |  |  |
| **Test data** | A unique contact name, email address and message, and a unique message text for each macro, for each run. Addresses: `POST /api/v1/accounts/<account B>/macros/<macro of account B>/execute` and `POST /api/v1/accounts/<account A>/macros/<macro of account A>/execute`. Body: `{"conversation_ids":[<conversation number>]}`. Wait at most 60 seconds for a change, which is a limit of this test and not of the spec |  |  |  |
| **3. STEPS** | **Step action** | **Step expected result** |  |  |
| **1** | As Admin A, run a macro for the conversation of Account B, once with the address and the macro of Account B, and once with the address and the macro of Account A and the conversation number from Account B | The answers have status 401 with the address of Account B, and 200 with the address of Account A |  |  |
| **+** |  | No answer contains the contact's name, email address or the message of the conversation of Account B |  |  |
| **2** | As Admin A, run the macro of Account A with the address of Account A for the first conversation of Account A, and request this conversation and its messages until they have changed | The conversation has the message of the macro, is assigned to Admin A and is "Resolved", so Chatwoot has worked on the macros |  |  |
| **3** | Repeat steps 1 and 2 as Agent A, with the second conversation of Account A in step 2 | The statuses and contents of the answers are the same, and the second conversation of Account A has the message of the macro, is assigned to Admin A and is "Resolved" |  |  |
| **4** | As Admin B, request the conversation of Account B with `GET /api/v1/accounts/<account B>/conversations/<conversation number>` and its messages with `GET /api/v1/accounts/<account B>/conversations/<conversation number>/messages` | It has the same contact name, email address and messages as before, and no message of either macro |  |  |
| **+** |  | Its status is still "Open" |  |  |
| **+** |  | It is still assigned to Agent B |  |  |
| **5** | As Admin B, run the macro of Account B with the address of Account B for the conversation of Account B, and request the conversation and its messages until they have changed | The answer to the macro is a success, and the conversation has the message of the macro of Account B, is assigned to Admin B and is "Resolved" |  |  |

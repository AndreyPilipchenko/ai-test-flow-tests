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

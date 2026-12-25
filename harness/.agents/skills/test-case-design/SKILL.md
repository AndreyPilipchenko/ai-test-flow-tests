---
name: test-case-design
description: Design, review, create or revise source-grounded test cases for a selected story or supplied requirements, and reuse suitable existing cases. Approved cases stay local. Use for test-case design, not test execution or automation generation.
---

# Test case design

Use the shared [tracker provider contract](../../../docs/tracker-providers.md) for
Azure, Jira with Xray or Zephyr Scale, and Jira without a plugin. Keep the same
workflow and gates; select native adapters and preserve the captured source identity.

Resolve [required native case fields](../../../docs/tracker-providers.md#required-native-case-fields)
before publication approval. Use `nativeFields` in the same reviewed case proposal;
Xray discovers Jira metadata, while Zephyr needs the complete reviewed project
field schema. Never infer missing definitions or silently rely on tenant defaults.

Resolve this linked skill to its real package path. Read [ROOTS.md](../ROOTS.md)
and the [workflow, formats and example](../../../docs/test-case-design.md).
The host designs and independently reviews; deterministic commands validate,
render, persist and deliver. Consumer state belongs under
`.harness/state/test-case-design/`. The canonical skill name is `test-case-design`.

## Establish accepted scope

Resolve the selected story/local requirements, project/application, relevant saved
context and prior design/requirements IDs from available conversation and project
information. Bundle only essential missing choices. Use an existing #62 requirements
inventory where available; otherwise capture the accepted sources through
`test-case-design prepare`. Local design never needs remote access. Use `requirements
inventory` to partition compound source statements, preserving IDs across reordering,
and record actual acceptance evidence. Never invent an owner decision merely to
make publication possible. Captured headings and setup introductions can remain
unknown structural context; the independent assessment can classify non-obligation
slices as `context` without inventing an owner ruling or a coverage gap. Preserve
actual description obligations and unresolved business decisions. Use shared capture
and acceptance only for case design; do not invoke requirements analysis or produce
a general gap audit unless requested. Ask only for missing/conflicting setup, inputs,
expectations or verification needed by affected cases, and continue supported work.
After inventory acceptance or partition edits, run design `prepare` again with the
same analysis ID and selected context/case scope to bind the current acceptance head,
then save the proposal using the newly returned source fingerprint.

When an accepted [testing plan](../test-planning/SKILL.md) is supplied, reuse its
compatible version, selected scope, priorities and risk/criterion links as context.
Planning is not required and plan approval does not accept missing expectations,
create extra cases or change the case fields and review/publication gates below.

Read current description, acceptance criteria, relevant discussion/history and
linked cases. New stories may have no linked cases. Captured history identifies
superseded statements; it does not revive them. Retrieve related business evidence
narrowly within authorized scope, using direct links as leads. Consider applicable
rules, terminology, realistic setup/data and reusable cases from the selected
captured project context. Missing optional context, conventions or existing cases
alone is no blocker; mention only material limitations. Do not invoke context-qa,
refresh/build context, download unselected
attachments or expand neighboring regression scope. Captures with older broad
attachment ingestion need explicit reselection.

Use the captured reference diagnostics and [reference workflow](../../../docs/test-case-design.md#referenced-rules-and-provenance).
Classify each direct reference as required, supporting, incidental or unresolved;
keep every originating occurrence and affected selected-story inventory entry.
Choose exact relevant rule passages, resolve deeper required evidence only through
explicit supplemental selection, and reuse current owner decisions bound to the
reference identity/revision/content through the existing acceptance workflow.
Retrieval and classification never accept rules. Conflicts, unavailable rules and
unresolved delegation remain affected gaps; unrelated valid cases can proceed.
Relevant reference changes need affected revalidation and renewed approval even
when the selected story is unchanged. Never backfill accepted historical captures.

Reuse existing settings and selected reviewed context before the optional
[conventions profile](../../../docs/test-case-design.md#optional-agreed-conventions).
Accepted requirements and current authorized choices override defaults. Missing,
stale or conflicting profiles permit supported design. Conventions cannot invent
credentials, fixtures, expectations or locale coverage; preserve case/run ownership.

Accepted selected-story description/criteria and explicitly selected supplemental
requirements accepted through a real owner decision authorize main-case outcomes.
Comments, conventions and neighboring stories can clarify or support optional
drafts; they do not automatically accept rules. Resolve contradictions, missing decisions and
unaccepted assumptions before delivering affected cases. Empty values, spaces and
special characters do not automatically imply rejection.

## Consider optional quality suggestions

Use the [quality considerations](../../../docs/test-case-design.md#quality-considerations)
as internal prompts across the existing eight test types. Judge relevance from
behavior, platform, scope, dependencies, affected workflows and risk; absence from
acceptance criteria alone does not make an area irrelevant. Match depth to risk,
complexity and impact. Reference adequate reusable coverage within authorized scope.
Select only material concerns not already covered; no category quotas, forced
combinations, placeholder cases or routine full-checklist/N/A matrix.

Accepted in-scope quality requirements belong in the main proposal with normal
source/step/data/expectation mappings. Missing evidence or decisions needed for
accepted behavior remain affected requirement gaps. Missing context for an optional
suggestion does not block otherwise valid cases or alter required-coverage totals.
Clearly highlight material security or data-loss risks without expanding scope.
Distinguish explicit requirements, applicable documented standards/design systems/
agreed targets, quality risks and assumptions; a retrieved reference alone accepts
no new behavior and requests no cases.

For a material scenario the story leaves implicit, find the passage connecting it to this workflow. Before drafting, inspect relevant existing cases and available linked tests for the same trigger and observable outcome, and ask which failure could still pass. Propose only the uncovered behavior, and ask for any missing business decision.

Draft a small relevant set of optional cases on the first pass, without waiting for
a separate request to design suggestions. Save ordinary case content, actual source
basis and specific unresolved questions in `optionalDrafts`; see the documented
schema. Use supported inputs and observable expectations. Where an outcome, target
or environment is missing, retain the proposed check and specific decision needed;
never invent an executable expectation. Consolidate overlap; zero drafts is valid.
Optional IDs and counts stay separate from main cases. They earn no accepted
coverage and cannot enter publication or execution/automation handoffs.

### FR-4: Promote only requested, supported suggestions

Promote optional drafts into main scope only when the user selects them and their
scope and observable expectations are supported through the accepted-source workflow.
Selection can also confirm the clearly presented expectations in one message. Keep
that choice across turns and resolve only remaining essential decisions; do not
request another design turn or redundant confirmation. Approving the main proposal
does not select optional drafts or settle unspecified rules or targets.

Before saving an affected case, capture any agreed addition through the existing
authorized source-update/inventory acceptance process and prepare again against
that accepted source. Bind normal mappings to actual inventory identities, steps,
data and expectations; never invent IDs, messages, rejection behavior, thresholds,
environments or compliance obligations, or automatically edit remote story fields.
Follow the [promotion recipe](../../../docs/test-case-design.md#user-controlled-promotion)
to reuse saved draft content after preparing the accepted addition. Move only selected,
supported drafts into main cases with genuine mappings and preparation; retain all
unselected drafts. Refresh counts, the current file and affected independent review.
Publication and execution authorizations remain separate.

## Design and independently evaluate

Choose Create, Update, Reuse unchanged or no-change from actual differences and
coverage. Preserve captured native IDs, including opaque Jira/plugin keys; new cases retain stable `NEW-...` IDs until the
server assigns one. Reuse suitable cases without copies or cosmetic rewrites.
Keep one coherent objective and executable path per case. Use meaningful partitions,
boundaries, decisions and state transitions where accepted behavior needs them.
When an accepted rule has material input groups, limits, interacting conditions or
state-dependent outcomes, read [test design techniques](references/design-techniques.md)
to choose the checks and compare them with existing coverage.
Consolidate overlap while retaining meaningful role/input/state/integration/outcome
differences. No category or count quotas. Use consumer setup/data conventions and
per-case/per-run ownership; include necessary cleanup in the actual ordered steps.

Default to one negative case per field for related required-value, length, format
and character checks supported by accepted requirements. Give each variation an
exact input, trigger and observable expectation in the ordered steps. Restore
the starting field or form state between checks and keep other fields valid.
Map each requirement to its verifying steps. Cover accepted inputs and valid
boundaries in positive cases. Split a field's checks when they need materially
different setup, workflows or independent pass/fail reporting, and record the
reason in the existing review notes.

Give each distinct uniqueness or other business-rule failure its own case with
independent starting data and otherwise valid inputs. Use the rule and required
state to decide grouping. Submit, field blur and API calls describe how to trigger
a check. Include combined failures only to verify an accepted combined-error or
precedence rule. See the [registration example](../../../docs/test-case-design.md#registration-example).

Case content is exactly ID, title, prerequisites, test data, coverage references,
test type, scenario type and ordered action/observable-expectation pairs. Proposed
action is a review control. Choose one test type: Functional, Accessibility,
Compatibility, UIUX, Security, Performance, Responsiveness or Localization; choose
Positive or Negative. Nonfunctional cases require accepted conditions, environments
and measurable targets in these ordinary fields. Missing workloads, thresholds or
compliance decisions for accepted requirements remain gaps; optional concerns follow
[FR-4](#fr-4-promote-only-requested-supported-suggestions). Classification authorizes
no execution. Apply positive, negative, boundary and failure variations where
meaningful within the existing fields.

Map every accepted in-scope criterion and testable description requirement to actual
verifying steps, exact expectations and test data. One criterion may need several
cases; one case may verify related criteria. Partition multi-part criteria before
claiming completeness. Missing branches and unresolved decisions remain explicit.
Expected results distinguish wrong-user/wrong-record/no-op outcomes. Cleanup is
not the final business outcome. The overview derives its final result from the last
mapped verification, so map business verification rather than cleanup as coverage.

After saving the complete proposal, dispatch a fresh independent reviewer with the
raw selected sources, inventory, context, existing cases and complete main/optional
draft content, source basis and questions, not only the chat summary. Ask it to
refute source grounding, every rule/condition/branch/outcome, independence, meaningful
expectations and completeness. Save its actual per-case and per-requirement evidence
with `assess`; include a separate verdict/reason for every optional draft. Optional
review does not accept additional scope. An author-filled reviewer name, schema pass or matching reference is
not evidence of independent review. Fix findings and revalidate edited content.
Record residual gaps after edits, selection and delivery. Never equate publication,
approval or valid unchanged cases with passing execution.

Ask the reviewer to check field grouping, explicit source-backed variations and
their step mappings, isolated uniqueness scenarios and reasons for any splits.
When the techniques reference applies, give it to the reviewer and ask which
supported input, condition or transition could still fail with all proposed checks passing.
Use the existing verdicts for gaps, unsupported outcomes or unjustified grouping
or splits. Unrun variations remain unverified in execution.

Ask the reviewer: “Can another agent identify the actor, starting state, target,
inputs, action, observable outcome and necessary cleanup without inventing business
information?” Name ambiguous cases/steps for source-backed clarification or revision;
selectors and login bindings remain downstream refinement work. Retain the actual
host run reference and complete reviewer output using the
[assessment evidence contract](../../../docs/test-case-design.md#proposal-and-independent-assessment).
Missing/stale output cannot pass the enhanced gate; names and hashes alone do not
prove independence. Review every exact-content duplicate warning and record retain
or revise with a reason. Consolidate only through explicit edits preserving all
verifying mappings and real published IDs. Keep these concise diagnostics outside
the unchanged case tables. Review or conventions never promote optional suggestions
without both conditions in FR-4.

## Show the agreed chat review

Use `--format compact` for routine commands. Default JSON remains available for
complete source/case reads and independent review. Reuse returned state/bindings;
use `assess --notes <review-notes-json> --format compact` for a final assessment
with notes, without a routine second `read --notes`. Batch independent reads, reuse
unchanged instructions and avoid repeated polling or model-driven formatting.

Display the returned chat summary: test-type counts, then Positive/Negative counts,
then the main-case overview with exactly **Case | Action | Title | Prerequisites |
Final expected results | Coverage reference | Test type | Scenario type**.
Both count tables have separate Main cases and Optional drafts columns and zero
rows; the test-type table includes all eight types and separate totals. These are
two classifications of the same cases, not additive totals. Zero is not itself a gap.
Follow with optional titles/counts, material decisions/limitations and one current
file link. Do not repeat detailed step tables in chat unless explicitly requested.

The complete review is `.harness/runs/test-case-design/<design-id>/review.md`,
refreshed atomically after review, edits, assessment and reads. Link `reviewFile.path`
only when status is `written` and the host can deliver it. Explain that it shows the
current version. Failed generation/delivery gets a concise limitation, no stale link
or automatic full-chat dump; detailed reads remain available on request. Preserve
legacy files and immutable technical history internally. See the
[Markdown copy workflow](../../../docs/test-case-design.md#markdown-review-copy).

Use readable criterion descriptions or source labels/excerpts in both views.
Keep real story/case IDs and stable temporary selection IDs, with internal mappings,
revision/approval hashes and recovery evidence out of the human review. Do not
replace arbitrary IDs in literal source text or test data. Optional content, source
basis and review feedback persist with the design; `--notes` is only supplemental
advisory prose, never the storage for drafts or acceptance.

In the Markdown file, display every main and optional case completely in one table
with three bold section banners:
case details (ID, Title, Coverage reference, Test type, Scenario type); setup
(Prerequisites and Test data); complete numbered steps (action and expected result).
Continue long tables. Never replace steps with summaries, split a case into adjacent
tables, nest tables or add a separate final-result row. Do not add Priority, Review
status, Execution layer, risk-rationale, Technique, Basis, Counterexample or other
case-data fields. Internal mappings are not a mandatory chat coverage matrix.

Support approve all, selected IDs, reject and revise. Explain material update diffs,
shared-case impacts, unresolved gaps and publication choices briefly outside tables.
Use `reject` to invalidate an unattempted preview; retain its draft/history. Save edits
against the current head and repeat affected review. Partial approval preserves the
unapproved cases and gaps.

## No publication

This copy only reads trackers. It creates, changes or links no case in Azure DevOps
or Jira. After review, give the approved cases to the user as local Markdown. In this
project they go into `specs/` through their own pull request, and that pull request
changes no test.

To avoid duplicates, use `discover` with one or two short query groups: read the
compact shortlist first and fetch details only for plausible IDs. Compare the covered
rule, role, inputs, starting state and expected outcome. Similar steps alone are weak
evidence of overlap. Select an existing case only after the user's decision.

## Handoff

Use `handoff` to write validated local scenarios and adjacent source/impact mappings
for [automate-test](../automate-test/SKILL.md) and [execute-test](../execute-test/SKILL.md).
Both accept the [current local review Markdown](../../../docs/configuration.md#markdown-test-cases)
directly and run the same assessment, selection and freshness checks. The copy
alone grants no approval. Existing native cases also support story or group intake. Preserve setup, explicit
inputs/variations, every ordered action/expectation and necessary cleanup. Accepted revisions affecting existing
automation go to [maintain-test](../maintain-test/SKILL.md). Preserve failure history,
cumulative repair budgets, independent review and two fresh scoped green runs.
Handoff/publication does not set tracker completion or claim repaired automation.
Wider source impacts belong to the change-impact workflow when available; report
them without adding neighboring tests to this design.

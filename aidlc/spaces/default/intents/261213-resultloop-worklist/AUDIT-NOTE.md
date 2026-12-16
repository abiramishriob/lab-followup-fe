# How to read the audit log

The files under `audit/` record everything that happened while AI-DLC ran in this
project folder. Not every line in them is a decision.

## What is NOT a decision

- **"Subagent Completed" entries with a `**Message**:` line.** These come from
  Claude Code sessions that ran in this folder: questions asked to understand the
  work, Claude Code's auto-suggested prompts, and automatic chat summaries
  (`<summary>...`). They are learning and clarification, not decisions. Some of
  them even say the opposite of what was decided. For example, "go with the
  simpler way, no deploy key" appears there, but the deploy key was kept.
- Anything said in another chat. Only what the person says in the AI-DLC chat
  counts.

## Where the decisions are

- The approval and answer entries in the audit log: stage approvals, Request
  Changes with their reasons, answers to the stage questions, and Plan Approval.
- The approved stage documents under `inception/` and `construction/`, and their
  reviews.
- `aidlc-state.md`.

The same rule is in the project rules, `aidlc/spaces/default/memory/project.md`
(Way of Working): only what the person says in the AI-DLC chat counts as their
decision.

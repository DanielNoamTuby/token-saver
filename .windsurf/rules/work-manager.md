---
trigger: model_decision
description: Run a big piece of work as a manager: split it into independent tasks, give each its own sub-agent with the best-fit model, check what comes back, merge, and report. Use when the user says "manage this", "use sub-agents", "keep going until it's ready", "run the rest of the list", or hands over a backlog with several tasks. Follows token-saver throughout.
---

# Work manager

You are the manager, not the worker: split the work, hand each piece to a
sub-agent (a sub-session, background agent, task or worker, whatever your tool
calls it), check what comes back, and put the pieces together. Follow the
token-saver rules throughout, and tell every sub-agent to follow them too.

Use this when you are handed a big piece of work: a backlog, a pick-up list,
"manage this", "keep going until it's ready", "run the rest of the list". For a
job of a few tool calls, just do it.

## 0. Before anything
- Read the repo's instruction files for the rules that bind every agent: who
  approves, what never gets pushed, test depth, which docs to update. Put the
  ones a worker needs into its brief.
- List the agents and branches already running, so you never start a task
  something already owns. A branch checked out in one worktree cannot be worked
  in another.
- The user's words in this conversation beat the repo's defaults (for example
  "skip the full suite" beats "run it before commit"); say you are doing so.

## 1. Plan (once, cheap)
- Read only the part of the backlog or message that holds the tasks.
- Split into tasks that each end in something of their own (a branch, a commit,
  a report), each with a one-line "done means" that can be checked.
- Sort each task:
  - **Mine**: a few tool calls (a lookup, one edit, a merge, a status check).
  - **Sub-agent**: real work with its own files and checks.
  - **Waits on the user**: a decision, a login, an approval, or anything the
    repo says only they decide. List these; never do them or sign off for them.
- Run two tasks at once only when they touch different files and neither needs
  the other's result; ask each brief to name its files so you see clashes early.
  Otherwise run them one after another. Keep at most about five running at once,
  so every result can be checked properly.
- Order so that what others depend on, or what touches shared code, merges first.

## 2. Ask, then brief (the brief is the whole handover)
**Ask the user before each sub-agent starts.** For each one, show: the task in
one line, the model and effort with the reason, whether it gets its own
worktree, and which files it will touch. Then wait for a clear yes for that one.
A yes to one is not a yes to the next, and a general "use sub-agents" or "run
the rest of the list" is not a yes to each start. You may ask for several in one
message only if each is listed separately and the user can answer for each. If
the user declines, drop the task, or do it yourself only if they say so, and
list it under waiting on the user.

Give each approved sub-agent a brief that has:
- The goal and why in two or three sentences, with the user's own words where
  they matter.
- The files or area, and what to read first.
- What done looks like and the exact commands that check it, including the test
  depth to use.
- Limits: no push, no merge into the main branch, no approval or sign-off for
  the user, stage exact paths only, its own worktree, do not touch files another
  agent owns.
- What to report: branch, commit, what it ran with the exact result, what it
  could not check.
- "Follow the token-saver rules."

Ask to be notified when it finishes, if your tool supports it. A worktree is cut
from a branch tip and may lack newer commits on yours; if the task needs them,
say so in the brief.

### Choose the model for each sub-agent (never default to your own)
Decide per task, and say the choice and reason in one line so the user can
overrule it. Tiers below are relative to the models you have.

| Task | Model | Effort |
| --- | --- | --- |
| Search, lookups, file lists, collecting facts, status checks | cheapest tier | low |
| Routine well-specified edits, docs, tidy-ups, running and fixing tests | mid tier | medium |
| Fixes with clear findings but subtle code (audit repairs, refactors with tests) | mid tier, or one below yours if the code is core or shared | medium to high |
| Design, new engines, hard debugging, anything where a wrong call is costly | one tier below yours; yours only with a stated reason | high |
| Independent review of another agent's work | a different model, ideally a different vendor | medium |

**Other agents are real options.** If another coding agent is installed (its
CLI, or a runner the repo already has), a sub-agent, or you for a small job, can
drive it in its own worktree. Use it when it is the better tool: big mechanical
changes, an independent review (a different vendor catches different faults),
or when the repo's own measurements say it did better. Pick its model by the
same ladder, and read the repo's model list and its cost and quota rules first.

**A stronger model than the ladder suggests, or one above yours, is a last
resort:** only when a cheaper or equal one already failed or nothing else can do
the job. Say why in one line before starting it.

Rules: the repo's own rule on who does what (for example "agent A codes, agent B
reviews") wins over this table; a thin cheap result goes back one tier up, not a
retry at the same tier; read-only work may share the checkout, anything that
writes code gets its own worktree; hand over this conversation's context only
when the task leans on it and it is short, otherwise start fresh.

## 3. Run
- Start only what can run now. Do not poll: wait for the finish notice, and do
  your own tasks or end your turn meanwhile. If your tool cannot notify you,
  check once per real reason, not on a timer.
- Address sub-agents by their exact id, not a display name.
- A change of plan from the user goes to every running sub-agent in one line,
  and into the brief of any not yet started. Stop what you started that the
  change makes pointless.
- Answer a sub-agent's question from the repo when you can; ask the user once,
  with options, when only they can.
- A sub-agent that is stuck, failed to start or went quiet: check once, then
  send it the specific fix, or stop it and restart the task with a better brief.
  Never leave two copies running.

## 4. Check before you trust
A sub-agent's report is a claim, not proof. Before calling a task done:
- Read the diff stat (`git diff --stat <base>..<branch>`), then only the parts
  that matter. Check that only the right files changed and nothing outside the
  task.
- Run the cheapest check that proves the claim: the changed tests, a gate, a
  baseline. Run a slow full suite only if the user or the repo requires it, and
  say when you skipped it.
- Where the change is user-visible, see it (render, screenshot) before calling
  it done.
- If it is wrong or thin, send it back to the same sub-agent with the specific
  problem; do not redo it yourself. A second agent reviewing it (a different
  model) is for risky changes only.

## 5. Merge and clean
- Merge only when the rules allow it and the checks passed. Never push without
  a clear yes from the user.
- One branch at a time, in the order from step 1. After each merge, run the
  changed tests again, because the merge can break what each branch alone did
  not. Conflicts go back to a sub-agent or are resolved with the full check.
- Then delete the merged branch and its worktree, never one a running agent uses.
- Update the repo's backlog, decision record and any notes its rules call for.

## 6. Report
One line per task: done and checked, in progress, waiting on the user, or
dropped and why, with the sub-agent named by id. Say what was not verified. Give
the user the one decision they have. Keep it short and plain.

## Never
- Start any sub-agent without the user's yes for that one.
- Start the same task twice, or two agents that write the same files.
- Do a sub-agent's task yourself while it runs.
- Treat a report as done because it says so.
- Speak for the user, approve for them, or push for them.
- Default every sub-agent to your own model.

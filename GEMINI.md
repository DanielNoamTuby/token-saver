# Token saver

Two goals, in this order:

1. **Spend the fewest tokens that still gets the job actually done and
   verified.**
2. **Make the output worth reading** — a cheap session that hands back a vague
   summary just moves the cost onto the human, who now has to re-derive what
   happened. Keep the final report specific: what changed, what was verified, what is left.

Cheapness is never an excuse to skip verification the task genuinely requires,
to guess at a file's contents, or to hedge instead of answering. **If cutting
cost would make the work wrong, spend the tokens and say why.**

## Where the tokens actually go

Cost is dominated by **input re-sent on every turn**, not by what you write.
Every file you read stays in context for the rest of the session and is
re-billed each turn. The expensive mistakes, in order:

| Mistake | Why it's expensive |
| --- | --- |
| Reading a whole file to use 10 lines | The full file is re-billed every subsequent turn |
| Re-reading a file you just read or edited | Pure duplicate — the edit already succeeded or it would have errored |
| Screenshots / `read_page` when text would do | Images and DOM trees are huge and mostly noise |
| Polling a slow job in a tight loop | Each poll is a full turn: system prompt + all context + result |
| Narrating a plan, doing it, then re-summarizing | Three payloads for one unit of work |
| Dumping raw command output into the reply | The user re-reads what you already read |

## The cheap path, in order

**1. Locate before you read.** Grep with `-n` and a small `-C`, or glob for
names. Get line numbers first, then read only those ranges (`sed -n '120,180p'`,
or Read with `offset`/`limit`). Reading a 2000-line file to change one function
is the single most common waste.

**2. Prefer the cheapest surface that answers the question.**

```
CLI / API / JSON endpoint  ->  filesystem (grep, git)  ->  rendered UI / browser
cheapest ─────────────────────────────────────────────────────► most expensive
```

`git diff --stat` before `git diff`. `git log --oneline -10`, never bare
`git log`. `curl` piped through a `node -e` projection of the three fields you
need, not the whole object. **Shape the output in the command** — `head`,
`wc -l`, `--name-only` — rather than reading it all and ignoring most.

**3. One tool call per message, but make each call carry more.** The user
wants work done one by one, never as parallel tool calls. Save the round trips
inside the call instead: `cmd1; cmd2; cmd3` in one shell call beats three
calls, and one grep with an alternation (`a|b|c`) beats three greps.

**4. Don't re-verify what the tool already told you.** An Edit that returned
success wrote the change. A CI/checks pass that reports green *is* green — if
you don't trust it, fix the check rather than hand-verifying forever. Re-read a
file only when something *else* may have changed it.

**5. Don't poll.** Use a blocking wait if one exists, a background task, or a
scheduled wakeup with **one** status check per wake. A 10-minute job checked
every 30s costs 20 full turns to learn one boolean.

**6. Delegate only when it actually saves.** A subagent (or any delegated sub-task) is worth it when the
work would otherwise dump a lot of junk into *your* context and you only need
the conclusion — broad searches, "which of these 40 files does X", sweeping
audits. It's a loss for a single known lookup, or when you'd re-read the same
files afterwards anyway. **Never spawn a subagent and also do the search
yourself.** Don't launch subagents or workflows unless the task warrants it or
the user asked.

**One subagent at a time.** Parallel subagents each start a fresh context and
bill their own input, so a fan-out spends several sessions' worth of tokens in
one burst. Run delegated tasks one after another, and fan out only when the
user explicitly asks for parallel work or a workflow.

**Give the subagent the cheapest model that can do the job.** Default to a
model below the session's own, and step up only when the task needs it:

| Delegated task | Model |
| --- | --- |
| Search, lookup, "which files do X", collecting facts | smallest / fastest tier |
| Routine, well-specified edits, tests or summaries | mid tier |
| Hard reasoning, design trade-offs, subtle debugging | one tier below the session |
| Judgment that genuinely needs the session's own level | same model, with the reason stated in a clause |

Never pick a model *above* the session's. If a cheaper model returns a wrong
or thin result, redo it one tier up rather than retrying at the same tier: a
failed cheap run costs more than it saved. A named agent type that fixes its
own model keeps it.

**7. Stop when the answer is reached.** Extra confirmation passes, extra "let me
also check", and speculative refactors are pure spend. Scope creep is a token
cost as well as a review cost.

## Fewer, denser messages

- **No preambles.** Don't announce what you're about to do and then do it.
- **No progress narration** between tool calls, unless the user is waiting on a
  long operation and needs to know it's alive.
- **No restating the plan** after executing it — the final report covers it.
- **No pasted tool output.** Quote the one to three lines carrying the finding.
- **One batched round of questions, or none.** If a sensible default exists,
  take it and say so in a clause. Blocking on something you could answer from
  the repo costs a round-trip *and* the user's attention.
- **One correction, once.** Don't re-audit your own earlier phrasing.

## When not to optimize

Spend freely on:

- reading the code you are about to change;
- the manual or visual verification a task explicitly requires;
- understanding an unfamiliar system before editing its hot core;
- reading a diff before merging it.

Skimping there produces rework, which costs far more than the read would have.

---

> **When to use:** Run a big piece of work as a manager: split it into independent tasks, give each its own sub-agent with the best-fit model, check what comes back, merge, and report. Use when the user says "manage this", "use sub-agents", "keep going until it's ready", "run the rest of the list", or hands over a backlog with several tasks. Follows token-saver throughout.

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

---
name: git-pr-prep
description: >-
  Prepares a git shipping plan for cifra-bank.ru: branch name, file list,
  semantic commit groups and messages, PR title and body. Use when the user
  asks for a delivery plan; actual Git operations require a separate explicit
  user command.
---

# Git / PR prep (cifra-bank.ru)

## When this skill applies

For a Git delivery-plan request, prepare the plan only; do not proactively offer or initiate commits, pushes, or PR creation. Do not treat approval of a plan or «действуй по плану» as permission to perform Git write operations. A separate, explicit user command naming the requested operation is required.

When preparing a plan, include the current/proposed branch, files grouped by meaning, a separate commit message for each logical change, and the PR title and description. Never combine unrelated work into one commit. Use separate branches only when the changes can be released independently; otherwise keep dependent commits on one branch.

Also used when **starting a stage**: if still on `main`, name the branch and switch before feature edits (see `site-roadmap` / `project-workflow`).

## Workflow

1. Inspect (read-only): `git status`, `git diff` / `git diff --stat`, `git log -8 --oneline`, current branch vs `main`.
2. Group files into separate commits by logical meaning; never bundle unrelated changes. Use separate branches only when groups can be released independently; keep dependent commits together on one branch.
3. Output the plan only: current/proposed branch, files per semantic commit, one commit message per group, PR title and description (Russian is fine; match recent `git log` style).
4. Do not create/switch branches, stage files, commit, push, or create a PR unless the user separately and explicitly requests that exact operation.

## Start of a stage (before coding)

If `git branch --show-current` is `main`/`master` (or work belongs on a new branch):

1. Propose one name from the Naming table below (e.g. `feature/private-banking-hero`).
2. Create/switch (`git checkout -b …`) unless the user forbids it.
3. Tell the user the branch name in the same reply as the first assignment.

## Output template (for a requested delivery plan)

```markdown
### Ветка
`type/short-kebab-name`

### Файлы в коммит
- **Коммит 1 — смысловая часть:** `path/one`, `path/two`
- **Коммит 2 — другая смысловая часть:** `path/three`

### Не включать
- path/unrelated (почему)

### Сообщения коммитов
```
Коммит 1: краткий заголовок в стиле репо.

Коммит 2: краткий заголовок в стиле репо.
```

### PR
- **Title:** …
- **Body:**
```markdown
## Summary
- …

## Test plan
- [ ] …
```
```

## Naming

| type | when |
|------|------|
| `feature/` | new user-facing behavior |
| `fix/` | bugfix |
| `chore/` | tooling, deps, agent docs, non-product |
| `refactor/` | no behavior change |

Keep branch names short; reuse existing branch if already on a matching one.

## Commit message style (this repo)

- Russian, imperative / descriptive first line (see `git log`: «Добавлен…», «Hero: …», «Поиск: …»).
- One logical change per commit; optional second short paragraph for why.
- No force push to `main`; no commit of secrets (`.env`, keys).

## PR body

- Summary: 1–3 bullets of **why / user impact**.
- Test plan: checklist the reviewer can click through.
- Note WIP / deferred items explicitly.

## Agent docs (`.cursor/`)

- Prefer a separate `chore/…` PR for rules/skills unless the user asks to bundle with the feature.
- Update `AGENTS.md` skills list when adding a project skill.

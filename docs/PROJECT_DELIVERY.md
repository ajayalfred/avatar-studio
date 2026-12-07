# Project-only delivery rule

Keep changes local until the user explicitly requests delivery. **CPD means
commit, push and deploy for the current batch only.** Implementation completion,
passing tests and review approval do not authorize publication. Do not commit,
merge, push or deploy automatically. An explicit request for an individual
action authorizes only that action. This supersedes earlier standing delivery
authorization.

Use these two identities separately:

- **Git author/committer:** Ajay Alfred `<ajayalfred07@gmail.com>`, GitHub `ajayalfred`.
- **Vercel deployer:** work account `ajayalfred-data` (historically `ajayalfred-1285`), email `ajay.alfred@databricks.com`, stable user ID `I38ohASOvwc9xnaWQF7efLrm`.
- **Project/team:** [databricks-design/agentic-coding-ajay](https://vercel.com/databricks-design/agentic-coding-ajay/), project `prj_b1fM7Q77ZITlt1iSk15lZYIcBrTH`, team `team_fkuMyULuv5RGwxS4cfnG38sv`.

All Vercel commands and deployments for this repository must use this project and the explicit `databricks-design` team scope. The user deleted the old `omnitar-studio` Vercel project; never recreate it or use it as a fallback. The only authorized deployment target is https://vercel.com/databricks-design/agentic-coding-ajay/deployments . `delivery.config.json` pins the target; setup links the ignored `.vercel/project.json` to it for local Vercel commands.

The public alias `omnitar-studio.vercel.app` and the Omnitar Studio app name do not determine the Vercel project. Verify the project ID above for every delivery. A Git email and a Vercel email do not need to match; a commit stores Git author metadata and cannot select the Vercel deployer.

## Proven successful deployment

The verified workflow reference from 2026-11-29 is [deployment dpl_135SQXk2JH9iHXNuwhsZNfchTPQ9](https://vercel.com/databricks-design/agentic-coding-ajay/135SQXk2JH9iHXNuwhsZNfchTPQ9):

- Commit: `5210d8f26c9cd3e647f96b3e89b87d63e821cc89`, pushed to `origin/main`.
- Creator: `ajayalfred-data`, stable work ID `I38ohASOvwc9xnaWQF7efLrm`.
- Project/team: the pinned `agentic-coding-ajay` project in `databricks-design`.
- Target/status: `production`, `READY`; GitSource `ref` and `sha` both equal that exact commit, repository ID `1456178553`.
- Immutable deployment URL: https://agentic-coding-ajay-f47w38adh-databricks-design.vercel.app . Vercel also assigned the production aliases `omnitar-studio.vercel.app` and `agentic-coding-ajay-databricks-design.vercel.app`.
- Method: `npm run deploy:production`, authenticated as the work user, with the existing Git integration fetching the immutable GitSource SHA. No local source upload or global account/provider edits.

The automatic webhook mapped Gmail to a personal Vercel account for `3bbe803`, causing `TEAM_ACCESS_REQUIRED`. Changing the Git author to the work email for `ca26a34` instead caused `COMMIT_AUTHOR_REQUIRED`. Do not repeat that email substitution or treat a correct CLI login as proof that the automatic webhook chose the right user.

## Use this workflow when the user requests delivery

```sh
# Once per checkout, or to repair an incorrect local project link:
git config --local core.hooksPath /dev/null
npm run setup:delivery

# Only after an explicit commit/push request or CPD:
npm run check:delivery
# Perform only the requested Git actions, with this repository's hooks disabled.

# Only after an explicit deployment request or CPD:
npm run deploy:production
```

`deploy:production` includes the live account/project/team preflight; `npm run check:delivery:vercel` is also available when only a read-only check is needed. Run Vercel checks/authentication as needed for an explicit deployment request; do not start deployment or login work automatically after edits. Once the user requests deployment or CPD for a batch, complete that authorized workflow without asking again.

Git hooks are disabled by explicit user instruction: keep the repository-local `core.hooksPath=/dev/null`. Do not re-enable hooks or manually run their replacements unless the user requests it. Leave global Git configuration and other repositories unchanged.

Setup pins only this checkout's proven Git identity and ignored `.vercel/project.json`. The preflight verifies effective author/committer values, including environment overrides, and the live Vercel user ID/email, project, team and linked Git repository.

Production deployment uses the authenticated work account and the existing Vercel Git integration to fetch the immutable, already-pushed `main` SHA. It uploads no local source. It verifies creator ID, project/team, production target and exact Git SHA, then waits for READY. Re-running resumes an existing valid deployment of the same SHA instead of duplicating it.

For an explicitly authorized deployment, follow the same deployment ID until READY. A successful push alone, a blocked automatic webhook entry, or a READY deployment for another project/commit is not its receipt. For a commit/push-only request, report the Git SHA and stop; do not initiate a deployment. If interrupted or an API request fails, inspect that deployment before retrying creation and report the actual redacted error. Verify the work creator, project/team, production target and exact Git SHA before reporting success.

Use the [always-applied project rule](../.cursor/rules/project-delivery.mdc) in future sessions. Keep delivery verification proportional: retain valid artwork/package evidence when only delivery rules or documentation change, and leave unrelated suites, dev-server restarts and browser checks out of that work.

Do not change global Git identity, Vercel login/default-team settings, account-wide GitHub connections, team membership or other projects. Preserve Git history. No delivery setup runs when another app builds the React illustration package.

## Durable authentication after session restart

`npm run deploy:production` is the complete authorized workflow. Its tracked
`scripts/vercel-auth.mjs` first checks an explicit `VERCEL_TOKEN`, then the saved
project login in `.vercel/local-auth/com.vercel.cli/auth.json`, then the existing
CLI login. The project credential is discovered without environment setup.
Expired or rejected OAuth access tokens refresh automatically. Rotated credentials
are saved atomically to the ignored project file with private permissions, after
verifying the pinned work user. Global credential files remain unchanged.

If the refresh token has been revoked or no saved login exists, an authorized
deployment offers the official Vercel device-login URL and resumes after account
approval. `npm run login:vercel` also reconnects without deploying. Manual access
token creation is unnecessary. Read-only `check:delivery:vercel` can refresh saved
credentials but never starts interactive login itself.

## Why main and a SHA-valued source can show different results

On 2026-12-07, both `origin/main` and verified production used
`a5e4f697c6d072e957e2f07153172b2c46c7b7a4`:

- Automatic Git deployment `dpl_5UfyQHpLffZVCrG1qfiQgxPugUAq` was BLOCKED: the
  commit author lacked permission to create project deployments.
- Explicit work-account GitSource deployment `dpl_GuAZ18FwnJnNSjJtSJommKvpLFH9`
  was READY for that identical SHA in the pinned project/team. URL:
  https://agentic-coding-ajay-kvin8fg3w-databricks-design.vercel.app .

The successful source label is the full commit SHA because the command passes an
immutable SHA, rather than the moving branch name, to the existing Git integration.
The commit remains on main. Creating another branch or rewriting history is not
required. Preserve this workflow across sessions and verify the actual work-account
READY receipt; a blocked automatic entry can coexist with it.

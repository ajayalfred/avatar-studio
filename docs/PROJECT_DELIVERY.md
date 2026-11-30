# Project-specific delivery identity

This checkout deploys `omnitar-studio` in the `databricks-design` Vercel team. The owner account is **ajayalfred-data**, email **ajay.alfred@databricks.com**, stable user ID `I38ohASOvwc9xnaWQF7efLrm`. The personal `ajayalfred` Vercel account is not valid for this project. Exact project/team IDs live in `delivery.config.json`.

The blocked deployment of `3bbe803d4529036e450373ad06962dc94c550004` had commit author `ajayalfred07@gmail.com`. Vercel attributed that commit to the personal account and returned `TEAM_ACCESS_REQUIRED`, despite the CLI credential belonging to the correct work account. Check both identities.

## Set up this checkout

```sh
npm run setup:delivery
npm run check:delivery
npm run check:delivery:vercel
```

Setup changes only this repository's local Git name/email and ignored `.vercel/project.json`. It backs up an incorrect existing project link locally before replacing it. It does not change global Git configuration, Vercel login/default-team settings, account-wide GitHub connections, team membership or other projects. Building the React package does not run this owner-only setup.

The Git check requires an explicit repo-local work email and verifies the effective author and committer, catching `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL` overrides. The Vercel check reads the existing CLI credential (or `VERCEL_TOKEN`) and verifies the actual stable user ID/email plus project/team, Git repository and production branch. It prints no token and modifies no account settings. A wrong account or missing credential fails the preflight.

## Commit and verify production

Repo Pusher remains the sole delivery owner. Run the preflight before committing, preserve the required existing hooks, push `main`, and verify the production deployment's Git SHA and Vercel attribution. Preserve history; use a follow-up commit for corrections. Never change global identity or relink account-wide connections to resolve this project's delivery.

Production uses the existing GitHub integration for `ajayalfred/avatar-studio`, branch `main`. A successful push is separate from a successful deployment. If Vercel still blocks the new work-authored commit, report its exact reason and deployment URL; do not claim it is live or quietly use a personal account, another project, or a local-source upload.

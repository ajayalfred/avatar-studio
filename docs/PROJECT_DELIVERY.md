# Project-only delivery rule

Use these two identities separately:

- **Git author/committer:** Ajay Alfred `<ajayalfred07@gmail.com>`, GitHub `ajayalfred`.
- **Vercel deployer:** work account `ajayalfred-data` (historically `ajayalfred-1285`), email `ajay.alfred@databricks.com`, stable user ID `I38ohASOvwc9xnaWQF7efLrm`.
- **Project/team:** `omnitar-studio` in `databricks-design`; exact IDs are pinned in `delivery.config.json`.

The verified successful reference is deployment `dpl_3hJcqrahdEEfLXeb4TpB849rFGuY`, commit `e8f14ecb46460ebd91349fec0f19799f92aead65`: its creator is the work user, its Git source is this repository's `main` commit, target is production, and status is READY. A Git email and a Vercel email do not need to match.

The automatic webhook mapped Gmail to a personal Vercel account for `3bbe803`, causing `TEAM_ACCESS_REQUIRED`. Changing the Git author to the work email for `ca26a34` instead caused `COMMIT_AUTHOR_REQUIRED`. Do not repeat that email substitution or treat a correct CLI login as proof that the automatic webhook chose the right user.

## Repeat this workflow for this project

```sh
npm run setup:delivery
npm run check:delivery
npm run check:delivery:vercel
# Commit and push main through the required existing hooks, via Repo Pusher.
npm run deploy:production
```

Setup pins only this checkout's proven Git identity and ignored `.vercel/project.json`. The preflight verifies effective author/committer values, including environment overrides, and the live Vercel user ID/email, project, team and linked Git repository.

Production deployment uses the authenticated work account and the existing Vercel Git integration to fetch the immutable, already-pushed `main` SHA. It uploads no local source. It verifies creator ID, project/team, production target and exact Git SHA, then waits for READY. Re-running resumes an existing valid deployment of the same SHA instead of duplicating it.

Do not change global Git identity, Vercel login/default-team settings, account-wide GitHub connections, team membership or other projects. Preserve Git history. No delivery setup runs when another app builds the React illustration package.

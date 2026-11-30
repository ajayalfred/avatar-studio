# Project-only delivery rule

Use these two identities separately:

- **Git author/committer:** Ajay Alfred `<ajayalfred07@gmail.com>`, GitHub `ajayalfred`.
- **Vercel deployer:** work account `ajayalfred-data` (historically `ajayalfred-1285`), email `ajay.alfred@databricks.com`, stable user ID `I38ohASOvwc9xnaWQF7efLrm`.
- **Project/team:** [databricks-design/agentic-coding-ajay](https://vercel.com/databricks-design/agentic-coding-ajay/), project `prj_b1fM7Q77ZITlt1iSk15lZYIcBrTH`, team `team_fkuMyULuv5RGwxS4cfnG38sv`.

All Vercel commands and deployments for this repository must use this project and the explicit `databricks-design` team scope. This is the user's corrected project routing and supersedes earlier instructions targeting `omnitar-studio`. `delivery.config.json` pins the target; setup links the ignored `.vercel/project.json` to it for local Vercel commands.

The verified successful reference in this project is deployment `dpl_7LmAVM3h5h2C8PGpDCtQZnPsP8oZ`, commit `e8f14ecb46460ebd91349fec0f19799f92aead65`: its creator is the work user, its Git source is this repository's `main` commit, target is production, and status is READY. A Git email and a Vercel email do not need to match.

The automatic webhook mapped Gmail to a personal Vercel account for `3bbe803`, causing `TEAM_ACCESS_REQUIRED`. Changing the Git author to the work email for `ca26a34` instead caused `COMMIT_AUTHOR_REQUIRED`. Do not repeat that email substitution or treat a correct CLI login as proof that the automatic webhook chose the right user.

## Repeat this workflow for this project

```sh
npm run setup:delivery
npm run check:delivery
npm run check:delivery:vercel
# Commit and push main with this repository's Git hooks disabled.
npm run deploy:production
```

Git hooks are disabled by explicit user instruction: keep the repository-local `core.hooksPath=/dev/null`. Do not re-enable hooks or manually run their replacements unless the user requests it. Leave global Git configuration and other repositories unchanged.

Setup pins only this checkout's proven Git identity and ignored `.vercel/project.json`. The preflight verifies effective author/committer values, including environment overrides, and the live Vercel user ID/email, project, team and linked Git repository.

Production deployment uses the authenticated work account and the existing Vercel Git integration to fetch the immutable, already-pushed `main` SHA. It uploads no local source. It verifies creator ID, project/team, production target and exact Git SHA, then waits for READY. Re-running resumes an existing valid deployment of the same SHA instead of duplicating it.

Do not change global Git identity, Vercel login/default-team settings, account-wide GitHub connections, team membership or other projects. Preserve Git history. No delivery setup runs when another app builds the React illustration package.

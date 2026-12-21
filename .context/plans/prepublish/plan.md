# Plan: unpublished data under `prepublish/` (0.10.80)

Decision: [ADR 0194](../../decisions/0194-unpublished-data-lives-under-one-prepublish-prefix.md).
Integration branch: `dev`.
Phase PRs squash into the epic branch; the owner approves the merge into `dev`.

## Goal

The bucket policy stops growing with private datasets, so neither a deposit nor a publication is refused by the 20,480-byte cap.
Done means: a new deposit adds 0 bytes to the policy, a publication writes no policy, and the live policy is under 5 KB after the migration.

## Phases

| # | Phase | Ships behavior? | Gate |
| --- | --- | --- | --- |
| 1 | Storage location: the D1 column, one helper, every backend and CLI key builder through it | No | For every existing row the keys are byte-identical to today's (key-pinning tests); a test fails on a new hand-built key |
| 2 | Readers outside the Worker: identifier screen, manifest, records, archive, validation, in this repository's scripts and `nemarDatasets/.github` | No | Each reads the location from the backend; an unknown location stops the job, never falls back to `<id>/` |
| 3 | New deposits go to `prepublish/<id>/`, behind an owner switch that is off; credentials scoped to it; minimum CLI version (#941 and #3313 ride along) | Off | With the switch on in a test Worker: no policy write on create, an anonymous read is 403, an old CLI is refused |
| 4 | Promotion: `s3_promote` before `repo_public`, resumable, verified, locked, git-annex re-pointed | Only for `prepublish` rows | On the stand-in and on Amazon with a test dataset: an interrupted run resumes; a corrupted copy is refused; a fresh and an old clone both `git annex get` |
| 5 | Migration of existing private datasets, plus the grace-period delete | By command, dry run by default | One dataset end to end first; the carve-out is dropped only after the old prefix lists nothing |

Order of release: 1 to 5 ship together in 0.10.80 with the switch off.
The owner turns the switch on after the Amazon test of phase 4 passes in production.

## Rules every phase keeps

1. No code infers the location from `visibility`.
2. An unreadable or unknown location is an error, never a default.
3. A private key is never written under `<id>/` for a `prepublish` row. That includes `version/`, `archives/` and `zarr/`: a manifest names every file.
4. `prepublish/*` must be in the live policy, and an anonymous read of a probe object must answer 403, before the first object is written there.
5. No agent runs a production write. The lead prepares the command and the check that proves it, and the owner approves.

## Migration order (phase 5)

Datasets listed one by one in the policy go first: each frees 32 bytes at once.
Those inside a wildcard go next, a whole decade at a time, because dropping part of a decade grows the policy.
Datasets unpublished after publication and the very large deposits stay on the exception list.

Per dataset: stop credentials and wait two hours (their maximum life), copy, verify, re-point, soft delete the old objects, confirm the old prefix lists nothing, then drop its carve-out.
A rollback puts the carve-out back before it removes a delete marker.

## Not in this epic

- The time and size limits on unpublished data; the owner has not set the numbers yet.
- Staged data of dataset updates (#2938); it can reuse phase 4's promotion.
- Other storage providers.

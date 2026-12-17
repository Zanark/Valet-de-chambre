# Today's Pick follows your taste

The 18 December 2026 request makes personal ratings an explicit eligibility
rule for **Today's Pick**, rather than retraining or rewriting AI scores.

## What can appear

All current owned catalogue compositions participate: long and half sleeves,
both supported shirt hems, and the owned charcoal/olive layers. An unrated
manual study is not silently discarded because the older curated edit held it
back. Its caption still distinguishes an owned catalogue choice from a
colour-reviewed pairing. Historical unconfirmed colours and withdrawn garments
do not enter the pool.

Personal **1 or 2 out of 5** is a hard exclusion. **Unrated, 3, 4 or 5** remains
eligible, subject to laundry and explicit pairing blocks. There is no new
5-over-3 weighting or invented aesthetic score. Both tops in a layer must be
available. Styles, saved looks, the curated stylist and the separate practical
Daily assistant remain browsable under their existing rules.

Historical private keys are preserved. For this selector only, aliases of the
same owned pieces and resolved shirt hem are one candidate. A low rating or
block on either owned alias vetoes that composition; a different key cannot
smuggle the same rejected look back in. The stored ratings remain separate and
editable, including conflicting values. Tucked and untucked remain distinct
looks. Similar colours and unrelated pictures are not merged or blacklisted.

## Three-day variety, not a wear record

The private snapshot now includes bounded `recommendationHistory` entries:
calendar `date` plus original outfit `key`. A click records an issued suggestion,
not actual wear or a calendar plan. The browser's local day defines today;
UTC calendar arithmetic subtracts days without assuming every local day has
exactly 24 hours.

First exclude disliked/unavailable looks. Then prefer candidates not issued
today or on the previous three calendar days. For a pick issued 18 December,
19–21 December still consider it recent; 22 December no longer does. Future
entries do not suppress a present-day pick. Avoid the immediately previous
look when another eligible one exists.

If all eligible candidates are recent, choose among the oldest last-issued
days and visibly label the repeat. A tiny eligible wardrobe therefore still
works, but never by relaxing the 1–2-star exclusion. If none qualifies, show
an honest empty state with no stale picture, score or Open action.

Entries are deduplicated per date/key and pruned to the active four-date
window when a new suggestion is recorded. Reloads and ordinary days retain
the recent history in this browser; clearing data or restoring an older
backup can reset it. History begins with this implementation; past suggestions
were not recorded and cannot be reconstructed.

## Persistence and failures

The picker waits for private ratings to load. Unreadable ratings fail closed:
reload or restore a valid private backup rather than treating unknown saved
ratings as an unrated wardrobe. A detected stale-tab revision also stops a
new pick, instead of overwriting another tab's ratings.

History uses the existing validated/revision-checked IndexedDB transaction,
not a second localStorage store. A quota failure after a successful read keeps
known ratings and this visit's history, with **Not saved / this visit only**
beside the result. It cannot promise cross-reload variety. Rapid clicks are
serialized; no idle background work or runtime AI is added.

Version-one snapshots without the new field normalize to empty history without
being rewritten on read. Malformed supplied dates/keys, duplicate entries and
oversized history are rejected. Private tools backups and the comprehensive
preference handoff include history; neither is a public default.

## Source and qualification boundary

`src/life.ts` owns candidate filtering, recent-day selection, recording and
validation. `WardrobeTools.pickToday` owns transactional state; `main.ts`
owns the disabled/loading, result, repeat, empty and error presentations.
Rating/save/edit focus remains available on an already-shown look; a newly low
rating labels it excluded from future picks rather than stealing focus.

Six unit cases and three browser cases are authored, including reload/day
rotation, all-disliked state and unreadable/quota storage. Existing dependent
fixtures now await the actual asynchronous draw. They have not been run:
application validation, deployment observation and new PDF production/review
remain paused at the owner's request. No new garment, picture, AI-score
calibration or human appearance acceptance is claimed.

# Today's Pick follows your taste

The 18 December 2026 request makes personal ratings an explicit eligibility
rule for **Today's Pick**, rather than retraining or rewriting AI scores.

## A photograph with room to breathe

The owner's19 December09:39:10.614+05:30 screenshot rejects a small photograph
and text without clear structure. The old photograph stopped at420px even
when the right column and viewport had substantially more space. A generic
stretching score row also separated the two assessments across a wide column.

The revised desktop view gives the complete existing photograph its own
height-aware column. A3:4 frame fits the available width and height; the
image uses `object-fit:contain`, not cropping, a blurred duplicate or a newly
generated/upscaled master. Enlarging presentation does not add source detail.
The reading column is bounded at42rem and independently scrollable.

The text now has a distinct introductory header, outfit title, equal-width
interactive assessment cards, labelled **The pieces** rows and **Why this
works** notes. Inner/outer/trousers and the supported shirt hem remain explicit.
The layered approximation disclosure and Open action stay separate from the
rationale. Existing recommendation rules and saved identities are unchanged.

On phones, a useful complete photograph comes first and the full text follows
in the native scrolling workspace, rather than compressing both into half a
screen. Short landscape retains two columns and accessible reading overflow.
Keyboard score dialogs and their return focus, both themes, repeat/storage
warnings, empty results and image failures remain part of the same view.

Initial build passes; first focused qualification is4/5 only because a test
guessed the olive item's label instead of its actual **Olive oversized half
sleeve** name. Correct that fixture, not the inventory. Eight affected cases
then pass, including the two new large-screen/phone geometry and keyboard
regressions. They measure painted photo size using actual natural dimensions,
not only its potentially letterboxed DOM rectangle. Complete production
qualification initially passes141/142:75/75 and66/67 sequential
shards. The final existing case fails before `browser.newContext`; it passes
unchanged in a fresh three-case check. All142 distinct identities therefore
have a passing result, but the initial failure and its unproven cause remain.
The09:57:45.080112+05:30 atomic local entry switch preserves process31620
and all671 older non-entry files, verifying650 candidate files/six HTTP
identities. Eight cases on actual localhost pass1.1 minutes.

Application `9438814340f2f066793df21cc0720607fc7d88ec` is now public through
successful Pages
[50443734315](https://github.com/Zanark/Valet-de-chambre/actions/runs/50443734315).
Exact hosted logs verify77 domain/full142 Chromium cases,13.3 minutes for
browsers. Eight actual-public HTTPS Edge cases pass1.2 minutes. Canonical
public entry/both bundles match the qualified candidate: HTML after CR
normalization, JS/CSS exactly. This is a bounded eight-case/three-resource
public check, not a full public142-case run or whole hosted-artifact audit.
Workstream64 is complete only after those actual delivery checks.
No new human image inspection or owner appearance acceptance is claimed.

## What can appear

All current owned catalogue compositions participate: long and half sleeves,
both supported shirt hems, and the owned charcoal/olive layers. An unrated
manual study is not silently discarded because the older curated edit held it
back. Its caption still distinguishes an owned catalogue choice from a
colour-reviewed pairing. Historical unconfirmed colours and withdrawn garments
do not enter the pool.

Personal **1 or 2 out of 5** is a hard exclusion. **Unrated, 3, 4 or 5** remains
eligible. The19 December two-input correction retires laundry and explicit
pairing blocks as active signals, preserving their data in backups. Higher
personal ratings lead within the equally fresh/oldest pool; there is no
invented aesthetic score. Both tops in a layer must be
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

The original18 December authored checkpoint had six unit cases and three browser cases, including reload/day
rotation, all-disliked state and unreadable/quota storage. Existing dependent
fixtures were updated to await the actual asynchronous draw. At that checkpoint they had not been run:
application validation, deployment observation and new PDF production/review
were paused at that historical checkpoint. The later layout qualification
above is separate; it does not change those selection rules. No new garment, picture, AI-score
calibration or human appearance acceptance is claimed.

# Your preferences, in one private handoff

## Request and boundary

At 17:10:58.835 IST on 17 December 2026 the owner requested an export of
ratings, favourites and the smallest choices made while using the wardrobe.
They intend to return that file later so reviewed preferences can become
the primary user's website defaults.

The header's **Export data** action (a downward arrow on small phones) opens
a private-file explanation. **Download my data** requests one timestamped
`valet-preferences-*.json`. It does not publish, upload, commit, import,
rerank or change the current AI assessment. Browser download initiation is
observable; completion, cancellation and the eventual disk location belong
to the browser and are not claimed by the application.

This is a current-tab snapshot, not a reconstruction of past clicks, removed
values, other tabs or devices. No timer, analytics or background interaction
recorder is introduced. Existing persistent history is included; transient
form values are explicitly not proof that an action was submitted.

## What the file contains

The later [18 December image-coverage audit](OUTFIT-IMAGE-COVERAGE.md) adds
`imageCoverage` to this handoff and the separate Saved-outfits export. It
records every scoped owned composition, both single-top hems, prospective
layerings, current image paths/revisions, aliases and explicit missing reasons.
Today's205 photo targets comprise57 covered and148 missing;63 of the missing
layerings also need application support. The original `outfitChoices` remains
the current enumerator, including historical references and private aliases,
not the count of distinct owned pictures. Image bytes are not embedded.

Format `valet-preference-handoff`, version1, deliberately differs from
`valet-private-tools` version1, the existing restorable backup.

- `preferences`: current outfit, theme and all Saved outfits; optional glass,
  Perlin and garment-background-transparency settings. The backing preference
  fades only generated-default backing, not clothes or personal photo overrides.
- `privateTools`: ratings, wear diary and its explicit favourites, boards,
  laundry, blocked pairs, skipped ideas, plans, capsules, reference swatches,
  garment spending and revision. Stored photo bytes are optional.
- `session`: this page's start time, main view/panel, search/category/mood,
  locked garment, recommendation index and current random pick; current
  automatic tool/input-policy marker, error/message and optional garment-photo
  or backup/restore form snapshots. Superseded manual tool form drafts are
  no longer collected; persisted legacy records above are still preserved.
- `outfitChoices`: the current enumerated exact identities, including historical
  references and private aliases, with descriptive
  labels, current saved/rated/blocked state, favourite wear entry IDs,
  structured fashion assessment and separate recommendation rank/reason.
- `inventory`, `assessmentEdition`, `assessmentRubric`: the public context
  needed to interpret those identities and static scores later.
- `privacy`, `scope`, `storageWarnings`: explicit omissions, privacy and
  current-tab/save limitations.

Named forms retain current values and last-seen values before existing tool
rerenders/tab changes. Checkbox/radio values retain both their value and
checked state. These export-only memories do not restore forms, change
their existing behaviour or persist across reloads. Pending selected files
contribute filename/type/size/last-modified metadata, never unsubmitted bytes.
The file does not enumerate unrelated origin storage or browser information.

## Moving only garment prices and shopping links

On the browser where you want the records, open **Tools > Spending >
Import from a Valet export**, choose either your private tools backup or your
preferences export, then select **Import prices and shopping links**. Do not
use **Restore private tools backup** for this transfer: full restore replaces
other private tools records too.

The file is read in the browser, not uploaded. Only `garmentSpending` is
applied, keyed by existing garment ID. A provided price or shopping URL
updates that field; omitted fields and garments are left alone. INR amounts
and complete HTTP(S) link strings are preserved, including queries and
fragments. Valet does not visit the links. Reimporting an unchanged file
doesn't write a new revision. Invalid or unsaved imports show an error
without a partial write. Ratings, photos, history, saved outfits and theme
are not imported by this action. Data stays on the browser/device used
for the import; it does not sync.

For your export → commit → deploy workflow, use the separate
[encrypted owner profile](WEBSITE-AUTOMATION.md#config-sync-durable-owner-data).
It makes prices, links, Saved outfits and ratings recoverable on a new device
without committing the raw export or publishing their plaintext.

Published at `bb8ac468ed093d8fe3de3acf23d1c45397516123`
([fast Pages run](https://github.com/Zanark/Valet-de-chambre/actions/runs/51841854991)).
A disposable phone-sized browser against actual Pages confirmed exact prices
and URL strings in IndexedDB after reload, the Spending total/link display,
and no additional write on reimport. No export, link or amount was published.

## Private content and optional photographs

Notes, plans, diary history, draft text and file names can be private even
when no photos are included. Keep the download private. **Include stored
personal photos** starts unchecked each time the dialog opens.
`storedPhotoKeys` records available identities; `omittedPhotoKeys` identifies
the byte omissions. Diary photo references can therefore remain without
their image bytes in the default handoff. The spending import above does not
depend on those bytes. This handoff still cannot replace the separate backup
for full private tools restore.

Selecting the photo option includes only images already kept in the private
store, not unsubmitted files. The existing limit is40 re-encoded pictures,
each at most900,000 base64-string characters; a photo-bearing JSON can be
large. No remote service receives it.

Later source changes must extract reviewed public-safe defaults, not commit
the raw handoff, diary, notes, photographs, draft fields or arbitrary text.
An unrated `null` is not a dislike; a cancelled or merely last-seen form is
not approved intent. Saved outfits and favourite wear records are distinct.
Personal1-5, authored fashion0-100 and editorial ranking0-12 stay separate;
there is no automatic conversion from a personal1/5 into an AI20/100.

## Snapshot consistency and failures

`WardrobeTools.exportSnapshot` refuses to export while the private store is
opening or a tool save is busy. Once ready, both in-memory stores are cloned
in the same synchronous task. Export does not reread or overwrite either
store, trigger a revision write or claim another tab's changes are included.
Current visit-only choices are included with the existing visible storage
warnings, including unavailable or unreadable older data. This does not
recover unreadable records or guarantee persistence.

`preferenceExport` validates the private state before building the handoff,
then clones it. The download uses the existing JSON helper. Exceptions are
logged and shown in an alert inside the export dialog; no complete export
is confirmed on failure. The separate Saved-outfits export and private
backup/restore keep their formats and behaviour; Saved-outfits JSON retains its
original fields and gains the additive image-coverage field described above.

## Actual qualification

Build and32 units pass. The first focused run passed3/4: the Collection
test selector matched both a real button and the workspace's current-panel
attribute. Restricting it to the button corrects the test, not application
navigation. All four focused cases then pass: complete combined snapshots
and shared-picture identities; default omissions and explicit image opt-in;
last-seen form/file metadata; unchanged persistent stores; visit-only and
download failures; loading refusal; native keyboard/focus and dialog bounds
at1440x900,390x844,320x568 and844x390.

The final required build,32 units and all51 local Edge cases pass together.
Workstream19 has issue18 Open and its Project22 item In Progress, verified
by the synchronizer. Exact-source hosted/public qualification remains pending
at this source checkpoint. No new imagery, owner appearance
approval, physical-device/Safari qualification or renewed PDF review is
claimed. The earlier unrelated320x568 empty-Saved overflow is not repaired
or hidden by this task.

## Exact-source public qualification

Source `1078adc321ec521ae3efcda4e9d6949bee2f3482` passes hosted
run `50048274698` and its Pages deployment. All51 independent public
Edge cases pass together in4.0minutes, including the four export cases,
existing personal/backup/conflict flows and all160 preview decodes.

Eight selected served resources match the actual successful300-file Linux
Pages artifact: index, compiled JavaScript/CSS, provenance, combination
manifest, dynamic-source metadata and two representative previews.
Archive SHA256:
`2135081493b0af4c54d26371410bb355e542750c261f94db68b3c00c9fbffae7`.
The126,968-byte JS body is
`bef28929883a555f87b4f0bdbd639842d3793d38461419de31ab32e5ff032545`;
the88,025-byte CSS body is
`6e6c095bbd97f83099cef6eebcf8453fe9e2b6a5d24193e442ab8959c3d741a7`.
These are bounded resource comparisons, not a renewed216-resource or
all-image visual review. The handoff can now be downloaded publicly;
adopting actual owner preferences later still requires receiving and
reviewing their private file. No owner data was supplied or committed here.

<a id="ch06"></a>
# 6. A photograph is evidence, not a promise

**Question:** How can six useful wardrobe workflows stay private and free of
per-use AI service charges?

By the end of this chapter you should be able to follow a real photograph
from selection to local storage, explain what each matcher actually knows,
and recover a failed save without replacing unreadable history.

## Start with the difference between looking real and being real

The magazine's fictional people look photographic. That does not make them
photographs of the owner. The single-view edition recolours the central preview,
but does not reconstruct the selected garment's fabric or construction. The
owner parked the 3D direction, commissioned the magazine, then selected the
six practical proposals. This sequence changes the product boundary: the
editorials supply art direction while actual owner-supplied photographs supply
evidence of garments and wears.

There is no new image-generation service hidden behind the tools. A probe did
not find a ready local inference command or the expected Python packages.
That observation is narrower than "this machine cannot generate images."
Rather than install a large unqualified model or spend credits after a
zero-additional-cost request, this edition processes real selected photographs
in the browser and reuses the already generated editorials.

The six workflows therefore share a useful invariant: a convincing visual
must never manufacture an ownership or actual-wear fact. A candidate purchase
is not inventory; an inspiration image is not a confirmed garment; a calendar
plan is not a diary record. These distinctions also make the implementation
smaller. There is no account, remote inference, upload server or credential.

![A selected photo crosses a local processing boundary before a revision-checked private commit.](../../assets/private-flow.svg)

*The new private state is separate from the magazine's legacy preferences.
Only an explicit download leaves browser-managed storage; the application
does not transmit personal images to a processing service.*

## Six views, one consistent vocabulary

`WardrobeTools` owns the tools' state, transient form/result state, asynchronous
actions and delegated input handlers. `main.ts` owns the existing selection,
magazine, legacy saved outfits and theme. Constructor callbacks read or change
the current pairing and rerender its photo overrides. Instantiate the tools
once at normal startup. Instantiating them only when a saved outfit is removed
would leave fresh visits empty: this exact defect was caught and corrected.

### Fit the view without losing the work

The single-view presentation keeps each form in the DOM while `ScreenPager`
groups measured units into explicit screens. Hiding a page must not destroy
its selected File or typed draft. A required field on another screen is first
revealed, then focused and reported by browser validation. Navigation controls
retain their nodes so pressing Next does not discard keyboard focus.

For example, enter an occasion on one diary screen, choose a photo on another,
and submit. The same form owns both values. If the date is invalid, its screen
opens rather than leaving an unreachable invalid control hidden. On resize,
the focused unit anchors reflow, not the old numeric page.

**Changed-condition retry:** paste a 1,200-character note with no spaces. A
word-only splitter cannot bound it. Text chunks must also bound long tokens;
the browser test checks that all note text survives and visits every resulting
screen at narrow portrait and landscape sizes. Comparison photographs stay
together, while their complete notes use ordinary paginated paragraphs.
Native details wrappers must be normalized before flattening; replacing only
their summaries left an invisible native layout box producing overflow.
See S14 for implementation and bounded evidence.

The board renders two independently positioned pieces. Its four numbers are
percentages, not body coordinates. Pointer movement and keyboard arrows change
those numbers; Shift increases a keyboard step. A named board stores the two
known IDs and their arrangement. The side-by-side alternative is another
pairing, not a simulated dressed person.

The diary stores an actual date, pairing, note, occasion, feedback, favourite
flag and optional local-photo key. Future dates and duplicate same-day pairs
are rejected. An `avoid` verdict also adds the pair to explicit exclusions;
changing a later note does not secretly clear that preference. Daily settings
provide an explicit way to allow a pair again.

Daily suggestions start from authored pairings. Laundry and permanent pairing
blocks exclude choices, dated skips affect only the selected day, and the
optional previous-top rule looks strictly before that date across actual
wears and plans. Among the survivors, less-recorded tops take priority before
the existing authored score. This counts earlier recorded history, not an
invented seven-day usage window. Hot, cool and rain selections explain missing
comfort/protection information; they do not infer thermal properties.

Inspiration matching takes two editable RGB colours and a silhouette option.
Whole-image swatches can help the person choose colours, but include background
pixels and do not segment garments. Distance ranks the available pairs; the
utility option penalizes a non-cargo bottom. A short documented keyword list
flags requested extra items such as a blazer or boots as missing. Not finding
a keyword is not proof that the reference is covered. The interface labels
owned pieces, approximate substitutes and missing requested items separately.

Packing searches finite subsets under wear budgets; chapter 7 explains why
ordinary greedy selection is insufficient. A saved snapshot freezes both
the achieved assignments and original target. Buy-or-skip instead checks
same-category, same-known-cut colour distance below 40 and lists owned
opposite-category partners. It cannot certify flattering combinations or
justify a purchase, and it never appends to `wardrobe.ts`.

### Worked example CH06-W01: from a photo to a kept board

Select an actual JPEG for the sand top. `preparePhoto` checks type and byte
limit, decodes orientation, rejects more than 32 million pixels, and scales
the longer edge to at most 1,200 pixels. An off-DOM canvas composites white
behind transparency and encodes a new JPEG. If the first encoding exceeds
900,000 data-URL characters, a lower quality is tried; an oversized result is
still an explicit failure. Original file metadata is not copied.

The prepared data becomes `photos["garment:sand-tee"]`. A revision-checked
transaction writes the whole private snapshot, including the photo and board
metadata. On actual transaction completion the UI reports that changes were
kept in this browser. The main garment cards now prefer that local image over
the generated starter study. Their names and category still come from the
reviewed inventory, not from photo recognition.

Saving the board records normalized positions alongside the pairing. Reload
reads and validates the private snapshot, then reconstructs the board. The
photo is already encoded; it is not read again from the owner's original
filesystem path. Deleted or renamed source files therefore do not break a
successfully stored copy, but cleared browser data can.

### Changed-condition retry CH06-R01: two tabs disagree

Tabs A and B both read revision 0. A commits its board, producing revision 1.
B's readwrite transaction reads the current stored revision and compares it
with expected revision 0. They differ, so B aborts without writing. Its local
draft stays visible with a warning and export route; it is not called saved.

Export B's draft before reloading if it matters. Reload brings in A's stored
state. Deliberately restoring a valid backup is a separate replacement action,
not an automatic merge. This trades convenience for an understandable conflict
boundary. It does not repair legacy localStorage's last-write semantics.

<a id="ch06-q01"></a>
**CH06-Q01.** Why put photo strings and metadata in the same transaction rather
than announce success after storing only the diary record?
[Attempt before reading.](#ch06-a01)

## Failure, untrusted input and interrupted work

Private data is checked on load and before every write. Known IDs, bounded
arrays and text, actual dates, finite board coordinates, canonical raster
data URLs and unique record identities are schema requirements. JSON syntax
alone is insufficient. A restored photo must also decode and obey dimension
limits before any replacement transaction starts. SVG and remote image URLs
are not a back door into the photo store.

If existing state is unreadable, tools start with an explicitly unsaved visit
and leave the existing database record untouched. A quota error similarly
retains a visible draft, not a success-shaped fallback. A photo decode error
shows a readable message. User text is escaped before it enters generated
markup. Rendering preserves current form values and selected local File
objects across unrelated updates; intentional edit, preset and restore
transitions reset the relevant form instead of replaying the old draft.

The tools backup includes personal photo data. It requires the same care as
the photographs themselves. It does not include legacy Saved outfits/theme,
which retain their separate export. Browser origin, profile, quotas and data
clearing still matter. These are not encrypted backups, server recovery or
cross-device sync. Other projects on the same GitHub Pages hostname share the
origin, so a distinct database name is not an origin-security boundary.

## Answers and transfer

<a id="ch06-a01"></a>
**CH06-A01.** A diary entry that references a missing photo is not the promised
saved result. One transaction makes the new snapshot all-or-nothing. Success
belongs after transaction completion, not after queueing an individual write.
This does not guarantee storage survives deliberate clearing or device loss.
[Return to CH06-Q01.](#ch06-q01)

**CH06-R02.** Change the scenario from two tabs to corrupt stored metadata.
Explain why falling back to an in-memory starter and then automatically saving
it would destroy the recovery opportunity. Compare the explicit replacement
confirmation with chapter 4's lightweight legacy save and chapter 5's exact
publication boundary. Evidence: S10-S13.

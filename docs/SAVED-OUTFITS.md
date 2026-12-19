# A quiet personal archive

The19 December10:21:28.033+05:30 screenshot shows a narrow portrait inside
a much wider Saved card. Fixed fractional columns and a separately capped
image height created that letterbox. Scores, garment descriptions and archive
status also made a simple saved look into a second outfit inspector.

The owner explicitly requests only the outfit, its name and the two actions.
`renderSaved` now renders that shape. Each card is at most380px wide with16px
inner padding; the complete3:4 portrait fills the inner width. The name wraps
inside one padded footer row beside Use this outfit and the cross. Both
actions retain44px hit areas. On narrow phones the arrow replaces the visible
Use label, while its accessible name and tooltip remain Use this outfit.
No new picture, crop, blur-filled gutter or source-detail enhancement is added.

Natural-height cards use a labelled, focusable native-scroll gallery rather
than hiding entire cards behind the old Saved pager. End/PageDown and focused
buttons can reveal lower content. Removal moves focus to the next remaining
remove control, or the empty-state action after the last removal. Missing and
failed imagery remain explicit.

This is a presentation reduction, not a data reduction. Original saved IDs,
shirt hems, historical aliases, ratings, fashion assessments and JSON exports
are unchanged. Use opens the exact saved identity in the outfit desk, where
its scores, full details and editable rating remain available. Existing
dependent tests now verify those values after reopening a saved look instead
of insisting that removed assessment buttons remain in the archive.

## Qualification boundary

The first focused run passes7/8: the shared bounds helper rejects deliberate
vertical scrolling in Saved because only two older galleries were exempt.
The updated condition admits Saved only when it is actually `overflow-y:auto`
and keyboard-focusable; horizontal overflow and viewport bounds still fail.
Eleven affected cases then pass, including whole-photo/card geometry, same-row
actions, keyboard scrolling, exact private-rating round trips, use/removal,
reload and failed-image behavior. Build77 domains/all144 distinct production
cases pass in56/61/27 sequential fresh-browser shards, with zero retries,
skips or flakes. Atomic10:38:47.491611+05:30 local promotion preserves31620
and all673 old non-entry files, verifying650 candidate files/six HTTP
identities. Eleven actual-local cases pass1.4 minutes. Hosted/public delivery
remains pending in workstream65. No human
appearance acceptance or new image inspection is claimed.

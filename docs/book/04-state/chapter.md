<a id="ch04"></a>
# 4. A browser that remembers honestly

**Question:** What does "saved" mean when the website has no server?

You will learn where the state lives, which changes persist and how failures
remain visible without making the wardrobe unusable.

## Separate a current choice from a kept outfit

The page has one `Preferences` object containing the current outfit, saved
looks and light/dark theme. Transient interface state—search text, category,
mood, recommendation position and top lock—stays separate in `main.ts`.
This makes reload semantics intentional: your current outfit and saved looks
return, but a temporary search does not hide most of the inventory forever.

The browser's `localStorage` stores a JSON representation under
`valet-wardrobe-v1`. Local storage is scoped to the website origin and browser
profile. A different browser, another device, cleared website data or private
browsing may not share or retain it. There is no account or cross-device sync.
Export creates a JSON download; V1 deliberately does not claim an import tool.

This paragraph describes the preserved legacy preferences, not the later
private tools. Chapter 6 adds a separate IndexedDB snapshot with photos,
revision checks and deliberately confirmed private-backup replacement. Its
restore does not import or replace these legacy Saved outfits.

### Worked example CH04-W01: save sand with cargos

Start with the sand top and black cargos. Press Save. The code checks whether
the same two IDs already exist in `saved`; if so it does not create another
entry. Otherwise it appends a record whose stable ID combines the garment IDs,
writes preferences, updates the count and changes the button to "Outfit saved."
Reload. `loadPreferences` parses the JSON, validates garment categories and
saved-look IDs, and returns it. The outfit desk then reconstructs its two
raster cards from the inventory. No image bytes are stored in preferences,
and the unchanged storage key preserves compatible V1 saved outfits.

The invariant is that every stored outfit still refers to a known top and a
known bottom. A JSON parse alone is insufficient: syntactically valid text
can name an absent garment or swap categories. The validator checks meaning
at the boundary where untrusted persisted data becomes application state.

### Changed-condition retry CH04-R01: the storage quota is exhausted

The same save action now throws from `setItem`. The in-memory outfit remains
usable, but a visible notice says changes work for this visit only and asks
the visitor to export before leaving. Console diagnostics retain the actual
failure. There is no promise that a successful-looking button establishes
durable storage when that write failed.

<a id="ch04-q01"></a>
**CH04-Q01.** Why should corrupt saved data show a notice even when the starter
outfit can be displayed successfully? [Read the explanation after trying.](#ch04-a01)

## Isolation without pretending to have a backend

The automated browser suite uses disposable profiles, not the owner's normal
browser. Each test has its own page context and storage. A separate local port
helps avoid origin overlap, but the important property is the disposable profile.
No tests read user history, operate a logged-in wardrobe tab or restart a
shared browser.

Two real tabs can still write preferences independently. V1 uses last-write
behavior and does not implement a storage-event reconciliation protocol.
This is acceptable only within its explicit single-browser, lightweight scope;
it is not collaborative editing. A future sync feature needs versioned state,
conflict handling and clear ownership, not a "cloud" label on local storage.

The magazine entrance and skip link transfer focus into the issue or inventory,
not just scroll the camera. Buttons remain keyboard-operable, the information
dialog closes with Escape, and the theme toggle contains sun and moon icons.
Reduced motion removes smooth scrolling and transitions. These affordances are not a claim
of exhaustive screen-reader or accessibility certification.

## Failure is part of the interface

There is no live WebGL subsystem in Issue 02. Each raster photograph has an
image frame and a hidden failure message. The root's capturing `error` listener
handles later rerenders as well as initial images; a failed image exposes its
message without disabling selection or save/export. Capturing matters because
an image's error does not bubble like an ordinary click.

For example, block the editorial files in a disposable browser context. The
page must explain the unavailable photographs while the top/bottom IDs continue
to change correctly. A successful image response and a successful state update
are different contracts, so neither should stand in for the other.

Likewise, an available photograph does not establish saved-state durability.
Storage and image failures are named at their own boundaries, rather than
silently converted into a claim that the failed subsystem is healthy.

## Answer and cumulative exercise

<a id="ch04-a01"></a>
**CH04-A01.** Showing a starter outfit hides neither the loss of the visitor's
saved choices nor the risk that the next save replaces unreadable data. A
notice preserves that distinction and gives the person a chance to respond.
The browser suite deliberately injects corrupt JSON and checks the notice.
[Return to CH04-Q01.](#ch04-q01)

**CH04-R02.** Recall chapter 2's empty filter result. The shared principle is
the same: preserve useful surrounding behavior while naming the exact failed
contract. Explain why automatically choosing a different top and silently
discarding invalid saved data violate that principle in different ways.
Evidence: S02, S04, S05 and S06.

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

### Worked example CH04-W01: save sand with cargos

Start with the sand top and black cargos. Press Save. The code checks whether
the same two IDs already exist in `saved`; if so it does not create another
entry. Otherwise it appends a record whose stable ID combines the garment IDs,
writes preferences, updates the count and changes the button to "Outfit saved."
Reload. `loadPreferences` parses the JSON, validates garment categories and
saved-look IDs, and returns it. The viewer then reconstructs its meshes from
the inventory; no rendered image needs to have been stored.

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

The interface also offers accessible alternatives to dragging. Named buttons
rotate and zoom, a skip link reaches the inventory, a modal can close with
Escape, and the theme toggle contains both sun and moon icons. Reduced motion
prevents automatic spinning. These implemented affordances are not a claim
of exhaustive screen-reader or accessibility certification.

## Failure is part of the interface

If WebGL startup fails, loading the rest of the website still succeeds.
The fitting room changes its badge to "2D PREVIEW", explains what happened
and disables unavailable 3D controls. Outfit selection, recommendations and
save/export remain available. Context loss after startup takes the same visible
path and asks for a reload to restore 3D rather than repeatedly restarting it.

These are narrow, explained recoveries: storage failure concerns persistence;
WebGL failure concerns rendering. Neither is silently converted into a claim
that the failed subsystem is healthy.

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

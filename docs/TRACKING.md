# Tracking adoption

This repository adopts local-owned descriptions and completion state, mirrored
to repository issues and the dedicated **Valet de chambre** owner Project.
The Project retains its default private visibility; issue descriptions are public.
The nine finite workstreams (01-03 and 05-10) are synchronized. The index and
perpetual development ledger are excluded. The synchronizer uses an explicit
allowlist; a new numbered workstream must be added there before claiming it synced.

`scripts/sync-tracking.py` defaults to preview. Run with the manual's credential
runner and add `--apply` only for authorized synchronization. It verifies Zanark,
uses stable file markers, retains item IDs and body hashes, refuses conflicting
remote body edits and ambiguous Projects, and discovers real Status IDs.
Local DONE maps to issue closed/completed and Project Done; IN_PROGRESS maps
to open and In Progress. Other states require a deliberate mapping update.
No automatic schedule, Actions credential, or bidirectional board overwrite.

State is `TODO/github-sync-state.json`; issue backlinks are in the workstreams.
Retries recover created issues by stable marker. The script does not read or
copy the credential file. Local paths, photos, raw chats and context are not
exported. Body readback is verified; independently verify Project field values
at delivery, not merely mutation success.

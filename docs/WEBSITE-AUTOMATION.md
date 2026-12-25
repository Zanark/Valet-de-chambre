# Independent scoring and website config

## Fashion scoring

**Actions → Scoring | Assess Outfit Combinations** can run on demand. Pick
`pending` (missing or changed evidence), `unscored-by-actions` (also reassess
legacy scores), or `refresh` (the first matching exact keys in key order).
Optional comma-separated garment IDs narrow the scope. Use `plan_only=true`
to preview counts at no inference cost, or `inference_only=true` to validate
a real model response without committing it. Each run is bounded to 1–48 exact
keys; a repeat in the first two modes continues from the remaining work.
Automatic runs use `pending` and a limit of 24.

The scorer also starts when a trusted, current-main **Website | Qualify
Website Release** run completes, even if validation failed. Scoring is not a
website validation prerequisite. Successful Add clothing deployments submit
the exact installed source separately; their Actions-token push does not
start push-triggered workflows on its own. Set the repository Actions
variable `VALET_AUTO_SCORE=off` to pause automatic scoring, not manual runs.

The planner reads the exact app-supported outfit keys, ordered garment roles
and hems from the same TypeScript used by the site. It sends small batches of
**public wardrobe descriptions only** to pinned Copilot CLI, with
`scripts/fashion-scoring-rubric.md` and the five editorial dimensions
30/20/20/15/15. Inputs are approximate swatches, construction and styling,
not actual fabric, fit or model appearance. No photographs, ratings, finance,
links, exports, or other private data are provided. The AI gets no shell,
repository tools, secrets for publication or write access to source. Scores
remain subjective metadata-led judgments, not a calibrated measure.

A separate publisher accepts only complete exact-key batches, bounded
integers, concrete plain-text reasoning and evidence fingerprints. It
validates the candidate again on the exact source, builds, checks that main
has not moved, and commits only `src/fashion-scores.generated.json`. It
requests a source-bound Fast website refresh; it does not rerun the full
Website workflow and start another scoring cycle. A malformed response,
stale source, quota or authentication failure does not overwrite existing
scores. The frozen fingerprints preserve authored legacy scores until their
facts change or an explicit reassessment is requested. A genuinely unscored
look shows **Editorial assessment pending**, without inventing points.

New supported Add clothing request manifests can use `schemaVersion: 2`
with `assessment: null` for each deferred exact recipe. Those recipes must
still be present, use a held recommendation with rank 0, and meet the
existing ownership, image/template and qualification rules. Their scores
are owned by the independent Action. Existing v1 published requests stay
immutable. The Action does not change recommendation ranks, personal
ratings, catalogue compatibility or editorial production authority.

The repository token requests `copilot-requests: write` only in the inference
job. If the pinned model is unavailable, the run may switch once to Copilot
Auto without retrying authentication, quota or malformed-response failures.
Assessments record the model reported by the CLI or the Auto route when it
does not report the model. If the repository owner's entitlement does not admit
that token, an optional Actions secret named `VALET_COPILOT_TOKEN` may be set
by the owner with a fine-grained **Copilot Requests** token. Never reuse or
publish a local CLI/Git credential. See
[Copilot CLI authentication in Actions](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli-in-actions).

## Config sync: durable owner data

1. Rate/save outfits and record garment prices/links in the browser. Export
   **preferences** if syncing Saved outfits too; a private-tools backup does
   not include that collection.
2. Give Copilot the local export files. `node scripts\sync-website-config.mjs
   seal "<export path>"` validates and selects **only** garment spending
   (price plus the exact link), Saved outfits, exact ratings, and combination
   ratings. A present collection is a snapshot, including deletions, not an
   append-only log. An absent collection stays as it was. If multiple files
   are supplied, the last file that includes a collection wins. Photos,
   diaries, themes, history, notes, and the raw export are never committed.
3. The command encrypts the collections locally and updates
   `config/owner-profile.json`. Commit/push only this sealed snapshot. An
   unchanged export is a no-op. The random recovery key is kept separately
   on the preparing PC at `%LOCALAPPDATA%\Valet-de-chambre\owner-profile.key`;
   copy it to a password manager or another private store. Do not paste it
   into GitHub, chat, actions variables, URLs or logs. Without the key,
   the encrypted files remain unreadable, including old published versions.
4. A config-only push triggers **Config | Sync Owner Records** and its
   source-bound Snapshot deploy. For a manual refresh use `publish=true`;
   mixed site pushes are deployed by Snapshot or Website without a second
   dispatch from Config. Website also calls the same action in parallel with
   validation and binds the build to the returned SHA-256. The fast lane
   performs the same check. Only the encrypted, hash-named asset ships;
   neither Actions nor Copilot scoring receives the key or plaintext.
5. On [Valet](https://zanark.github.io/Valet-de-chambre/), open **Tools →
   Backup & restore**, enter the recovery key and select **Apply prices and
   links** to preserve your other local collections, or **Apply full owner
   profile** when you want all four published collections. Browser cryptography verifies the shipped bytes
   and decrypts with AES-256-GCM. Other private records and theme are not
   replaced. Each device keeps a private local copy; unlock each published
   revision to apply it. This is not an account or continuous cloud sync.

GitHub Actions verifies the envelope and wires its exact bytes into delivery;
it cannot read or validate decrypted records. That check happens locally when
sealing, and again in the browser when unlocking. Merely downloading an export
does not trigger a publication. A separate [private spending import and full
backup](PREFERENCES-EXPORT.md) remain available.

For older exports that are meant to update **prices and links only**, use:

```powershell
node scripts\sync-website-config.mjs seal-spending "<local export>" "<optional second export>"
```

This merges only tagged fields for currently owned IDs and ignores retired or
unknown IDs and other export collections. A second file only overwrites the
matching fields it actually supplies. Absent prices, links and garments are
not deleted. The first two exports used with this workflow matched 44 owned
garments and were already represented in sealed revision 1.

[Config run 51849687160](https://github.com/Zanark/Valet-de-chambre/actions/runs/51849687160)
dispatched [Snapshot 51849735468](https://github.com/Zanark/Valet-de-chambre/actions/runs/51849735468)
for `ec14443100526e5c4eb7fdd2e49d6e293d0cfc18`. Both completed. The public
sealed asset matched the committed bytes, and a disposable browser applied
all 44 exact price/link pairs, retained a test rating and saved outfit, and
displayed the links after reload. This does not imply full-suite qualification.

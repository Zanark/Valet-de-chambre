<a id="ch07"></a>
# 7. A small suitcase is a flow problem

**Question:** Can nine garments really cover the requested trip under the
stated wear limits?

Learn how exhaustive subset search and a small residual network answer that
question without inventing outfits, silently relaxing budgets or claiming
an incomplete trip is complete.

## Separate choosing pieces from assigning days

A capsule has two decisions. First choose a subset of the nine current owned pieces
whose count is within the packing limit. Then assign compatible top-bottom
pairs, respecting per-top and per-bottom wear budgets. Laundry, blocked pairs
and style filter the choices before packing. Identical outfits can repeat
only when explicitly permitted. No automatic laundry cycle is inferred.

There are now `2^9 - 1 = 511` nonempty subsets, compared with1023 before the
olive-ownership correction, so enumerating them remains a simpler
choice than a general optimization service. Each subset is evaluated exactly
within this tiny model. The preferred result maximizes covered days, then
minimizes packed pieces, then maximizes the number of distinct compatible
pairings available inside that capsule. It does not optimize aesthetic quality,
shoe coordination, luggage weight, weather performance or washing schedules.

For one subset, build a directed network. A source connects to each packed
top with capacity equal to that top's wear budget. Every allowed top-bottom
pair becomes an edge. Its capacity is one unless identical-outfit repeats
are allowed, in which case the requested day count is a sufficient bound.
Each packed bottom connects to the sink with its own wear budget.

One unit reaching the sink represents one feasible day. An integer flow
therefore counts outfits without exceeding either garment's allowed uses.
The source and sink are bookkeeping nodes, not garments.

## Why the reverse edges matter

The implementation copies capacities into a residual matrix. Breadth-first
search finds a source-to-sink path with positive remaining capacity. For each
edge on that path, subtract one forward unit and add one reverse unit. Stop
when the requested day count is reached or no augmenting path remains.

A reverse edge means "undo this part of an earlier assignment." It does not
permit wearing a negative garment. That ability to reroute earlier decisions
is exactly what greedy "pick the first available outfit" lacks.

### Worked example CH07-W01: a greedy dead end

Suppose tops A and B each allow one wear, and trousers X and Y each allow one.
Allowed pairs are A-X, A-Y and B-X; B-Y is blocked. A greedy first pick of A-X
leaves B with no unused compatible bottom and incorrectly stops at one day.

After A-X carries one unit, a residual path can run source -> B -> X -> A ->
Y -> sink. X -> A is the reverse of the earlier A -> X assignment.
Augmentation cancels A-X and leaves B-X plus A-Y: two days, each garment used
once. The focused domain test constructs this banned-pair shape and verifies
that both feasible days are recovered.

This example explains why counting compatible pairs is also insufficient.
Three allowed pairs do not imply three possible days when only two top wears
and two bottom wears exist. Capacities encode the budgets; edges encode
compatibility. Both constraints must hold.

### Changed-condition retry CH07-R01: the requested trip is too long

Ask for four days, at most four garments, one wear per top and three per
trousers. With this wardrobe, the best subset can pack three tops and one
bottom, covering only three days. A two-top/two-bottom subset cannot improve
the top-wear bottleneck. Report **3 of 4**, explain the shortfall and offer
explicitly changed constraints rather than silently adding a fifth piece.

Now save, reload and reopen the snapshot. It must still say **3 of 4**.
Persisting only the achieved outfits and reconstructing the target from
their length would rewrite the original request to three days. The saved
type therefore contains both `requested` and `possible` alongside garments
and assignments. Its validator rejects assignments longer than the target.
The browser regression follows this complete persistence round trip.

<a id="ch07-q01"></a>
**CH07-Q01.** Why is increasing only the trouser wear budget insufficient in
the four-day retry? [Try first.](#ch07-a01)

## Cost, bounds and the limits of exactness

For `G` garments, at most `2^G - 1` subsets are considered. For a subset,
the matrix has `V = G + 2` nodes. Breadth-first search scans at most `V^2`
matrix entries per unit augmentation, and the requested day bound `D`
limits the number of augmentations. A useful upper bound under this
implementation is `O(2^G * D * V^2)` time plus small subset/choice filtering;
the network uses `O(V^2)` auxiliary space. Here `G=10` and `D<=14`.
Exponential subset enumeration is justified by that named small bound, not a
general recommendation for a wardrobe of hundreds of pieces.

The ten-piece input limit, laundry and blocked-pair validation derive from the
current inventory/pair set, not historical constants seven and ten. This prevents
a valid all-laundry state or all-sixteen blocked list from failing its next load.
In an earlier sixteen-pair fixture, fourteen days at two wears per top and
seven per bottom could use seven tops and both trousers. That is historical
evidence, not a promise after ownership and curation change. The current ten
approved pairs use six tops, so two wears per top impose a twelve-wear upper
bound even though ten garments are now owned. A larger inventory or packed
limit cannot manufacture approved capacity. Report that shortfall; retain
valid older snapshots, including the ten-piece snapshot with a spare.

Extraction subtracts residual capacity from each original top-bottom edge.
The resulting integer tells how many times that pair is assigned. Assigned
outfits are then placed onto consecutive dates only after checking calendar
collisions; replacement is opt-in. Dates do not affect flow, because this
edition has no daily weather changes, rest days or intermediate washes.

Saved capsules are snapshots, not continuously recalculated promises. Laundry
or exclusions can change after saving. The UI explicitly says saved snapshots
do not automatically follow those changes. Rebuilding makes a new result
under current constraints; opening the old snapshot preserves its history.

## Answer and a changed-model exercise

<a id="ch07-a01"></a>
**CH07-A01.** With at most four pieces and one wear per top, packing one bottom
leaves room for only three tops. Increasing bottom capacity cannot create a
fourth top-wear unit from the source. Increasing allowed top wears, the piece
limit or changing the requested days addresses a relevant bound; each is a
different explicit choice. [Return to CH07-Q01.](#ch07-q01)

**CH07-R02.** A later version promises a wash on day three. Explain why merely
doubling total wear capacities cannot establish feasibility on each earlier
day. Propose what time-dependent state would be needed, but distinguish that
proposal from the current executed algorithm. Retrieve chapter 6's distinction
between a plan and actual wear: neither a successful flow nor a calendar entry
proves that the owner wore the resulting clothes. Evidence: S10 and S12.

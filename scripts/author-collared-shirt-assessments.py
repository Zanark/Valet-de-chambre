"""Serialize individually authored clothing judgments; never infer scores or stars."""

from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
EDITION = "valet-fashion-v55-full-button-collared-shirts"
CHECKED = "black-white-checked-collared-shirt"
BLUE = "washed-blue-snap-collared-shirt"

# Each hem has its own explicit five-component judgment, not a generated delta.
REVIEWS = {
    CHECKED: [
        ("blue-jeans", [24, 16, 17, 12, 12], [24, 16, 16, 12, 12],
         "Window checks / washed blue",
         "The white lines lift the dark checked field above washed-blue straight jeans. Cool denim supports the neutral grid, though the shirt's dark ground is less aligned with the owner's lighter-top preference over blue denim.",
         "Plain hip-pocket denim lets checks lead without another utility motif."),
        ("light-grey-jeans", [26, 17, 17, 13, 13], [26, 17, 16, 13, 12],
         "Window checks / silver denim",
         "Light-grey straight denim repeats the white check lines without repeating their pattern. The dark shirt remains the focal field; the pale lower half softens, rather than doubles, the graphic contrast.",
         "Ordinary jean pockets leave the fine plaid uncluttered."),
        ("deep-black-straight-jeans", [27, 18, 18, 13, 14], [27, 18, 17, 13, 13],
         "Window checks / deep-black straight",
         "Solid deep-black relaxed straight jeans anchor the black ground while the white grid gives the upper half a clear focus. This is a deliberately graphic neutral composition rather than featureless all-black.",
         "The plain hip-pocket construction avoids competing with the repeated check lines."),
        ("black-cargos", [26, 18, 16, 11, 12], [26, 18, 16, 11, 12],
         "Window checks / black cargo denim",
         "Black cargo denim anchors the white-on-dark grid, giving clear value hierarchy. Utility volume makes this a casual-office interpretation rather than tailored business clothing.",
         "Cargo pockets add a second detail system beneath the plaid; neither automatically earns extra texture points."),
        ("deep-charcoal-cargos", [25, 16, 16, 11, 12], [25, 16, 16, 11, 11],
         "Window checks / charcoal cargo denim",
         "Deep-charcoal cargo denim sits nearer the checked shirt's dark ground than light-grey jeans do. The white grid still supplies focus, but the torso-to-leg separation is softer.",
         "The quieter dark pockets help, yet cargo flaps and repeated checks can still compete."),
        ("olive-cargos", [24, 16, 16, 11, 12], [24, 16, 15, 11, 11],
         "Window checks / olive cargo denim",
         "Muted olive cargo denim adds one earthy supporting colour to black and white. Its middling value preserves the grid's focus, but the olive utility character moves the edit away from a clean office pairing.",
         "Checks plus cargo pockets read intentional casual utility only if neither overwhelms the other."),
        ("indigo-cargo-jeans", [24, 16, 16, 11, 12], [24, 16, 16, 11, 11],
         "Window checks / dark-indigo cargo denim",
         "Dark-indigo cargo denim stays cool and subdued beneath the black/white grid. White lines prevent the close dark fields becoming flat, though the owner's lighter-top preference over blue denim remains a reservation.",
         "Dark denim and utility flaps support an informal shirt look but do not reproduce tailored trouser simplicity."),
        ("reddish-brown-carpenter-jeans", [24, 17, 16, 10, 12], [24, 17, 15, 10, 11],
         "Window checks / reddish-brown carpenter",
         "Warm reddish-brown carpenter denim contrasts with the neutral grid without introducing a second saturated accent. Its relaxed/baggy straight cut gives the composition workwear character rather than conventional office formality.",
         "Large patch and tool pockets plus the wearer-left hammer loop compete with fine checks; their real construction is not an ornamental bonus."),
        ("olive-green-carpenter-jeans", [23, 16, 15, 10, 11], [23, 16, 14, 10, 10],
         "Window checks / wide-olive carpenter",
         "Wide olive carpenter jeans make the earthy lower half substantial while white checks keep attention above. The wide leg is a stronger silhouette statement than the shirt evidence can fully resolve.",
         "Plaid plus patch/tool pockets and hammer loop risks a busier workwear composition than plain olive colour alone suggests."),
        ("blue-grey-carpenter-jeans", [25, 16, 16, 11, 12], [25, 16, 15, 11, 11],
         "Window checks / blue-grey carpenter",
         "Muted blue-grey carpenter denim gives the black/white grid a cool, middle-value supporting field. The quiet colour avoids a competing accent, but baggy straight legs keep the office interpretation distinctly casual.",
         "Patch/tool pockets and hammer loop remain a separate utility language under the check pattern."),
        ("deep-black-carpenter-jeans", [26, 18, 16, 11, 12], [26, 18, 15, 11, 11],
         "Window checks / deep-black carpenter",
         "Deep-black carpenter denim grounds the white grid strongly, but its relaxed/baggy straight shape is not the plain relaxed straight jean silhouette. The neutral hierarchy is convincing while the workwear volume is deliberately informal.",
         "Six pockets, large front patches, side tool pockets and the wearer-left hammer loop add complexity under the checks; the black dye does not erase their construction."),
    ],
    BLUE: [
        ("blue-jeans", [22, 12, 17, 11, 11], [22, 12, 16, 11, 10],
         "Washed-blue snaps / washed blue",
         "Two washed-blue fields create a low-contrast tonal composition, not a guaranteed matching denim suit. The shirt is cotton with a denim-looking wash; actual shirt/jean dye agreement is unknown.",
         "Orange stitching and snap-pocket flaps supply focus, but similar wash effects can blur the waist boundary."),
        ("light-grey-jeans", [26, 16, 18, 13, 13], [26, 16, 17, 13, 12],
         "Washed-blue snaps / silver denim",
         "Light-grey straight jeans keep the washed-blue cotton shirt visibly cooler and more coloured than the lower half. This soft hierarchy is calm rather than sharply graphic.",
         "Plain jean pockets let two chest flaps, metallic snaps and orange seam lines carry the detail; the pale fields may feel gentle rather than dramatic."),
        ("deep-black-straight-jeans", [27, 18, 18, 13, 14], [27, 18, 17, 13, 13],
         "Washed-blue snaps / deep-black straight",
         "Deep-black relaxed straight jeans give the pale washed-blue cotton a clean dark anchor. Orange stitch accents remain small and readable instead of becoming a competing colour block.",
         "Ordinary hip pockets keep the two flap chest pockets and press-stud front as the main utility detail."),
        ("black-cargos", [26, 18, 16, 12, 12], [26, 18, 16, 12, 12],
         "Washed-blue snaps / black cargo denim",
         "Black cargo denim makes the lighter washed-blue shirt the focal area. The value contrast is strong without needing bright saturation, but the pocket-heavy pairing is casual utility rather than formal business dress.",
         "Chest flaps and leg cargo pockets share a functional language; their repetition can become busy."),
        ("deep-charcoal-cargos", [25, 17, 16, 12, 12], [25, 17, 16, 12, 11],
         "Washed-blue snaps / charcoal cargo denim",
         "Deep-charcoal cargo denim gives the washed-blue cotton a slightly softer dark anchor than black. Orange seams remain small warm accents within an otherwise cool muted composition.",
         "Repeated chest and leg flaps are coherent workwear details, with a real risk of too many focal points."),
        ("olive-cargos", [25, 16, 16, 11, 12], [25, 16, 15, 11, 11],
         "Washed-blue snaps / olive cargo denim",
         "Muted olive cargo denim warms the cooler washed-blue cotton without fighting its subdued saturation. Orange stitching bridges the temperature shift, but middle values give less clear separation than black jeans.",
         "The two chest flaps and cargo pockets reinforce utility while increasing surface activity."),
        ("indigo-cargo-jeans", [26, 17, 16, 12, 12], [26, 17, 16, 12, 11],
         "Washed-blue snaps / dark-indigo cargo denim",
         "Dark-indigo cargo denim makes a readable light-blue-over-dark-blue hierarchy. The shirt's lighter wash aligns better with the owner's lighter-top direction over blue denim than a dark checked shirt does.",
         "Snap flaps, orange seams and cargo flaps make a coherent but detail-heavy casual pairing, not proof of matching fabrics."),
        ("reddish-brown-carpenter-jeans", [26, 17, 16, 11, 13], [26, 17, 15, 11, 12],
         "Washed-blue snaps / reddish-brown carpenter",
         "Reddish-brown relaxed/baggy straight carpenter denim gives washed-blue cotton a warm grounded counterpart. Orange stitching links the shirt's small accents to the lower colour without making the colours identical.",
         "Chest flaps with patch/tool pockets and wearer-left hammer loop build a clear workwear direction, with more detail than a clean office shirt pairing."),
        ("olive-green-carpenter-jeans", [24, 16, 15, 10, 11], [24, 16, 14, 10, 10],
         "Washed-blue snaps / wide-olive carpenter",
         "Wide olive carpenter jeans add substantial earthy volume below the soft washed-blue shirt. The palette is workable, but the wide lower silhouette is less resolved than the relaxed straight alternatives.",
         "Two chest flaps, orange stitches, patch/tool pockets and hammer loop make this the busier utility option."),
        ("blue-grey-carpenter-jeans", [24, 13, 16, 11, 11], [24, 13, 15, 11, 10],
         "Washed-blue snaps / blue-grey carpenter",
         "Blue-grey relaxed/baggy carpenter denim extends the washed-blue cotton's cool palette with only modest value separation. The tonal quietness is intentional, but the shirt and legs may merge at the waist.",
         "Orange seams help the upper focus; chest flaps and carpenter patches remain competing detail fields rather than automatic richness."),
        ("deep-black-carpenter-jeans", [26, 18, 16, 11, 12], [26, 18, 15, 11, 11],
         "Washed-blue snaps / deep-black carpenter",
         "Solid deep-black relaxed/baggy straight carpenter denim gives washed-blue cotton a clear light-over-dark hierarchy. The volume and construction are the owner's brown-carpenter family, not plain black jean geometry.",
         "Two snap chest flaps sit above six pockets, large front patches, side tool pockets and wearer-left hammer loop; shared utility character comes with genuine detail competition."),
    ],
}


def main():
    entries = {}
    contract = json.loads((ROOT / "src" / "collared-shirts-contract.json").read_text(encoding="utf-8"))
    for top, reviews in REVIEWS.items():
        if {row[0] for row in reviews} != set(contract["bottomIdsAtReview"]):
            raise ValueError(f"Incomplete explicit partner review: {top}")
        for bottom, tucked, untucked, title, palette, details in reviews:
            for hem, points in [("tucked", tucked), ("untucked", untucked)]:
                key = f"{top}--{bottom}" + ("--untucked" if hem == "untucked" else "")
                silhouette = (
                    "The tucked full-button shirt defines a waist break above the named jean shape; actual shirt length, bulk and tuck drape remain unknown."
                    if hem == "tucked" else
                    "The untucked full-button shirt reads more relaxed and keeps its lower placket visible; actual shirt length and its balance over the named jean volume remain unknown."
                )
                construction = (
                    "The shirt has a folded spread collar, full sleeves, black/white checks and an ordinary full button-through front, not a short popover."
                    if top == CHECKED else
                    "The shirt has a folded spread collar, full sleeves, owner-confirmed cotton with a denim-looking wash, a full press-stud front, two snap flap chest pockets and orange contrast stitching; the studs are not ordinary buttons."
                )
                note = f"{palette} {silhouette} {details} {construction} Size, weight, precise dye, dimensions and personal fit are unknown. These are clothing judgments, not points for photographs, models, scenery or personal stars."
                entries[key] = {
                    "recommendation": {
                        "title": f"{title} / {hem}", "mood": "minimal", "reason": note,
                        "score": 0, "status": "held",
                        "principle": "Supported manual Business Casual pairing; not promoted into the curated automatic edit.",
                        "focalPoint": palette,
                    },
                    "assessment": {
                        "points": points, "note": note, "version": EDITION,
                        "reviewed": "2026-12-25",
                        "reviewer": "Copilot / worker model identity not exposed",
                        "evidence": "Bounded visual review of the six owner-supplied garment photographs and garment-only derived rasters, joined to current plain-jean/cargo-denim/carpenter descriptions and explicit pending deep-black plain/carpenter ownership. Exact hems assessed independently from construction metadata, not worn-fit photographs. No personal-rating inference, no new dedicated editorial production, no pose-uniqueness verification.",
                    },
                }
    (ROOT / "src" / "collared-shirts-assessments.json").write_text(json.dumps(entries, indent=2) + "\n", encoding="utf-8")
    print(f"Serialized {len(entries)} individually authored exact-hem assessments.")


if __name__ == "__main__":
    main()

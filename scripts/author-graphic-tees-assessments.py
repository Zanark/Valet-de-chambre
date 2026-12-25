"""Serialize this batch's authored clothing judgments, never infer private ratings."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = json.loads((ROOT / "src" / "graphic-tees-contract.json").read_text(encoding="utf-8"))
EDITION = "valet-fashion-v56-graphic-tees"
# Each column is a distinct printed tee in contract order; colour/value judgments are
# deliberately authored per exact bottom, not RGB calculations or borrowed old scores.
BOTTOMS = [
    ("blue-jeans", "Washed blue", [(23,15),(28,19),(24,16),(23,15),(25,16)], "Washed blue makes a lighter cool lower field. White Chainsaw gives the requested lighter-top denim direction; the four black tops remain darker-led alternatives, not an inferred personal favourite.", 17,12,12),
    ("light-grey-jeans", "Light-grey denim", [(27,18),(26,14),(28,19),(26,17),(27,18)], "Pale neutral denim separates the black printed torso strongly; the white tee instead has a softer pale-on-pale waist break. Plain pockets leave the printed surfaces in charge.", 17,13,13),
    ("deep-black-straight-jeans", "Deep-black straight", [(28,17),(29,20),(28,18),(26,16),(27,17)], "Deep-black plain relaxed straight denim is an unobtrusive lower anchor. Black-on-black relies on visible print rather than a bright waist break; white establishes the clearest upper light field.", 18,13,14),
    ("black-cargos", "Black cargo denim", [(28,17),(29,19),(28,18),(27,17),(27,17)], "Black straight cargo denim grounds the print with utility structure. Its thigh pockets add a second detail area, so the back graphics should remain the chief motif rather than compete with pocket styling.", 18,12,14),
    ("deep-charcoal-cargos", "Charcoal cargo denim", [(27,17),(28,19),(27,18),(26,17),(26,17)], "Very dark grey cargo denim gives a modest step below the black tees rather than stark contrast. White is the upper light field; dark prints and pockets keep the tonal alternatives legible.", 18,12,13),
    ("olive-cargos", "Olive cargo denim", [(26,17),(27,18),(27,18),(27,17),(26,17)], "Muted olive cargo denim adds an earthy supporting field. Red graphics supply a separate accent, the tiny green front has a colour callback, and the white/cream marks remain clearer than the waist on dark tops.", 18,12,13),
    ("indigo-cargo-jeans", "Dark indigo cargo", [(25,16),(28,19),(26,17),(25,16),(26,17)], "Dark indigo utility denim is a cool near-dark anchor. White gives a readable upper light focus; black tops have close values and need their actual printed accents to separate them from the legs.", 18,12,13),
    ("beige-cargo-joggers", "Pale beige cargo joggers", [(27,18),(26,14),(28,19),(26,18),(28,18)], "Pale warm beige utility legs make the lower field brightest under black; a white torso competes at a similar pale value. Gathered cuffs and baggy legs supply a clear casual framework, not tailored trousers.", 17,12,13),
    ("black-cargo-joggers", "Black cargo joggers", [(28,17),(29,19),(28,18),(27,17),(27,17)], "Black baggy utility joggers keep the palette anchored. Gathered cuffs articulate the lower volume while print drives character; black-on-black loses a strong waist boundary but does not erase the graphics.", 18,12,14),
    ("brown-cargo-joggers", "Brown cargo joggers", [(26,17),(27,18),(26,17),(25,16),(28,18)], "Deep warm brown utility joggers form a quiet black-to-brown transition. The skull tee's cream and warm bone colours link the fields; red and white graphics remain distinct accents rather than matching dyes.", 17,12,13),
    ("grey-cargo-joggers", "Grey cargo joggers", [(26,17),(27,17),(28,18),(26,17),(27,17)], "Medium cool-grey utility legs separate moderately from black. White remains lighter at the torso; the neutral lower field supports coloured prints, although pockets draw some attention away from them.", 18,12,13),
    ("green-cargo-joggers", "Green cargo joggers", [(26,17),(27,18),(27,18),(28,18),(26,17)], "Muted green baggy utility legs provide a controlled earthy hue. The tiny green chest print creates a callback without claiming a dye match; the large red/white back remains a different focal arrangement.", 18,12,13),
    ("mauve-cargo-joggers", "Mauve cargo joggers", [(23,15),(25,17),(26,18),(23,15),(25,17)], "Muted mauve utility legs bring a second coloured field. Neutral white artwork gives it space; red or blue flower accents create more competing hue areas and make this a softer, less resolved edit.", 17,11,12),
    ("sand-cargo-joggers", "Warm sand cargo joggers", [(27,18),(27,16),(28,18),(26,17),(29,19)], "Medium-light warm sand is deeper than pale beige. It supports the cream/bone skull palette particularly well, gives black tops a readable lower light field and is distinct from the separate beige jogger identity.", 18,12,14),
    ("beige-pleated-joggers", "Beige pintuck joggers", [(26,18),(25,14),(27,19),(25,17),(28,18)], "Pale beige open-hem joggers have a sewn raised front pintuck, not a tailored waist pleat. The long front fold balances the printed boxy torso but makes this a quieter trouser-like edit than cargo pockets.", 17,12,12),
    ("black-pleated-joggers", "Black pintuck joggers", [(27,17),(28,19),(28,18),(26,16),(27,17)], "Black open-hem pintuck joggers leave graphics dominant. Their sewn front folds give subtle vertical structure rather than a new hue; black-on-black has a quiet waist boundary.", 18,13,13),
    ("navy-blue-pleated-joggers", "Navy pintuck joggers", [(25,16),(28,19),(26,17),(25,16),(26,17)], "Deep navy open-hem pintuck joggers form a close cool-dark field beside black. White gives a clear upper light focus; the sewn front fold is a real detail, not proof of tailored fabric or fit.", 17,12,12),
    ("olive-green-pleated-joggers", "Olive pintuck joggers", [(25,16),(27,18),(26,17),(27,17),(26,17)], "Deep olive open-hem joggers give a restrained earthy lower field and a sewn vertical fold. The green front callback is subtle; the red back headline adds deliberate tension rather than an exact complementary claim.", 17,12,12),
    ("brown-pleated-joggers", "Brown pintuck joggers", [(25,16),(27,18),(26,17),(25,16),(28,18)], "Medium warm brown open-hem pintuck joggers make a clear tonal warmth change. Cream/bone print has a useful warm link; the trouser-like fold is calmer than the tees' large back graphics.", 17,12,12),
    ("grey-pleated-joggers", "Grey pintuck joggers", [(26,17),(26,16),(28,18),(26,17),(27,17)], "Medium-light neutral grey open-hem joggers support the print without another hue. Black has the firmer value break; white is softer. The grey colour is a documented approximation, not a reviewed actual grey product photo.", 17,12,12),
    ("reddish-brown-carpenter-jeans", "Reddish-brown carpenter", [(26,17),(27,18),(26,17),(25,16),(28,18)], "Relaxed reddish-brown carpenter denim supplies warmth and visible tool-pocket structure. Red ink can echo the warmth without matching it; cream/bone skull colour is compatible, but multiple graphic and utility details need restraint.", 18,12,13),
    ("olive-green-carpenter-jeans", "Olive wide carpenter", [(25,16),(27,18),(26,17),(27,17),(26,17)], "Wide olive carpenter denim creates the fullest lower volume with patch/tool pockets. A black print-led torso stays darker, white lighter; the broad hem-to-leg relationship is plausible but actual tee length and bulk remain unknown.", 17,12,13),
    ("blue-grey-carpenter-jeans", "Blue-grey carpenter", [(25,16),(27,18),(27,18),(25,16),(27,18)], "Cool blue-grey relaxed carpenter denim provides muted contrast and utility detail. Neutral white marks stay crisp; red ink or blue flowers add accents without making the trousers an exact colour match.", 18,12,13),
    ("deep-black-carpenter-jeans", "Deep-black carpenter", [(28,17),(29,19),(28,18),(27,17),(27,17)], "Deep-black relaxed carpenter denim is a separate owned key from plain black and cargo denim. Tool pockets and a hammer loop provide utility structure; close black values let actual print lead, while white makes the torso brighter.", 18,12,14),
]
PRINT_NOTES = [
    "The red/black chest rectangle, white lettering and red sleeve emblem create a strong local accent on black; the separate red/black/white back graphic is much larger. This is one garment with two different printed surfaces, not two outfits or a named costume palette.",
    "White is the dominant top field with a small red/black front character and a much larger red/black/pale back figure and lettering. The small front focus and busy back do not justify replacing either side with a plain tee.",
    "A small white symbol on black gives a concise front focus, while the white face/lettering/skull/symbol back collage has several related focal areas. Achromatic print unifies them but does not make the collage minimal.",
    "Tiny green front lettering is intentionally restrained; the back instead has a large red headline and white line-art. These are distinct front/back hierarchies, not permission to enlarge the front logo or erase the back.",
    "White front lettering is quiet; the cream text arch, warm skull and blue flowers establish a larger, multi-colour back focus. Their aged photographic surface is print evidence, not inferred fabric weight or fibre.",
]
# Authored sleeve relationships in top order. Adjustments are editorial reservations
# about an additional visible field, not automatic rewards for adding clothing.
INNERS = [
    ("charcoal-tee", "Charcoal crew", [(-1,-2),(-1,-1),(-1,-2),(-1,-2),(-1,-2)], "Charcoal sleeves sit close to the black outer value; under white they are a darker frame. Subdued sleeves avoid another hue, but close dark layers lose a crisp sleeve boundary."),
    ("white-tee", "White crew", [(0,1),(-1,-2),(0,1),(0,1),(0,0)], "White sleeves frame the four black outers with a clear light boundary. The white Chainsaw outer instead merges in value with them, so extra sleeves add silhouette rather than a fresh value hierarchy."),
    ("sand-tee", "Sand crew", [(-1,0),(-1,-1),(-1,0),(-1,0),(1,0)], "Warm sand sleeves create a medium-light frame under black and a warmer darker frame under white. The skull's cream/bone print links that warmth particularly well; red ink still remains a separate accent."),
    ("lilac-tee", "Lilac crew", [(-2,-1),(-1,-1),(-1,0),(-2,-1),(-1,-1)], "Pale lilac sleeves add a cool pastel field. Neutral artwork gives it room, while red ink or blue flowers introduce further coloured areas; the lower colour must still remain a supporting field."),
    ("red-tee", "Brick-red crew", [(-1,-1),(-1,-1),(-2,-1),(-2,-1),(-3,-2)], "Brick-red sleeves are not an exact ink match. Red-marked tees get a callback but a wider accent area; white monochrome marks gain a second hue, and skull blue flowers plus warm bone become the busiest palette."),
    ("grey-ribbed", "Grey ribbed crew", [(0,0),(-1,-1),(0,0),(0,0),(0,0)], "Pale silver-grey ribbed sleeves supply a restrained neutral frame. Most inner ribbing is concealed; visible sleeve ribs add a small texture contrast, not an automatic bonus or a claim about the printed tee's fabric."),
]


def main():
    assert [row[0] for row in BOTTOMS] == CONTRACT["bottomIdsAtReview"]
    assert [row[0] for row in INNERS] == CONTRACT["innerIdsAtReview"]
    rows = {}
    for index, top in enumerate(CONTRACT["garmentIds"]):
        for bottom, label, palettes, palette_note, silhouette, detail, character in BOTTOMS:
            colour, value = palettes[index]
            for inner in [None, *INNERS]:
                if inner is None:
                    key, title = f"{top}--{bottom}", f"{top} / {label} / untucked"
                    points = [colour, value, silhouette, detail, character]
                    hem_note = "The standalone oversized half-sleeve graphic tee stays UNTUCKED; its free hem preserves the boxy silhouette. Actual tee length and fit are unknown."
                    sleeve_note = ""
                else:
                    inner_id, inner_label, adjustments, sleeve_note = inner
                    dc, dv = adjustments[index]
                    key = f"{inner_id}--{bottom}--owned-{top}"
                    title = f"{top} over {inner_label} / {label}"
                    points = [colour + dc, value + dv, 17 if silhouette >= 18 else 16, min(detail,12), character]
                    hem_note = "The qualified crew full-sleeve inner is tucked beneath the UNTUCKED oversized graphic half-sleeve outer. The graphic tee has no tucked identity. Unknown sleeve lengths and layer bulk limit silhouette certainty."
                note = " ".join([PRINT_NOTES[index], palette_note, sleeve_note, hem_note,
                    "Size, fibre, fabric weight, precise dye and personal fit are unknown. This metadata-led clothing judgment is not a personal rating, model/body score or worn-fit observation."])
                rows[key] = {
                    "recommendation": {"title": title, "mood": "everyday", "reason": note, "score": 0,
                        "status": "held", "principle": "Supported manual Graphic Tees pairing; automatic-tool eligibility remains separate from the curated edit and image-production gate.", "focalPoint": PRINT_NOTES[index]},
                    "assessment": {"points": points, "note": note, "version": EDITION,
                        "reviewed": "2026-12-25", "reviewer": "Copilot / worker model identity not exposed",
                        "evidence": "Bounded visual review of 19 supplied front/back photographs in private reference-contact.jpg and the selected print-source-review.jpg; exact owned-bottom and six ordinary crew-inner construction metadata. Photographic product-template composites are not on-model outfit evidence. No private-rating inference or new dedicated editorials; pose verification remains paused."},
                }
    assert len(rows) == 840
    (ROOT / "src" / "graphic-tees-assessments.json").write_text(json.dumps(rows, indent=2) + "\n", encoding="utf-8")
    print(f"Serialized {len(rows)} new exact judgments, 120 singles / 720 layers; older ledgers unchanged.")


if __name__ == "__main__":
    main()

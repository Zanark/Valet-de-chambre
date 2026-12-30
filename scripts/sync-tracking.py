"""Explicit, repository-scoped TODO/issue/Project sync. Run through the credential runner."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
REPO = "Zanark/Valet-de-chambre"
TITLE = "Valet de chambre"
STATE = ROOT / "TODO" / "github-sync-state.json"
FILES = ["01_WARDROBE_STUDIO.todo", "02_DOCUMENTATION.todo", "03_DEPLOYMENT.todo", "05_MAGAZINE_EDITION.todo", "06_PRACTICAL_WARDROBE.todo", "07_SINGLE_VIEW.todo", "08_PREVIEW_AND_COVER_REPAIR.todo", "09_LAYERED_COLLECTION.todo", "10_OUTFIT_COMBINATIONS.todo", "11_EDITORIAL_VISUAL_SYSTEM.todo", "12_LAYERS_SCROLL_AND_RANDOM.todo", "13_DYNAMIC_EDITORIAL_POSES.todo", "14_SEPARATED_STUDIO_LIGHTING.todo", "15_AI_FASHION_SCORES.todo", "16_NATURAL_SCROLL_GALLERY.todo", "17_PERSONAL_OUTFIT_RATINGS.todo", "18_FROSTED_GLASS.todo", "19_PREFERENCE_EXPORT.todo", "20_GLASS_VISUAL_REFINEMENT.todo", "21_STYLE_FAMILIES.todo", "22_COMBINE_CARD_READABILITY.todo", "23_STYLE_GROUP_CONTROLS.todo", "24_CONFIRMED_HALF_SLEEVE.todo", "25_LIGHT_OLIVE_LAYER.todo", "26_COLLECTION_BUILDER.todo"]
FILES.append("27_EDITORIAL_ROOM_SHOOTS.todo")
FILES.append("28_SUNRISE_THEME.todo")
FILES.append("29_PERSONAL_DAILY_PICKS.todo")
FILES.append("30_EDITORIAL_SPACING.todo")
FILES.append("31_PAIRED_EDITORIAL_COVERS.todo")
FILES.append("32_WHITE_WAFFLE_INVENTORY.todo")
FILES.append("33_TROUSER_COLOURS.todo")
FILES.append("34_HALF_SLEEVE_VARIANTS.todo")
FILES.append("35_STYLE_FIRST_GALLERY.todo")
FILES.append("36_GARMENT_ONLY_COLLECTION.todo")
FILES.append("37_DEEP_CHARCOAL_CARGOS.todo")
FILES.append("38_DESKTOP_ENTRANCE_BLUR.todo")
FILES.append("39_QUIET_GRADIENT_WALLPAPER.todo")
FILES.append("40_CURRENT_README_AND_RELEASE.todo")
FILES.append("41_GARMENT_ONBOARDING_SKILL.todo")
FILES.append("42_REALISTIC_GARMENT_IMAGES.todo")
FILES.append("43_GARMENT_LOOK_EXPLORER.todo")
FILES.append("44_STYLE_GALLERY_THUMBNAILS.todo")
FILES.append("45_PREVIEW_SPACE_AND_SCROLLBARS.todo")
FILES.append("46_UNIQUE_OUTFIT_POSES.todo")
FILES.append("47_IMAGE_BRAND_SPELLING.todo")
FILES.append("48_STYLE_VARIANT_BOUNDARIES.todo")
FILES.append("49_PREVIEW_PALETTE_WALLPAPER.todo")
FILES.append("50_LIGHT_EDITORIAL_TEXT.todo")
FILES.append("51_WALLPAPER_TEXTURE_CONTROLS.todo")
FILES.append("52_OUTFIT_IMAGE_COVERAGE.todo")
FILES.append("53_SKATER_SKATE_PARK.todo")
FILES.append("54_ACTIVITY_GALLERY_AND_SURFACES.todo")
FILES.append("55_EDITORIAL_IMAGE_QUALITY.todo")
FILES.append("56_GARMENT_WALLPAPER_WINDOWS.todo")
FILES.append("57_MAIN_VIEW_PIECES_WIDTH.todo")
FILES.append("58_CARGO_FIDELITY_AND_FLOWER_DENIM.todo")
FILES.append("59_COLOUR_GUIDE_AND_REASSESSMENT.todo")
FILES.append("60_WALLPAPER_TRANSITION_CONTINUITY.todo")
FILES.append("61_REUSABLE_OUTFIT_BOARDS.todo")
FILES.append("62_WEBSITE_PERFORMANCE.todo")
FILES.append("63_OUTFIT_COMPARISON.todo")
FILES.append("64_TODAYS_PICK_LAYOUT.todo")
FILES.append("65_SAVED_OUTFIT_CARDS.todo")
FILES.append("66_TOOLS_VISUAL_HIERARCHY.todo")
FILES.append("67_TWO_INPUT_AUTOMATION.todo")
FILES.append("68_UNPICTURED_PREVIEW_LAYOUT.todo")
FILES.append("69_COMPLETE_UI_FORMATTING.todo")
FILES.append("70_COMPARE_FULL_PHOTOGRAPHS.todo")
FILES.append("71_NAVBAR_LOGO_SCALE.todo")
FILES.append("72_UNRATED_COMBINATIONS.todo")
FILES.append("73_OUTFIT_COLOUR_TEMPLATES.todo")
FILES.append("74_WALLPAPER_COMPOSITOR_FLICKER.todo")
FILES.append("75_SAND_HALF_SLEEVE_ONBOARDING.todo")
FILES.append("76_VISUAL_ALIGNMENT_REVIEW.todo")
FILES.append("77_SMOOTH_NAVY_ONBOARDING.todo")
FILES.append("78_SMOOTH_BLACK_HENLEY.todo")
FILES.append("79_HENLEY_COLOUR_BATCH.todo")
FILES.append("80_ACTIONS_GARMENT_ONBOARDING.todo")
FILES.append("81_REPOSITORY_MENU_LINK.todo")
FILES.append("82_LIGHT_BLUE_ACTIONS_ONBOARDING.todo")
FILES.append("83_RIBBED_COLOUR_ACTIONS_BATCH.todo")
FILES.append("84_SMOOTH_OVERSIZED_COLOUR_ACTIONS.todo")
FILES.append("85_CORDUROY_SHACKET_ACTIONS.todo")
FILES.append("86_COLLECTION_SUBCATEGORIES.todo")
FILES.append("87_HOODIE_FEVER_ACTIONS.todo")
FILES.append("88_WEBSITE_RELEASE_GATES.todo")
FILES.append("89_MAROON_OVERSIZED_TEE.todo")
FILES.append("90_CHECKED_COTTON_OUTERS.todo")
FILES.append("91_BLUE_DENIM_SHACKET.todo")
FILES.append("92_INDIGO_CARGO_JEANS.todo")
FILES.append("93_DARK_README_IMAGES.todo")
FILES.append("94_PUBLISHED_IMAGE_STORAGE.todo")
FILES.append("95_BLACK_CORDUROY_SHACKET.todo")
FILES.append("96_PRIVATE_GARMENT_SPENDING.todo")
FILES.append("97_SWEATSHIRTS.todo")
FILES.append("98_LIGHT_SHADOWS_AND_COLLECTION_FOOTER.todo")
FILES.append("99_CLEAN_JOGGER_PRODUCTS.todo")
FILES.append("100_CARGO_JEANS_CORRECTION.todo")
FILES.append("101_COLLECTION_IMAGES_AND_NAMES.todo")
FILES.append("102_COMPARE_VIEWPORT_AND_SEARCH_FOCUS.todo")
FILES.append("103_BRIGHTER_PINK_CLAY.todo")
FILES.append("104_PHOTOGRAPHIC_DEFAULTS_AND_QUIET_IMAGES.todo")
FILES.append("105_CLEAN_HOODIE_PRODUCTS.todo")
FILES.append("106_PARALLEL_BROWSER_CI.todo")
FILES.append("107_COSPLAY_STYLE.todo")
FILES.append("108_RAIMON_COSPLAY.todo")
FILES.append("109_NARUTO_COSPLAY.todo")
FILES.append("110_KAKASHI_COSPLAY.todo")
FILES.append("111_NAVIGATION_TRANSPARENCY_AND_CROP.todo")
FILES.append("112_COMPACT_PREVIEW_AND_SAVED_HEART.todo")
FILES.append("113_README_AND_RELEASE_CLOSEOUT.todo")
FILES.append("114_PLEATED_PINTUCK_CORRECTION.todo")
FILES.append("115_KONOHA_LEAF_TEE.todo")
FILES.append("116_BEN_10_ALIEN_FORCE_JACKET.todo")
FILES.extend([
    "117_RELAXED_BROWN_CARPENTER_PRODUCT.todo",
    "118_BLUE_GREY_CARPENTER_ACTION.todo",
    "119_BROWN_MANDARIN_ACTION.todo",
    "120_OLIVE_MANDARIN_ACTION.todo",
    "121_BLACK_MANDARIN_ACTION.todo",
    "122_LOCAL_MONITOR_AND_PREVIEW_REPAIR.todo",
    "123_STITCHED_FULL_SLEEVE_HEMS.todo",
    "124_OLIVE_BLACK_CHECK_SHACKET.todo",
    "125_BLUE_IVORY_CHECK_SHACKET.todo",
    "126_MAROON_MANDARIN_ACTION.todo",
    "127_BLACK_COLLARED_POPOVER.todo",
    "128_SLUB_MANDARIN_POPOVER.todo",
    "129_NAVY_STRIPED_MANDARIN.todo",
    "130_BABY_PINK_TEXTURED_MANDARIN.todo",
    "131_MINT_MANDARIN_POPOVER.todo",
    "132_COLLECTION_SORTING.todo",
    "133_OLIVE_CUT_SWEATSHIRT_COLOURS.todo",
    "134_WEBSITE_DEPLOYMENT_REPAIR.todo",
    "135_COMPACT_COLLECTION_CONTROLS.todo",
    "136_GREENER_OLIVE_MANDARIN.todo",
    "137_MANDARIN_STYLE_OVERVIEW.todo",
    "138_CURRENT_ONLINE_ADDITION_DATES.todo",
    "139_AUTUMN_SHACKET_GROUPING.todo",
    "140_BUSINESS_CASUAL_STYLE.todo",
    "141_DARK_BROWN_HOODIE.todo",
    "142_OPEN_CHECKED_SHACKET_PRODUCTS.todo",
    "143_MAUVE_CARGO_JOGGERS.todo",
    "144_TOOLS_MAINTENANCE_TABS.todo",
    "145_GUIDED_TUTORIAL.todo",
    "146_CURRENT_SITE_DEPLOYMENT.todo",
    "147_WHOLE_SITE_RELEASE.todo",
    "148_OVERSIZED_CHECKED_SHACKETS.todo",
    "149_DEEP_BLACK_STRAIGHT_JEANS.todo",
    "150_SAND_CARGO_JOGGERS.todo",
    "151_DEEP_BLACK_CARPENTER_JEANS.todo",
    "152_FULL_BUTTON_COLLARED_SHIRTS.todo",
    "153_GRAPHIC_TEES.todo",
    "154_ACTIONS_REVIEWED_ADDITIONS.todo",
    "155_GARUDA_GRAPHIC_TEE.todo",
    "156_GREY_FLORAL_COLLARED_SHIRT.todo",
    "157_WHITE_STICKER_CORRECTIONS.todo",
    "158_SMOOTH_OVERSIZED_TEES.todo",
    "159_EEPY_GRAPHIC_TEE.todo",
    "160_OLIVE_RIBBED_SHACKET.todo",
    "161_OVERSIZED_POLO_SHIRTS.todo",
    "162_INDIAN_TRADITIONAL_WEAR.todo",
    "163_GOLD_AND_CYAN_KURTA_SETS.todo",
    "164_BUSINESS_CASUAL_TIE_AND_BRACES.todo",
    "165_PLAIN_BROWN_AND_BLACK_TEES.todo",
    "166_COMBINE_SCORE_ROW.todo",
    "167_ACTIONS_GREEN_RECOVERY.todo",
    "168_COLLECTION_QUALITY_RECOVERY.todo",
    "169_FASHION_SCORE_PREVIEW_DETAILS.todo",
    "170_GREY_FLORAL_STICKER.todo",
    "172_SUPPLIED_SHERWANI_PREVIEWS.todo",
    "173_AQUA_MINT_KURTA_AND_DUPATTA.todo",
    "174_SILVER_GREY_LINEN_TROUSERS.todo",
    "175_SUPPLIED_KURTA_PREVIEWS.todo",
    "176_SUPPLIED_ACCESSORY_AND_KURTA_PREVIEWS.todo",
    "171_MODEL_PREVIEW_COVERAGE.todo",
    "177_EQUAL_HEIGHT_SAVED_OUTFIT_CARDS.todo",
    "178_MATCH_OLIVE_RIBBED_SHACKET_THUMBNAIL.todo",
    "179_RESTORE_AQUA_MINT_ORIGINAL_CUTOUT.todo",
    "180_WEBSITE_SHARD_REPAIR.todo",
    "181_BROWN_STRAIGHT_FIT_JEANS.todo",
    "182_PUBLISH_ADDITIONAL_SPENDING_DEFAULTS.todo",
    "183_QUALIFY_CURRENT_WEBSITE_RELEASE.todo",
    "184_GARUDA_NAVY_STRAIGHT_JEANS_COMBINATION.todo",
    "185_PRIVATE_OUTFIT_RECOVERY_VALIDATION.todo",
    "186_SUSPENDERS_TERMINOLOGY.todo",
    "187_OWNER_RUN_FASHION_SCORING.todo",
    "188_REPLACE_YELLOW_AND_BLACK_KURTA_THUMBNAILS.todo",
    "189_PARKED_GOJO_PRODUCT_THUMBNAIL.todo",
    "190_REPLACE_OLIVE_RIBBED_SHACKET_PRODUCT.todo",
    "191_INVENTORY_ONLY_OTHERS_AND_VESTS.todo",
    "192_ATHLETIC_INVENTORY.todo",
    "193_CHECKED_BOXER_SHORTS.todo",
    "194_MAROON_COTTON_VEST.todo",
    "195_OTHERS_CASUAL_SHORTS.todo",
    "196_YELLOW_FLORAL_BANDANA.todo",
    "198_ANKLE_SOCKS_IN_OTHERS.todo",
    "199_FULL_LENGTH_SOCKS_IN_OTHERS.todo",
    "200_INVENTORY_BELTS_AND_SUPPORT.todo",
    "201_KONOHA_HEAD_BAND.todo",
    "202_EDIKO_CAPS_IN_OTHERS.todo",
    "203_ATHLETIC_TRAINING_GEAR.todo",
    "204_FOUR_ADDITIONAL_OTHERS_SHORTS.todo",
    "205_ATHLETIC_QUARTER_ZIP_JERSEYS.todo",
    "206_BEWAKOOF_ATHLETIC_JOGGERS.todo",
    "207_SIX_ATHLETIC_GARMENTS.todo",
    "208_NEON_GREEN_ATHLETIC_JERSEY.todo",
    "209_RED_ADIDAS_COTTON_JERSEY.todo",
    "210_BLACK_PAISLEY_ATHLETIC_JOGGERS.todo",
    "211_RED_ADIDAS_THREE_STRIPE_JERSEY.todo",
    "212_ORANGE_ADIDAS_TRAINING_JERSEY.todo",
    "213_WHITE_CROCODILE_CREW_SOCKS.todo",
    "214_BLACK_BATMAN_ATHLETIC_TEE.todo",
    "215_BLACK_SIDE_STRIPE_ATHLETIC_JOGGERS.todo",
    "216_BLACK_SWORDSMAN_GRAPHIC_TEE.todo",
    "217_BLACK_RIBBED_CREW_SOCKS.todo",
    "218_FOOTWEAR_INVENTORY_SECTION.todo",
    "219_BROWN_SNEAKERS.todo",
    "220_BLACK_SNEAKERS.todo",
    "221_DARK_GREY_SNEAKERS.todo",
    "222_WHITE_SNEAKERS.todo",
    "223_WHITE_GREY_MID_TOP_SNEAKERS.todo",
    "224_BLACK_CHUNKY_SNEAKERS.todo",
    "225_BEIGE_CHUNKY_SNEAKERS.todo",
    "226_WHITE_MID_TOP_SNEAKERS.todo",
    "227_BLACK_GLITTER_MOJARI.todo",
    "228_BEIGE_GLITTER_MOJARI.todo",
    "229_BEIGE_LEAF_GREEN_MID_TOP_SNEAKERS.todo",
    "231_WARM_SAND_HALF_SLEEVE_QUANTITY.todo",
    "232_MICROSOFT_HACKATHON_GRAPHIC_TEE.todo",
    "233_FAAAAAAH_GRAPHIC_TEE.todo",
    "234_LAVENDER_CHILL_OUT_GRAPHIC_TEE.todo",
    "235_SWEATPANTS_CATEGORY.todo",
    "236_NAVY_WIDE_LEG_SWEATPANTS.todo",
    "237_BLACK_WIDE_LEG_SWEATPANTS.todo",
    "238_LIGHT_GREY_WIDE_LEG_SWEATPANTS.todo",
    "239_OLIVE_WIDE_LEG_SWEATPANTS.todo",
    "230_HEATHER_GREY_WAFFLE_TEE.todo",
    "240_BLACK_ACID_WASH_OVERSIZED_TEE.todo",
    "241_BLACK_HIGH_TOP_SNEAKERS.todo",
    "242_UNREAL_ENGINE_GRAPHIC_TEE.todo",
    "244_OWNED_TEE_AND_JOGGER_QUANTITIES.todo",
    "245_WARDROBE_IN_ROTATION_README.todo",
    "246_SOLID_TEE_COLOURS_AND_COUNTS.todo",
    "247_AUTOMATIC_COLLECTION_PUBLICATION_DATES.todo",
    "248_BLACK_SWORDSMAN_COLLECTION_PAIR.todo",
    "249_BLACK_SWORDSMAN_PIECES_PAIR.todo",
])


def gh(*arguments):
    result = subprocess.run(["gh", *arguments], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    if result.returncode:
        raise RuntimeError(result.stderr.strip())
    return json.loads(result.stdout) if result.stdout.strip() else None


def graphql(query, **variables):
    args = ["api", "graphql", "-f", f"query={query}"]
    for key, value in variables.items():
        args += ["-f", f"{key}={value}"]
    data = gh(*args)
    if data.get("errors"):
        raise RuntimeError(json.dumps(data["errors"]))
    return data["data"]


def fingerprint(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Permit documented remote mutations.")
    parser.add_argument("--only", action="append", choices=FILES, help="Sync only explicitly selected workstreams.")
    arguments = parser.parse_args()
    apply = arguments.apply
    identity = gh("api", "user")
    if identity["login"] != "Zanark":
        raise RuntimeError("Credential account must be Zanark. Global login is not changed.")
    saved = json.loads(STATE.read_text()) if STATE.exists() else {"repository": REPO, "workstreams": {}}
    if saved["repository"] != REPO:
        raise RuntimeError("Tracking state belongs to another repository.")
    info = graphql('query { viewer { id projectsV2(first:100) { nodes { id number title } pageInfo { hasNextPage } } } repository(owner:"Zanark",name:"Valet-de-chambre") { id } }')
    if info["viewer"]["projectsV2"]["pageInfo"]["hasNextPage"]:
        raise RuntimeError("Project inventory exceeds bound; add pagination before proceeding.")
    projects = [p for p in info["viewer"]["projectsV2"]["nodes"] if p["title"] == TITLE]
    if len(projects) > 1:
        raise RuntimeError("Multiple matching Projects; refusing ambiguous ownership.")
    project = projects[0] if projects else None
    if project is None:
        if not apply:
            print("Would create the dedicated private Project and three managed issues.")
            return
        project = graphql("mutation($owner:ID!,$title:String!) { createProjectV2(input:{ownerId:$owner,title:$title}) { projectV2 { id number title } } }",
                          owner=info["viewer"]["id"], title=TITLE)["createProjectV2"]["projectV2"]
    saved["project"] = project
    if apply:
        graphql("mutation($project:ID!,$repo:ID!) { linkProjectV2ToRepository(input:{projectId:$project,repositoryId:$repo}) { repository { id } } }",
                project=project["id"], repo=info["repository"]["id"])
    details = graphql("query($id:ID!) { node(id:$id) { ... on ProjectV2 { fields(first:30) { nodes { ... on ProjectV2SingleSelectField { id name options { id name } } } } items(first:100) { nodes { id content { ... on Issue { id } } } pageInfo { hasNextPage endCursor } } } } }", id=project["id"])["node"]
    page_info = details["items"]["pageInfo"]
    cursors = set()
    while page_info["hasNextPage"]:
        cursor = page_info.get("endCursor")
        if not cursor or cursor in cursors or len(cursors) >= 99:
            raise RuntimeError("Project item pagination did not advance within its100-page bound.")
        cursors.add(cursor)
        page = graphql("query($id:ID!,$cursor:String!) { node(id:$id) { ... on ProjectV2 { items(first:100,after:$cursor) { nodes { id content { ... on Issue { id } } } pageInfo { hasNextPage endCursor } } } } }",
                       id=project["id"], cursor=cursor)["node"]["items"]
        details["items"]["nodes"].extend(page["nodes"])
        page_info = page["pageInfo"]
    status_field = next(f for f in details["fields"]["nodes"] if f.get("name") == "Status")
    options = {o["name"]: o["id"] for o in status_field["options"]}
    required = {"DONE": "Done", "IN_PROGRESS": "In Progress", "NOT_STARTED": "Todo", "PARKED": "Todo"}
    closed_reasons = {"DONE": "completed", "PARKED": "not_planned"}
    if not set(required.values()) <= options.keys():
        raise RuntimeError("Actual Project Status options do not match the adopted mapping.")
    issues = gh("api", "--paginate", f"repos/{REPO}/issues?state=all&per_page=100", "--slurp")
    issues = [i for page in issues for i in page if "pull_request" not in i]
    for filename in arguments.only or FILES:
        path = ROOT / "TODO" / filename
        text = path.read_text(encoding="utf-8")
        title = text.splitlines()[0].removeprefix("# ")
        marker = f"<!-- valet-workstream:{filename} -->"
        legacy_marker = f"<!-- TODO workstream: {path.stem} -->"
        matches = [i for i in issues if {marker, legacy_marker}.intersection((i.get("body") or "").splitlines())]
        if len(matches) > 1:
            raise RuntimeError(f"Duplicate stable marker: {filename}")
        issue = matches[0] if matches else None
        prior = saved["workstreams"].get(filename, {})
        backlink = re.search(r"^GitHub issue: (.+)$", text, re.MULTILINE)
        if backlink and (not issue or backlink.group(1) != issue["html_url"]):
            raise RuntimeError(f"Existing backlink does not identify the matched issue: {filename}")
        if issue and prior.get("bodyHash") and fingerprint(issue.get("body") or "") != prior["bodyHash"]:
            raise RuntimeError(f"Remote body changed outside sync: {filename}")
        status = re.search(r"^Status: (\w+)$", text, re.MULTILINE).group(1)
        if status not in required:
            raise RuntimeError(f"Unmapped status: {status}")
        desired_reason = closed_reasons.get(status)
        desired_state = "closed" if desired_reason else "open"
        if not apply:
            print(f"{filename}: issue {'existing' if issue else 'new'}, {desired_state} ({desired_reason or 'active'}), Project {required[status]}")
            continue
        if not issue:
            issue = gh("api", "--method", "POST", f"repos/{REPO}/issues", "-f", f"title={title}", "-f", f"body={marker}\n{text}")
        url = issue["html_url"]
        backlink = f"GitHub issue: {url}"
        if re.search(r"^GitHub issue: .*$", text, re.MULTILINE):
            text = re.sub(r"^GitHub issue: .*$", backlink, text, flags=re.MULTILINE)
        else:
            text = text.rstrip() + "\n\n" + backlink + "\n"
        path.write_text(text, encoding="utf-8")
        body = f"{marker}\n{text}"
        if issue.get("body") != body or issue["state"] != desired_state or (desired_reason and issue.get("state_reason") != desired_reason):
            args = ["api", "--method", "PATCH", f"repos/{REPO}/issues/{issue['number']}", "-f", f"body={body}", "-f", f"state={desired_state}"]
            if desired_reason:
                args += ["-f", f"state_reason={desired_reason}"]
            issue = gh(*args)
        item = next((i for i in details["items"]["nodes"] if (i.get("content") or {}).get("id") == issue["node_id"]), None)
        if not item:
            item = graphql("mutation($project:ID!,$content:ID!) { addProjectV2ItemById(input:{projectId:$project,contentId:$content}) { item { id } } }",
                           project=project["id"], content=issue["node_id"])["addProjectV2ItemById"]["item"]
        graphql("mutation($project:ID!,$item:ID!,$field:ID!,$option:String!) { updateProjectV2ItemFieldValue(input:{projectId:$project,itemId:$item,fieldId:$field,value:{singleSelectOptionId:$option}}) { projectV2Item { id } } }",
                project=project["id"], item=item["id"], field=status_field["id"], option=options[required[status]])
        verified = gh("api", f"repos/{REPO}/issues/{issue['number']}")
        if verified["body"] != body or verified["state"] != desired_state or (desired_reason and verified.get("state_reason") != desired_reason):
            raise RuntimeError(f"Issue readback mismatch: {filename}")
        saved["workstreams"][filename] = {"issue": url, "number": issue["number"], "itemId": item["id"], "bodyHash": fingerprint(body), "status": required[status]}
        STATE.write_text(json.dumps(saved, indent=2) + "\n", encoding="utf-8")
        print(f"Verified {url}: {desired_state}, Project {required[status]}")
    if apply:
        print(f"Project: https://github.com/users/Zanark/projects/{project['number']}")


if __name__ == "__main__":
    main()

# Real Closet acceptance checklist

The agent completes this private file, one line at a time. Inspect the actual output. A successful build alone proves none of these checks. Replace `[ ]` with `[x]` for verified, `[!]` for failed, or `[-]` for unavailable or inapplicable. Append ` | reason` to each failure or skip. Leave the check text intact.

Leave unfinished checks pending. If evidence is missing, collect it using available tools before reporting a blocker. Note the obstacle for any skip. Never mark an entire batch from a single example.

Compare each original and its paired views at a readable size. Note any intentionally omitted accessories. Then open the local HTML with `#review` for scale and without it for interaction. Compare the body hem, not the cuff, when judging jacket length. If a cropped jacket looks as long as trousers, check its plan type before changing artwork. Flat lays simulate a profile. Watch each selection through opening and settling. Use browser touch emulation when needed. On failure, fix only the affected material or cut, build a fresh file and recheck. After two unsuccessful repairs, report the outstanding issue. Never send images or the page to an external checker.

## Set

- [ ] The count and left-to-right order match the request, with no omissions, substitutions or unintended duplicates.
- [ ] The page opens offline without missing images or rendering errors.

<!-- repeat -->
## Garment {number}

- [ ] Colour, material, cut, closures and visible markings match the source.
- [ ] The neckline or waistband sits on the correct wooden hanger or clips, without a floating or extra hook.
- [ ] Edges, sleeves and hem are intact, without background residue or a baked checkerboard.
- [ ] Both views show the same garment at matching height, with the profile facing inward.
- [ ] In #review, length, shoulder width and volume look plausible beside the other garments.
- [ ] Selecting this piece opens the correct front view and it settles back on the rail without detaching.
<!-- end repeat -->

## Wardrobe

- [ ] Spacing, shadows and hanging angles look natural. Outer layers look plausible beside lighter tops.
- [ ] Pointer movement opens pieces and moving away resets the rack.
- [ ] Touch or simulated touch can browse and tap empty space to reset.
- [ ] Arrow keys browse the focused rack and Escape resets it.
- [ ] The requested or default title displays correctly. Renaming, cancelling and restoring the initial name work. Leave the original name in place.
- [ ] At desktop width the footer stays readable without hovering and neither link is covered.
- [ ] At narrow width the cabinet fits without horizontal scrolling and both footer links remain readable and tappable.
- [ ] Inspect the link targets locally. Jiaran points to https://c.aoao.ai/ and Real Closet to https://github.com/Jiaranbb/real-closet.
- [ ] The HTML includes the license, excludes private file paths and planning notes, and contains only the intended artwork.

## Video

- [ ] The matching MP4 plays, shows the full cabinet, title and watermark, and contains no browser controls or private paths.
- [ ] Playback starts on the whole rail, opens each garment once from left to right with a short pause, then returns to the whole rail.

Run `node scripts/validate.mjs --report "$html"` on the matching HTML file. Exit 0 means every item passed, 1 means pending, failed or invalid, and 2 means incomplete coverage due to skips. Resolve pending checks. Report any failures and skips with reasons. Keep this checklist private and deliver the MP4 and the normal HTML without the review fragment.

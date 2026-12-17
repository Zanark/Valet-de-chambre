# Make the outfit card readable

The owner rejected the Combine cards' text alignment and said they were
difficult to read and understand. Their examples show tiny composition
notes, separately inset AI labels and personal ratings drifting toward
the centre. This is a readability correction, not a change to their scores.
No ratings visible in the supplied screenshots become committed defaults.

## Fix the cascade, not individual numbers

The selector `.style-info strong` matched the heading **and** nested AI/
personal score values. A later high-specificity heading rule consequently
overrode the intended score typography. Direct-child `.style-info>strong`
now scopes the heading; score values have their own explicit body-family
rules. That prevents another badge from accidentally becoming a title.

Names use16px body-family type at1.5 leading; trouser labels14px,
composition notes12px, score labels12px, basis text11px and values20px.
Composition notes use sentence case and distinguish tucked, untucked and
unknown-outer layering. Accessible button names now include the trousers,
so two white variants do not have indistinguishable labels.

Captions and both score labels share the image's left edge. Each assessment
is a two-column grid: label left, value right, explanatory basis underneath.
AI and personal scores remain separate rows, not unpredictably wrapping
side-by-side badges. A stretchable caption keeps footers at the bottom of
equal-height neighbours. The family grid chooses a comfortable minimum210px
card width, falling to one column rather than crushing text. Glass fills,
native scrolling, image aspect ratio and keyboard selection are retained.

## Evidence and limits

The targeted browser regression checks every card in both themes at
1440x1100,390x844,320x568 and844x390: image/caption/label edges, shared value
edges, minimum computed font sizes, actual text overflow and workspace
bounds. These checks complement the wheel/keyboard gallery and existing
material/contrast/fallback cases; numerical alignment alone is not owner
appearance acceptance. At the later19:50 IST checkpoint, build, all35 units
and all57 local Edge cases pass together, including the final Skater fashion
label. One private four-state desktop/phone, light/dark contact was inspected
for typography; desktop lazy images had not settled in that capture, so it
does not establish desktop picture appearance. All174 images decode in the
separate browser case. Public qualification remains pending at this source
checkpoint. Further book/journal PDF review stays deferred.

At the later20:04 IST checkpoint, exact source
`ed03c76fe2da8851805a1c7c7ff5cd32d09af602` passes hosted/Pages
run`50075043693` and all57 independent public Edge cases in one5.0-minute run.
This includes every card's four-viewport/two-theme readability regression
and all174preview decodes. Thirty-seven served resources match the actual
329-file Linux artifact, SHA256
`eb2fdfbb359a5f2c21a89e110674d612df0d5efd444108a5b9b5d9e5062a0164`.
Runtime JS is134003bytes, SHA256
`dfdaaecf65ecc372140c90e1df239647ae98f66d1e51639a47bb95c677985edd`;
CSS is96865bytes, SHA256
`fe055dac38437571aab5a7f66b797e6603cbe05e455a61ce7336ca78841dc045`.
No later image inspection, owner acceptance or renewed PDF review is implied.

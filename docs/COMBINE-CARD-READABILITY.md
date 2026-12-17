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

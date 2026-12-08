# Companion reference artwork

The seven user-provided sprite references guide the bunny, fox, griffin, fairy,
dragon, kirin, and phoenix silhouettes. Their original pixels, backgrounds,
frames, and watermarks are not imported. Editable illustrations live in
`src/rendering/ReferenceCompanionArt.js` and `PrimordialCompanionArt.js`, and feed the existing cached world
sprites, field guide, reveal portraits, and companion panels.

The game keeps its layered illustration style: clear profiles, controlled
shading, readable eyes, and compact silhouettes in a transparent 160px frame.
World companions retain their existing 54–62px scale and movement layers.

Variant names control both material color and markings. Examples include
Moonstone's lunar fur, Rose Quartz and Sakura blossoms, Eclipse's dark pelt and
golden rim, Aurora's pale fur and northern-light ribbons, Storm's lightning
feathers, Copper's warm feathers and green patina, Frost's blue scales and icy
wing membranes, Verdant's leaf scales, the kirin's sea-glass/opal/gold scales,
and the phoenix's dawn/astral/prismatic feathers. Fairies have separate skin,
hair, leaf clothing, and translucent wing materials.

The anatomy refinement gives rabbits rounded cheeks, paired eyes, a small
nose, and a gentle split mouth. Fairy faces use shaped eyelids, brows, irises,
and a softly shaded jaw. Fox legs have curved thighs, hocks, and rounded paws;
kirins have a deer-like barrel, upright neck, branched antlers, scaled pelt,
four articulated legs, cloven hooves, and a flowing silk mane. The seraph has
six feathered wings; the creation phoenix has distinct dark and light halves.
These details follow every existing skin and the shared growth and Shiny layers.

All variant IDs, odds, passive bonuses, growth milestones, Shiny appearances,
and permanent companion saves remain compatible. The other three companion
species retain their existing artwork. Growth ornaments and moving groups are
still composed by the shared renderer; moving groups contain no nested groups.

The manifest in `companion-reference-art-manifest.json` records the source and
palettes. Validation renders all 30 variants at four growth stages in normal
and Shiny form: 240 transparent PNGs checked for dimensions, alpha, nonempty
content, clipping, and legibility against the game's dark and ocean colors.

The achievement expansion adds six Seafaring milestones and four Grand
achievements: 80 Seafaring and 10 Grand in the catalog. Tier collapsing leaves
32 visible Seafaring tracks before hidden discoveries. Existing achievement
IDs and claimed rewards are preserved; newly completed goals wait for an
explicit claim and cannot pay twice.

# Harbor and companion refinement

Claimable achievements have a single section above Grand and Seafaring progress.
Quests sort complete, unclaimed missions first without reordering their saved
records. Both views refresh after claims.

Starter lines have no natural cave encounters. The first two generated dives
stay in open water; later natural caves require a line of at least 120m, start
at least 55m below the surface, and have at least one open-water dive between
appearances. Explicit `/cave` spawning retains starter-line compatibility.

The shop has a centered introduction and illustrated balances, followed by one
upgrade grid. Search, purpose filters, and repeated currency words were removed.
Prices retain accessible currency labels. Future equipment and mastered upgrades
remain available below the current equipment. Artifact portraits no longer carry
sparkle emojis or a text overlay for barnacles.

Ten of the fourteen realm fossil collections now need three or four specimens.
Four collections retain two specimens. The 42 finds have unique IDs, and the
original four fossil IDs per realm retain their old identity. Earned museum
exhibits and previously paid collection rewards remain earned.

Companion IDs, variants, odds, saved names, Shiny identity, and passive bonuses
are unchanged. Species names now include Starborne Kitsune, Starlight Griffin,
Astral Seraph, Primordial Dragon, and Yin-Yang Phoenix of Creation. Editable art
gives the kirin a scaled deer-like barrel, four articulated legs, antlers,
cloven hooves, and a silk mane; fixes kitsune and griffin hind legs; sharpens
the griffin beak; gives the seraph six feathered wings; and divides the phoenix
into dark and light halves. Growth applies four progressively luminous palettes.

Crew panels use the equipped variant's colors in two slowly merging fields.
Reduced motion freezes the fields. The name editor opens only from the pencil
beside the name. Phone layouts stack the portrait and identity and use generous
touch controls. The egg reveal finishes naturally without a skip button.

Captain registration and recovery accept 4–42 entered password characters;
captain names remain 3–20 characters. Firebase receives a versioned credential
and continues to store its salted password hash. Existing native and legacy
accounts keep their credential versions. The `/account-action.html` handler
validates Firebase recovery codes, checks confirmation, and submits a reset to
the rate-limited captain service. Recovery uses Firebase's built-in email link:
the recipient confirms the attached email, Firebase consumes its one-time code,
and the service applies the new hashed credential and version to that same UID.
This uses the existing email templates because Firebase rejects custom template
URLs for this project. Run `npm run configure:recovery` with an authorized
Firebase CLI account to enable email links alongside password login. Older
native password-reset codes remain supported. Other email actions continue
through Firebase's established handler. New passwords are never stored
in game saves, name mappings, or local account records.

Validation: unit and backend suites; real Auth/Firestore emulator registration,
username/email login, recovery/reset and replay rejection; phone touch claims,
shop and casting at 320px, 390px and landscape; the six-size HUD sweep; all 240
companion growth/Shiny rasters; and seven themed casino pavilions.

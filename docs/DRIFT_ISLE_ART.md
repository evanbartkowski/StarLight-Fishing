# Drift Isle tables and HUD art

Original code-authored SVG and Canvas artwork uses rounded shapes, navy ink, seafoam felt, rose roulette pockets, warm cream cards and small pearl details. HUD illustrations display at 15–20 pixels; the wheel scales from about 230 to 350 pixels and the playing cards are 70 by 102 pixels. No image downloads or third-party art licenses are needed.

The wheel follows the European 37-pocket order. Four selectable bets return twice the wager on a win; the house's zero pocket loses each bet. The pointer, pearl and resulting pocket use the same landing calculation. Animation uses two temporary browser transforms with a short reduced-motion alternative. Card deals and dealer reveals use bounded timed steps, cleared when the modal closes.

Chip, card, wheel, landing, win, push and loss sounds are original synthesized cues. They share the existing SFX volume and mute settings, use at most 28 short-lived voices, disconnect after playing, and stop when the casino closes. No extra audio files are loaded.

Roulette commits an immutable wager and financial result before the animation. Blackjack preserves its original deck and stake until settlement. Closing or reloading stands the original unfinished hand; completed rounds cannot pay out again. Failed gem debits are never bypassed.

Validation includes native desktop and phone screenshots, every wheel pocket, gold/gem wagers, visible spins and card reveals, close/reload recovery, HUD illustrations in all weather and time states, and rendered audio samples for volume, mute and peak checks.

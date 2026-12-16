# 0009. Keyboard layouts as data over one ANSI keyboard

## Status

Accepted

## Date

2026-12-16

## Context

The app only knew US-International, so people with a Latin American or Spain keyboard could not
follow its hints. Loren asked for those two and plain US, keeping US-International as the default.

## Decision

Each layout (`lib/layouts.ts`) is data: the base and shifted chars of the keys that differ from US,
its dead keys (´ ¨), the marks that are dead keys (typed alone: the key, then space) and its AltGr letters. `lib/keymap.ts` builds the labels and chords of every
layout from the same ANSI rows, fingers and widths. The on-screen keyboard keeps the ANSI shape for
all four (no ISO extra key or tall Enter). Lessons keep their physical keys: a lesson written with US
chars shows the same keys with the layout's chars (";" is "ñ"). Every text goes through
`fitText(text, layout)`, so plain US loses accents and ñ, and ¿ ¡ stay only on Latin American and
Spain (US-International drops them, as before). Chrome's `navigator.keyboard.getLayoutMap()` guesses
Latin American or Spain only until a keyboard is saved; US and US-International look the same there.

## Alternatives considered

- **ISO shape for Latin American and Spain**: closer to the real keyboards, but it needs another
  drawing with the extra key and the two-row Enter. Loren preferred the current shape.
- **Same lesson chars on every layout**: simpler, but ";" sits in a different place on Spanish
  keyboards, so the home-row lessons would stop being home-row lessons.
- **Detect on every visit**: overrides a manual choice; Loren chose detection only the first time.

## Consequences

A new layout is one entry in `LAYOUTS`. Chars that only exist on a layout's ISO extra key (< > on
Spanish keyboards) cannot be typed, so `fitText` drops them. A pasted text is stored normalized but
not fitted, so switching keyboards keeps what the new one can type.

# 0005. Testing

## Status

Accepted

## Date

2026-12-15

## Context

Decided in the project-init interview for MecanografiaGame.

## Decision

Vitest unit tests for the typing engine, lessons, word generator and keymap; manual browser check for UI. The logic that can break silently is pure and cheap to test.

## Alternatives considered

- Playwright e2e: more setup than a one-screen game needs now

## Consequences

<!-- Fill in: what gets easier or harder, and what to revisit. -->

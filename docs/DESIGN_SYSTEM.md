# Rasad Design System

## Visual direction

Rasad uses a “modern Pakistani trading ledger” visual language: warm paper surfaces, deep ink navy, and a sharp citrus accent inspired by fresh produce. It is intentionally distinct from conventional grocery marketplaces, using asymmetric editorial layouts, indexed section labels, ruled surfaces, and compact operational cards. Typography pairs the warm editorial character of Newsreader with the clarity of Manrope. Components use an 8-point spacing system, crisp but varied corner radii, modest elevation, and stable 44dp minimum touch targets. Motion is direct and restrained: a fast cart acknowledgement, tactile steppers, and short bottom-sheet transitions. In Urdu mode, layout direction will be mirrored through i18n and theme-aware primitives.

## Color philosophy

The palette separates marketplace warmth from operational trust. Paper neutrals provide comfortable surfaces, navy carries hierarchy and location context, citrus is reserved for decisive actions and emphasis, and semantic green, amber, red, and blue communicate status without relying on color alone.

## Tokens

- 8-point spacing: 2, 4, 8, 12, 16, 20, 24, 32, 40, 48
- Radii: small 8, medium 12, large 18, sheet 24, pill 999
- Typography: Newsreader display; Manrope UI and numeric text
- Elevation: 0 for flat list surfaces, 2–4 for cards, 8–12 for sheets and overlays
- Breakpoints: compact 360, regular 600, tablet 768, wide 1024

## Components

Primitives are theme-aware and expose variants, sizes, loading, disabled, error, and accessibility props. Core components: Text, Button, Input, Card, Badge, Divider, Sheet, Skeleton, IconButton, and QuantityStepper.

## Responsive rules

Use flex and percentage widths. Grid column count is derived from available width; no screen or card has a fixed phone width. Respect safe areas and keyboard state. Tablet layouts may use split views or navigation rails, but preserve the same hierarchy and component vocabulary.

# Design system

## Grid and scale
- Drawn at 1375px wide. Hero columns 182 : 449 : 744. Two-column blocks 628 : 747.
- One unit `--u` = 1/1375 of the page width. All sizes are `N × --u`, so the page scales as a whole (min 0.75px per unit; 1px under 860px, where grids stack).
- Section padding: 112–120u top/bottom, 127u sides (182u when aligned to the hero text).

## Colour
| Token | Hex | Use |
|---|---|---|
| `--ink` | #2a2a2a | Body text |
| `--mist` | #eff3f3 | Text on teal, light section background |
| `--mint` | #edf9f5 | Hero panel, opening-hours and venue strip |
| `--teal-deep` | #184c59 | Image wells, large numbers |
| `--teal-label` | #2e6b70 | Small labels |
| `--accent` | #48abb0 | Heading full stops, harpoon icons, focus rings |
| `--line` | #cfe2dd | Rules |

Gradients: `--grad-deep` (165°, #7aa39b → #447376 → #1f525e) for the teal blocks; `--grad-ticket` (165°, #37636a → #2e5d66 → #1f525e) for the highlighted ticket, darker so its small text stays readable; `--grad-footer` (180°, #3d6b6f → #1f525e → #103844) for the footer, fading darker downwards; `--grad-button` (90°, #7fa89d → #174c59) for buttons.

## Type
Gelasio (Georgia fallback). Headings 36u/40u bold; hero title 40u/40u; facts 54u/60u; card titles 22–26u; body 17u/24.4u; labels 14u/20u with 1u letter spacing.

## Components
- **Button:** 54u tall, 12u radius, `--grad-button`, white bold 17u. Within 120px of the pointer it starts to react: a faint underwater light and a slight displacement (40% of the hover strength at the edge). On hover or keyboard focus it grows (8%, full-width 4%), casts a soft blurred shadow and fills with the underwater light over `--grad-deep`, like the teal blocks; on hover the label leans towards the pointer while the background slips the other way, and the whole face turns up to 8° (full-width 4°) in 3D to face the pointer.
- **Harpoon link:** bold text + 32×14u teal harpoon SVG; the harpoon nudges right on hover.
- **Room card:** white, 4:3 painting on top, label / title / text below; lifts and zooms on hover.
- **Ticket card:** white, square corners, each with a harpoon “Buy” link; the whole card is clickable and opens the demo popup. Standard, on the left, is always highlighted with `--grad-ticket`, light text and underwater light; cards can’t be selected. On hover every card rises 8u over a soft teal shadow and turns up to 3° to face the pointer; the highlighted one also brightens slightly.
- **Hero menu:** vertical labels. With the pointer over the menu every label turns 45° around its centre; the hovered one goes to 75°, turns `--accent` and gets a thin line beside it. On phones it is a plain row with an underline on hover.
- **Email field:** 54u tall, 12u radius, thin pale teal border; 2px `--teal-deep` stroke when selected.
- **Footer:** `--grad-footer` with the same underwater light as the teal panels. Title and links on top; painting credit on the left below, concept note to its right under the links. One column on phones.
- **Demo popup:** white, square corners, 720u wide with 136u top, 160u side and 104u bottom padding (48/40/32px on phones), over a teal veil; text aligned left, sitting slightly below the middle. Turns to face the pointer anywhere in the window, up to 2° at the window edges. Closes with its button, Escape or a click beside it. It rises from the bottom leaning back, lands flat, and drops back the same way when closed.

- **Keyboard focus:** a 2px ring in `--focus`, dark teal on light backgrounds and `--mist` on teal. On ticket cards it goes around the whole card. A “Skip to content” button appears at the top left on the first Tab.

## Motion
Slow and tidal: long soft easing, no bounce. Hero elements land from above on load; sections rise in as they enter; panels land flat mid-screen and lift as they leave; teal blocks carry moving underwater light, with a faint rippling water surface along the top edge of the panels and footer. All motion is off under reduced-motion.

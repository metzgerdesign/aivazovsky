# Aivazovsky. Rollin’ in the deep — exhibition landing page

Static, single-page site for a (mock) exhibition of Ivan Aivazovsky’s marine paintings at The Harbour Gallery, Bristol. No framework, no build step: plain HTML, CSS and ES modules.

## Commands
- `npm run dev` — serve the site locally at http://localhost:3000 (ES modules need a server; opening the file directly will not run the JS).
- No tests or linters yet. Before finishing a change, open the page and scroll through it at desktop width and at ~390px wide.

## Structure
- `index.html` — all markup, one `<section>` per block: hero, `#what-we-do`, facts, `#rooms`, `#gallery` (“Up close”), `#events`, `#tickets`, `#about` (Plan your visit), footer.
- `css/tokens.css` — colours, gradients, font stack, and the scale unit `--u`. Start here for any colour or type change.
- `css/base.css` — page basics, grid layouts, ticket card states, phone layout (≤860px).
- `css/underwater.css` — light rays, caustics and particles over the teal gradient blocks and the footer.
- `css/button.css` — the CTA button (`.btn`): look, hover growth, underwater light and pointer displacement.
- `css/motion.css` — hero entrance, scroll reveals, hover details.
- `js/motion.js` — scroll-linked effects (parallax, painting drift, panel lift/tilt, smooth wheel scroll).
- `js/water.js` — the rippling water surface along the top edge of the teal panels and footer (WebGL, `.uw-surf`); `SPEED` and `STRENGTH` at the top.
- `js/main.js` — entry point: pointer response of buttons, ticket cards and the demo popup, demo notice (`[data-demo]` links open `#demo-dialog`; a click beside it closes it), demo newsletter form, starts the motion.
- `.github/workflows/pages.yml` — publishes the site files to GitHub Pages on push to `main`. New top-level pages or folders must be added to its copy step.
- `assets/images/` — paintings and logo.
- `assets/fonts/` — Gelasio, served by the site itself: one variable file with Latin letters only. Other scripts or italics need more files.
- `design/` — original concept mockups and the canvas prototypes the site was exported from. Reference only; not served.
- `docs/design-system.md` — the visual rules in prose.
- `docs/image-credits.md` — which painting fills each image file, its source scan and export sizes. Update it when swapping images.

## How the layout works
- The design is drawn on a 1375px-wide grid and scales with the viewport. Sizes are written as `calc(N * var(--u))` where N is the size in px at 1375 wide. Keep using that form for new sizes. `--u` never drops below 0.75px, and becomes 1px under 860px.
- Most styling is still inline `style=""` (exported from the prototype). When you touch a block, prefer moving its repeated inline styles into classes in `base.css` using tokens, rather than adding more inline styles.
- Section side padding is `127u` (or `182u` for blocks aligned to the hero text). Headings are 36u/40u bold, body 17u/24.4u. Every heading ends with a full stop in `--accent`.

## Motion rules
- Motion attributes in markup: `.rv` (+`.st2`/`.st3` stagger) reveal; `data-px` parallax speed; `data-anchor="top"` for hero layers; `img[data-pin]` drift inside a clipping frame; `data-tilt` panel lift with yaw.
- Every animation must respect `prefers-reduced-motion`: CSS goes inside the `no-preference` media block, JS stops via `LandingMotion.stopPx()`.
- Elements must look finished without JS or animation; animations only describe the start state (`from`/`0%`) and never leave a fill that overrides hover styles.
- The user has iterated a lot on motion feel. Don’t add new motion or change speeds unless asked; when asked, change one thing at a time.

## Gotchas
- `overflow-x: clip` on `#top` and `overflow-x: hidden` on `body` stop lifted panels from causing sideways scroll. Keep them.
- Parallax uses the `translate`/`rotate`/`scale` properties, not `transform`, so it composes with CSS animations. Don’t switch them to `transform`.
- This is a portfolio concept: venue, dates, prices and events are fictional and the site says so. Nothing may look like a real sale or sign-up. Ask before inventing more content.
- GitHub Pages lets browsers cache files for 10 minutes. When you change the logo or favicon under the same name, raise its `?v=` number in `index.html`.
- The paintings are public domain scans from Wikimedia Commons, one per slot. Attributions are unverified; see `docs/image-credits.md` before captioning them.

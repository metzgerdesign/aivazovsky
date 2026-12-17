# Aivazovsky. Rollin’ in the deep

Landing page for an exhibition of Ivan Aivazovsky’s marine paintings: calm bays, storms and moonlight, with underwater light effects and floating, parallax panels.

## Run locally
```bash
npm install
npm run dev
```
Then open http://localhost:3000. Any static server works (`python -m http.server` too); opening `index.html` straight from disk won’t run the scripts.

## About
A portfolio concept. The exhibition, venue, dates, prices and events are fictional; the paintings are real and in the public domain. Ticket and booking links open a notice, and the newsletter form sends nothing.

## Deploy
GitHub Pages, through `.github/workflows/pages.yml`: every push to `main` publishes `index.html`, `css/`, `js/` and `assets/` only. In the repository, Settings → Pages → Source must be **GitHub Actions**.

The canonical and Open Graph URLs in `index.html` assume https://metzgerdesign.github.io/aivazovsky/. Change them if the address changes.

## Next
- [ ] Replace images with high-resolution scans of the paintings, one per slot, and a vector or high-res logo (`assets/images/`).
- [ ] Check contrast of light text on the top of the selected ticket card (currently about 2.9:1).
- [ ] Polish the phone layout, keyboard use and loading speed.
- [ ] Move inline styles into classes.
- [ ] New pages: rooms, painting detail, biography.

## Project layout
See `CLAUDE.md` for the full map and conventions.

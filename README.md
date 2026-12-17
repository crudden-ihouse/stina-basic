# Cristina Rudden · A Year at I-House

[View the story](https://crudden-ihouse.github.io/stina-basic/)

This personal tribute follows Cristina’s 2026 work at International House Berkeley. The figures near the end cover the Event Services team’s 2025–26 reporting year.

## Edit the site

- Edit the Gala story, milestone dates, sources and totals in `src/pages/index.astro`. The contract count also sets the number of lights in the finale.
- Edit the paired San Francisco and Berkeley stories in `src/connections.ts`. The four stars around Cristina’s portrait and the tabs in [Across the Bay](https://crudden-ihouse.github.io/stina-basic/#before-berkeley) share those labels.
- Change the page layout in `src/styles.css`. The individual scenes and line drawings live in `src/components/`.
- The timeline and motion controls are in `src/motion.ts`. The constellations and the three light formations are in `src/sky.ts` and `src/lights.ts`. The page respects the reader’s reduced-motion preference.

## Preview and publish

Use Node.js 24. Run `npm ci` once, then `npm run dev` to preview changes. Run `npm run build` to produce a static site in `dist/`.

Pushing to `main` starts the [GitHub Pages workflow](https://github.com/crudden-ihouse/stina-basic/actions). Astro reads the repository name from GitHub Actions to configure the public URL. Only commit files meant to be publicly visible.

## Images

The [official I-House profile](https://ihouse.berkeley.edu/node/335) provided Cristina’s portrait. The three AI illustrations depict the [I-House exterior](https://ihouse.berkeley.edu/sites/default/files/264-web-or-mls-slavablazerphotography_264.jpg) at dusk, a Gala dinner place setting and the San Francisco skyline from the Bay. The page footer links to the public sources.

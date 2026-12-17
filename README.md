# Cristina Rudden · A Year at I-House

[View the story](https://crudden-ihouse.github.io/stina-basic/)

This personal tribute follows Cristina’s 2026 work at International House Berkeley. The figures near the end cover the Event Services team’s 2025–26 reporting year.

## Edit the site

- Change the story, milestone dates, sources and totals in `src/pages/index.astro`. Each total appears in both the text and its `data-count` attribute so it also works without JavaScript.
- Change the page layout in `src/styles.css`. The stars and portrait frame live in `src/components/`.
- Animation controls and the timeline are in `src/motion.ts`. The page respects the reader’s reduced-motion preference.

## Preview and publish

Use Node.js 24. Run `npm ci` once, then `npm run dev` to preview changes. Run `npm run build` to produce a static site in `dist/`.

Pushing to `main` starts the [GitHub Pages workflow](https://github.com/crudden-ihouse/stina-basic/actions). Astro reads the repository name from GitHub Actions to configure the public URL. Only commit files meant to be publicly visible.

## Images

The [official I-House profile](https://ihouse.berkeley.edu/node/335) provided Cristina’s portrait. The two original AI illustrations interpret the [I-House exterior](https://ihouse.berkeley.edu/sites/default/files/264-web-or-mls-slavablazerphotography_264.jpg) at dusk and a Gala dinner place setting. The page footer links to the public sources.

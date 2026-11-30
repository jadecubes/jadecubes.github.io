# jadecubes.github.io

Source for <https://jadecubes.github.io>, built with [Astro](https://astro.build).

- Posts live in `src/content/blog/` as Markdown. Images go in `src/assets/`.
- The site is in English, Traditional Chinese (`/zh-tw/`) and Simplified Chinese (`/zh-cn/`). A post's translation is a file with the same name in `src/content/blog/zh-tw/` or `src/content/blog/zh-cn/`. A post with no translation is left out of that language's lists.
- Interface text is in `src/i18n/ui.ts` and the About page's text in `src/i18n/about.ts`. To add a language, add it to `src/i18n/locales.ts`, both of those files and the sitemap settings in `astro.config.mjs`.
- A fenced `mermaid` code block in a post is rendered as a diagram.
- `pnpm dev` starts a local preview. `pnpm build` writes the site to `dist/`.
- Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

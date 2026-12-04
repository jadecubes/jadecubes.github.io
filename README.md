# jadecubes.github.io

Source for <https://jadecubes.github.io>, built with [Astro](https://astro.build).

- Posts live in `src/content/blog/` as Markdown. Images go in `src/assets/`.
- The site is in English, Traditional Chinese (`/zh-tw/`) and Simplified Chinese (`/zh-cn/`). A post's translation is a file with the same name in `src/content/blog/zh-tw/` or `src/content/blog/zh-cn/`. A post with no translation is left out of that language's lists.
- Interface text is in `src/i18n/ui.ts` and the About page's text in `src/i18n/about.ts`. To add a language, add it to `src/i18n/locales.ts`, both of those files and the sitemap settings in `astro.config.mjs`.
- A fenced `mermaid` code block in a post is rendered as a diagram.
- A post written as `.mdx` can include components. The interactive diagrams in the series "How Node.js Runs Your Code" are in `src/components/node/`, with their text in all three languages in `strings.ts`.
- Posts with the same `series.id` in their frontmatter form a series: each one lists every part, in `series.part` order, and links to the next. The post lists show a series as one entry that links to `/series/<id>/`; its text is `series.summary`, written on part 1.
- `pnpm dev` starts a local preview. `pnpm build` writes the site to `dist/`.
- Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

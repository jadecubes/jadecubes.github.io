# jadecubes.github.io

Source for <https://jadecubes.github.io>, built with [Astro](https://astro.build).

- Posts live in `src/content/blog/` as Markdown. Images go in `src/assets/`.
- A fenced `mermaid` code block in a post is rendered as a diagram.
- `pnpm dev` starts a local preview. `pnpm build` writes the site to `dist/`.
- Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

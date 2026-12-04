import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { LEVELS } from './i18n/ui';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			// Shown in link previews when the post is shared. Not displayed on the page.
			socialImage: z.optional(image()),
			// Posts with the same series id are listed together, in part order, on each of their pages and on the
			// series page /series/<id>/. The post lists show the series as one entry, with the summary, which is
			// written on one part, normally part 1.
			series: z.optional(
				z.object({
					id: z.string().regex(/^[a-z0-9-]+$/),
					title: z.string(),
					part: z.number().int().positive(),
					summary: z.optional(z.string()),
				}),
			),
			// For tutorials: how hard the post is, and what the reader should know first. Shown under the title.
			level: z.optional(z.enum(LEVELS)),
			prerequisites: z.optional(z.array(z.string()).nonempty()),
		}),
});

export const collections = { blog };

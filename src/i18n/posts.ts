import { getCollection } from 'astro:content';
import { type Locale, localizePath, splitPostId } from './locales';

/** Posts written in one locale, newest first, each with its locale-free slug. Parts of a series published on the same day are listed in reading order. */
export async function getPosts(locale: Locale) {
	const posts = await getCollection('blog');
	return posts
		.map((post) => ({ post, ...splitPostId(post.id) }))
		.filter((entry) => entry.locale === locale)
		.sort(
			(a, b) =>
				b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf() ||
				(a.post.data.series?.part ?? 0) - (b.post.data.series?.part ?? 0),
		);
}

/** Where a post is read. */
export const postPath = (slug: string, locale: Locale) => localizePath(`/blog/${slug}/`, locale);

/** The page that lists every part of a series. */
export const seriesPath = (id: string, locale: Locale) => localizePath(`/series/${id}/`, locale);

/** One series in one locale: its parts in reading order, with the title and summary from the part that has a summary, or else the title from the first part. */
export async function getSeries(locale: Locale, id: string) {
	const parts = (await getPosts(locale))
		.filter(({ post }) => post.data.series?.id === id)
		.sort((a, b) => a.post.data.series!.part - b.post.data.series!.part);
	const lead = (parts.find(({ post }) => post.data.series!.summary) ?? parts[0])?.post.data;
	return { parts, title: lead?.series!.title ?? '', summary: lead?.series!.summary };
}

/**
 * What a list of posts shows, newest first: each post, except that a series is one entry, placed at its
 * newest part and linking to the page that lists its parts. `parts` is set only for a series.
 */
export async function getListEntries(locale: Locale) {
	const entries: { title: string; description: string; pubDate: Date; href: string; parts?: number }[] = [];
	const seen = new Set<string>();
	for (const { post, slug } of await getPosts(locale)) {
		const { title, description, pubDate, series } = post.data;
		if (!series) {
			entries.push({ title, description, pubDate, href: postPath(slug, locale) });
		} else if (!seen.has(series.id)) {
			seen.add(series.id);
			const whole = await getSeries(locale, series.id);
			entries.push({ title: whole.title, description: whole.summary ?? whole.parts[0].post.data.description, pubDate, href: seriesPath(series.id, locale), parts: whole.parts.length });
		}
	}
	return entries;
}

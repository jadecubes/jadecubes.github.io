import { getCollection } from 'astro:content';
import { type Locale, splitPostId } from './locales';

/** Posts written in one locale, newest first, each with its locale-free slug. */
export async function getPosts(locale: Locale) {
	const posts = await getCollection('blog');
	return posts
		.map((post) => ({ post, ...splitPostId(post.id) }))
		.filter((entry) => entry.locale === locale)
		.sort((a, b) => b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf());
}

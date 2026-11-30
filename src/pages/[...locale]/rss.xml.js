import rss from '@astrojs/rss';
import { SITE_TITLE } from '../../consts';
import { LOCALES, localeFromParam, localeParam, localizePath } from '../../i18n/locales';
import { getPosts } from '../../i18n/posts';
import { UI } from '../../i18n/ui';

export function getStaticPaths() {
	return LOCALES.map((locale) => ({ params: { locale: localeParam(locale) } }));
}

export async function GET(context) {
	const locale = localeFromParam(context.params.locale);
	const posts = await getPosts(locale);
	return rss({
		title: SITE_TITLE,
		description: UI[locale].siteDescription,
		site: context.site,
		items: posts.map(({ post, slug }) => ({
			...post.data,
			link: localizePath(`/blog/${slug}/`, locale),
		})),
	});
}

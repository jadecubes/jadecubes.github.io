export const LOCALES = ['en', 'zh-tw', 'zh-cn'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

interface LocaleInfo {
	/** The language's own name, shown in the language switcher. */
	label: string;
	/** Value for the `lang` attribute and `hreflang`. */
	htmlLang: string;
	/** Locale passed to `toLocaleDateString`. */
	dateLocale: string;
	ogLocale: string;
}

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
	en: { label: 'English', htmlLang: 'en', dateLocale: 'en-US', ogLocale: 'en_US' },
	'zh-tw': { label: '繁體中文', htmlLang: 'zh-Hant', dateLocale: 'zh-TW', ogLocale: 'zh_TW' },
	'zh-cn': { label: '简体中文', htmlLang: 'zh-Hans', dateLocale: 'zh-CN', ogLocale: 'zh_CN' },
};

const isLocale = (value: string | undefined): value is Locale =>
	LOCALES.includes(value as Locale);

/** The locale a URL path belongs to. Paths without a locale prefix are English. */
export function getLocale(pathname: string): Locale {
	const first = pathname.split('/')[1];
	return isLocale(first) && first !== DEFAULT_LOCALE ? first : DEFAULT_LOCALE;
}

/** The path with its locale prefix removed, e.g. `/zh-tw/blog/` becomes `/blog/`. */
export function stripLocale(pathname: string): string {
	const locale = getLocale(pathname);
	if (locale === DEFAULT_LOCALE) return pathname;
	return pathname.slice(locale.length + 1) || '/';
}

/** Prefix an English path with a locale, e.g. `/blog/` becomes `/zh-tw/blog/`. */
export function localizePath(path: string, locale: Locale): string {
	if (locale === DEFAULT_LOCALE) return path;
	return `/${locale}${path === '/' ? '/' : path}`;
}

/** Value for a `[...locale]` route parameter: English pages have no prefix. */
export const localeParam = (locale: Locale) => (locale === DEFAULT_LOCALE ? undefined : locale);

/** Read back a `[...locale]` route parameter. */
export const localeFromParam = (param: string | undefined): Locale =>
	isLocale(param) ? param : DEFAULT_LOCALE;

/**
 * English posts sit directly in `src/content/blog/`; translations sit in a folder
 * named after their locale, so their id is `<locale>/<slug>`.
 */
export function splitPostId(id: string): { locale: Locale; slug: string } {
	const [first, ...rest] = id.split('/');
	if (rest.length > 0 && isLocale(first)) return { locale: first, slug: rest.join('/') };
	return { locale: DEFAULT_LOCALE, slug: id };
}

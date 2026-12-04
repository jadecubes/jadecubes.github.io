import type { Locale } from './locales';

/** A tutorial's difficulty; the content schema accepts exactly these. */
export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

interface UiText {
	siteDescription: string;
	navHome: string;
	navBlog: string;
	navAbout: string;
	themeToggle: string;
	language: string;
	homeGreeting: string;
	homeIntro: string;
	homeMoreAboutMe: string;
	latestPosts: string;
	allPosts: string;
	blogHeading: string;
	readArticle: string;
	readArticleLabel: (title: string) => string;
	noPosts: string;
	lastUpdatedOn: string;
	/** Above a post that is part of a series, e.g. "Part 2 of 5 in the series How Node.js Runs Your Code". */
	seriesIntro: (part: number, total: number, title: string) => string;
	/** Before the link to the next part, at the end of a post. */
	nextPart: string;
	/** A series in a list of posts: what it is, and the link to its page. */
	seriesCount: (total: number) => string;
	viewSeries: string;
	viewSeriesLabel: (title: string) => string;
	/** Labels for a tutorial's difficulty and what to know first, under its title. */
	levelLabel: string;
	levels: Record<(typeof LEVELS)[number], string>;
	prerequisitesLabel: string;
	listSeparator: string;
	footerRights: string;
}

export const UI: Record<Locale, UiText> = {
	en: {
		siteDescription: 'Notes on frontend engineering and web security.',
		navHome: 'Home',
		navBlog: 'Blog',
		navAbout: 'About',
		themeToggle: 'Switch between dark and light theme',
		language: 'Language',
		homeGreeting: 'Hi, I’m Yufang.',
		homeIntro:
			'I’m a senior software application developer with a background in embedded systems. Here I write up things I built or measured, and what I learned from debugging.',
		homeMoreAboutMe: 'More about me',
		latestPosts: 'Latest posts',
		allPosts: 'All posts →',
		blogHeading: 'Blog',
		readArticle: 'Read the article →',
		readArticleLabel: (title) => `Read ${title}`,
		noPosts: 'No posts yet.',
		lastUpdatedOn: 'Last updated on',
		seriesIntro: (part, total, title) => `Part ${part} of ${total} in the series “${title}”:`,
		nextPart: 'Next part: ',
		seriesCount: (total) => `Series of ${total} ${total === 1 ? 'article' : 'articles'}`,
		viewSeries: 'See all parts →',
		viewSeriesLabel: (title) => `See all parts of ${title}`,
		levelLabel: 'Level: ',
		levels: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
		prerequisitesLabel: 'Know first: ',
		listSeparator: ', ',
		footerRights: 'All rights reserved.',
	},
	'zh-tw': {
		siteDescription: '前端工程與網頁安全的筆記。',
		navHome: '首頁',
		navBlog: '文章',
		navAbout: '關於',
		themeToggle: '切換深色與淺色主題',
		language: '語言',
		homeGreeting: '嗨，我是 Yufang。',
		homeIntro:
			'我是資深應用軟體開發工程師，有嵌入式系統背景。這裡記錄我做過、量測過的東西，以及從除錯中學到的事。',
		homeMoreAboutMe: '進一步認識我',
		latestPosts: '最新文章',
		allPosts: '所有文章 →',
		blogHeading: '文章',
		readArticle: '閱讀全文 →',
		readArticleLabel: (title) => `閱讀〈${title}〉`,
		noPosts: '目前還沒有文章。',
		lastUpdatedOn: '最後更新於',
		seriesIntro: (part, total, title) => `這是系列「${title}」${total} 篇中的第 ${part} 篇：`,
		nextPart: '下一篇：',
		seriesCount: (total) => `系列，共 ${total} 篇`,
		viewSeries: '查看各篇 →',
		viewSeriesLabel: (title) => `查看「${title}」的各篇`,
		levelLabel: '難度：',
		levels: { beginner: '入門', intermediate: '中級', advanced: '進階' },
		prerequisitesLabel: '需要先懂：',
		listSeparator: '、',
		footerRights: '版權所有。',
	},
	'zh-cn': {
		siteDescription: '前端工程与 Web 安全的笔记。',
		navHome: '首页',
		navBlog: '文章',
		navAbout: '关于',
		themeToggle: '切换深色与浅色主题',
		language: '语言',
		homeGreeting: '嗨，我是 Yufang。',
		homeIntro:
			'我是资深应用软件开发工程师，有嵌入式系统背景。这里记录我做过、测量过的东西，以及从调试中学到的东西。',
		homeMoreAboutMe: '进一步了解我',
		latestPosts: '最新文章',
		allPosts: '所有文章 →',
		blogHeading: '文章',
		readArticle: '阅读全文 →',
		readArticleLabel: (title) => `阅读《${title}》`,
		noPosts: '目前还没有文章。',
		lastUpdatedOn: '最后更新于',
		seriesIntro: (part, total, title) => `这是系列“${title}”${total} 篇中的第 ${part} 篇：`,
		nextPart: '下一篇：',
		seriesCount: (total) => `系列，共 ${total} 篇`,
		viewSeries: '查看各篇 →',
		viewSeriesLabel: (title) => `查看“${title}”的各篇`,
		levelLabel: '难度：',
		levels: { beginner: '入门', intermediate: '中级', advanced: '进阶' },
		prerequisitesLabel: '需要先懂：',
		listSeparator: '、',
		footerRights: '版权所有。',
	},
};

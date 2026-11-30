import type { Locale } from './locales';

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
		footerRights: '版权所有。',
	},
};

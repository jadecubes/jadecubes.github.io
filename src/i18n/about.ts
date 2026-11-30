import type { Locale } from './locales';

interface Job {
	title: string;
	company: string;
	url?: string;
	dates: string;
	summary: string;
	points: string[];
}

interface AboutContent {
	pageTitle: string;
	description: string;
	intro: string[];
	headings: {
		experience: string;
		skills: string;
		projects: string;
		writing: string;
		education: string;
		elsewhere: string;
	};
	/** Joins a job title and its company: ", " in English, a full-width comma in Chinese. */
	titleSeparator: string;
	/** Follows a label: ":" in English, a full-width colon in Chinese. */
	labelSeparator: string;
	jobs: Job[];
	skills: [area: string, items: string][];
	/** Each project is HTML, because the sentences contain links. */
	projects: string[];
	education: [school: string, degree: string][];
}

const ANALYTICS = '<a href="https://github.com/jadecubes/analytics">@jadecubes/analytics</a>';
const NPM = '<a href="https://www.npmjs.com/package/@jadecubes/analytics">npm</a>';
const STATE_SYNC =
	'<a href="https://github.com/jadecubes/multi-party-state-sync">multi-party-state-sync</a>';

const en: AboutContent = {
	pageTitle: 'About',
	description:
		'Yufang Juan is a senior software application developer with a background in embedded systems and the WebKit browser engine.',
	intro: [
		'I’m a senior software application developer with more than 15 years in software engineering, including more than 6 years building web platforms with React.',
		'I focus on complex back-office platforms: configuration-heavy interfaces, code modernization, and turning complicated specs into clear domain models. My background is in embedded systems and the WebKit browser engine, with hands-on performance work on resource-constrained hardware.',
	],
	headings: {
		experience: 'Experience',
		skills: 'Skills',
		projects: 'Projects',
		writing: 'Writing',
		education: 'Education',
		elsewhere: 'Elsewhere',
	},
	titleSeparator: ', ',
	labelSeparator: ':',
	jobs: [
		{
			title: 'Senior Front-End Engineer',
			company: 'Shepherdtech Group',
			dates: 'Apr 2023 – present',
			summary:
				'I lead front-end development of the settings modules in an enterprise e-commerce back office used by a pet-food operations team. The project lives in an Nx/pnpm monorepo of 22 apps.',
			points: [
				'Own 20 of the platform’s 38 settings modules, covering orders, shipping and returns, payments and logistics, from feasibility through release.',
				'Planned and led a six-month modernization, sprint by sprint: JavaScript to TypeScript, scattered fetch calls to SWR, and scattered validation to Zod schemas. Each module was upgraded when a new feature touched it, with no big-bang rewrite.',
				'Set up an AI-assisted workflow of project memory, reusable skills and MCP tool integrations, so that AI agents follow team conventions, draft Vitest unit tests for human review, and speed up code review.',
				'Redesigned the team’s Datadog dashboards and used them to run a continuous performance loop: watch production data, optimize the code, then improve the dashboards to find the next problem.',
				'Turned complex product specs into domain models and wrote them up with flow diagrams and worked examples, so the team could understand payment and logistics settings faster.',
			],
		},
		{
			title: 'Founder and Designer',
			company: 'Ethos Studio',
			url: 'https://ethostudio.blogspot.com/',
			dates: '2016 – present (full-time 2016–2017 and 2020–2023)',
			summary:
				'An independent design studio. I do brand identity, UI/UX and graphic design for clients, from concept to final delivery.',
			points: [],
		},
		{
			title: 'Front-End Engineer',
			company: 'M2COMM',
			dates: 'Jul 2017 – Dec 2019',
			summary:
				'As the only front-end engineer, I designed and built M2Cloud, a React platform for managing electronic shelf labels. It was deployed at pharmacies in France and at other customers.',
			points: [
				'Built device management and operations tools for store administrators across multiple customer sites.',
				'Built a device diagnostics flow that helps administrators find and locate faulty labels.',
			],
		},
		{
			title: 'Principal Engineer',
			company: 'MStar Semiconductor',
			dates: 'Feb 2010 – Jun 2016',
			summary:
				'I built web applications and browser UI for WebKit-based smart TV platforms running on resource-constrained SoCs.',
			points: [
				'Optimized web UI responsiveness and system performance on constrained hardware.',
				'Supported BBC iPlayer certification for the smart TV platform, and handled customer issues from pre-sales through mass production.',
			],
		},
		{
			title: 'Software Engineer',
			company: 'IC Plus Corp.',
			dates: 'Feb 2008 – Feb 2010',
			summary:
				'I wrote Windows networking software in C++ for the IP210 serial-to-Ethernet chip, which lets serial (RS-232) devices be reached over TCP/IP.',
			points: [
				'Device management: built the PC side of the chip’s two control protocols with socket programming. It finds devices by UDP broadcast with a raw ARP fallback, logs in to and configures them over UDP, and keeps the remote serial port’s settings and signal lines in sync with the PC over TCP.',
				'Data path: built VCOM, which bridges a local COM port to a remote device over TCP or UDP, so existing serial programs work unchanged. It supports client, server and UDP modes and reconnects automatically.',
			],
		},
	],
	skills: [
		['Front end', 'React, TypeScript, JavaScript, Zustand, SWR, Zod, Vitest, Playwright'],
		['Analytics', 'GA4, Meta Pixel and TikTok Pixel event tracking'],
		['Tools', 'Nx, pnpm, Jenkins, Datadog, GitHub, Claude Code, MCP, Swagger, Postman, Figma, Jira'],
		[
			'Foundations',
			'Data structures and algorithms, domain modelling, socket programming (TCP/UDP, raw frames), C/C++',
	],
		['Design', 'Brand identity, UI/UX, graphic design'],
		['Languages', 'Chinese (native), English (professional)'],
	],
	education: [
		['Columbia University, New York', 'M.S. in Technology Management, 2021'],
		['National Chiao Tung University, Taiwan', 'Master’s in Information Management, 2007'],
		['National Central University, Taiwan', 'Bachelor’s in Information Management, 2005'],
	],
	projects: [
		`${ANALYTICS} (TypeScript, published on ${NPM}). A tracking library that loads GA4, Meta Pixel and TikTok Pixel behind one API and sends events to each. Every script loads only once, and events fired just before a page navigation are kept and sent on the next page, so they aren’t lost.`,
		`${STATE_SYNC}. A design document with TypeScript reference code on keeping a form, a store and persistent storage in sync across refreshes and browser tabs. It covers nine common failure cases and the hooks that solve them.`,
	],
};

const zhTw: AboutContent = {
	pageTitle: '關於',
	description: 'Yufang Juan 是資深應用軟體開發工程師，有嵌入式系統與 WebKit 瀏覽器引擎背景。',
	intro: [
		'我是資深應用軟體開發工程師，有 15 年以上的軟體工程經驗，其中 6 年以上用 React 開發網頁平台。',
		'我專注於複雜的後台系統：設定項目繁多的介面、程式碼現代化，以及把複雜的規格整理成清楚的領域模型。我的背景是嵌入式系統與 WebKit 瀏覽器引擎，在資源有限的硬體上實際調校過效能。',
	],
	headings: {
		experience: '經歷',
		skills: '技能',
		projects: '專案',
		writing: '文章',
		education: '學歷',
		elsewhere: '其他連結',
	},
	titleSeparator: '，',
	labelSeparator: '：',
	jobs: [
		{
			title: '資深前端工程師',
			company: 'Shepherdtech Group',
			dates: '2023 年 4 月至今',
			summary:
				'我主導一套企業級電商後台設定模組的前端開發，使用者是寵物食品營運團隊。專案在一個含 22 個 app 的 Nx/pnpm monorepo 裡。',
			points: [
				'負責平台 38 個設定模組中的 20 個，涵蓋訂單、出貨與退貨、金流和物流，從可行性評估做到上線。',
				'規劃並主導為期六個月的現代化，逐個 sprint 推進：JavaScript 改成 TypeScript、零散的 fetch 改用 SWR、零散的驗證改用 Zod schema。每個模組等新功能動到時才升級，不做一次性大改寫。',
				'建立 AI 輔助的工作流程，包含專案記憶、可重複使用的 skill 與 MCP 工具整合，讓 AI agent 遵守團隊慣例、起草 Vitest 單元測試供人審閱，並加快 code review。',
				'重新設計團隊的 Datadog dashboard，用它持續改善效能：觀察正式環境的資料、最佳化程式碼，再改進 dashboard 找出下一個問題。',
				'把複雜的產品規格整理成領域模型，並用流程圖和實際範例寫成文件，讓團隊更快理解金流與物流設定。',
			],
		},
		{
			title: '創辦人暨設計師',
			company: 'Ethos Studio',
			url: 'https://ethostudio.blogspot.com/',
			dates: '2016 年至今（2016–2017 與 2020–2023 為全職）',
			summary: '獨立設計工作室。我為客戶做品牌識別、UI/UX 與平面設計，從概念到最終交付。',
			points: [],
		},
		{
			title: '前端工程師',
			company: 'M2COMM',
			dates: '2017 年 7 月 – 2019 年 12 月',
			summary:
				'身為唯一的前端工程師，我設計並開發 M2Cloud：用 React 寫的電子貨架標籤管理平台，已部署到法國的藥局與其他客戶。',
			points: [
				'為多個客戶據點的門市管理員開發裝置管理與營運工具。',
				'開發裝置診斷流程，協助管理員找出並定位故障標籤。',
			],
		},
		{
			title: '主任工程師',
			company: 'MStar Semiconductor',
			dates: '2010 年 2 月 – 2016 年 6 月',
			summary: '我為採用 WebKit 的智慧電視平台開發網頁應用程式與瀏覽器 UI，執行環境是資源有限的 SoC。',
			points: [
				'在資源有限的硬體上最佳化網頁 UI 的反應速度與系統效能。',
				'支援智慧電視平台的 BBC iPlayer 認證，並處理從售前到量產的客戶問題。',
			],
		},
		{
			title: '軟體工程師',
			company: 'IC Plus Corp.',
			dates: '2008 年 2 月 – 2010 年 2 月',
			summary:
				'我用 C++ 為 IP210 序列埠轉乙太網路晶片撰寫 Windows 網路軟體，讓序列埠（RS-232）裝置能透過 TCP/IP 連線。',
			points: [
				'裝置管理：用 socket 程式設計實作晶片兩種控制協定的 PC 端。以 UDP 廣播尋找裝置，找不到時改用原始 ARP；透過 UDP 登入並設定裝置；再透過 TCP 讓遠端序列埠的設定與訊號線狀態和 PC 保持同步。',
				'資料路徑：開發 VCOM，把本機 COM 埠經由 TCP 或 UDP 橋接到遠端裝置，既有的序列埠程式不必修改就能使用。支援 client、server 與 UDP 模式，並會自動重新連線。',
			],
		},
	],
	skills: [
		['前端', 'React、TypeScript、JavaScript、Zustand、SWR、Zod、Vitest、Playwright'],
		['數據追蹤', 'GA4、Meta Pixel 與 TikTok Pixel 事件追蹤'],
		['工具', 'Nx、pnpm、Jenkins、Datadog、GitHub、Claude Code、MCP、Swagger、Postman、Figma、Jira'],
		['基礎', '資料結構與演算法、領域建模、socket 程式設計（TCP/UDP、原始訊框）、C/C++'],
		['設計', '品牌識別、UI/UX、平面設計'],
		['語言', '中文（母語）、英文（專業工作能力）'],
	],
	projects: [
		`${ANALYTICS}（TypeScript，已發布到 ${NPM}）。一個追蹤函式庫，用同一組 API 載入 GA4、Meta Pixel 與 TikTok Pixel，並把事件分送給三者。每支 script 只載入一次；換頁前一刻觸發的事件會保留到下一頁再送出，不會遺失。`,
		`${STATE_SYNC}。一份附 TypeScript 參考程式碼的設計文件，說明表單、store 與持久化儲存如何在重新整理後、跨瀏覽器分頁間保持同步。涵蓋九種常見的失敗情況，以及解決這些情況的 hook。`,
	],
	education: [
		['哥倫比亞大學（紐約）', '科技管理碩士，2021'],
		['國立交通大學（臺灣）', '資訊管理碩士，2007'],
		['國立中央大學（臺灣）', '資訊管理學士，2005'],
	],
};

const zhCn: AboutContent = {
	pageTitle: '关于',
	description: 'Yufang Juan 是资深应用软件开发工程师，有嵌入式系统与 WebKit 浏览器引擎背景。',
	intro: [
		'我是资深应用软件开发工程师，有 15 年以上的软件工程经验，其中 6 年以上用 React 开发 Web 平台。',
		'我专注于复杂的后台系统：配置项繁多的界面、代码现代化，以及把复杂的需求整理成清晰的领域模型。我的背景是嵌入式系统与 WebKit 浏览器引擎，在资源受限的硬件上实际做过性能调优。',
	],
	headings: {
		experience: '经历',
		skills: '技能',
		projects: '项目',
		writing: '文章',
		education: '教育背景',
		elsewhere: '其他链接',
	},
	titleSeparator: '，',
	labelSeparator: '：',
	jobs: [
		{
			title: '资深前端工程师',
			company: 'Shepherdtech Group',
			dates: '2023 年 4 月至今',
			summary:
				'我主导一套企业级电商后台设置模块的前端开发，用户是宠物食品运营团队。项目在一个含 22 个 app 的 Nx/pnpm monorepo 里。',
			points: [
				'负责平台 38 个设置模块中的 20 个，涵盖订单、发货与退货、支付和物流，从可行性评估做到上线。',
				'规划并主导为期六个月的现代化，逐个 sprint 推进：JavaScript 改成 TypeScript、零散的 fetch 改用 SWR、零散的校验改用 Zod schema。每个模块等新功能改到时才升级，不做一次性大重写。',
				'建立 AI 辅助的工作流程，包含项目记忆、可复用的 skill 与 MCP 工具集成，让 AI agent 遵守团队规范、起草 Vitest 单元测试供人审阅，并加快 code review。',
				'重新设计团队的 Datadog dashboard，用它持续优化性能：观察生产环境的数据、优化代码，再改进 dashboard 找出下一个问题。',
				'把复杂的产品需求整理成领域模型，并用流程图和实际示例写成文档，让团队更快理解支付与物流设置。',
			],
		},
		{
			title: '创始人兼设计师',
			company: 'Ethos Studio',
			url: 'https://ethostudio.blogspot.com/',
			dates: '2016 年至今（2016–2017 与 2020–2023 为全职）',
			summary: '独立设计工作室。我为客户做品牌识别、UI/UX 与平面设计，从概念到最终交付。',
			points: [],
		},
		{
			title: '前端工程师',
			company: 'M2COMM',
			dates: '2017 年 7 月 – 2019 年 12 月',
			summary:
				'作为唯一的前端工程师，我设计并开发了 M2Cloud：用 React 写的电子货架标签管理平台，已部署到法国的药店与其他客户。',
			points: [
				'为多个客户站点的门店管理员开发设备管理与运营工具。',
				'开发设备诊断流程，帮助管理员找出并定位故障标签。',
			],
		},
		{
			title: '主任工程师',
			company: 'MStar Semiconductor',
			dates: '2010 年 2 月 – 2016 年 6 月',
			summary: '我为基于 WebKit 的智能电视平台开发 Web 应用与浏览器 UI，运行环境是资源受限的 SoC。',
			points: [
				'在资源受限的硬件上优化 Web UI 的响应速度与系统性能。',
				'为智能电视平台的 BBC iPlayer 认证提供支持，并处理从售前到量产的客户问题。',
			],
		},
		{
			title: '软件工程师',
			company: 'IC Plus Corp.',
			dates: '2008 年 2 月 – 2010 年 2 月',
			summary:
				'我用 C++ 为 IP210 串口转以太网芯片编写 Windows 网络软件，让串口（RS-232）设备可以通过 TCP/IP 访问。',
			points: [
				'设备管理：用 socket 编程实现芯片两种控制协议的 PC 端。用 UDP 广播查找设备，找不到时改用原始 ARP；通过 UDP 登录并配置设备；再通过 TCP 让远端串口的设置与信号线状态和 PC 保持同步。',
				'数据通路：开发 VCOM，把本机 COM 口经由 TCP 或 UDP 桥接到远端设备，已有的串口程序不必修改就能使用。支持 client、server 与 UDP 模式，并会自动重连。',
			],
		},
	],
	skills: [
		['前端', 'React、TypeScript、JavaScript、Zustand、SWR、Zod、Vitest、Playwright'],
		['数据埋点', 'GA4、Meta Pixel 与 TikTok Pixel 事件跟踪'],
		['工具', 'Nx、pnpm、Jenkins、Datadog、GitHub、Claude Code、MCP、Swagger、Postman、Figma、Jira'],
		['基础', '数据结构与算法、领域建模、socket 编程（TCP/UDP、原始帧）、C/C++'],
		['设计', '品牌识别、UI/UX、平面设计'],
		['语言', '中文（母语）、英文（专业工作能力）'],
	],
	projects: [
		`${ANALYTICS}（TypeScript，已发布到 ${NPM}）。一个埋点库，用同一套 API 加载 GA4、Meta Pixel 与 TikTok Pixel，并把事件分发给三者。每个脚本只加载一次；页面跳转前一刻触发的事件会保留到下一页再发送，不会丢失。`,
		`${STATE_SYNC}。一份附 TypeScript 参考代码的设计文档，说明表单、store 与持久化存储如何在刷新后、跨浏览器标签页间保持同步。涵盖九种常见的失败情况，以及解决这些情况的 hook。`,
	],
	education: [
		['哥伦比亚大学（纽约）', '科技管理硕士，2021'],
		['国立交通大学（台湾）', '信息管理硕士，2007'],
		['国立中央大学（台湾）', '信息管理学士，2005'],
	],
};

export const ABOUT: Record<Locale, AboutContent> = { en, 'zh-tw': zhTw, 'zh-cn': zhCn };

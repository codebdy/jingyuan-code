# 京源电缆网站（Xin Jingyuan Cable）

英文品牌全站写作 Xin Jingyuan（2026-12-13 定）；证书上的法定主体 Jingyuan Cable Co., Ltd. 按原件保留，文件名（如 `xinjingyuan-logo-white.svg`）、草稿存储键与仓库名不改。

源码仓库：https://github.com/codebdy/jingyuan-code（网站项目在仓库根目录），由 Vercel 部署到 https://www.xjycables.com。网站尚未正式上线，`robots.txt` 全站禁止抓取。

修改前先读 `AGENTS.md` 与 `brief/requirements.md`（全部已确认要求，按日期记录，后写的覆盖先写的）。本文件只描述当前结构。

## 技术栈

- Astro 静态站，页面全部预渲染；`@astrojs/vercel` 适配器只用于询盘函数 `src/pages/api/ask-for-quote.ts`。
- 样式：Tailwind CSS v4（`@tailwindcss/vite`）。token 在 `src/styles/global.css` 的 `@theme`；桌面尺寸按 1920 画板换算为 vw（px ÷ 19.2），`lg`（1024px）以下为手机/平板重排，导航在 800px 切换手机菜单。
- 动效：能用 AOS 的用 AOS，AOS 做不到的才用 GSAP。卡片、说明、图片、首页首屏入场用 AOS；板块大标题按实际换行逐行上升用 GSAP SplitText。统一入口 `src/scripts/motion.ts`，过渡写在 `src/styles/motion.css`。标记：`data-title-reveal`、`data-reveal-block`、`data-reveal-card` + `data-reveal-group`、`data-reveal-kind="image"`。
- 依赖版本锁定（`--save-exact`）。除 Tailwind、AOS、GSAP 外不另装 UI、图标或动画库。

命令：`npm run dev`（本机 http://127.0.0.1:4321/）、`npm run build`（输出 `.vercel/output/`）。

## 目录

| 位置 | 内容 |
| --- | --- |
| `src/layouts/PageLayout.astro` | 全站页面框架：preflight（`src/styles/page-base.css`）、`SiteHeader`、`SiteFooter`、共用弹窗与交互 |
| `src/components/site/` | 共用组件：PageBanner、SiteFooter、Button、LargeAction、Pagination、Breadcrumb |
| `src/components/<页面>/` | 各页面组件：home、about、quality、certifications、support、applications、products、product-list、product-detail、posts、resources、documents、company |
| `src/pages/` | 路由，见下表 |
| `src/content/` | 内容集合（`src/content.config.ts`）：文章 `posts/`、产品 `products/`、分类 JSON、公司资料 `company-details/`、首页源文 `home/`、`home-concise/` |
| `src/lib/content.ts` | 页面取内容集合数据的唯一入口 |
| `src/data/` | 页面配置：证书分类、设备分类、产品详情文案、产品视频链接、制造视频地址、导航等 |
| `src/scripts/` | 交互脚本，按 `data-*` 钩子工作：`site-interactions.ts`（共用：图库、弹窗、表单、分页、计数）、`product-filter.ts`、`case-filters.ts`、`product-sections.ts`、`certificate-carousel.ts`、`certificate-tabs.ts`、`equipment-tabs.ts`、`strength-tabs.ts`、`photo-thumbnails.ts`、`product-media.ts` 等 |
| `src/assets/`、`public/` | 原稿与客户素材、精修图片（`public/retouched/`）、PDF（`public/documents/`）、视频 |
| `scripts/` | 素材处理：`download-figma-assets.py`、`prepare-hero-cable.py`、`retouch-site-images.py` |
| `brief/` | 需求记录、内容来源与校验值 |

## 页面

| 页面 | 地址 | Figma 画板 |
| --- | --- | --- |
| 首页 | `/` | `23:5` |
| 关于我们 | `/about/` | `345:14` |
| 制造与质量 | `/quality-manufacturing/` | `305:734` |
| 荣誉资质 | `/certifications/`，资料库 `/certifications/documents/` | `356:445` |
| 服务支持 | `/support/` | `363:1508` |
| 联系我们 | `/contact/` | `382:328` |
| 应用领域 | `/applications/`（`?sector=` 预选行业，数据 `src/data/applications.ts`；原案例详情 `/applications/project/` 已删除） | `212:2` |
| 产品中心 | `/products/` | `245:1425` |
| 产品列表 / 搜索结果 | `/products/category/?category=…`、`?q=…` | `271:121` |
| 产品详情 | `/products/<slug>/`（十一条正式产品线） | `273:1187` |
| 文章 | `/posts/`、`/posts/<slug>/`、`/posts/categories/<slug>/` | 新闻 `356:1030` |
| 其他 | `/privacy/`、`/thanks/`（不进 sitemap）、`/tools/cable-calculator/` | — |

新增文章或产品只需在 `src/content/posts/`、`src/content/products/` 加 md 文件（图片写在 frontmatter）。网站正式发布前没有旧地址，不加 301 跳转。

## 询盘

全站表单（导航弹窗、联系页、服务页、产品详情）POST JSON 到同源 `/api/ask-for-quote`，由服务端带 `RXCMS_SITE_KEY` 转交 rxcms。`RXCMS_API_BASE`、`RXCMS_SITE_KEY` 本机写在 `.env`（不提交，模板见 `.env.example`），线上在 Vercel 环境变量配置；密钥只在服务端读取，不进浏览器或构建产物。成功后进入 `/thanks/`。

## 待补资料

- 产品视频：`src/data/product-media.ts` 的 `productVideoLinks`；制造页视频：`src/data/manufacturing-video.ts`。未配置时点击显示待提供说明。
- 耐火电缆设备图片：`src/data/equipment-categories.ts`。
- 证书分类实际资料：`src/data/certificate-categories.ts`、`src/data/company-documents.json`。
- 联系方式只显示已核实的电话 400-666-8003 与新河县地址；出口邮箱、WhatsApp、办公时间待客户提供（client-asks q021），未提供前不显示。

## 同步

每次修改后构建并在本地预览检查，通过后提交并推送到 `main`（用户 2026-12-08 起持续授权）。`node_modules`、`.astro`、`.vercel`、`.env`、日志不提交。

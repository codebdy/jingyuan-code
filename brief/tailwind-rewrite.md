# Tailwind 改写规范（2026-12-12 起）

目标：把 Figma 坐标渲染的页面（`src/data/design/*.json` 经 `DesignNode.astro` 按 1920 画板绝对定位输出）逐页改写成 Tailwind 语义组件。外观按当前线上效果保持一致（允许与画板差几个像素），手机端从一开始就用 flex/grid 正常排版，不再靠补丁覆盖。已完成的样板：联系页 `src/pages/contact.astro`。

## 共用件（直接用，不要复制一份）

- `src/layouts/PageLayout.astro`：`<PageLayout title description headerTheme>`，含导航、页脚、询价弹窗和全站脚本。基础样式是 Tailwind preflight（`src/styles/page-base.css`），不加载旧 `home.css` / `design.css`。
- `src/components/site/PageBanner.astro`：内页照片首屏（小标签、h1、简介、橙色按钮、位置栏）。
- `src/components/site/SiteFooter.astro`：页脚（布局自带，页面里不要再放）。
- `src/components/site/Button.astro`：实心按钮，默认黑底白字、悬停橙色；`variant="gray"` 为页脚灰底例外。
- 设计 token 在 `src/styles/global.css` 的 `@theme`：颜色 `brand ink ink-strong body muted line field silver sand night`；字号 `text-display(140) text-h1(36) text-h2(46) text-h3(40) text-title(24) text-item(20) text-lead(18)`，其余用 Tailwind 默认（`text-sm` 14 等）；页边距用 `site-container`。新 token 只在确实多页复用时才加。

## 换算

- 桌面值按 1920 画板：`px / 19.2 = vw`，在 `lg:` 下写成 `lg:gap-[2.08vw]` 这类；正文 14px 不缩小。
- 手机（800px 以下沿用已确认的层级）：正文 14px/1.6，小标题 18px，主要分区标题 28px，注释 12px；间距 8/12/16/24/32px，板块上下 32px，卡片内边距 16px；按钮至少 44px 高。
- 颜色、字重、字距、图片裁切（object-position）、翻转与蒙版按原稿；Figma 图层的绝对坐标不要搬进来。

## 内容来源与核对

- 文案、图片、链接以**当前页面实际渲染结果**为准（`http://127.0.0.1:4321/<页面>/`，改写前先保存 HTML 和截图），因为 `refinePresentation`（`src/data/visual-presentation.ts`）、`company-about.json`、`CompanyPageDetails.astro` 等会在设计 JSON 之上改内容。可用 `node <scratchpad>/outline.mjs src/data/design/<页>.json` 看结构。
- `brief/requirements.md` 里该页已确认的每一条要求（配色例外、悬停、切换、折叠、轮播、吸附、留白等）都要保留；改写后逐条核对。
- 不扩写、不删内容。原稿明显错误（重复字段、错误面包屑）可以修，记在 requirements 里。

## 动效与交互

- 动效规则：能用 AOS 的用 AOS，做不到的才用 GSAP（`src/scripts/motion.ts` 已统一处理）。页面里只加标记：卡片 `data-reveal-card` + 同组 `data-reveal-group="名称"`；整块内容 `data-reveal-block`；独立图片 `data-reveal-kind="image"`；板块大标题（≥32px 的 h2）`data-title-reveal`；卡片内标题不加。
- 表单：`data-inquiry-form`，字段 `data-field="标签"` + `name`，蜜罐 `input[name=phone]`，`data-success-href="/thanks/"`（见联系页）。
- 页面专用脚本若靠 `.design-canvas`、`data-page` 或 `data-node-id` 找元素，改成语义化的 `data-*` 钩子；旧路径在该页从设计 JSON 移除后删除。优先用原生元素（`details/summary`、`button`、CSS sticky）。

## 每页流程

1. 改写前：保存旧页 1440 / 390 全页截图（减少动态效果模式）和渲染 HTML。
2. 写 `src/pages/<路由>.astro`（页面专用组件放 `src/components/<页面>/`），在 `src/pages/[...page].astro` 的 `rewritten` 名单里加上该 slug。
3. 核对：新旧截图对照（桌面接近原稿、手机正常排版）；滚动全页动效检查（标题、内容块全部 complete、无隐藏残留、无报错）；交互逐条点一遍；`npm run build` 通过。
4. 在 `brief/requirements.md` 记一条，提交并推送。

全部页面完成后：首页改写，再删除 `DesignNode.astro`、`src/data/design/`、`home.css`、`design.css` 等不再使用的旧文件和脚本分支。

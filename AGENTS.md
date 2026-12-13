# 项目要求

- 修改前先读 `brief/requirements.md` 和 `brief/image-prompts.md`。
- 设计来源为 Figma `7fOkjmnjBNfeNgPRNzFPRU` 的 `23:5` 首页及 2026-11-24 提供的完整 11 张内页，画板与路由对照见 README。忠实保留原稿，不扩写文案、模块或视觉元素。
- Astro 静态站（页面全部预渲染），样式 Tailwind CSS v4（入口 `src/styles/global.css`，设计 token 写在 `@theme`），动效按 skill「能用 AOS 的用 AOS，AOS 做不到的才用 GSAP」：卡片、说明、图片和首页首屏入场用 AOS，只有标题按实际换行逐行上升用 GSAP SplitText（`src/scripts/motion.ts`，过渡写在 `src/styles/motion.css`）；Vercel 适配器只用于 `/api/ask-for-quote` 询盘函数（转交 rxcms，密钥见 `.env.example`）。文章和产品不存 rxcms。
- 桌面设计值按 1920 画板等比换算为 vw（1u = 100vw / 1920，即 px ÷ 19.2 = vw，写成 Tailwind 任意值）；`lg`（1024px）以下仅对同一内容做可读的响应式重排（导航仍在 800px 切换手机菜单）。
- 资产来自原稿，位于 `src/assets/figma/`。图片裁切、翻转、蒙版及位置属于设计要求，修改必须核对对应图层。
- 不将完整设计截图作为页面。除 Tailwind、AOS、GSAP 外不另装 UI、图标或动画库；新增动效先判断 AOS 能否做到，同一元素只由一个库驱动。首页与全部内页均已改写为 Tailwind 语义组件（首页组件在 `src/components/home/`，字阶在 `src/components/home/type.ts`），不再有原生 CSS 画布或坐标渲染；新代码只用 Tailwind。
- 英文品牌全站写作 Xin Jingyuan（2026-12-13 用户确定，取代 Xinjingyuan）；证书法定主体 Jingyuan Cable Co., Ltd. 按原件保留，文件名、草稿存储键和仓库名不改。
- 联系方式只用已核实资料（电话 400-666-8003、河北邢台新河县地址）；出口邮箱、WhatsApp、办公时间待客户提供（q021），不伪造联系方式或邮件送达结果。
- 应用页 `/applications/` 是按画册国内工程业绩的项目类型整理的应用领域（`src/data/applications.ts`），不做具名案例或案例详情页；全站 `?sector=` 链接统一用 `sectorPath` 生成。
- 全站卡片式内容统一使用 `src/scripts/motion.ts` 的 AOS 入场预设（1300ms、触发后等待 180ms、间隔 200ms、轻微上移 16px，cubic-bezier(.23,1,.32,1)），新增卡片用 `data-reveal-card`，同组用 `data-reveal-group`。卡片内标题不另加出现动画，不重新引入更快的独立动效。
- 产品详情统一由 `src/pages/products/[slug].astro`（组件 `src/components/product-detail/`，型号文案 `src/data/product-detail.ts`）按产品集合数据生成；产品入口使用 `productPath`，不要重新接回参数弹窗或指向其他型号。
- 修改后构建并在已运行的本地预览中验证本次变更。未经用户要求不上传、不发布。

- 最新板块入场参考 PDA（2026-11-26）：大标题按实际换行逐行遮罩上升，1000ms、行间隔 100ms；替代旧模糊动效。卡片和说明使用上述共享预设，独立图片只淡入；不接管滚动。保留首屏打字机、原稿排版及现有操作。

- 文章与产品是 Astro 内容集合（`src/content.config.ts`）：文章 `src/content/posts/<slug>.md` → `/posts/<slug>/`，列表 `/posts/` 与 `/posts/categories/<slug>/`；产品 `src/content/products/<slug>.md` → `/products/<slug>/`，封面/产品图写在 frontmatter（`image()`）。页面只经 `src/lib/content.ts` 取数；新增文章或产品只加 md 文件。网站正式发布前没有旧地址，不加 301 跳转。

## GitHub 自动同步（2026-12-08 用户持续授权）

- 用户已在对话中明确要求「以后修改完之后自动推到github上去」。本网站每次修改完成且相应检查通过后，自动提交并常规推送到已配置的GitHub远端，无需用户再次提醒。此持续授权取代本项目此前逐次提醒推送的约定，仅适用于本网站代码仓库。
- 提交前检查diff并保留其他任务的改动，只提交本次已完成内容；推送后核对远端提交并在回复中告知结果。不据此执行强推、删除远端分支或单独的平台部署。

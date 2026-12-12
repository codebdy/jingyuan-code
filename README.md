# 京源电缆网站

## 2026-12-12 样式现状：全站 Tailwind

首页与全部内页都用 Tailwind CSS v4 语义组件（flex/grid），共用 `src/layouts/PageLayout.astro`（Tailwind preflight 在 `src/styles/page-base.css`、`SiteHeader`、共用 `SiteFooter`）。设计 token 在 `src/styles/global.css` 的 `@theme`；桌面尺寸按 1920 画板换算为 vw（px ÷ 19.2），`lg`（1024px）以下为手机/平板重排。首页组件在 `src/components/home/`（字阶 `type.ts`，保留首页确认的 46u/24u/18u/14u/12u 层级）。

剩余样式文件只有：`global.css`（token）、`page-base.css`（基础与共用弹窗）、`site-header.css`（导航、搜索弹窗、回顶反馈）、`motion.css`（AOS/GSAP 入场过渡与卡片标题悬停）、`inquiry-dialog.css`、`product-certificates.css`（证书轮播）。旧的 `home.css`、`home-concise.css`、`home-editorial.css`、`design.css`、`site-feedback.css`、`mobile-*.css`、`catalog-hover.css`、`application-summaries.css`，旧 `Home*.astro`、`HomeConciseContent.astro`、`Action.astro`、`faq.ts` 以及只服务旧首页的数据文件（`case-images.json`、`home-domestic-profile.json`、`home-manufacturing.json`、`home-resources.json`）已删除；下文较早的记录中提到它们的地方仅为历史说明。

## 2026-11-27 首页资料填充

保留原首页框架，将客户 `Jingyuan/` 目录中核对过的信息填入现有板块；工厂位于河北新河，三份资质 PDF 可直接打开，三个选型指南摘要已有独立阅读页。完整对照、资料边界和未迁移内页见 [首页内容对照](brief/home-content-review.md)，资产与源文稿校验值见 `brief/home-content-sources.json`。

首页内容集中于 `src/data/home-editorial.ts`，三篇指南摘要在 `src/data/cable-guides.ts`，真实照片在 `src/assets/client/`，公开 PDF 在 `public/documents/`。原始资料目录不作为运行依赖，也不整体上传；客户台账原件、银行资料、研究缓存与草稿示例不进入网站。

当前构建共 20 页。原公司/资质/新闻等设计内页仍保留既有稿件，后续需逐页替换；询盘收件后端和外贸联系方式仍待确认，没有将本地预览声称为上线。

## 2026-11-24 完整设计稿版本

已根据完整 Figma 设计稿实现首页和 13 张内页（包括三个型号详情页）。现有 Astro 静态站、本地内容和原生 CSS/JavaScript 均保留，没有更换建站平台，没有发布。

| 配置 | 当前实际状态 |
| --- | --- |
| 内容来源 | Figma 设计与本地数据；首页补入用户 Jingyuan 资料中的工厂、证书、脱敏统计和指南摘要 |
| 渲染 | Astro static，构建输出 `dist/` |
| 首页电缆动图 | 4K 母版导出全彩透明 WebP，预旋转并裁掉透明留白，按原坐标显示；原上传 GIF 保留 |
| 询盘 | 原稿字段、必填校验、填写内容暂存；接收接口未配置，不显示虚假的发送成功 |
| 统计/Cookie | 未添加追踪服务或 Cookie 弹窗 |
| 视频/PDF | 首页 MP4；三份真实中国资质 PDF 已接入；其余产品视频与规格附件按后续资料更新 |
| 发布 | 源码使用 GitHub 管理；未配置网站部署，当前为本地预览 |

本机查看：<http://localhost:4321/>。当前预览监听本机地址；如需手机通过局域网访问，可另外启用局域网监听并取得电脑当前 IP。

页面入口：

| 页面 | 地址 | Figma 画板 |
| --- | --- | --- |
| 首页 | `/` | `23:5` |
| 应用案例 | `/applications/` | `212:2` |
| 案例详情 | `/applications/project/` | `245:946` |
| 产品中心 | `/products/` | `245:1425` |
| 产品列表 | `/products/category/` | `271:121` |
| 产品详情 · YJV | `/products/jy-yjv-3x25/` | `273:1187` |
| 产品详情 · MI | `/products/jy-mi-3x10/` | 复用 `273:1187` |
| 产品详情 · KVV | `/products/jy-kvv-10x1-5/` | 复用 `273:1187` |
| 制造与质量 | `/quality-manufacturing/` | `305:734` |
| 关于我们 | `/about/` | `345:14` |
| 荣誉资质 | `/certifications/` | `356:445` |
| 新闻 | `/news/` | `356:1030` |
| 服务支持 | `/support/` | `363:1508` |
| 联系我们 | `/contact/` | `382:328` |

交互包括：板块大标题按实际换行逐行从遮罩下方升起、首页五条工艺内容随滚动依次柔和淡入、产品分类和关键词搜索、案例切换、图片轻缩放、一次数字递增、四大优势切换、设备和检验控件、图库和证书预览、原始证书图片下载、FAQ、产品栏目定位与吸附、询盘字段校验及草稿暂存。标题约 1000ms、行间隔 100ms，引导小标题延迟约 220ms，卡片二级标题直接显示；标题及工艺内容动效每页播放一次，首屏保留打字机效果。系统设置减少动态效果时停用非必要动效。

参考 PDA 的入场风格，全站卡片进入画面稍深处后，稍等 0.18 秒，再以 1.3 秒柔和淡入、上移 16px，同组依次间隔约 0.2 秒，使用 cubic-bezier(.23,1,.32,1) 缓动。独立图片只淡入，说明稍后跟随，不接管页面滚动。新增卡片使用 `data-reveal-card`，同组标记 `data-reveal-group`，复用 `src/styles/content-reveal.css` 的统一预设；卡片内标题不额外动画。内页导航默认白字、悬停橙色；首页仍为黑字、悬停白字，滚动后全站统一黑底白字、悬停橙色。产品中心六张卡片的文字区默认统一灰底、深色标题和说明，按钮黑底白字及白色图标，悬停时整块文字背景为黑色，名称橙色、说明白色，按钮橙底黑字及黑色图标；产品列表保留原有白色参数区，整卡悬停时仅联动加号按钮背景及产品型号变橙色。

三个型号详情为 Tailwind 组件页 `src/pages/products/[slug].astro`（组件在 `src/components/product-detail/`，按型号的文案与图片在 `src/data/product-detail.ts`），分别提供图片、型号和已知参数。点击首页、列表及相关产品的图片、型号、加号或 Read More，进入对应型号详情。原稿中尚未提供的技术数据继续保留待确认说明。新闻图片、标题及按钮进入独立详情页，展示标题、时间、类型、主图和正文，底部提供上一篇/下一篇与返回列表。正文按用户确认先用现有摘要占位。三条不同标题各有一个详情路由，列表中的同标题卡片共用对应文章；数据集中在 `src/data/news-articles.ts`。分页以现有记录为准，没有对应记录的页码不可用。部分分类没有对应资料时显示明确的空状态，不复制记录凑页数。

修改时在 Codex 中说明页面和具体位置即可。AI 应先读取 `AGENTS.md`、`brief/`，再按 Figma 图层核对；不用手动编辑大段页面坐标。全部内页已改写为 Tailwind 语义组件（`src/pages/` 下各页面及 `src/components/` 下对应目录），原 Figma 坐标渲染器 DesignNode、`[...page].astro` 与 `src/data/design/*.json` 已删除；共用交互为 `src/scripts/site-interactions.ts`，`public/figma/` 只保留页面仍引用的素材。首页继续使用原组件与 `src/pages/index.astro`。

制造与质量的两个设备分类共用同一套三张卡片布局，切换仅更换对应内容。说明、图片及文字在 `src/data/equipment-categories.ts` 中分开配置；耐火电缆设备素材待提供，目前保留同尺寸待上传内容位。

制造与质量的首屏、橙色区域电缆图片左上角均提供圆形视频按钮：播放图标固定居中，悬停时圆形背景提亮、边缘轻微波纹扩散。目前视频待提供，点击显示实际说明；后续提供视频文件后，在 `src/data/manufacturing-video.ts` 分别设置 `manufacturingVideoSrc` 与 `manufacturingOverviewVideoSrc` 的真实地址，即可在弹窗中使用原生播放器。

详情页的产品信息及技术参数可点击标题栏/加号折叠与展开。资料按钮默认黑色，询价按钮默认灰色，悬停均为橙色；询价跳转本页表单，资料缺失时继续显示实际说明。

正式询盘接入：在项目目录配置 `PUBLIC_INQUIRY_ENDPOINT` 后重新构建，接收端需处理表单字段并返回明确的 HTTP 状态。正式联调仍需确认接口、收件方式及响应协议；浏览器必填校验通过不等于邮件已送达。

以后需要重新启动预览时，在 Codex 中发送“启动京源电缆网站预览”，AI 会代为启动。需要发布时先提供正式域名和所选平台，确认后再上传；当前没有配置任何部署账号。

桌面以各画板的 1920px 宽度为基准等比呈现，800px 以下重排同一批内容。生产构建命令为 `pnpm build`。本轮验证记录见 `VERIFICATION.md`。

## 2026-11-25 全站交互维护

板块说明和独立图片的出现反馈、卡片悬停标记由 `src/scripts/motion-feedback.ts` 集中处理，与现有 `content-reveal.ts` 共用出现节奏；微交互样式位于 `src/styles/site-feedback.css`。不将大背景、表单或已有卡片内容重复包装成动效。质量检验说明的柔和开合由 `inspection-disclosure.ts` 处理；FAQ 由 `faq.ts` 处理，图标按最新要求为 14px。

新增切换可调用 `softenSwap`，会取消上一次同目标过渡，并尊重减少动态效果。维护时保留不同按钮的默认色例外，不用统一规则覆盖产品中心、新闻、选型指南、下载及询价等已确认样式。图库/资料/视频共用弹窗需要清理各自状态，不能把缺少的文件或证书伪造成可用内容。

全页检查脚本：`scripts/audit-all-pages.mjs`（14 页 × 电脑/手机，资源及截图）；`scripts/verify-card-styles.mjs`（正常/减少动态效果、滚动、布局与导航）；`scripts/verify-site-feedback.mjs`（折叠、图库键盘与状态、新闻整卡及内部链接）。截图和验证报告在本机临时目录，不作为网站素材。

证书统一样式为完整卡片（图片、日期、标题、说明），见 `src/components/certifications/CertificateLibrary.astro`。分类暂无正式资料时展示同款原稿示例版式，后续在 `src/data/certificate-categories.ts` 按分类填入实际图片、标题、有效期和说明；不要把示例日期或认证名称当成企业实际资质。

导航 Inquiry 由 `src/components/InquiryDialog.astro` 提供共用简约询价弹窗，样式在 `src/styles/inquiry-dialog.css`。字段校验、会话草稿和接收地址复用现有询盘处理；弹窗草稿使用独立前缀。产品详情自动带入当前型号，无 JavaScript 时入口回退到联系页。通过 `scripts/verify-inquiry-dialog.mjs` 检查全站、手机、关闭与键盘行为；实际收件仍需配置上述接收接口并联调。

首页首屏下方的真实视频为 `public/videos/home-braided-cable.mp4`（用户原片，1920×1080），对应首帧封面为 `home-braided-cable-poster.webp`。在 `src/pages/index.astro` 的 `.hero-photo` 位置引用，静音循环、进入视区播放、离开视区暂停，原生控件可手动操作；减少动态效果时由用户手动播放。

## GitHub 源码与后续更新

源码仓库为 https://github.com/codebdy/jingyuan-code，网站项目直接位于仓库根目录。克隆或下载后，在包含 package.json 的目录安装依赖，再执行 `pnpm dev` 进行本机预览、`pnpm build` 生成 dist。上传源码与网站部署分别处理；当前没有配置自动部署。

每次修改后先构建并检查本地预览，再提交并推送到 main。node_modules、dist、.astro、本地 .env 及日志不提交；空白的 .env.example 用于说明可选询盘接收配置。图片、动图、视频和已完成页面源码随仓库保存，无需依赖本机 Downloads 目录。

全站导航 Home 已替换为用户提供的透明 Logo：`public/branding/xinjingyuan-logo-white.svg`，原图保存在同目录的 `xinjingyuan-logo-source.png`。标志保留原轮廓，电脑 56px、手机 44px，点击返回首页；不依赖本机临时文件或生成图片目录。

首页 Logo 打开时为黑色，滚动后在黑色导航上显示白色，返回顶部恢复；内页保持白色以配合原有背景。

网站英文品牌名称统一为 **Xinjingyuan Cable**，正文、导航、页面标题、图片说明及邮件占位文字同步更新；源码仓库仍为 codebdy/jingyuan-code。

产品详情右侧证书区自动横向循环，支持鼠标左右拖拽与触摸浏览；悬停、焦点与弹窗期间暂停，拖动后不会误触放大，保留减少动态效果回退。参数表的绝缘材料使用真实单元格布局，避免导入稿中整页绝对定位造成错位。相关检查见 `scripts/verify-product-certificates.mjs`。

产品详情栏目栏使用单一原生 CSS sticky 导航，吸顶时不复制或切换 DOM；栏目链接保留顶部避让、当前项橙色和手机横向滚动；最后询盘内容结束后淡出，向上回到详情时恢复。样式在 `src/styles/product-sections.css`，通过 `scripts/verify-product-sections.mjs` 验证。

案例详情的基本信息位于左侧，使用原生 CSS sticky 吸附于导航下方；双栏详情结束后自然离开。手机正常排列。布局适配在 `src/data/case-study-layout.ts`，不改写原始设计 JSON。

产品中心六个分类的图片、名称与 Read More 进入对应分类列表并自动选中侧栏分类。分类和旧名称映射在 `src/data/product-categories.ts`；未提供对应型号的分类显示空状态，型号搜索继续独立使用关键词。

产品详情主图右下角提供播放和放大按钮。视频地址集中配置在 `src/data/product-media.ts` 的 `productVideoLinks`，按型号填写 URL 后重新构建；当前均为空，点击显示待补充提示。支持 YouTube/Vimeo 分享地址、MP4/WebM 外链；其他平台请提供可嵌入的播放器 URL（不是整段 iframe HTML）。第三方平台需要允许视频嵌入；不在点击前加载播放器，关闭弹窗后移除播放器。

播放器地址参考：[YouTube 官方嵌入参数](https://developers.google.com/youtube/player_parameters)、[Vimeo 官方播放器参数](https://help.vimeo.com/hc/en-us/articles/12426260232977-About-Player-Parameters)。实际产品视频尚未提供，当前验证使用本地拦截的播放器页面，不代表已验证后续真实视频的嵌入权限。


首页完整资料预览：开发预览运行时打开 http://127.0.0.1:4321/?view=complete ，七部分首页正文会全部展开。普通首页保留收起的长文入口；所有正文都在静态 HTML 内，可直接在首页阅读。正文位于 src/content/home/，公开 PDF 清单位于 src/data/home-documents.json，逐项映射见 brief/home-content-review.md。此网址只用于本机，不是公开上线网址。


2026-11-30 首页资料更新：工厂定位、产品分层、资质与制造四块常显；公司统计、技术资源和询价正文仍可折叠。证书轮播预览为 http://127.0.0.1:4321/#home-certificate-gallery ，使用三份真实文件，支持自动/手动查看。生产检验新排版为 http://127.0.0.1:4321/#home-manufacturing 。两个链接均为本机预览，需保持开发预览运行。

2026-11-30 最新：首页公司资料和技术资源也已常显，当前仅询价全文保留折叠。公司三栏预览 http://127.0.0.1:4321/#home-domestic-profile ，行业背景资源区预览 http://127.0.0.1:4321/#home-guides 。两块完整正文分别由 src/data/home-domestic-profile.json、src/data/home-resources.json 承载，保留 src/content/home/ 溯源文档；字体及入场沿用全站预设。

### 当前首页：Jingyuan-main 精简稿（2026-11-30）

首页已替换旧长文版，直接打开 http://127.0.0.1:4321/ 查看。以新 HOME 的七部分为内容依据：工厂、国内行业、三步检验、证书摘要、六类产品、订单包装、两个 FAQ；选型资源使用之前确认的电缆背景，原联系信息留在底部。无需 view=complete 参数。

精简正文位于 src/content/home-concise/，首屏/FAQ 数据在 src/data/home-concise.json，版式是 HomeConciseContent.astro 和 home-concise.css；原首页长文文件保留作历史来源，已不接入首页。新来源快照与映射位于 brief/home-concise-source.md、brief/home-concise-sources.json。原证书全文入口为 /certifications/documents/。计算器暂为选型规格说明，未实现互动计算；询盘仍未连接收件后台。修改后保持当前本地 static 模式、noindex，未经授权不发布。

2026-11-30 最新澄清：首页保留原三产品卡、四应用卡、五工艺、工厂轮播、数字与白底 GIF 故事、三资讯卡，精简正文穿插到相应板块之间；上一条删除原板块的说明仅为历史版本。首页入口仍为 http://127.0.0.1:4321/，HomeConciseContent.astro 通过 section 参数分别渲染七组精简内容。

2026-12-01 六类产品区按最新编号列表参考调整，版式在 src/components/HomeProductRange.astro 与 home-concise.css，文案仍直接取 m02_range.md；原首页板块及穿插顺序保留。预览 http://127.0.0.1:4321/#home-product-scope 。

2026-12-01 字体最新统一：首页新增区域按原 Figma 层级使用 `home-concise.css` 的 `--home-*` 字体变量。桌面 46/500 板块标题、24/500 条目标题、18/400 正文、14/400 辅助说明，证书按原卡片的 18/14/12 层级；手机沿用原响应式尺寸。首屏恢复原 140/700，完整标题分四行。内容、板块顺序与统一按钮保留。

2026-12-01 首屏局部撤回：按用户最新截图，标题区恢复上一版三行、82u 字号和原间距；其余板块统一字体的调整保留。

2026-12-01 产品区最新排版：浅暖灰底、上方右缩进标题及完整简介，下方左侧标签与右侧括号编号/细实线列表。原字体层级、产品正文、黑灰图标和统一按钮保留，手机取消缩进并按顺序单列。

2026-12-01 行业区和检验区按新参考调整：`HomeIndustries.astro` 直接读取原行业 Markdown，提供四行单项展开、数字及工厂配图；`HomeInspection.astro` 读取原检验 Markdown，采用左文右图和底部三项切换。支持鼠标、触屏、键盘及减少动态效果，复用全站按钮。检查脚本为 `scripts/verify-home-reference-sections.mjs`；预览锚点为 `#home-industries`、`#home-inspection`。

同日字体细调：引导小标签统一由 `SectionLabel.astro` 输出括号式灰色文字；首页标题统一每个单词首字母大写，源稿、型号缩写及数字保留。

## 2026-12-04 四个公司信息内页资料填充

本次仅更新 `/about/`、`/quality-manufacturing/`、`/certifications/`、`/support/`，沿用原设计板块、Inter Tight、黑灰橙配色、图片框和现有交互。首页、新闻、产品及其余页面的可见内容、样式与页面结构保持不变。

- 来源：SEO 项目 TRUST-01、PROOF-01、PROOF-02、CONV-01、HOME 及客户确认记录。文案压缩放入原有位置，示例产能、奖项、固定交期及假联系方式不发布；网站继续使用 Xinjingyuan，证书主体如实为 Jingyuan Cable Co., Ltd.。
- 关于我们填充在 `src/data/company-about.json`（2026-12-12 改写为 Tailwind 组件后，原 `src/data/design/` 设计数据已删除）。
- 真实证书和报告在 `src/data/company-documents.json` 配置，沿用五分类与原卡片；资质页实际分两页显示 22 份资料，其他两页摘要区有完整资料入口。
- `brief/company-pages-sources.json` 与 `brief/company-document-previews.json` 保存来源和校验；不依赖外部 SEO 目录运行。手机适配仅作用于本次页面，见 `CompanyPageStyles.astro`。
- 本地预览仍为 `http://127.0.0.1:4321/`，保留 noindex；没有接通询盘收件、没有上传或部署。

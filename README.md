# NexAI 三版本统一入口

## 目录

- `dist/index.html`：暖橙秋日、视频与 Three.js 小狐狸统一入口。
- `dist/education/index.html`：《SI时代下教师教研思维与应用》，保留课程内容、首页结构与交互动效，统一采用暖白学术编辑风。
- `dist/education/reading-theme.css`：教育版暖白、深墨与朱砂配色；首页以深色动效舞台与暖白阅读区域交错。
- `dist/enterprise/`：原 AIshalong 站点的完整构建文件，内容未改动。
- `dist/portal-assets/`：入口的本地视频、静态回退图、GLB 模型、Three.js r160 与相关加载器。

`dist/government/`：用户提供的2026-10-21政务版部署包，包含独立页面、内容大纲、资料与图片来源及部署说明。首页版本入口与展开菜单均已接通。

`dist/justice/`：政法版《与AI共事——监所工作的人工智能新实践》游戏化园区课件（three.js），首页“04 政法版”入口与展开菜单均已接通，页面二维码指向 https://salon.tokenone.work/justice/ 。

`dist/medical/`：医疗卫生版《用—好AI与用好—AI，不止于WorkBuddy——呼吸健康场景下的智能体工作台》（宝鸡市中心医院呼吸科培训配套，含本地运行的脱敏网关演示、呼吸科智能体超市），首页“03·3 医疗版”入口与展开菜单均已接通。

`dist/customs/`、`dist/haiguan/`：海关相关课件文件仍保留在包内，但已于 2026-12-10 从首页“机关单位”入口与展开菜单中移除（机关单位现为政务版、狱警版、医疗版）。

`dist/courseware/`：课件区。首页右上角“课件区”按钮弹出课件列表，列表读取 `dist/portal-assets/courseware.json`（每条：title、subtitle、category、tags、summary、speaker、date、pages、cover、url）。新增课件：把课件网页放进 `dist/courseware/<名称>/`，封面图放 `dist/portal-assets/courseware/`，再在 `courseware.json` 里追加一条即可。第一个课件为《气道慢病管理组学科建设专题汇报》（宝鸡市中心医院呼吸与危重症医学科，20 页交互网页，`dist/courseware/qidao-manbing/`）。

`dist/imagegen/`：AI批量生图王（智能体作品）。上传提示词 Markdown → 先生成第一张 → 批量生成其余，3D 画廊展示、失败刷新重试、打包下载。接口固定转发到 TokenOne 中转站（`server/imagegen.js`，`/api/imagegen/*`），API Key 由使用者自填、服务器不保存。

## 部署

将 **dist 内全部内容** 上传到网站根目录，保留 `education`、`enterprise`、`portal-assets` 的相对目录结构。无需 Node.js 构建、无需数据库、无需填写 API 密钥。也适合部署在 GitHub Pages 的仓库子路径下。

请使用 HTTP 静态服务器预览，直接双击 `index.html` 时浏览器可能阻止 ES Module 和 GLB 加载；三个版本链接仍保留。可以在本目录运行 `python -m http.server 8789 --directory dist`，然后访问 `http://127.0.0.1:8789/`。

本次新建独立入口项目，未覆盖本地原 AIshalong 源码与原部署包。按用户后续授权同步至 `bjwlxyzhuzhu/AIshalong`；该仓库原 React 源码保留，当前站点以本部署包 `dist` 为准，不需要运行旧 React 项目的构建命令。`enterprise` 是此次制作时原站 `dist` 的本地快照，后续更新原站后需重新同步。

## Docker 镜像与 GitHub Actions

仓库 `main` 分支推送后，原有 `.github/workflows/docker-image.yml` 自动构建并发布镜像，工作流不做修改。自 2026-11 起镜像由 Nginx 改为 Node.js（`server/server.js`，Express）：同时提供 `dist` 静态站点和数字人 / 记忆知识库 / Skill 商店后台接口。Docker 构建会检查各版本入口、后台页和关键素材存在并校验 `server.js` 语法，然后发布至 GHCR：

`ghcr.io/bjwlxyzhuzhu/aishalong:latest`

同时沿用 `sha-<短提交SHA>` 与版本标签规则。Actions 使用自动提供的 `GITHUB_TOKEN`，不需要将个人访问令牌保存为仓库 Secret。工作流也支持在 Actions 页面手动运行。

```sh
docker pull ghcr.io/bjwlxyzhuzhu/aishalong:latest
docker run -d --name nexai-salon --restart unless-stopped -p 8080:80 -v /opt/salon:/data ghcr.io/bjwlxyzhuzhu/aishalong:latest
```

访问服务器的 8080 端口即可看到统一入口。正式域名 `salon.tokenone.work` 的 DNS、HTTPS 证书及反向代理由部署方配置，本工作流不会修改 DNS 或自动部署到服务器。新建 GHCR 包默认可能为私有；如拉取时提示无权限，需使用有 `read:packages` 权限的账号登录 GHCR，或由仓库管理员按实际共享需求调整包的可见性。

远程仓库原有 `docker-compose.portainer.yml`、`docker/nginx.conf` 和 React 源码保持保留。Portainer 仍可沿用原 Stack：服务 `aishalong`、`8080:80`、宿主机 `/opt/salon` 挂载到容器 `/data`。数字人后台会把配置（DeepSeek Key、管理员密码哈希）写入 `/data/config.json`，知识库写入 `/data/kb/`，请保留该挂载，否则重建容器会丢失数据。新镜像直接打包已验证的 `dist`，不会执行旧 React 源码的构建命令而覆盖统一入口。

## 数字人与管理后台

- 首页右下角为“朱丽叶老师数字分身”，头像在两张形象照中随机出现，对话通过 `/api/chat` 以流式方式调用 DeepSeek（OpenAI 兼容接口），回答前先检索记忆知识库。
- 页面最下方“管理员登录”进入 `/admin/`：上传或粘贴课堂实录、讲座培训、企业沟通的文字稿（如千问录音纪要导出的文字，txt/md/srt/vtt），也可直接上传 PDF、Word（.docx）文档，服务器用 pdfjs-dist / mammoth 自动提取正文入库（原文件不保留；扫描版 PDF 无文字层，需先做文字识别），配置 DeepSeek 接入、数字人人设与每日对话上限、修改密码。
- 管理员初始密码：在 Portainer 环境变量里设置 `ADMIN_PASSWORD`；不设置则首次启动随机生成，打印在容器日志，并写入 `/opt/salon/admin-initial-password.txt`，首次登录后请修改。
- 对话模型支持三种接入：DeepSeek 官方（https://api.deepseek.com）、TokenOne 中转站（NewAPI，https://token.agentone.work，自动补 /v1，可直接粘贴 `newapi_channel_conn` 连接串）、自定义 OpenAI 兼容接口；每种各存一套 Key，点“保存并启用”切换，“获取模型列表”可读取可用模型。
- API Key 只保存在服务器 `/data/config.json`，界面只显示脱敏后的值，前端接口不返回 Key。
- 本地运行：`cd server && npm ci && PUBLIC_DIR=../dist DATA_DIR=./data PORT=8080 node server.js`。

## Skill 商店与智能体作品

首页右上角“Skill 商店”“智能体作品”的内容都在管理后台维护：
- 后台“Skill 商店”：粘贴 SkillHub 技能页网址即可自动抓取名称、说明、版本、分类、图标、下载地址、安装提示词，并读取 Zip 内 SKILL.md 小标题作为主要功能；SkillHub 下载量每 6 小时自动刷新（也可在后台手动刷新），并显示在首页卡片上。服务器需能访问 skillhub.cn。不在 SkillHub 的 Skill 也可上传压缩包（zip / .skill，≤50MB），系统读取包内 SKILL.md 自动填写名称、说明和版本，并生成下载地址和安装提示词；也可以只填 SkillHub 等外部链接。
- 后台“智能体作品”：上传、编辑、删除、排序作品，设置演示地址、GitHub 地址、其他链接，可上传攻略 PDF 等附件，勾选“置顶推荐”显示为大卡片。
- 标签：Skill 与作品都可设置多个标签，首页弹窗顶部按标签筛选（显示每个标签的数量）；SkillHub 抓取时自动带入其子分类作为标签。
- 详情卡片：首页点击任意 Skill 或作品卡片弹出详情。作品详情显示“作品说明”和“获奖证书”（后台上传证书图片或 PDF，点击看大图）；Skill 详情显示功能说明、主要功能、下载量和安装方法。
- 数据保存在 `/data/catalog/`（skills.json、works.json、files/ 上传文件），升级镜像不丢失；首次启动时从 `dist/portal-assets/skills.json`、`works.json` 导入初始内容，之后以后台数据为准。条目删除后其上传文件会自动清理。

## 交互与适配

- 教育版、企业版支持快捷导航、底部入口和展开菜单三种进入方式。
- 政务版可从首页底部入口和展开菜单进入，支持键盘访问。
- 首页版本区为四组，悬停（电脑）或点按（手机）弹出二级菜单，展开菜单同样分组：
  - 01 教育系列：教育版、入学规划（美术设计）、前沿技术（计算机）、教师技能（外国语）、青少年科学探究建模大赛（后四项为外链）
  - 02 企业系列：工具培训（原企业版）、商业银行
  - 03 机关单位：政务版、狱警版、医疗版
  - 04 短视频：千阳果树、农技专班、畜牧专班（外链）
- 首页右上角“智能体作品”按钮：教育系列作品墙的 10 个智能体（演示地址 + GitHub 源码）及“AI实验室安全仿真演练”（https://shiyanshi.app.tokenone.work/ ，附下载攻略 `dist/portal-assets/zhian-guide.pdf`）。
- 首页右上角“讲师介绍”按钮弹出讲师简介（内容取自企业版讲师页，头像 `dist/portal-assets/lecturer-portrait.webp`）。
- `dist/bank/`：商业银行员工培训《让AI智能体成为工作搭子》——“AI 星环”大屏（three.js：中心总调度 + 12 个岗位智能体），8 个课程站点；二维码指向 https://salon.tokenone.work/bank/ 。
- 展开菜单支持遮罩关闭、Escape 关闭及键盘焦点循环。
- 首页提供 `https://salon.tokenone.work` 的真实二维码，已做解码核验；域名解析与正式服务器绑定仍需由部署方完成。本次不会改变 DNS。
- 暂停按钮同时控制视频与 3D 浮动；尊重系统减少动态效果设置，页面隐藏时暂停。
- 视频未就绪时显示静态回退图；WebGL 不可用或模型失败不影响课程入口。
- 首屏采用单个 HTML 内联 CSS/JS，重型媒体和 Three.js 随包本地化，避免依赖第三方 CDN。

## 素材来源

背景视频、静态图与小狐狸模型取自用户提供的设计提示词中三个 CloudFront URL；本项目未自行验证其商业再分发授权，公开商业使用前应确认素材权利。

Three.js 来自 jsDelivr 官方 npm `three@0.160.0` 分发，许可证随 `dist/portal-assets/vendor/LICENSE` 提供。两套课程内原有第三方链接、素材和网络服务依赖保持不变。

Questrial 与 Urbanist 字体来自 Google Fonts，字体及 OFL 许可证已随包本地化。

## 匠链 · 智能体货架平台（`/jianglian/`）

宝鸡装备制造业智能体货架平台的移动端 MVP（PRD V0.1），在“智能体作品”中置顶展示，入口 `/jianglian/`，可“添加到主屏幕”（PWA）。

- **三步守门**：合规四档判定（公开/内部/敏感/涉密，本地规则与合规智能体取更严格结果；涉密在本机直接拦截，不发送、不进离线队列）→ 本机脱敏（同一实体同一占位符，长按追加脱敏，恢复后重新判定；对照表只存手机 IndexedDB，答案回来在本机还原）→ 问法优化（五要素、清晰度分数、【请补充：……】，第一次使用 3 屏引导）→ 带工匠署名的智能体作答。公开内容跳过问法优化时，从首页到结果 4 次点击。
- **服务端强制守门**：`server/jianglian.js` 挂在 `/api/jl`。`/compliance` 只接收脱敏后的文本，非涉密时签发 HMAC 合规票据（24 小时）；`/ask/:productId` 无票据返回 401，文本被修改过会在服务端重新做规则判定，涉密返回 403。票据密钥保存在 `/data/jianglian/ticket.key`。
- **大模型**：沿用管理后台“对话模型”配置的通道（DeepSeek / TokenOne / 自定义），用于合规复核、提示词教练和业务智能体作答；未配置 Key 时自动退回规则版，演示照常可用。每天调用上限默认 3000 次，可用环境变量 `JL_DAILY_LIMIT` 调整。
- **页面**：干活（首页按住说话/拍照/打字、选择智能体、合规、脱敏、拦截、问法、结果、待审批）；货架（产业链 8 条 × 岗位族 7 类筛选、搜索、详情、工匠主页、管理员开通）；师徒（今日练习、错题与点评、工匠工作台：语音点评、Skill 修改建议审核、影响力）；我的（角色切换、提问记录、问 AI 学习中心、合规记录导出、字号三档与深色模式）。
- **可观测**：`GET /api/jl/stats` 返回各步耗时、各密级数量、拦截数、问法采纳/跳过、反馈数，不含原文。
- **数据**：工匠、Skill、练习题为演示数据（`dist/jianglian/data.js`），工匠只显示姓氏；规则与企业合规配置在 `dist/jianglian/rules.js`，浏览器与服务端共用同一份。审批、练习进度、合规记录等 MVP 阶段保存在本机。
- **作品上架**：`works.json` 中带固定 `id` 的条目会在新镜像启动时补发到线上作品列表一次（记录在 `/data/catalog/seed-seen.json`），后台删除后不会再出现。

# 网站访问统计

## 查看方式

打开 `/stats/` 或英文版 `/en/stats/`，点击「连接 Google Analytics」，使用拥有
**David Homepage** 读取权限的账号完成只读授权。网页作者登录只用于文章批注。

- **先看最近几天。** 默认显示含今天在内的近 7 天，优先选中最近有数据的已结束日期。
  每日表按日期倒序列出活跃访客、浏览次数和人均互动时长。点日期行或趋势图选中某天，
  用日期旁的箭头切换前后天。手机上可以在每日表和趋势图之间切换。
- **看当天的访问明细。** 同一行展示页面、城市和地区、会话来源与媒介、设备、
  活跃访客、浏览次数和人均互动时长。切到「按页面」或「按地区」可查看相应分组，
  「查看整个时段」恢复区间明细。顶部总计、下方的热门页面、来源、地图、设备和
  浏览器排行始终对应所选区间。近 30 分钟活跃用户单独统计。
- **看月度。** 「本月」指媒体资源时区当月 1 日至今天，对比上月同期，遇到短月
  截至上月最后一天。「近 30 天」始终包含今天和之前的 29 天，跨月也适用。
  超过 7 天时可滚动每日表或用「跳转日期」直接选一天。时区尚未获得时暂不能选择「本月」。
- **看单个访客的事件。** 展开「如何查看单个访客的访问记录？」进入
  [GA4 探索模板库](https://analytics.google.com/analytics/web/#/?pagename=analysis-template-gallery)。
  Google 可能打开上次访问的媒体资源，先确认选中 **David Homepage**，再选择
  [用户分层图表（User explorer）](https://support.google.com/analytics/answer/9283607?hl=zh-Hans)。
  选日期、点用户标识，按时间展开 `page_view` 查看页面。标识通常代表浏览器或设备，
  无法证明真实身份，事件之间的间隔也不能直接当作阅读时间。站内不拼接逐人轨迹。

## 排除自己的访问

**所有人的统计页访问都不计数。** 打开 `/stats/`、`/zh/stats/` 和 `/en/stats/`
时，根布局在初始化前设置 Google 的停用标志，不排队采集命令，也不加载采集标签。
站点地图进入统计页和统计页返回首页都使用普通链接加载新文档。新增统计页入口时
同样使用普通链接，避免前一页的增强型衡量记录站内路由变化。

**本机排除对全站生效。** 在正式站点的每个浏览器配置中成功读取一次本站 GA4 报表，
本机就会自动保存排除设置。只打开统计页、拿到 Google 授权但没有本站权限、登录
文章批注工具，都不会自动保存。统计页顶部会显示当前状态。也可展开「管理」手动
排除或恢复，无需重新授权。手动恢复统计后，再次读取报表仍尊重这一选择。

- 设置只在当前站点的 `localStorage` 保存 `analytics-excluded`。值为 `true` 表示排除，
  `false` 表示手动恢复，未设置时才自动排除。不会保存账号、访问令牌或报表内容。
- 中英文共用同一设置。更换网络仍有效。新设备、其他浏览器、无痕窗口或清除网站
  数据后，需要分别设置。本地和预览环境不采集，预览中的设置不影响正式域名。
- 其他已打开的本站页面收到 `storage` 事件后立即停用采集，从历史缓存恢复时也会
  重新检查。恢复统计时其他内容页会刷新，当前统计页不刷新、不计数，报表连接保留。
- 排除只影响之后的采集。首次设置前已发送的访问无法撤回，不能按城市或设备猜测
  哪些历史访问属于本人。浏览器阻止保存时会提示无法确认排除。未改动 GA4 后台过滤器。

## 访客详情口径

| 报表 | GA4 维度 | 指标 |
| --- | --- | --- |
| 区间总计、上期总计 | 无 | 浏览次数、活跃用户、会话、总互动时长、平均会话时长 |
| 每日访问 | `date` | 同区间总计 |
| 单日或区间明细 | `country`、`region`、`city`、`deviceCategory`、`sessionSourceMedium`、`pagePath` | `screenPageViews`、`activeUsers`、`userEngagementDuration` |
| 明细按页面 | `pagePath` | 同上 |
| 明细按地区 | `country`、`region`、`city` | 同上 |
| 区间国家、城市、设备、浏览器排行 | 分别按 `country`、国家＋地区＋城市、`deviceCategory`、`browser` | `activeUsers` |
| 区间具体来源与媒介 | `sessionSourceMedium` | `sessions` |

**平均会话时长**直接读取 `averageSessionDuration`，单位为秒。
**人均互动时长**用当前行的 `userEngagementDuration`（秒）除以同一行的
`activeUsers`。互动时长衡量页面获得焦点的时间，无法确认实际阅读时长。
没有对应会话或活跃访客时，时长显示「—」。有效的 0 秒保留，正数不足一秒单独标记。
详见 [Google 对用户互动度的定义](https://support.google.com/analytics/answer/11109416?hl=zh-Hans)。

位置由网络信息推断，可能对应代理或运营商出口。城市缺失时保留可用的省州或国家，
无法确定时显示未知。每行代表一组条件，同一访客可能出现在多行。合并中英文页面
只累加浏览量，跨路径去重人数未知时不展示该项。全站活跃人数直接读取区间总计。

明细每次用一次 `runReport` 按所选分组查询，按浏览量排序取前 200 组，每页 8 组。
返回的 `rowCount` 更大时明确提示截断。选择新日期、切换分组和重试只刷新明细，
不重新请求区间概览。详情的加载、报错和受限提示独立，失败不会清空其他报表。

令牌与报表仅保留在当前页面内存，刷新／关闭后需要重新连接；授权过期或断开连接会
清除本页数据。断开不会撤销 Google 账号中已授予的权限，可在 Google 账号的第三方
连接设置中撤销。作者工具登录仍只用于文章批注，不能授予 GA4 数据访问权限。

未配置 OAuth Client ID 时会明确显示配置待完成，不会显示示例数字或伪造的零。

GA4 配置集中在 `src/config/analytics.ts`：账号 `385095568`、媒体资源 `525415859`、
Web 衡量 ID `G-6S2MZXN5QQ`、正式主机 `david188888.github.io`。

## 统计范围与口径

- 根布局先检查统计页路径和浏览器排除设置。符合采集条件的首页、Insights 列表和正文、项目、CV、
  publications、其他子页及中英文版本全部汇总到同一媒体资源，保留各自页面路径。
- 用户直接打开文章即可记录，不必先经过首页。Google 的增强型衡量负责首次加载与
  History API 导航，包括客户端跳转、前进和后退；站点不手动发送第二份 `page_view`。
- **浏览次数（Views）**按页面浏览累加：首页 → 一篇文章通常是两次浏览。
- **活跃用户（Active users）**与 **会话（Sessions）**由 GA4 识别与处理，
  全站人数应看全站指标，不能把各页面的用户数相加。不同设备、隐私设置会影响识别。
- PDF 等直接静态附件不执行 JavaScript，不能当作
  HTML 页面记录；Google 已启用的文件下载衡量可记录站内下载链接点击。
- 标签只在正式主机加载；localhost、127.0.0.1 和其他预览域名不会向真实媒体资源发送数据。
- 数据从上线后开始收集，不补回此前未记录的访问；常规报表有处理延迟。

Google 为该衡量 ID 下发的公开标签配置于 2026-10-16 包含
`vtp_enablePageView: true`、`vtp_enableHistoryEvents: true`，以及目标数据流的
`__ccd_em_page_view.vtp_historyEvents: true`。这些是当时的配置证据，并不表示
正式站点已部署或 Google 已收到事件。后台设置改变后需重新验收。当前已通过 Data API 读取到该媒体资源的真实历史报表，但这不能代替下方逐页事件次数的验收。

## 站内报表口径

- 首次打开用 `6daysAgo..today`，由媒体资源时区解释。获得报表时区后按固定日历日期
  查询选中的日期和区间，跨午夜查看明细时仍和概览一致。刷新后重新计算日期。
  今天、近 7、30、90 天均与紧邻的前一个等长区间比较。
- 第一个 `batchRunReports` 查询区间总计、每日数据、热门页面、渠道及上期总计。
  第二批独立查询国家、城市、设备、浏览器和来源。`runRealtimeReport` 独立读取近
  30 分钟活跃访客，无法据此判断此刻是否仍然在线。
- 无数据、加载、缺少权限、超额、请求超时、无效响应分别展示。日期缺失留空，
  趋势图在缺失处断开。报表受隐私阈值、抽样等限制时提示。
- 不自动轮询。手动刷新或切换范围时重新查询，15 秒超时。切换日期丢弃晚到的
  旧明细，切换范围、断开、过期和卸载使所有旧请求失效。
- 以上只涉及现有 GA4 只读报表，不新增事件采集、访客标识、数据导出或后端存储。

## Google Cloud 与 OAuth 配置

1. 专用项目 `david-homepage-analytics`（编号 `486642833218`），启用
   `analyticsdata.googleapis.com`。2026-10-16 已在控制台确认启用。
2. Google Auth Platform 创建应用信息，个人 Gmail 使用 External、Testing，添加
   自己的账号为测试用户。此为个人私用看板，不需要向公众提供私人报表。
3. 创建 Web 应用 OAuth 客户端，授权 JavaScript 来源包括
   `https://david188888.github.io`，本地按实际使用加入 `http://localhost:4317`
   等来源（scheme、host、port 必须完全一致）。GIS popup token model 不使用重定向 URI。
4. 只申请 `https://www.googleapis.com/auth/analytics.readonly`。此作用域可读取授权账号
   有权访问的 Analytics 数据，站点代码仅查询媒体资源 `525415859`。
5. 将公开 Client ID 写入本机 `.env.local` 的
   `NEXT_PUBLIC_GOOGLE_ANALYTICS_CLIENT_ID`；GitHub Actions 仓库变量设置为
   `GOOGLE_ANALYTICS_CLIENT_ID`。客户端密钥不使用、不放进仓库或网页。
6. 配置／修改后重新构建。用户亲自确认实际 Google 授权后，核对真实 API 响应和页面数值。
   发布前检查正式 origin 已列入授权来源。Google 项目如尚在 Testing，只允许所列测试账号。

### 已完成的配置

- Cloud 项目已创建，Analytics Data API 已启用。
- 用户已接受用户数据政策，Google 控制台已确认创建 OAuth 应用配置。
- Web 客户端 `David Homepage Stats Web` 已经用户确认并创建，公开 Client ID 已写入被忽略的 `.env.local` 和 GitHub Actions 仓库变量。
- 允许来源为正式网站、`http://127.0.0.1:4317`、`http://localhost:4317` 与 `http://localhost`；没有重定向 URI。
- 初次连接时的测试名单缺失错误（`403 access_denied`）已通过加入当前账号解决。
- 已在 Cloud 受众页面保存当前账号为唯一测试用户，控制台确认 1 个测试用户；重新连接后已成功读取真实历史报表。
- 实时 API 在没有活动时实际返回 HTTP 200 与仅含 `kind: analyticsData#runRealtimeReport` 的响应。解析器已兼容此明确空响应，其他缺失／损坏响应仍报错。
- 发布状态以 GitHub Pages 部署记录为准；本地成功不代表正式来源的授权流程已验收。

## 上线验收

本地先跑 `npm run test:run` 和 `npm run build`。测试验证正式主机的一次初始化、
排队顺序和预览排除；静态导出应在所有 HTML 路由包含 `ga4-init`。

发布后在未拦截 Google Analytics 的浏览器中验证：

1. GA4 管理 → 数据流 → Web → 增强型衡量 → 网页浏览 → 高级设置，确认
   「网页加载」与「基于浏览器历史记录事件的网页更改」均启用。
2. 使用未排除的独立浏览器，直接打开一篇文章，然后从首页进入该文章、其他内容页、中英文版本，
   再测试前进和后退。Chrome Network 应看到 `g/collect` 请求：
   `tid=G-6S2MZXN5QQ`、`en=page_view`，`dl` 为对应地址，
   一次真实页面导航对应一次页面浏览，且标题、来源页正确。
3. 在 GA4 Realtime / DebugView 检查相同页面路径和事件次数。浏览器发出请求
   与 GA4 已收到数据是两项验收，不能只凭脚本存在宣称已完成。
4. 直接进入统计页或经站点地图进入，在授权前后均不应出现统计页的 `g/collect`。
   成功读取报表后，检查顶部的排除状态。此时再打开文章和首页，也不应加载采集标签。

本地静态预览刻意不加载 Google 标签，因此本地通过不代表线上收数已验证。

### 2026-10-16 本地验证记录

- 391 项 Vitest 通过；Next.js 静态构建（含类型检查）通过。
- 44 个导出 HTML 均包含全局 `ga4-init`；中英文统计页都指向正确媒体资源。
- 浏览器验证 1280px 桌面，以及 320px 中英文页面无横向溢出；本地存在引导脚本，
  但没有加载外部 Google 标签。可选作者登录能展开并显示错误凭据提示。
- 原始全站标签已通过 PR #21 合并，GitHub Pages Actions `38767476215` 的 build／deploy 均成功。
- 正式主机的请求次数、`page_location` 与 GA4 实际收数仍待浏览器及官方报表验收；部署成功不等于已收数。

### 2026-10-16 站内看板本地验证

- 412 项 Vitest 通过，静态构建通过，`git diff --check` 通过。
- 覆盖区间口径、总计解析、空报表、无效日期／指标、HTTP 错误、取消、过期、旧授权回调和旧范围响应隔离。
- 已验证中英文未配置状态，320px 页面均无横向溢出；真实授权后的桌面历史报表已显示。
- 带真实 Client ID 的构建通过；本地 Google 授权组件加载成功，连接按钮可触发授权流程。
- 真实账号连接及历史报表读取已通过；真实实时空响应已通过解析回放与回归测试。修复后的实时卡片、授权后窄屏布局及正式来源授权流程尚未完成浏览器复验。

### 2026-10-16 访客详情与浏览器排除验证

- 430 项 Vitest 通过，生产静态构建及类型检查通过。
- 标签初始化测试覆盖保存的排除设置、加载前停用、跨标签页变更／清除同步、
  存储失败、预览排除及保留其他隐私工具设置的停用标志。
- 真实浏览器在本地静态预览验证点击排除后的保存、刷新、状态文案与无采集标签，
  并验证英文路由共享设置，以及「恢复统计」的反向切换。
- 中英文使用固定本地响应模拟授权和报表，验证 320px／1280px 无横向溢出，
  地区层级、未知位置、设备类型和长来源网址正常显示。此步骤没有读取真实 GA4 报表，
  固定数据不能视为真实访客记录或真实 OAuth 验收。
- 新增详情查询与正式站点的排除效果仍需部署后通过实际 Google 授权和 Network 收数
  检查验收；本地预览按设计不会向真实媒体资源发送采集事件。

### 2026-12-30 按天查看与时长验证

- 本地测试覆盖报表时区、跨年和月底、按日期与分组独立查询、时长小数与零值、
  缺失日期、响应覆盖和授权过期。生产静态导出通过。
- 独立浏览器在本地静态站点验证 `/stats/`、`/zh/stats/` 和 `/en/stats/` 能加载
  Google 授权组件，未加载正式采集标签。模拟授权与报表验证日期列表和趋势图联动、
  月度跳转、地区和页面视图、键盘操作、窄屏、长来源、分页、重试与过期清空。
- 用独立浏览器拦截正式域名并返回本地构建，用模拟的 Google 脚本和报表验证统计页
  停采、普通访客回到首页、成功读取后自动排除、无权限时不保存、跨标签页同步、
  存储失败和手动恢复。没有向正式媒体资源发送测试访问。
- 仍需在本人授权后与 GA4 核对一天及一个月的总计、两种时长、明细组合和受限提示，
  并确认模板库打开的媒体资源与用户分层图表可用。模拟数据仅供验证界面。

## 官方参考

- [GA4 单页应用衡量](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications)
- [页面浏览及避免重复计数](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [Next.js Script](https://nextjs.org/docs/app/guides/scripts)
- [Analytics Data API batchRunReports](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/batchRunReports)
- [Google Identity Services token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model)
- [GA4 Data API schema](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema)
- [Google 标签停用开关](https://developers.google.com/tag-platform/security/guides/privacy)
- [GA4 地区化数据收集](https://support.google.com/analytics/answer/11598602?hl=zh-Hans)

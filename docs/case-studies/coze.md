---
title: 案例：扣子（Coze）
dataAsOf: 2026-12
description: 拆解字节跳动扣子的 harness 设计——把循环、工具、记忆、规划、子代理全部做成可视化产品功能的「平台型」路线，与 Claude Code 的 CLI 原语型构成设计空间的两极，以及低代码 harness 的能力天花板在哪里。
---

# 案例：扣子（Coze）

> 字节跳动出品的一站式 AI 智能体（Bot）开发平台：海外版 Coze 于 2023 年 11 月上线试水，国内版「扣子」2024 年 2 月 1 日正式发布（[InfoQ 对扣子负责人的访谈](https://mp.weixin.qq.com/s?__biz=MjM5MDE0Mjc4MA==&mid=2651251695&idx=1&sn=d447fc03a68cd0adbc38721c04b159aa)）。用户不写代码，在可视化界面里编排提示词、插件、工作流、知识库，搭出一个 Bot，再一键发布到豆包、飞书、微信等渠道。

本站前面的案例——[Claude Code](/case-studies/claude-code)、[LangGraph](/case-studies/langgraph)、[SWE-agent](/case-studies/swe-agent)——讨论的都是「给开发者用的 harness」：harness 是代码，是你可以 fork、魔改、部署的软件。扣子代表另一个物种：**harness 本身被做成了 SaaS 产品**。你在[组件章](/guide/anatomy)读到的每一个概念——循环、工具、记忆、规划、子代理、权限——在扣子里都对应一个看得见、点得着的产品功能。它因此成为观察「harness 概念如何产品化」的最佳样本。

本文的论点：**扣子是把 harness 设计空间整体「降维」成图形界面的一次尝试——它换来了前所未有的低门槛，代价是把决策权从开发者手里收走，交给了平台预设的菜单。** 这个交换在客服、营销、办公自动化这类场景极其划算，在开放任务上则迅速触顶。

## 一份「可以点」的组件目录

读扣子最好的方式，是拿[Harness 的解剖](/guide/anatomy)的组件清单逐项核对。几乎每一项都有对应的产品功能：

| Harness 组件 | 扣子里的形态 | 本站对应章节 |
| --- | --- | --- |
| 提示词 / 人设 | 编排面板的「人物设定与回复逻辑」文本框 | [上下文工程](/components/context-engineering) |
| 工具系统 | 插件商店（官方 + 第三方插件）、自定义插件 | [工具系统](/components/tools) |
| 规划 | 工作流（人工预设流程）+ 单 Agent 的自主循环 | [规划与任务分解](/components/planning) |
| 知识库（RAG） | 上传文档 → 自动分段、向量化、召回测试 | [记忆系统](/components/memory) |
| 记忆 | 变量、数据库（结构化表）、长期记忆库三档 | [记忆系统](/components/memory) |
| 子代理 | 多 Agent 模式：画布上连接多个 Agent 节点 | [子代理](/components/subagents) |
| 循环 | 单 Agent 模式内置的对话-工具调用循环 | [Agent 循环](/components/agent-loop) |
| 观测 | 试运行面板、运行详情、Coze Loop（罗盘）评测平台 | [可观测性](/components/observability) |
| 权限 / 发布 | 渠道审核、团队空间协作、API 鉴权 | [权限与人机协作](/components/permissions) |

Coze Studio 的开源 README 里有一句很能说明设计意图的话：在扣子中，**工作流、插件、数据库、知识库、变量被统称为「资源（resources）」**——也就是说，这些在代码型 harness 里是架构决策的东西，在扣子里被统一抽象成「可以创建、管理、挂载的资产」。这是平台化的核心动作：把架构问题变成资产管理问题。

## 三种控制流：工作流、单 Agent、多 Agent

扣子的编排能力可以分成三档，恰好对应[规划章](/components/planning)里控制流自由度由低到高的光谱：

**1. 工作流（Workflow）—— 人画的 DAG。** 可视化画布上拖拽节点：大模型节点、插件节点、代码节点（支持 JavaScript/Python）、知识库检索、条件分支、循环。流程完全由人定义，模型只在 LLM 节点内部做理解和生成。这是 Anthropic 所说的「workflow」一极，也是扣子处理确定性业务（信息收集表单、固定步骤的内容生产流水线）的主力形态。

**2. 单 Agent —— 内置的自由循环。** 默认模式：人设提示词 + 插件 + 知识库，模型自主决定何时调插件、何时查知识库、何时回复。平台不提供（也不暴露）循环的内部结构，你只能通过提示词和「插件何时触发」的自然语言描述去影响它。

**3. 多 Agent 模式 —— 路由 + 分工的图。** 官方文档描述：在画布上添加多个 Agent 节点并连接，每个节点有独立的提示词、插件和工作流；「开始」节点根据用户输入和各节点的**适用场景描述**把任务分发下去（[扣子官方文档：多 Agent 模式](https://docs.coze.cn/guides_multiagent)）。本质是 supervisor 路由模式的可视化版本——和 LangGraph 的图异曲同工，但节点间连线的语义是「任务移交」而非「状态流转」。

<div class="dg-wrap"><div class="dg-head"><div><div class="dg-badge">COZE CONTROL MODES · 自由度递增 / 可控性递减</div><div class="dg-title">扣子（Coze）平台的三档控制流</div></div></div><div class="dg-body"><div class="dg-g3"><div class="dg-box emerald"><div class="dg-label"><span class="dg-tag emerald">LOW FREEDOM</span><span>1. 工作流</span></div><div class="dg-desc">LLM 节点 → 插件节点 → 代码节点 → 条件分支<br/><strong>人定流程</strong>（最可控）</div></div><div class="dg-box brand"><div class="dg-label"><span class="dg-tag brand">BALANCED</span><span>2. 单 Agent</span></div><div class="dg-desc">人设 Prompt → 内置循环 ⇄ 插件调用<br/><strong>平台管循环，你只管人设</strong></div></div><div class="dg-box violet"><div class="dg-label"><span class="dg-tag violet">HIGH FREEDOM</span><span>3. 多 Agent</span></div><div class="dg-desc">开始节点路由 → Agent A / Agent B（各自独立人设/插件/工作流）<br/><strong>模型决定移交给谁</strong></div></div></div></div></div>

::: info 一个值得注意的缺位
三档里**没有** Claude Code 那种「模型自己维护 todo list、自己决定步数上限」的交织式规划。扣子的 agent 在单次对话内循环，但跨会话的规划状态、可审批的计划工件并不在产品菜单上。低代码平台倾向于把「任务结构」前置给搭建者画好（工作流），而不是留给运行时的模型即兴发挥——这与它的目标用户（非工程师）完全自洽。
:::

## 插件、知识库、记忆：组件的产品化样本

**插件 = 工具生态的托管市场。** 扣子把工具做成了插件商店：官方插件覆盖联网搜索、图像理解、文档处理等常见能力，第三方开发者也可以把自有 API 包装成自定义插件上架。对比 [Claude Code 的工具哲学](/case-studies/claude-code)——「给模型 grep 和 bash，让它自己组合」——扣子是反方向的极端：每个工具都被封装成带表单参数的产品卡片，模型只需要填槽。这让工具调用的成功率对弱模型友好得多，但也意味着**工具能力的边界就是商店的货架**，货架上没有的，就要自己写代码包装。

**知识库 = RAG 的一站式封装。** 上传 PDF、网页、表格，平台自动完成分段、向量化、索引，提供召回测试面板；还分文本、表格、照片三种知识格式。组件章里「检索策略、分块大小、embedding 选型」这些工程决策，被压缩成几个开关。

**记忆 = 三档显式产品。** 变量（会话内的键值对）、数据库（结构化表格，模型可通过自然语言读写行记录，即官方所说的长期记忆的数据库存储能力）、长期记忆（新版记忆库，按用户 UID 隔离存储与召回，见[官方文档](https://docs.coze.cn/guides_long_memory)）。这三档对应[记忆章](/components/memory)里「工作记忆 / 结构化状态 / 持久化事实」的经典分层——扣子大概是第一个把这套分层直接做成 GUI 的大众产品。

::: tip 产品化的得与失
平台化封装对目标用户是巨大的善意：不会写代码的运营也能搭出带 RAG 和数据库记忆的客服 Bot。但同一动作对工程师是束缚——你无法换 embedding 模型、无法自定义重排、无法审查循环的提示词。**「免配置」的另一面是「不可配置」**，这是所有平台型 harness 的结构性取舍。
:::

## 模型绑定与双版本：字节生态的纵向整合

扣子的模型层是理解其商业逻辑的关键：

- **国内版默认豆包系列模型**（早期为自研云雀大模型），2025 年 2 月计费调整后，新建智能体和工作流默认使用「扣子平台通用的豆包系列模型」，如需火山方舟上的其他模型须手动开通切换（[官方计费公告](https://docs.coze.cn/guides_billing_rules_adjustment)）。模型费用由平台统一出账，扣子是豆包/火山引擎模型的**分发前端**。
- **海外版接入 GPT-4、GPT-3.5 等海外模型**，发布渠道也换成了 Discord、Telegram 等国际平台（[国内/海外版本差异](https://blog.csdn.net/weixin_44276464/article/details/144182795)）。国内版渠道则是字节自家生态优先：豆包、飞书、微信公众号/客服、抖音、掘金、小程序，外加 API 与 Chat SDK（[发布相关报道](https://www.iheima.com/article-369641.html)、[渠道梳理](http://tangshiye.cn/coze-guide/getting-started/13-coze-ai-agent-publishing.html)）。渠道清单并非静态：抖音企业号渠道 2025 年 3 月随平台政策下线，**豆包渠道入口也于 2026 年 7 月 1 日因服务稳定性原因下线**（已发布的智能体不受影响，见[官方更新动态](https://docs.coze.cn/recent-updates)）——「渠道绑定」的价值本身也在随字节内部产品策略波动。

发布渠道值得从 harness 视角多看一眼。代码型 harness 的「交付」是部署脚本；扣子的交付是**渠道绑定**——Bot 搭好后一键出现在豆包 App、飞书群聊或微信公众号里。对业务方来说，harness 的最后一公里（触达用户）被平台消灭了；对平台来说，这也是把开发者锁进字节分发体系的钩子。

## 收费模式：为「调用次数」而非「席位」付费

扣子的商业化是典型云厂商打法（[官方计费公告](https://docs.coze.cn/guides_billing_rules_adjustment)、[火山引擎专业版控制台](https://console.volcengine.com/common-buy/veCoze_Pro%7C%7C7291580783171539244)）：

- **订阅套餐制**（2025 年 4 月起）：个人免费版 / 个人进阶版 / 团队版 / 企业版起步，个人线后扩为免费、进阶、高阶、旗舰、尊享多档，包年包月 + 按量付费混合计费，套餐积分从按天发放改为按月发放（2025 年 9 月起存量套餐分批自动升级，见[官方更新动态](https://docs.coze.cn/recent-updates)）。2026 年下半年这套体系连续三变：10 月 29 日《扣子企业版下线公告》宣告现售企业版分阶段退场——企业标准版/旗舰版 11 月 30 日起停止新售，火山引擎旧版套餐（旧个人进阶版/旧企业版/旧团队版）2026 年 12 月 31 日停售，现售企业套餐 2027 年 12 月 31 日起不再支持新售与续费、超期未用自动退款，官方称正在规划新的企业套餐方案（[官方公告](https://docs.coze.cn/enterprise-plan-discontinuation-notice)，本页已直接核实；[36氪报道](https://www.36kr.com/p/4053357449811588)，第三方口径）；11 月 5 日积分单位调整（25 旧积分 = 1 新积分，购买力不变，[官方公告](https://docs.coze.cn/credits-unit-update)）；11 月 14 日个人版调价（如个人进阶版连续包月次月起 39.9 → 45 元/月，功能权益不变，[官方公告](https://docs.volcengine.com/docs/coze/coze-individual-plan-price-adjustment-notice)）；
- **按量计费的内核未变**：智能体调用 0.002 元/次、知识库 10GB 内免费、模型 token 按豆包定价计，另加每日发放的免费额度（当日有效；2026 年 11 月 5 日起按 25 旧 = 1 新的积分单位折算），统一用「扣子资源包」抵扣；
- **计费主体分离**：使用扣子官方模型的智能体发布到商店后，消耗由**使用者**承担，开发者不为自己的用户买单——这是典型的平台补贴供给侧、做大生态的策略；
- 海外版则是面向个人开发者的订阅积分制（Premium lite / Premium / Premium plus 档位，见[深度剖析字节 Coze/扣子](https://mp.weixin.qq.com/s/G6G-fCt6-FWHKrBEt0nVxg)）。
- **品牌并入 TRAE**（2026 年 12 月 11 日起）：扣子更名「TRAE 轻量版」，官网 coze.cn 迁移至 lite.trae.cn（旧网址过渡期至 2027 年 1 月 7 日），纳入 TRAE 产品与生态体系；新售套餐更名 Lite / Pro / Pro+ / Ultra（对应原个人进阶/高阶/旗舰/尊享），存量套餐权益与已部署的 API 调用地址不受影响（[官方更名公告](https://docs.coze.cn/coze-brand-upgrade-for-team)、[IT之家报道](https://www.ithome.com/1/037/209.htm)）。「扣子」作为独立品牌的时代至此结束。

2025 年 7 月 26 日，字节进一步把核心引擎开源：[Coze Studio（开发平台）与 Coze Loop（罗盘，prompt 调试与评测平台）以 Apache 2.0 协议放上 GitHub](https://github.com/coze-dev/coze-studio)，后端 Golang、前端 React + TypeScript，工作流画布基于开源的 FlowGram 引擎，Agent 运行时基于 CloudWeGo 的 Eino 框架，最低 2 核 4G 可本地部署。开源回答了「平台型 harness 怕被锁定怎么办」的问题——你可以把整套低代码 harness 抱回自己机房。

## 平台型 vs CLI 原语型：设计空间的两极

把扣子和 Claude Code 并排，能看到 harness 设计空间最宽的一段光谱。两者都是「成功的 agent 产品」，但对同一个问题给出了相反答案：

| 维度 | 扣子（平台型） | Claude Code（CLI 原语型） |
| --- | --- | --- |
| harness 的存在形式 | 托管 SaaS，GUI 配置 | 本地进程，代码 + 文本文件 |
| 用户是谁 | 运营、产品经理、小商家 | 工程师 |
| 控制流 | 人画工作流 / 内置循环 / 多 Agent 图 | 一个主循环，模型全权 |
| 工具 | 插件商店，表单填槽 | grep/bash 等 Unix 原语 |
| 记忆 | 变量/数据库/记忆库，GUI 管理 | 一个 Markdown 文件 |
| 模型 | 平台绑定（豆包），弱可替换 | 自家模型但 harness 与模型分层 |
| 扩展边界 | 自定义插件、代码节点、API | 整个 shell 生态、MCP、hooks |
| 分发 | 渠道一键发布（豆包/飞书/微信） | 无分发层，嵌进 CI/脚本 |
| 失败时的调试 | 试运行面板看节点输入输出 | 看轨迹、改提示词、改代码 |
| 能力天花板 | 平台菜单 | 模型能力 × 用户想象力 |

这张表的分歧可以归结为一个选择：**复杂度由谁承担**。扣子把复杂度收进平台（内部处理检索、循环、记忆），用户看到的是菜单；Claude Code 把复杂度让给模型和用户，产品保持极薄。前者赌「绝大多数需求是模板化的」，后者赌「开放任务的价值更高，且模型会越变越强」。

::: warning 低代码 harness 的天花板在哪
从扣子的形态能清楚看到三道天花板。**其一，开放任务不可表达**：工作流要求你能预先画出流程图，而「帮我调研这个选题」「修好这个 bug」这类任务根本没有图——这和 [LangGraph 案例](/case-studies/langgraph)里讨论的困境相同，只是低代码把它放大了。**其二，调试深度受限**：当 Bot 行为不符合预期，你能调的是提示词和开关，看不到循环内部——黑盒面积远大于代码型 harness。**其三，模型红利吃不满**：平台绑定模型与封装意味着新模型的原生能力（更长的上下文、更强的自主规划）要等平台改造菜单才能释放，而薄 harness 几乎即时受益（这正是[模型 vs. Harness](/guide/model-vs-harness)讨论的动态问题）。字节自己的应对耐人寻味：2025 年 4 月推出「扣子空间」（通用型自主 Agent，对标 Manus 的形态，[产品迭代时间线](https://juejin.cn/post/7631794808999608335)）；2026 年 5 月 29 日主平台发布 **扣子 3.0**，定位从「帮你搭一个 AI 助手」转向「帮你拉起一支 AI 团队」——多人多 Agent 协作（一人 + 多 Agent / 多人 + 多 Agent 灵活组合）、多项目独立管理与资产自动沉淀，并且能接入 Claude Code、Codex CLI、OpenClaw 等本地 Agent 作为执行节点（[官方常见问题](https://docs.coze.cn/cozespace_coze_app_faq)、[IT之家报道](https://www.ithome.com/0/958/372.htm)）。在模板化平台之外另开自由 agent 产品线，是把复杂度让给运行时；把代码型 harness 接回画布当节点，则是承认「平台菜单」之外的世界值得搭桥——两个动作合起来，等于官方承认了天花板的存在，也承认了天花板外的世界。
:::

## 判断框架：什么时候平台型 harness 是对的

<div class="dg-wrap"><div class="dg-head"><div><div class="dg-badge">DECISION GUIDE · 要不要选扣子等低代码平台？</div><div class="dg-title">四个问题判断平台型 vs 代码型路线</div></div></div><div class="dg-body"><div class="dg-qlist"><div class="dg-qcard"><div class="dg-qtitle">Q1. 搭建者会写代码吗？</div><div class="dg-branches"><div class="dg-branch"><div class="dg-v"><strong>不会 / 不想</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">平台型</span> 唯一现实选项</div></div><div class="dg-branch"><div class="dg-v"><strong>会，且任务开放</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">代码型 Harness</span> 长期上限更高</div></div></div></div><div class="dg-qcard"><div class="dg-qtitle">Q2. 任务的流程能事先画出来吗？</div><div class="dg-branches"><div class="dg-branch"><div class="dg-v"><strong>能（客服 / 表单 / 流水线）</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">工作流</span> 可控、可审、便宜</div></div><div class="dg-branch"><div class="dg-v"><strong>不能（调研 / 编程 / 探索）</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">自由 Agent</span> 别硬套重型平台</div></div></div></div><div class="dg-qcard"><div class="dg-qtitle">Q3. 你需要触达终端用户的渠道吗？</div><div class="dg-branches"><div class="dg-branch"><div class="dg-v"><strong>需要（豆包 / 飞书 / 微信生态）</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">平台分发优先</span> 分发价值 > 锁定成本</div></div><div class="dg-branch"><div class="dg-v"><strong>不需要（内部工具 / CI）</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">自建 + API</span> 更自由可控</div></div></div></div><div class="dg-qcard"><div class="dg-qtitle">Q4. 数据合规与私有化是硬要求吗？</div><div class="dg-branches"><div class="dg-branch"><div class="dg-v"><strong>是</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">Coze Studio 自部署 / 自建</span> 保证数据边界</div></div><div class="dg-branch"><div class="dg-v"><strong>否</strong></div><span class="dg-arrow-h">→</span><div class="dg-v"><span class="dg-tag brand">托管 SaaS</span> 省心省运维</div></div></div></div></div></div></div>

反模式也同样清晰：**不要因为在扣子上能搭出来，就把开放任务硬塞进工作流**——你会得到一个几十个节点、处处是「LLM 兜底分支」的怪物，维护成本远超直接写代码。平台上的成功案例几乎都是「流程确定性高 + 分发渠道刚需」的组合，这不是巧合。

## 延伸阅读

- [Harness 的解剖](/guide/anatomy)——本文逐项对照的组件框架
- [Claude Code 案例](/case-studies/claude-code)——光谱另一端：CLI 原语型 harness
- [LangGraph 案例](/case-studies/langgraph)——代码界的「画流程图」派，与扣子工作流互为镜像
- [Dify 案例](/case-studies/dify)——开源低代码平台的另一条路线
- [工具系统](/components/tools)——插件商店 vs Unix 原语的完整论证
- [规划与任务分解](/components/planning)——工作流与自主循环的谱系定位
- [记忆系统](/components/memory)——变量/数据库/长期记忆背后的分层理论
- [子代理](/components/subagents)——多 Agent 模式的通用设计问题
- [模型 vs. Harness](/guide/model-vs-harness)——平台绑定模型的利弊分析
- [Harness 设计原则](/practice/design-principles)——从本案提炼的可迁移取舍

## 参考资料

- [扣子官方文档：多 Agent 模式](https://docs.coze.cn/guides_multiagent)——开始节点分发、适用场景、节点独立配置
- [扣子官方文档：专业版计费规则调整公告](https://docs.coze.cn/guides_billing_rules_adjustment)——资源点、资源包、默认豆包模型、计费主体
- [扣子官方文档：长期记忆](https://docs.coze.cn/guides_long_memory)——记忆库、按用户 UID 隔离
- [火山引擎：扣子专业版购买页](https://console.volcengine.com/common-buy/veCoze_Pro%7C%7C7291580783171539244)——0.002 元/次等定价细节
- [GitHub: coze-dev/coze-studio](https://github.com/coze-dev/coze-studio)——开源仓库、Apache 2.0、技术栈（Golang/React/Eino/FlowGram）、「资源」概念
- [InfoQ：扣子官宣开源，负责人独家披露（2025 年 7 月）](https://mp.weixin.qq.com/s?__biz=MjM5MDE0Mjc4MA==&mid=2651251695&idx=1&sn=d447fc03a68cd0adbc38721c04b159aa)——2023 年海外试水、2024 年 2 月国内上线、开源决策
- [i 黑马：字节版 GPTs「扣子」上线（2024 年 2 月）](https://www.iheima.com/article-369641.html)——国内版发布、豆包/飞书/微信渠道
- [CSDN：扣子教程——国内版与海外版差异](https://blog.csdn.net/weixin_44276464/article/details/144182795)——云雀 vs GPT 系列模型、双站点
- [深度剖析字节 Coze/扣子（产品分析长文）](https://mp.weixin.qq.com/s/G6G-fCt6-FWHKrBEt0nVxg)——海外版订阅积分制、国内/海外付费模式差异
- [AI 工具集：扣子 Coze 功能盘点](https://ai-bot.cn/sites/6791.html)——扣子 2.0/3.0、Agent Plan、长期记忆等产品演进
- [掘金：Coze 扣子实战全攻略（含迭代时间线）](https://juejin.cn/post/7631794808999608335)——2025-04 扣子空间公测、2025-07 开源等关键节点
- [汤师爷：Coze 智能体发布渠道](http://tangshiye.cn/coze-guide/getting-started/13-coze-ai-agent-publishing.html)——扣子商店、小程序、掘金等渠道梳理
- [扣子官方文档：更新动态](https://docs.coze.cn/recent-updates)——订阅套餐制（2025-04）、积分按月发放（2025-08）、豆包渠道下线（2026-07）等官方变更记录
- [扣子官方文档：扣子空间常见问题](https://docs.coze.cn/cozespace_coze_app_faq)——2026-05-29 扣子 3.0 发布与核心特性
- [IT之家：扣子 Coze 3.0 版本上线（2026 年 6 月）](https://www.ithome.com/0/958/372.htm)——多人多 Agent 协作、接入 Claude Code / Codex CLI / OpenClaw 等本地 Agent
- [扣子官方：企业版下线公告（2026-10-29）](https://docs.coze.cn/enterprise-plan-discontinuation-notice)——企业标准版/旗舰版停止新售与分阶段下线时间表
- [扣子官方：积分单位调整公告（2026-11-05 生效）](https://docs.coze.cn/credits-unit-update)——25 旧积分 = 1 新积分
- [火山引擎：个人版套餐价格调整公告（2026-11-12）](https://docs.volcengine.com/docs/coze/coze-individual-plan-price-adjustment-notice)——11-14 起个人进阶/高阶/旗舰/尊享四档调价与积分额度调整
- [扣子官方：更名 TRAE 轻量版及访问地址变更公告（2026-12-11 生效）](https://docs.coze.cn/coze-brand-upgrade-for-team)——coze.cn → lite.trae.cn、套餐更名 Lite/Pro/Pro+/Ultra
- [IT之家：扣子品牌 12 月 11 日起升级为 TRAE 轻量版（2026-12-04）](https://www.ithome.com/1/037/209.htm)——纳入 TRAE 产品与生态体系
- [36氪：字节 AI 大收拢——Coze 企业版退场（2026-11-03）](https://www.36kr.com/p/4053357449811588)——企业版下线的战略背景（第三方口径）

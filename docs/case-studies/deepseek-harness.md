---
title: DeepSeek Harness 案例
dataAsOf: 2026-12
description: 剖析 DeepSeek 开源的 agent harness「dsh」——「Everything is a plugin」不是口号而是架构事实：模型适配器、工具注册表、会话、沙箱、存储乃至 agent 循环本身全部是 Cordis 插件。它与 Claude Code 的垂直整合路线构成设计空间的另一极，也是 meta-harness 思路的第一个大规模开源对照实验。
---

# DeepSeek Harness 案例

2026 年 8 月 13 日，DeepSeek 把一个名为 **DeepSeek Harness**（命令行入口 `dsh`）的项目丢上了 GitHub：[MIT 协议](https://github.com/deepseek-ai/deepseek-harness)，一行 `npx @deepseek-ai/dsh web` 启动，自我定位只有一句话——"an open-source agent harness"。它没有捆绑任何新模型，没有宣称任何 benchmark 纪录，甚至 README 里用加粗字体警告：**这是一个 developer preview，"会有破坏性变更"**。

它引起轰动的原因不在功能，而在架构宣言：**Everything is a plugin（万物皆插件）**。模型适配器是插件，工具注册表是插件，会话、沙箱、存储是插件，**agent 循环本身也是插件**。支撑这套架构的底座是一个叫 Cordis 的插件内核——一个把"插件架构"本身写成论文（*A Programming Paradigm for Spatiotemporal Composability*）的元框架。

热度数据能说明这个方向踩中了什么：据第三方报道，开源两天 GitHub stars 即达约 9.5 万，六天超过 12 万（[知乎专栏的统计](https://zhuanlan.zhihu.com/p/2073711065519675213)），一个月后来到约 24 万（[博客园](https://www.cnblogs.com/itech/p/23166003)），四个月后（2026 年 12 月 12 日读数）约 29.4 万 stars、3.7 万 forks，npm 周下载约 71 万（GitHub API 与 npm registry 读数，经[第三方逐版拆解](https://oldbird.run/article/dsh-0-3-0-rc-1/)转引）；开源仅两天，社区就长出了七百多个第三方插件（[aistar.cool 的盘点](https://blog.aistar.cool/blog/dsh-8-plugins-i-installed)），生态基础设施也在补齐——出现了按日扫描新增插件安全性的社区插件中心（[DSH Developer Hub 安全日报](https://www.dsh.so/zh/security-reports/daily/2026-11-14/)，第三方运营）。这些数字全部来自第三方统计，无法逐一复核，但数量级本身已经是信号。

::: info 为什么这个案例重要
在 [模型与 Harness](/guide/model-vs-harness) 中我们说 "Agent = Model + Harness"。此前的案例——[Claude Code](/case-studies/claude-code)、[Cursor](/case-studies/cursor)、[Aider](/case-studies/aider)——都是**产品**：harness 是厂商写死的骨架，用户最多在外围扩展。DeepSeek Harness 是第一个把"Agent = Model + Harness"这个公式直接做成**开源运行时**的项目：模型可换，harness 的每一层也可换。它是 [frontier 综述](/papers/frontier)里 Anthropic "meta-harness" 设想的第一个大规模开源对照。
:::

## 设计空间：垂直整合 vs 可组合 runtime

先把 dsh 放进我们已经解剖过的坐标系里：

| 维度 | Claude Code / Cursor 路线 | DeepSeek Harness 路线 |
| --- | --- | --- |
| harness 的产权 | 厂商私有（或部分开源）的核心资产 | MIT 开源，且**结构上鼓励被拆开** |
| 扩展方式 | 外围扩展点（hooks、MCP、插件 API） | 没有"外围"——一切组件都是插件，包括循环 |
| 模型关系 | 为特定模型深度调优（垂直整合） | 模型适配器是可替换插件，官方模型只是默认值 |
| 骨架的稳定承诺 | 产品级稳定，向后兼容 | developer preview，明说会有破坏性变更 |
| 生态赌注 | 产品体验的一致性 | 插件生态的网络效应 |

这不是"谁更先进"的问题，而是两种不同的赌注。垂直整合赌的是：**harness 与模型协同调优的复利**大于开放性的损失——Claude Code 的工具描述、权限门控都是围绕 Claude 的行为特点精调的。可组合 runtime 赌的是另一边：**harness 的组件正在变成易耗品**，模型每升级一代，针对旧模型的 harness 补丁就过期一批（这正是 Anthropic 在 meta-harness 一文里承认的问题，见 [frontier](/papers/frontier)），因此与其维护一个写死的骨架，不如把骨架拆成可更换的关节。

::: details "没有特权核心"是什么意思
dsh 产品文档里有一句关键表述（据[腾讯云开发者社区对架构的转述](https://developer.cloud.tencent.com/article/2733578)）："没有特权核心可打补丁——你扩展 dsh 的方式是在其他插件旁边挂载一个新插件。"这与 VS Code 当年的选择同构：编辑器本体也只是一批插件。代价是厂商放弃了"核心永远正确"的护城河，收益是社区不是在给一个产品做锦上添花，而是**在参与定义这个产品是什么**。
:::

## 架构：一棵插件树

dsh 的运行时组织形式是**插件树**：启动器按 profile（一份具名的组装清单）把一层层插件依序挂载，形成一棵可增删、可替换的树。据官方架构文档（经 [DSH Plugin Hub 的架构教程](https://dsh-plugin.org/zh/tutorials/dsh-plugin-tree-architecture)转述），树的第一层是 `dsh-base`——被各种运行方式共同复用的公共能力层；往上才是各运行形态各自的插件层。

<div class="dg-wrap"><div class="dg-head"><div><div class="dg-badge">DEEPSEEK HARNESS (dsh) · Everything is a Plugin</div><div class="dg-title">三层可热插拔架构（按 Profile 组装）</div></div></div><div class="dg-body"><div class="dg-stack" style="gap:10px;"><div class="dg-box sky"><div class="dg-label"><span class="dg-tag sky">ENTRY</span><span>运行形态层（按需挂载）</span></div><div class="dg-chip-list"><span class="dg-chip">Web UI 插件</span><span class="dg-chip">headless 插件</span><span class="dg-chip">SDK 插件</span><span class="dg-chip">ACP 插件</span><span class="dg-chip">TUI 插件</span></div></div><div class="dg-box brand"><div class="dg-label"><span class="dg-tag brand">PLUGINS</span><span>dsh-base（所有运行方式复用的公共插件层）</span></div><div class="dg-g4" style="margin-top:8px;"><span class="dg-chip">模型适配器</span><span class="dg-chip">工具注册表</span><span class="dg-chip">会话管理</span><span class="dg-chip">沙箱</span><span class="dg-chip">存储</span><span class="dg-chip">调度</span><span class="dg-chip brand">Agent 循环</span><span class="dg-chip">技能 / UI</span></div></div><div class="dg-box emerald"><div class="dg-label"><span class="dg-tag emerald">KERNEL</span><span>Cordis 内核</span></div><div class="dg-desc">只负责插件加载/卸载与依赖关系；插件间通过「服务 + 类型化事件 + 可逆副作用」协作</div></div></div></div></div>

官方架构参考对 Cordis 的角色描述得很克制（[dsh 官方文档 Architecture 一章](https://deepseek-harness.github.io/deepseek-harness/en/reference/)）：插件向一个共享 context 贡献**服务（services）**、**类型化事件（typed events）**和**可逆副作用（reversible effects）**；"产品的每一部分都是插件"。Cordis 源自 Koishi 聊天机器人生态（据 [DataCamp 的梳理](https://www.datacamp.com/zh/blog/what-is-deepseek-harness)）——一个久经考验的插件内核被移植到了 agent runtime 上。

启动方式印证了"薄启动器"的设计：README 给出的主路径是 `npx @deepseek-ai/dsh web`，默认在 `http://127.0.0.1:3080` 起 Web UI；文档另有 headless、SDK、ACP 等模式，桌面端则在 2026 年 9 月底发布（据[博客园报道](https://www.cnblogs.com/itech/p/23166003)）；全屏终端入口 `@deepseek-ai/dsh-tui` 同样是一个独立插件而非内置界面（据 [GitCode 博客的架构分析](https://blog.gitcode.com/c0ed692c7787f0504a1b40e8404b4f4f.html)）。**交互形态与 agent 内核是两层可独立替换的东西**——这与 Kimi Code 把 CLI/Desktop 做成同一 agent 核心的两个壳（见 [Kimi Code 案例](/case-studies/kimi-code)）思路相通，但 dsh 走得更远：连"壳有哪些"都由插件生态决定。

## 时空可组合性：插件架构的论文级地基

"万物皆插件"的难点不在"能挂插件"——任何框架都能挂——而在**两个插件组合之后行为是否还可预测**。Cordis 的设计论文标题里的关键词是"spatiotemporal composability（时空可组合性）"，其中"空间"一维解决的是一个具体的问题——多 agent 化之后才会暴露的问题：

同一个进程里跑两个 agent，它们可能要用**不同的模型、不同的工具集、不同的沙箱**。如果 `ctx.llm` 永远指向一个全局单例，插件替换就只能发生在进程级，多会话并存立刻冲突。据[掘金上对 Cordis 机制的拆解](https://juejin.cn/post/7691962796808732723)，Cordis 的解法是 `Context.isolate`：为指定服务名创建一个 realm（隔离域）标签，服务注册与查找都以该标签定位——同名服务在不同子上下文里各自存在，子上下文通过原型继承父上下文。换句话说，**"哪个 agent 用哪个模型"从全局配置变成了作用域问题**。

从 harness 视角看，这件事的意义要放大了看：[子代理](/components/subagents)与多 agent 编排的第一个工程瓶颈往往不是智能，而是**配置隔离**——主 agent 与子 agent 的模型路由、工具白名单、权限策略如何各不相扰。dsh 把这个问题下沉到了插件内核层面解决，而不是在每个上层功能里各自打补丁。

## 插件化对 harness 研究的三重意义

**第一重：权限边界变得可插拔。** 当沙箱、工具注册表都是插件，"这个 agent 能碰什么"就不再是 harness 写死的策略，而是**组装决策**——给生产环境的 profile 挂强沙箱插件 + 白名单工具注册表，给实验环境的 profile 挂宽松实现，代码一行不改。dsh 官方快速上手里"如果根据当前权限策略某项操作需要审批，Web UI 会先询问你"的表述（[官方文档](https://deepseek-harness.github.io/deepseek-harness/)）说明权限策略本身就是可替换组件。这为[权限与安全](/components/permissions)提供了一个新实验台：权限机制可以作为独立变量被 A/B 比较，而不必换整个产品。

**第二重：agent 循环成为研究对象。** 循环是插件，意味着研究者可以在同一套工具、会话、存储之上，只替换 [agent 循环](/components/agent-loop)的实现来比较 ReAct 式、规划式、事件驱动式循环的差异——harness 消融实验的基础设施第一次以开源形态存在。考虑到 2026 年 5 月"不披露 harness 的分数不可比较"的评测檄文（见 [frontier](/papers/frontier)），一个组件级可替换、配置可公开分享的 harness，恰好是"可比较性"需要的土壤。

**第三重：社区开始反向定义组件清单。** 开源两天七百多个插件的构成很有说服力：长期记忆、上下文体检、轨迹调试（断点回放、分叉对比）、多 agent 团队、computer use（据 [aistar.cool 的盘点](https://blog.aistar.cool/blog/dsh-8-plugins-i-installed)）。注意这份清单——它几乎就是本站[组件章](/guide/anatomy)目录的市场化投票：**记忆、上下文工程、可观测性、多代理、计算机操作，每一个都立刻有人愿意写代码补**。这反向验证了 harness 组件分类学不是学院派的构造，而是用户真实需求的形状。

## 权衡与取舍

可组合性的账单同样清晰，且 dsh 自己从不掩饰：

- **破坏性变更是常态而非事故。** README 明写 "THERE WILL BE COMPATIBILITY-BREAKING CHANGES"。插件生态越繁荣，内核每次破坏性变更的波及面越大——这是 VS Code 用多年才趟平的治理问题，dsh 把它压缩进了几个月。发布四个月后这句话仍在字面意义上兑现：2026 年 8 月至 12 月仓库共发布 52 个版本，正式版仍是 0 个；12 月 12 日的 0.3.0-rc.1 一次性移除声明式 `agents` 配置、把 Session 拆成生命周期/数据/前端投影三层、收紧 Node 版本下限（`^24.22.3 || >=26.13.1`）并把 Cordis 内核升到 4.0，旧插件成批需要适配（[更新日志拆解](https://oldbird.run/article/dsh-0-3-0-rc-1/)、[升级避坑指南](https://news.qiniu.com/articles/dsh-0-3-0-rc-1-upgrade-pitfalls-node-24-session-api-plugins)，均为第三方技术分析）。
- **组合自由意味着组合责任。** 当一切可替换，"我的 agent 为什么行为诡异"的答案空间就从"产品 bug"扩展到了"插件 A × 插件 B × 模型 C 的交互"。调试责任被分散到了一个没有统一质量门槛的生态里——插件质量参差、生态碎片化的风险，社区观察者自己也在提（据[知乎专栏](https://zhuanlan.zhihu.com/p/2073711065519675213)的直言："不是因为它今天能投产，是因为它的架构方向"）。
- **没有垂直整合，就没有协同调优的复利。** Claude Code 的工具描述是为 Claude 的行为习惯磨出来的；dsh 的模型适配器要同时迁就多家模型的脾气，任何单一模型上的峰值体验都很难追平垂直整合产品。它卖的不是"今天最好用"，是"明天不被锁死"。
- ** stars 不等于可用性。** 二十几万 stars 投的是架构方向的票，不是生产就绪的票。developer preview 阶段把它当研究对象和二次开发底座是合理的，当生产力工具则需要自担风险。

## 从 DeepSeek Harness 学到的

1. **harness 的组件清单可以被市场验证。** 插件生态的自发构成（记忆、上下文管理、轨迹调试、多代理）是对"agent 系统该由哪些组件构成"最真实的投票。
2. **可替换性本身是一种架构能力，需要地基支撑。** "万物皆插件"能成立，靠的是内核级的服务隔离（realm）与可逆副作用，而不是一个 `plugins/` 目录。想做可组合 harness，先把作用域和生命周期问题在内核层解决。
3. **垂直整合与可组合是真权衡，不是先进与落后。** 前者买协同调优的复利，后者买不被模型迭代和厂商绑定锁死的自由。选型前先问自己：你的 harness 补丁，有多少会在下一代模型发布时过期？
4. **把循环、权限、沙箱做成可替换件，harness 就变成了实验仪器。** 这是 dsh 对研究社区独特的价值——消融与对照第一次不需要重写整个脚手架。

## 延伸阅读

- [前沿进展：从 Harness 到 Meta-harness](/papers/frontier)——dsh 是 Anthropic meta-harness 设想的开源对照：接口稳定、实现可换
- [核心组件：Agent Loop](/components/agent-loop)——dsh 把它变成了可替换插件的那个组件
- [核心组件：权限、安全与人类在环](/components/permissions)——权限策略作为组装决策的含义
- [核心组件：子代理](/components/subagents)——多 agent 的配置隔离问题与 Cordis 的 realm 解法
- [案例：Claude Code](/case-studies/claude-code)——垂直整合路线的完整对照
- [案例：Kimi Code](/case-studies/kimi-code)——另一种"一个内核、多个壳"的形态组合

## 参考资料

- [GitHub：deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)——README：developer preview 警告、`npx @deepseek-ai/dsh web` 启动方式、Cordis 与设计论文引用、MIT 协议
- [DeepSeek Harness 官方文档：Architecture（Reference）](https://deepseek-harness.github.io/deepseek-harness/en/reference/)——服务、类型化事件、可逆副作用；"产品的每一部分都是插件"
- [DeepSeek Harness 官方文档：快速上手](https://deepseek-harness.github.io/deepseek-harness/)——Web UI、工作区、权限审批的默认行为
- [DSH Plugin Hub：插件树、dsh-base 与运行方式](https://dsh-plugin.org/zh/tutorials/dsh-plugin-tree-architecture)——官方架构总览的转述：profile、组合包（bundle）、web/headless/sdk/acp 共用 dsh-base
- [GitCode 博客：dsh-tui 终端入口的插件架构](https://blog.gitcode.com/c0ed692c7787f0504a1b40e8404b4f4f.html)——TUI 作为独立插件的设计脉络（第三方技术分析）
- [掘金：DeepSeek Harness 的 Cordis 插件架构](https://juejin.cn/post/7691962796808732723)——`Context.isolate` 与 realm 隔离机制（第三方技术分析）
- [DataCamp：What is DeepSeek Harness](https://www.datacamp.com/zh/blog/what-is-deepseek-harness)——Cordis 源自 Koishi 生态（第三方梳理）
- [腾讯云开发者社区：Cordis——把插件架构写成论文的底座](https://developer.cloud.tencent.com/article/2733578)——"没有特权核心"的文档表述转述
- [aistar.cool：开源两天，我装了这 8 个插件](https://blog.aistar.cool/blog/dsh-8-plugins-i-installed)——开源时间（2026-08-13）、两天七百多个社区插件（第三方统计）
- [知乎专栏：DeepSeek Harness 是个半成品吗](https://zhuanlan.zhihu.com/p/2073711065519675213)——"6 天 121k stars"（第三方统计，本文仅引数量级）
- [博客园：DeepSeek Harness 桌面端发布](https://www.cnblogs.com/itech/p/23166003)——桌面端 2026 年 9 月底发布、"约 24 万 stars"（第三方统计）
- [oldbird.run：DeepSeek Harness 0.3.0-rc.1 更新日志拆解（2026-12-12）](https://oldbird.run/article/dsh-0-3-0-rc-1/)——52 个版本 0 正式版、29.4 万 stars / 3.7 万 forks / npm 周下载 71.1 万（GitHub/npm API 读数）、0.3 的破坏性变更清单（第三方技术分析）
- [七牛云：DSH 0.3.0-rc.1 升级避坑（2026-12-14）](https://news.qiniu.com/articles/dsh-0-3-0-rc-1-upgrade-pitfalls-node-24-session-api-plugins)——Node 下限收紧、Session 三层拆分、声明式 `agents` 配置移除（第三方技术分析）
- [DSH Developer Hub：插件安全扫描日报](https://www.dsh.so/zh/security-reports/daily/2026-11-14/)——社区插件生态的每日安全扫描（第三方运营）

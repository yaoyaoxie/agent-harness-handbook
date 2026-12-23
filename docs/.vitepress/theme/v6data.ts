// 从 agent-lab-final-v6.html 提取的数据常量（内容元模型，构建期静态）
export const ARTICLES = [
      // 求职与JD (p1-p5)
      { id: "p1", slug: "career/index", title: "求职与 JD 分析", cat: "求职与JD", rec: false, desc: "从国内外 22 家公司 44 个真实在招岗位 JD 反推 Agent Harness 学习路径：岗位版图、技能需求全景与\"Agent Harness 工程师\"成为正式岗位名的行业信号。" },
      { id: "p2", slug: "career/interview-questions", title: "面试题库：Agent/LLM 工程岗怎么考", cat: "求职与JD", rec: false, desc: "基于 44 份真实在招 JD 归纳出的 10 道 Agent Harness 系统设计题：每题附考察点、好答案骨架与踩坑回答，逐一映射回手册对应章节。" },
      { id: "p3", slug: "career/jd-list", title: "JD 清单：国内外大厂在招岗位", cat: "求职与JD", rec: true, featured: "09", desc: "国内外 22 家公司 44 个 Agent/LLM 工程在招岗位完整清单（2026 年 8 月调研，10 月、12 月复检）：三级来源标注，附总览速查表。" },
      { id: "p4", slug: "career/knowledge-map", title: "JD 知识点拆解：大厂到底在考什么", cat: "求职与JD", rec: false, desc: "基于 44 个真实 JD 的词频统计，拆解高频知识点与国内外考察差异，逐一映射回本手册对应章节，给出「掌握到什么程度算够」的标尺。" },
      { id: "p5", slug: "career/resume-analysis", title: "能力对标：简历该突出什么", cat: "求职与JD", rec: false, desc: "从 44 份真实在招 JD 反推 Agent 工程岗能力模型：七项核心能力的 JD 证据、简历好差写法对比、三类候选人画像对标分析与补课路径。" },
      // 经典案例 (p6-p20)
      { id: "p6", slug: "case-studies/aider", title: "案例：Aider", cat: "经典案例", rec: false, desc: "Aider 是最适合研究 harness 细节的开源 CLI 结对编程 agent——编辑格式取舍、tree-sitter repo map、lint/test 反馈环和 git 深度集成，均有可核查 benchmark 数据支撑。" },
      { id: "p7", slug: "case-studies/claude-code", title: "Claude Code 案例", cat: "经典案例", rec: true, featured: "06", desc: "深度剖析 Claude Code 的 harness 设计：极简 Unix 风格工具集、TodoWrite 与 plan mode 规划机制、CLAUDE.md 记忆文件、子代理、hooks、MCP 与权限模式。" },
      { id: "p8", slug: "case-studies/devin", title: "Devin 案例", cat: "经典案例", rec: false, desc: "剖析\"全自主软件工程师\"Devin 的 harness：shell/浏览器/编辑器/规划器组合的长时程架构，以及\"自主性 vs 可控性\"光谱上最激进的一次押注。" },
      { id: "p9", slug: "case-studies/muse-code", title: "Muse Code 案例", cat: "经典案例", rec: false, desc: "剖析 Meta 终端 coding agent Muse Code：与底座模型 Muse Spark 联合训练的 co-design 范式、隔离 git worktree 持久子代理与 append-only event log。" },
      { id: "p10", slug: "case-studies/cursor", title: "Cursor 案例", cat: "经典案例", rec: false, desc: "剖析 IDE 系 agent 的 harness 设计：Merkle 树索引与 embedding 检索、编辑器状态喂养、专门训练的 apply 模型，以及 Tab 补全与 agent 模式的分工。" },
      { id: "p11", slug: "case-studies/openhands", title: "案例：OpenHands", cat: "经典案例", rec: false, desc: "深入剖析开源 agent 平台 OpenHands（原 OpenDevin）的 harness 架构：事件流、Docker 沙箱运行时、CodeAct 统一动作空间、microagent 与可插拔设计。" },
      { id: "p12", slug: "case-studies/deepseek-harness", title: "DeepSeek Harness 案例", cat: "经典案例", rec: false, desc: "剖析 DeepSeek 开源的 agent harness「dsh」——「Everything is a plugin」的架构事实，模型适配器、工具注册表、沙箱乃至循环本身全部是 Cordis 插件。" },
      { id: "p13", slug: "case-studies/dify", title: "案例：Dify", cat: "经典案例", rec: false, desc: "拆解 Dify 的 harness 设计——把 agent 循环、RAG 管线、工具插件与模型适配层做成「可自托管的中间件」，以及它在 LangGraph 与扣子之间的谱系位置。" },
      { id: "p14", slug: "case-studies/langgraph", title: "案例：LangGraph", cat: "经典案例", rec: false, desc: "深入拆解 LangGraph 的 harness 设计——用状态图显式建模 agent 控制流的「框架派」思路，与 Claude Code 式自由 loop 的哲学对比，以及什么时候该用框架。" },
      { id: "p15", slug: "case-studies/coze", title: "案例：扣子（Coze）", cat: "经典案例", rec: false, desc: "拆解字节跳动扣子的 harness 设计——把循环、工具、记忆、规划全部做成可视化产品功能的「平台型」路线，与 Claude Code 的 CLI 原语型构成设计空间的两极。" },
      { id: "p16", slug: "case-studies/swe-agent", title: "案例：SWE-agent", cat: "经典案例", rec: false, desc: "普林斯顿团队的 SWE-agent 是\"harness 设计即研究\"的典范：提出 Agent-Computer Interface（ACI）概念，用为语言模型专门设计的命令与反馈格式大幅提升成绩。" },
      { id: "p17", slug: "case-studies/kimi-code", title: "Kimi Code 案例", cat: "经典案例", rec: false, desc: "剖析月之暗面自研 coding agent Kimi Code：普通对话 / Plan / Goal / Swarm 四级自主性阶梯、三档权限、内置终端与可操作浏览器的验证闭环。" },
      { id: "p18", slug: "case-studies/feishu-codem", title: "飞书 CodeM 案例", cat: "经典案例", rec: false, desc: "剖析飞书企业级 AI 研发智能体 CodeM 的 harness 设计：以协作上下文（群聊、文档、工作项）为输入的\"组织内嵌\"路线、云端沙箱与分级授权。" },
      { id: "p19", slug: "case-studies/codex", title: "案例：Codex", cat: "经典案例", rec: false, desc: "Codex 不是「模型直接给答案」，而是一个由 Harness 驱动的闭环系统——逐步拆解交互每一步的原理与产出，画出 Harness 与 LLM 之间最清晰的责任边界。" },
      { id: "p20", slug: "case-studies/manus", title: "Manus 案例", cat: "经典案例", rec: false, desc: "剖析通用 AI 智能体 Manus 的 harness：每任务一台云端虚拟机的隔离执行架构、上下文工程六条经验、Wide Research 并行实验与 Manus 2.0 Cascade 重写。" },
      // 学习论坛 (p21)
      { id: "p21", slug: "community/index", title: "学习论坛", cat: "学习论坛", rec: false, desc: "Agent Harness 手册的站内圈子：单一信息流随手发言，交流评测集构建、Harness 踩坑复盘与求职面试经验。" },
      // 核心组件 (p22-p31)
      { id: "p22", slug: "components/agent-loop", title: "智能体循环（Agent Loop）", cat: "核心组件", rec: true, featured: "05", desc: "Agent Loop 是 Harness 的心脏：一个 while 循环如何组装上下文、调用模型、执行工具、处理错误并决定何时停止——从 ReAct 论文到生产级实现的完整拆解。" },
      { id: "p23", slug: "components/context-engineering", title: "上下文工程", cat: "核心组件", rec: true, featured: "04", desc: "上下文是 agent 最稀缺的资源：解剖上下文真实构成、poisoning/distraction/confusion/clash 四种失效模式、压缩与截断策略、KV cache 命中率工程考量。" },
      { id: "p24", slug: "components/memory", title: "记忆系统", cat: "核心组件", rec: false, desc: "拆解 Agent Harness 的记忆系统：三层记忆模型、记忆文件模式的兴起、写入时机与遗忘策略、记忆与 RAG 的分工，以及 Claude Code、ChatGPT、Letta 三种代表性实现。" },
      { id: "p25", slug: "components/model-routing", title: "模型选型与成本工程", cat: "核心组件", rec: false, desc: "旗舰与小模型的能力/价格/延迟三维权衡、规则路由/级联/学习型路由器三种模式、fallback 与重试纪律、prompt 缓存与批处理成本旋钮，以及换模型必须跑回归的评测纪律。" },
      { id: "p26", slug: "components/observability", title: "评测与可观测性", cat: "核心组件", rec: false, desc: "为什么 agent 评测难、轨迹记录与回放、主流 benchmark（SWE-bench、Terminal-Bench、τ-bench）、LLM-as-judge 的用法与偏差，以及如何建立 evals 驱动的迭代工作流。" },
      { id: "p27", slug: "components/permissions", title: "权限、安全与人类在环", cat: "核心组件", rec: false, desc: "深入解析 Agent Harness 的信任机制：权限模式从全人工审批到 yolo 的谱系、Claude Code 四级模式与 hooks 护栏、文件系统与网络双重沙箱、prompt injection 威胁模型。" },
      { id: "p28", slug: "components/planning", title: "规划与任务分解", cat: "核心组件", rec: false, desc: "深入解析 AI Agent 的规划机制：无规划、Plan-and-Execute、规划-执行交织三种模式对比，Todo List 作为显式工作记忆的实现原理，以及推理模型时代显式规划的必要性。" },
      { id: "p29", slug: "components/skills", title: "技能与知识注入", cat: "核心组件", rec: false, desc: "Agent 获取领域知识的三种途径——静态注入、动态检索（RAG）、能力包（Agent Skills），详解 Anthropic 的渐进式披露设计、规则优先级与冲突解决。" },
      { id: "p30", slug: "components/subagents", title: "子代理与多智能体编排", cat: "核心组件", rec: false, desc: "子代理的本质是上下文隔离与并行化。拆解 Claude Code 委托-摘要机制、Anthropic orchestrator-worker 架构实测数据与 Cognition《Don't Build Multi-Agents》反方论证。" },
      { id: "p31", slug: "components/tools", title: "工具系统与 MCP", cat: "核心组件", rec: false, desc: "工具是模型与环境之间的界面，也是 harness 设计中最被低估的部分：拆解 schema 如何塑造模型行为、工具数量取舍、MCP 协议价值与局限，以及 TodoWrite 式纯提示工具。" },
      // 导读 (p32-p36)
      { id: "p32", slug: "guide/anatomy", title: "总体架构解剖", cat: "导读", rec: true, featured: "03", desc: "一张图看懂 Agent Harness 的总体架构：用户、环境、智能体循环、八大组件与 LLM 的关系，附完整数据流走查与分角色阅读导航。" },
      { id: "p33", slug: "guide/history", title: "演进简史", cat: "导读", rec: false, desc: "从 2022 年 ReAct 与 Toolformer 到 2026 年的 harness 话语：梳理智能体骨架五年演化中的每个关键转折点——当时大家以为的解法，以及后来被证伪或证实的东西。" },
      { id: "p34", slug: "guide/model-vs-harness", title: "模型 vs 骨架：为什么 Harness 决定上限", cat: "导读", rec: false, desc: "同一个模型，不同的智能体骨架（harness/scaffold），在真实任务上的表现可以相差数倍。本文用 SWE-bench 上的硬数据论证：在模型能力相同时，harness 是智能体能力的主要变量。" },
      { id: "p35", slug: "guide/paths", title: "学习路径：三条路线", cat: "导读", rec: true, featured: "02", desc: "本站 40 余页内容不是要你通读的图书馆，而是可以按需组合的路线图：求职冲刺线、六周系统转兵线，以及在职建造者的「问题 → 页面」案头速查索引。" },
      { id: "p36", slug: "guide/what-is-harness", title: "什么是 Agent Harness", cat: "导读", rec: true, featured: "01", desc: "Agent Harness（智能体挽具）是包裹 LLM 的完整系统：上下文、工具、循环、记忆与护栏。本文给出精确定义、词源考据、与 model/agent/framework/wrapper 的辨析，以及决定能力上限的实证。" },
      // 论文精读 (p37-p42)
      { id: "p37", slug: "papers/index", title: "从这里开始", cat: "论文精读", rec: false, desc: "论文精读栏目入口：按你的目标选择阅读路径，或直接进入论文地图、经典精读与前沿进展。" },
      { id: "p38", slug: "papers/core-papers", title: "经典论文精读", cat: "论文精读", rec: true, featured: "07", desc: "精读 7 篇塑造 Agent Harness 设计范式的经典论文：ReAct、MRKL、Toolformer、Reflexion、Generative Agents、Voyager、SWE-agent，讲透机制与系统启示。" },
      { id: "p39", slug: "papers/faq", title: "阅读纪律与 FAQ", cat: "论文精读", rec: false, desc: "读 Agent Harness 论文时的常见问题：成功率数字能否横向比较、Reflexion 91% 的前提条件、怎么读一篇基准论文。" },
      { id: "p40", slug: "papers/frontier", title: "前沿进展", cat: "论文精读", rec: true, desc: "梳理 2025–2026 年 Agent Harness 研究的九条前沿主线：长时程执行、上下文工程、记忆基础设施、多智能体、自我改进、Harness-Native RL、Meta-harness 与评测纪律。" },
      { id: "p41", slug: "papers/paths", title: "阅读路径", cat: "论文精读", rec: false, desc: "面向三类读者的论文阅读顺序：4 小时快速入门、2 周深入研究、1 周工程落地，每条路径标注读什么、为什么、读完回到哪里。" },
      { id: "p42", slug: "papers/map", title: "论文地图", cat: "论文精读", rec: false, desc: "Agent Harness 相关研究的学术地图：按主题分组的代表论文、范式迁移时间轴，帮助判断一篇新论文落在哪个坐标上。" },
      // 实践指南 (p43-p50)
      { id: "p43", slug: "practice/build-your-own", title: "从零构建一个最小 Harness", cat: "实践指南", rec: true, featured: "08", desc: "用约 130 行无框架 Python 实现最小 agent harness：上下文组装、模型调用、工具解析执行、结果回写、人工审批五个环节逐一拆解，再按症状挂载高级组件。" },
      { id: "p44", slug: "practice/design-principles", title: "Harness 设计原则", cat: "实践指南", rec: false, desc: "提炼自 Anthropic、Cognition、12-Factor Agents 与主流编码 Agent 实践的可操作 Harness 设计原则，每条附理由与正反例。" },
      { id: "p45", slug: "practice/pitfalls", title: "常见陷阱与反模式", cat: "实践指南", rec: false, desc: "Agent Harness 开发中的十个高频反模式：过度框架化、工具爆炸、上下文垃圾堆积、无终止条件、静默失败、Prompt 银弹、过早多智能体化——每条附症状与解药。" },
      { id: "p46", slug: "practice/harness-tutorial", title: "渐进式教程：三版跑起来", cat: "实践指南", rec: false, desc: "把 130 行最小 harness 拆成三个可独立运行版本：v1 循环骨架、v2 工具注册表与审批闸口、v3 todo 规划与会话摘要压缩——每版都能直接跑。" },
      { id: "p47", slug: "practice/evals-in-practice", title: "从零搭一套 Agent 评测", cat: "实践指南", rec: false, desc: "动手搭建 agent 评测的完整路径：单元级、轨迹级、结果级三层评测断言，从真实失败回流 20 条起步数据集，以及接入 CI 做回归的最小评测脚本。" },
      { id: "p48", slug: "practice/writing-claude-md", title: "写好 CLAUDE.md / AGENTS.md", cat: "实践指南", rec: false, desc: "讲透「给 agent 看的配置文件」：持久化的提示层而非强制配置，写什么不写什么、为什么越短越有效、如何分层组织，附可直接套用模板。" },
      { id: "p49", slug: "practice/portfolio-projects", title: "作品集项目：三个能写进简历的 Agent 项目", cat: "实践指南", rec: false, desc: "三个难度递进的 Agent 作品集项目：带评测体系的 mini harness、生产级 MCP server、长时程任务 agent——标注 JD 覆盖、验收标准与 STAR 简历写法。" },
      { id: "p50", slug: "practice/framework-comparison", title: "框架与平台怎么选", cat: "实践指南", rec: false, desc: "把「自己写循环、代码框架、平台」摆成光谱，横评 LangGraph、CrewAI、AutoGen、OpenAI Agents SDK、Claude Agent SDK、Dify、扣子的控制权与锁入风险。" },
      // 资源 (p51-p53)
      { id: "p51", slug: "resources/awesome", title: "精选资源清单", cat: "资源", rec: true, featured: "10", desc: "一份策展式而非罗列式的 Agent Harness 阅读地图：只收录一手、有立场的工程博客、开源实现、协议规范与论文入口，注明为什么值得读。" },
      { id: "p52", slug: "resources/glossary", title: "术语表", cat: "资源", rec: false, desc: "Agent Harness 领域核心术语表：智能体、挽具、上下文工程、工具、记忆、安全与评测等 50+ 术语的准确定义与辨析。" },
      { id: "p53", slug: "resources/prompt-archive", title: "系统提示词档案", cat: "资源", rec: false, desc: "带评注的系统提示词逆向档案：收录 Claude Code、Cursor、Devin、Manus、v0、Perplexity 六款产品的公开逆向材料，并用 harness 框架拆解设计取舍。" }
    ];

export const SIDEBAR_GROUPS = [
      { name: "导读", ids: ["p35", "p36", "p34", "p33", "p32"] },
      { name: "核心组件", ids: ["p22", "p23", "p31", "p28", "p24", "p30", "p29", "p25", "p27", "p26"] },
      { name: "经典案例", ids: ["p7", "p10", "p16", "p11", "p6", "p8", "p19", "p14", "p12", "p9", "p15", "p20", "p13", "p17", "p18"] },
      { name: "论文精读", ids: ["p37", "p41", "p42", "p38", "p40", "p39"] },
      { name: "实践指南", ids: ["p43", "p46", "p47", "p49", "p50", "p48", "p44", "p45"] },
      { name: "求职与JD", ids: ["p1", "p3", "p4", "p5", "p2"] },
      { name: "学习论坛", ids: ["p21"] },
      { name: "资源", ids: ["p52", "p51", "p53"] }
    ];

export const KB_ORDER_GROUPS = [
      "导读", "核心组件", "实践指南", "经典案例", "论文精读", "求职与JD", "学习论坛", "资源"
    ];

export const HARNESS_NODES = [
      {
        title: "Context · 上下文工程",
        role: "决定每个 Step 模型看到什么：系统提示、工具 Schema、历史轨迹、检索知识与 KV-Cache 前缀对齐。",
        failure: "Context Rot（长文衰减）、Poisoning（错误轨迹污染导致 self-conditioning）与注意力分散。",
        docId: "p23"
      },
      {
        title: "LLM · 智能体循环 (Agent Loop)",
        role: "Harness 的心脏：while 循环驱动思考、决策工具调用、路由大小模型（Lead/Sidekick）并控制终止条件。",
        failure: "死循环空转、过早锁定错误假设（多轮迷失 -39%）、缺乏步数与 Token 预算熔断。",
        docId: "p22"
      },
      {
        title: "Tools · 工具系统与 MCP",
        role: "模型与外部世界的界面（ACI）：极简正交的工具集、清晰的参数 Schema 与结构化报错回写。",
        failure: "工具爆炸导致选择困难、返回巨量原始日志撑爆上下文、静默失败未告知模型。",
        docId: "p31"
      },
      {
        title: "Sandbox · 权限与人类在环",
        role: "隔离执行环境（容器/OS 沙箱）、凭据保险库、读写分离与高危操作的人工审批闸口。",
        failure: "Prompt Injection 越权执行、生命周期 Hook 供应链攻击、不可回滚的破坏性写入。",
        docId: "p27"
      },
      {
        title: "Evals · 评测与轨迹可观测性",
        role: "证明改动真的有效的反馈系统：单元/轨迹/结果三层断言、pass^k 一致性测量与 CI 回归。",
        failure: "凭感觉改 Prompt、无外置验证器的伪自我改进、只测单次成功而忽视长程复合衰减。",
        docId: "p26"
      }
    ];

export const TIMELINE_DATA = [
      { date: "2025.02", title: "A-MEM", desc: "记忆结构化：笔记 + 链接 + 演化", group: "2025", target: "记忆-从记忆流到记忆基础设施" },
      { date: "2025.03", title: "METR 长任务测量", desc: "\"能撑多久\"取代\"答得多对\"成为度量衡", group: "2025", target: "长时程-agent-从-答得对-到-撑得久" },
      { date: "2025.03", title: "MAST", desc: "多智能体失败模式分类学（冷水第一盆）", group: "2025", target: "多智能体-热潮与冷水" },
      { date: "2025.04", title: "SICA", desc: "agent 开始直接改自己的代码", group: "2025", target: "自我改进-harness-成为优化对象" },
      { date: "2025.05", title: "多轮迷失", desc: "多轮对话平均掉分 39%", group: "2025", target: "上下文工程成为一门学科" },
      { date: "2025.05", title: "Darwin Gödel Machine", desc: "开放式进化：SWE-bench 20% → 50%", group: "2025", target: "自我改进-harness-成为优化对象" },
      { date: "2025.06", title: "Anthropic 多智能体", desc: "工业界承认多 agent 的 15× 成本与边界", group: "2025", target: "多智能体-热潮与冷水" },
      { date: "2025.07", title: "Context Rot / Manus", desc: "上下文工程成为显学", group: "2025", target: "上下文工程成为一门学科" },
      { date: "2025.09", title: "递减回报的错觉", desc: "长程执行的失败在执行，不在推理", group: "2025", target: "长时程-agent-从-答得对-到-撑得久" },
      { date: "2025.10", title: "ACE", desc: "上下文即 playbook，不改权重自我进化", group: "2025", target: "自我改进-harness-成为优化对象" },
      { date: "2025.12", title: "RLM / Confucius CCA", desc: "上下文即环境；scaffold 价值被量化", group: "2025", target: "上下文工程成为一门学科" },
      { date: "2026.03", title: "Anthropic 长任务 harness", desc: "生成—评估结构：主观质量变得可评分", group: "2026-arch", target: "从-harness-到-meta-harness-架构的显式化" },
      { date: "2026.04", title: "Managed Agents", desc: "meta-harness：脑、手、会话三层解耦", group: "2026-arch", target: "从-harness-到-meta-harness-架构的显式化" },
      { date: "2026.05", title: "Harness 披露檄文", desc: "不披露 harness 的 agent 分数不可比较", group: "eval", target: "评测-从分数到纪律" },
      { date: "2026.08", title: "Agent Lightning / LEGO-RL", desc: "训练住进了骨架（Harness-Native RL）", group: "2026-arch", target: "训练住进了骨架-harness-native-rl" },
      { date: "2026.09", title: "Harness-Zero / RSR", desc: "harness 增益蒸馏回权重，部署拆掉骨架", group: "2026-arch", target: "训练住进了骨架-harness-native-rl" },
      { date: "2026.09", title: "HarnessDev / VALVE", desc: "自进化从想法走向带门控的方法学", group: "2026-arch", target: "自我改进-harness-成为优化对象" },
      { date: "2026.09", title: "Anthropic 度量报告", desc: "3 万并发 agent 的双层监督指标", group: "eval", target: "_2026-秋季-工业界的-harness-军备竞赛" },
      { date: "2026.09", title: "Manus 2.0 / Dots", desc: "常驻 agent 与\"agent 身份\"产品化", group: "2026-arch", target: "_2026-秋季-工业界的-harness-军备竞赛" },
      { date: "2026.10", title: "Claude 5.5 / Scion", desc: "模型行为反噬 harness；基础设施重写", group: "2026-arch", target: "_2026-秋季-工业界的-harness-军备竞赛" },
      { date: "2026.11", title: "Anthropic agent memory", desc: "记忆四层栈公开；dreaming 离线整理", group: "2026-arch", target: "记忆-从记忆流到记忆基础设施" },
      { date: "2026.11", title: "Autoresearch / EvoGroup", desc: "上下文折叠、技能删除被单独量化", group: "2026-arch", target: "自我改进-harness-成为优化对象" },
      { date: "2026.11", title: "Meta² / EvoLink-Bench", desc: "在线进化元技能；经验复用被单独测量", group: "eval", target: "评测-从分数到纪律" },
      { date: "2026.12", title: "OpenAI Agents API", desc: "生成—评估 outcome 写进托管 harness", group: "2026-arch", target: "_2026-秋季-工业界的-harness-军备竞赛" },
      { date: "2026.12", title: "ReproBoundary / 安全批判", desc: "复现率 23.9%；150 安全基准互不一致", group: "eval", target: "评测-从分数到纪律" },
      { date: "2026.12", title: "RHE", desc: "行为 rubric 成为可迁移的进化中间层", group: "2026-arch", target: "自我改进-harness-成为优化对象" },
      { date: "2026.12", title: "Anthropic FDE / Cursor", desc: "验收先于构建；multiplayer 操纵者身份", group: "2026-arch", target: "_2026-秋季-工业界的-harness-军备竞赛" },
      { date: "2026.12", title: "NeurIPS 2026", desc: "\"谁验证 agent\"开 workshop；harness 进议程", group: "eval", target: "评测-从分数到纪律" }
    ];

export const P5_CHECKLIST_ITEMS = [
      "能脱离黑盒框架，手写带超时与死循环熔断的 Agent Loop",
      "理解 KV-Cache 命中率原理，设计过分层上下文压缩方案",
      "亲手设计过至少 5 个自解释 ACI 工具或接入过 MCP Server",
      "搭建过 30+ 用例以上的自动化 Evals（确定性断言 + 轨迹检查）",
      "能清晰区分 pass@k 与 pass^k，并用数据证明某次迭代收益",
      "对线上或测试集的失败轨迹做过系统 Error Taxonomy 归因",
      "了解 Docker / MicroVM 沙箱隔离与 Prompt Injection 架构防御",
      "能理性评估单主循环 vs Sub-agent 的上下文隔离权衡",
      "简历中至少有 1 个项目用 STAR 法则写清了量化指标前后对比",
      "准备好了 1 个可演示、附架构文档与评测报告的公开作品集"
    ];

export const FORUM_TOPIC_TEMPLATES = {
      "全部": "随手写点什么… 愿意的话带上话题：#提问 #打卡 #碎碎念 #许愿，没带也不拦你。",
      "#提问": "【提问推荐模板】\n【我在哪】页面/教程名 + 具体小节\n【我想做什么】一句话目标\n【发生了什么】报错原文 / 实际现象\n【我试过什么】已经尝试的排查",
      "#打卡": "【打卡推荐模板】\n#打卡 路线：求职冲刺 / 六周系统转兵 / 案头速查\n今日完成章节：……\n核心收获或卡点：……",
      "#碎碎念": "【碎碎念】\n读后感、踩坑复盘、新工具体验或晒出你的 Agent 作品都欢迎发在这里。",
      "#许愿": "【许愿池】\n#许愿 希望手册补充的专题/案例/论文：……\n理由或业务场景：……"
    };

export const CAT_COLORS = {
      "导读": "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20",
      "核心组件": "bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/20",
      "经典案例": "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/20",
      "论文精读": "bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/20",
      "实践指南": "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
      "求职与JD": "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/20",
      "学习论坛": "bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/20",
      "资源": "bg-stone-500/12 text-stone-700 dark:text-stone-300 border-stone-500/20"
    };

export const LEARNING_ORDER_IDS = KB_ORDER_GROUPS.flatMap(name => {
  const g = SIDEBAR_GROUPS.find(x => x.name === name);
  return g ? g.ids : [];
});
export const ORDER_RANK = Object.fromEntries(LEARNING_ORDER_IDS.map((id, idx) => [id, idx]));
export const ORDERED_ARTICLES = [...ARTICLES].sort((a, b) => (ORDER_RANK[a.id] ?? 999) - (ORDER_RANK[b.id] ?? 999));
export const ARTICLE_BY_ID = Object.fromEntries(ARTICLES.map(a => [a.id, a]));
export const ARTICLE_BY_SLUG = Object.fromEntries(ARTICLES.map(a => ['/' + a.slug.replace(/\/index$/, '/'), a]));
export function slugToId(slug) {
  const a = ARTICLE_BY_SLUG['/' + slug.replace(/\/$/, '') + (slug.endsWith('index') ? '' : '')] || ARTICLES.find(x => x.slug === slug || x.slug === slug.replace(/\/$/, '') || x.slug === slug + '/index');
  return a ? a.id : null;
}

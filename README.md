# Agent 工程与评测实验室

> 帮助个人与 AI 团队，把 Agent 从 Demo 做成可评测、可控、可交付的系统。底层方法论是 Agent Harness：智能体循环、上下文工程、工具系统、记忆、子代理、权限安全与评测。

**在线阅读：<https://harness.zhigouread.com>**

## 这是什么

Agent 能跑起来，不代表能稳定工作。同一个大模型，装进不同的「骨架」（Harness），能力天差地别。本项目从用户问题出发，系统拆解 Agent 背后真正决定上限的工程结构，并把它连接到实践、评测和能力证明：

- **开始使用**：从构建、稳定性、评测和求职目标选择入口
- **导读**：什么是 Agent Harness、为什么 Harness 决定上限、演进简史、总体架构
- **核心组件**：智能体循环（Agent Loop）、上下文工程、工具系统与 MCP、规划、记忆、子代理、权限安全、评测与可观测性
- **经典案例**：Claude Code、Cursor、SWE-agent、OpenHands、Aider、Devin、Codex、LangGraph、扣子、Manus、Dify
- **论文精读**：经典论文、前沿进展、阅读路径
- **实践指南**：从零构建最小 Harness、评测搭建、设计原则、常见陷阱
- **Agent 职业**：JD 知识点拆解、简历对标、面试题库与作品集

## 技术栈

- [VitePress](https://vitepress.dev/) 静态站点，`npm run docs:dev` 本地预览，`npm run docs:build` 构建
- `deploy/`：自托管部署与运维资产（Nginx 配置、一键发布脚本、自研访问统计）
- `deploy/track/`：通用前端埋点统计（tracker.js），可接入任意第三方站点
- `deploy/dashboard/`：访问洞察共享展示层（原生模块 / SVG），含跨站总览、7/30 天趋势、内容排行、阅读深度与渠道；接口及发布说明见该目录 README

## 访问统计

站点使用自研的零依赖统计方案（Nginx 日志分析 + 静态看板），公开可见：<https://harness.zhigouread.com/stats/>。顶部 Tab 可切换 Agent Harness、[知构](https://harness.zhigouread.com/stats/sites/zhigou-read/)、[外贸手册](https://harness.zhigouread.com/stats/sites/waimao-handbook/)、[排版](https://harness.zhigouread.com/stats/sites/paiban/)、[成长](https://harness.zhigouread.com/stats/sites/chengzhang/)和全部接入项目。成长对应 `chengzhang.zhigouread.com`，独立统计访问数据。

看板 v1 以渐进增强呈现聚合数据，原始报表可展开查看；首屏使用轻量加载态避免切换项目时闪出旧报表，资源失败或超时恢复可读原报表。主站日志与前端埋点口径分别标注，不合计跨站 UV。过期快照显示“数据未更新”，不代表网站故障。趋势切换仅作用于趋势图，阅读指标为当前日志累计。

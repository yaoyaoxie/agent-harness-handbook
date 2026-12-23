<script setup lang="ts">
import { withBase } from 'vitepress'
import { onMounted, onUnmounted } from 'vue'

interface RichItem { title: string; sub?: string; link: string; badge?: string; external?: boolean }
interface Panel { label: string; groups: { title?: string; cols?: boolean; items: RichItem[] }[] }

const PANELS: Panel[] = [
  {
    label: '方法论',
    groups: [
      {
        title: '导读与核心组件',
        items: [
          { title: '学习路径：三条路线', sub: '求职冲刺、六周系统转兵与案头速查', link: '/guide/paths' },
          { title: '什么是 Agent Harness', sub: '包裹 LLM 的完整工程骨架与能力上限', link: '/guide/what-is-harness' },
          { title: '总体架构解剖', sub: '八大组件、数据流走查与阅读导航', link: '/guide/anatomy' }
        ]
      },
      {
        items: [
          { title: '上下文工程 (Context Engineering)', link: '/components/context-engineering' },
          { title: '智能体循环 (Agent Loop)', link: '/components/agent-loop' },
          { title: '评测与可观测性 (Evals)', link: '/components/observability' }
        ]
      }
    ]
  },
  {
    label: '案例与论文',
    groups: [
      {
        title: '论文精读',
        items: [
          { title: '前沿进展 (2025–2026)', sub: '九条前沿主线与 68 篇核实文献', link: '/papers/frontier', badge: '2026-12' },
          { title: '经典论文精读 (ReAct / SWE-agent 等)', link: '/papers/core-papers' }
        ]
      },
      {
        title: '标杆产品拆解',
        cols: true,
        items: [
          { title: 'Claude Code', link: '/case-studies/claude-code' },
          { title: 'Aider', link: '/case-studies/aider' },
          { title: 'Cursor', link: '/case-studies/cursor' },
          { title: 'Manus 2.0', link: '/case-studies/manus' }
        ]
      }
    ]
  },
  {
    label: '工程实践',
    groups: [
      {
        items: [
          { title: '从零构建一个最小 Harness', sub: '130 行无框架 Python 拆解五大环节', link: '/practice/build-your-own' },
          { title: '从零搭一套 Agent 评测', sub: '单元、轨迹、结果三层断言与 CI 回归', link: '/practice/evals-in-practice' },
          { title: '作品集项目', sub: '三个难度递进的可交付 Agent 项目', link: '/practice/portfolio-projects' },
          { title: '框架与平台怎么选', sub: 'LangGraph / Agents SDK / Dify / Coze 横评', link: '/practice/framework-comparison' }
        ]
      }
    ]
  },
  {
    label: '职业与资源',
    groups: [
      {
        title: 'Agent 职业',
        items: [
          { title: '求职与 JD 分析', link: '/career/' },
          { title: 'JD 清单 (44 岗位)', link: '/career/jd-list' },
          { title: 'JD 知识点拆解', link: '/career/knowledge-map' },
          { title: '能力对标：简历该突出什么', link: '/career/resume-analysis' },
          { title: '面试题库 (10 道系统设计)', link: '/career/interview-questions' }
        ]
      },
      {
        title: '精选资源',
        items: [
          { title: '核心术语表 (50+ 词条)', link: '/resources/glossary' },
          { title: '精选资源清单', link: '/resources/awesome' },
          { title: '系统提示词档案', link: '/resources/prompt-archive' },
          { title: '下载全站离线手册 (HTML)', link: '/agent-lab-offline.html', external: true }
        ]
      }
    ]
  }
]

function closeAll() {
  document.querySelectorAll('.ed-dd-wrap').forEach((w) => w.classList.add('ed-dd-closed'))
  setTimeout(() => {
    document.querySelectorAll('.ed-dd-wrap.ed-dd-closed').forEach((w) => w.classList.remove('ed-dd-closed'))
  }, 200)
}

function onDocClick(e: Event) {
  const t = e.target as HTMLElement | null
  if (!t?.closest?.('.ed-dd-wrap')) closeAll()
}

onMounted(() => document.addEventListener('click', onDocClick))
onUnmounted(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <nav class="ed-main-nav" aria-label="主导航">
    <a :href="withBase('/')" class="ed-nav-tab" data-nav="home">首页</a>
    <div v-for="p in PANELS" :key="p.label" class="ed-dd-wrap">
      <button type="button" class="ed-nav-tab ed-dd-trigger">
        <span>{{ p.label }}</span>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div class="ed-dd-panel">
        <template v-for="(g, gi) in p.groups" :key="gi">
          <div v-if="gi > 0" class="ed-dd-divider" />
          <div v-if="g.title" class="ed-dd-group-title">{{ g.title }}</div>
          <div :class="g.cols ? 'ed-dd-cols' : ''">
            <a
              v-for="it in g.items"
              :key="it.link"
              :href="it.external ? withBase(it.link) : withBase(it.link)"
              :target="it.external ? '_blank' : undefined"
              class="ed-dd-item"
              :class="{ rich: !!it.sub, flat: !it.sub }"
              @click="closeAll"
            >
              <template v-if="it.sub">
                <div class="ed-dd-item-top">
                  <span class="ed-dd-item-title">{{ it.title }}</span>
                  <span v-if="it.badge" class="ed-dd-badge">{{ it.badge }}</span>
                </div>
                <div class="ed-dd-item-sub">{{ it.sub }}</div>
              </template>
              <span v-else class="ed-dd-item-title">{{ it.title }}</span>
            </a>
          </div>
        </template>
      </div>
    </div>
    <a :href="withBase('/community/')" class="ed-nav-tab" data-nav="community">社区</a>
  </nav>
</template>

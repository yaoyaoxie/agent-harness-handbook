<script setup lang="ts">
// v6 壳 · VitePress 路由驱动（视图切换 = 路由；v6 运行时负责视图内渲染）
import { computed, nextTick, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import CommunityFeed from './CommunityFeed.vue'
import { ARTICLES, ARTICLE_BY_ID } from './v6data'
import { data as SEARCH_TEXTS } from '../data/searchtexts.data'
import * as V6 from './v6app'

const route = useRoute()
const router = useRouter()

const view = computed<'home' | 'doc' | 'community'>(() => {
  const p = route.path
  if (p === '/' || p === '/index.html') return 'home'
  if (p.startsWith('/community')) return 'community'
  if (p.startsWith('/topics')) return 'topics'
  return 'doc'
})

function currentDocId() {
  const slug = route.path.replace(/^\//, '').replace(/\/$/, '') || 'index'
  const art = ARTICLES.find(a => a.slug === slug || a.slug === slug + '/index')
  return art ? art.id : null
}

function fillDocHeader(id: string) {
  const art = ARTICLE_BY_ID[id]
  if (!art) return
  const set = (elId: string, txt: string) => {
    const el = document.getElementById(elId)
    if (el) el.textContent = txt
  }
  set('doc-crumb-cat', art.cat)
  set('doc-crumb-title', art.title)
  set('doc-h1', art.title)
  set('doc-meta-cat', art.cat)
  set('doc-meta-id', art.id.toUpperCase())
  set('doc-slug-label', art.slug)
  set('doc-tldr', art.desc)
  const proseEl = document.getElementById('doc-prose-body')
  const plainLen = (proseEl?.textContent || '').length
  set('doc-readtime', `阅读约 ${Math.max(2, Math.round(plainLen / 420))} 分钟`)
}

function initDoc(id: string) {
  const proseEl = document.getElementById('doc-prose-body')
  if (!proseEl) return
  V6.setCurrentDoc(id)
  fillDocHeader(id)
  V6.enhanceProse(proseEl)
  V6.mountPageWidgets(id, proseEl)
  V6.renderDocSidebar(id)
  V6.renderDocPager(id)
  V6.buildDynamicTOC()
  V6.updateBookmarkBadges()
  if (id === 'p40') { V6.renderTimeline('all'); V6.updateReliabilitySim() }
  if (id === 'p5') V6.renderP5Checklist()
  V6.updateReadingProgress()
}

function sync() {
  nextTick(() => {
    setTimeout(() => {
      V6.applyViewDom(view.value, false, false)
      if (view.value === 'home') V6.initHome()
      if (view.value === 'doc') {
        const id = currentDocId()
        if (id) initDoc(id)
      }
    }, 30)
  })
}

onMounted(() => {
  V6.attachNavigator((url: string) => router.go(url))
  V6.setSearchTexts(SEARCH_TEXTS)
  V6.initGlobal()
  sync()
})

watch(() => route.path, sync)
</script>

<template>
  <!-- TOP READING PROGRESS BAR -->
  <div id="reading-progress-wrap" class="fixed top-0 left-0 right-0 h-[2.5px] z-[70] pointer-events-none opacity-0 transition-opacity duration-300">
    <div id="reading-progress-bar" class="h-full bg-gradient-to-r from-amber-500 to-orange-600 w-0 transition-[width] duration-75"></div>
  </div>

  <header class="sticky top-0 z-50 h-[60px] glass-header">
    <div class="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
      
      <!-- Left: Brand Logo -->
      <button onclick="switchView('home')" class="flex items-center gap-2.5 group focus:outline-none shrink-0" aria-label="返回首页">
        <svg class="w-7 h-7 shrink-0 rounded-lg shadow-sm" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <defs>
            <linearGradient id="brandBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#f59e0b"/>
              <stop offset="1" stop-color="#c2410c"/>
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#brandBg)"/>
          <path d="M 47.5 21.5 A 17 17 0 1 0 49.5 33" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M 53.5 18.5 L 51.8 33.2 L 39.8 24.6 Z" fill="#ffffff"/>
          <circle cx="32" cy="33" r="6.5" fill="#ffffff"/>
        </svg>
        <span class="font-semibold text-[15px] tracking-tight text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors hidden sm:inline">
          Agent 工程与评测实验室
        </span>
      </button>

      <!-- Center: Consolidated 5-Pillar Navigation -->
      <nav class="hidden lg:flex items-center gap-1" aria-label="主导航">
        <button id="nav-tab-home" onclick="switchView('home')" class="px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors">
          首页
        </button>

        <!-- Pillar 2: 方法论 -->
        <div class="nav-dropdown-wrap">
          <button class="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors">
            <span>方法论</span>
            <svg class="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="nav-dropdown-panel w-[300px]">
            <div class="px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">导读与核心组件</div>
            <button onclick="openDoc('p35')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors block">
              <div class="text-[13.5px] font-medium text-[var(--ink-primary)]">学习路径：三条路线</div>
              <div class="text-[12px] text-[var(--ink-muted)]">求职冲刺、六周系统转兵与案头速查</div>
            </button>
            <button onclick="openDoc('p36')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors block">
              <div class="text-[13.5px] font-medium text-[var(--ink-primary)]">什么是 Agent Harness</div>
              <div class="text-[12px] text-[var(--ink-muted)]">包裹 LLM 的完整工程骨架与能力上限</div>
            </button>
            <button onclick="openDoc('p32')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors block">
              <div class="text-[13.5px] font-medium text-[var(--ink-primary)]">总体架构解剖</div>
              <div class="text-[12px] text-[var(--ink-muted)]">八大组件、数据流走查与阅读导航</div>
            </button>
            <div class="my-1 border-t border-[var(--border-hairline)]"></div>
            <button onclick="openDoc('p23')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors block">上下文工程 (Context Engineering)</button>
            <button onclick="openDoc('p22')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors block">智能体循环 (Agent Loop)</button>
            <button onclick="openDoc('p26')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors block">评测与可观测性 (Evals)</button>
          </div>
        </div>

        <!-- Pillar 3: 案例与论文 -->
        <div class="nav-dropdown-wrap">
          <button class="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors">
            <span>案例与论文</span>
            <svg class="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="nav-dropdown-panel w-[310px]">
            <div class="px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">论文精读</div>
            <button onclick="openDoc('p40')" class="w-full text-left px-2.5 py-2 rounded-lg bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] transition-colors block mb-1">
              <div class="flex items-center justify-between">
                <span class="text-[13.5px] font-semibold text-[var(--brand-primary)]">前沿进展 (2025–2026)</span>
                <span class="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-[var(--brand-primary)]">2026-12</span>
              </div>
              <div class="text-[12px] text-[var(--ink-secondary)] mt-0.5">九条前沿主线与 68 篇核实文献</div>
            </button>
            <button onclick="openDoc('p38')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors block">经典论文精读 (ReAct / SWE-agent 等)</button>
            <div class="my-1.5 border-t border-[var(--border-hairline)]"></div>
            <div class="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">标杆产品拆解</div>
            <div class="grid grid-cols-2 gap-1">
              <button onclick="openDoc('p7')" class="text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">Claude Code</button>
              <button onclick="openDoc('p6')" class="text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">Aider</button>
              <button onclick="openDoc('p10')" class="text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">Cursor</button>
              <button onclick="openDoc('p20')" class="text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">Manus 2.0</button>
            </div>
          </div>
        </div>

        <!-- Pillar 4: 工程实践 -->
        <div class="nav-dropdown-wrap">
          <button class="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors">
            <span>工程实践</span>
            <svg class="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="nav-dropdown-panel w-[280px]">
            <button onclick="openDoc('p43')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors block">
              <div class="text-[13.5px] font-medium text-[var(--ink-primary)]">从零构建一个最小 Harness</div>
              <div class="text-[12px] text-[var(--ink-muted)]">130 行无框架 Python 拆解五大环节</div>
            </button>
            <button onclick="openDoc('p47')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors block">
              <div class="text-[13.5px] font-medium text-[var(--ink-primary)]">从零搭一套 Agent 评测</div>
              <div class="text-[12px] text-[var(--ink-muted)]">单元、轨迹、结果三层断言与 CI 回归</div>
            </button>
            <button onclick="openDoc('p49')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors block">
              <div class="text-[13.5px] font-medium text-[var(--ink-primary)]">作品集项目</div>
              <div class="text-[12px] text-[var(--ink-muted)]">三个难度递进的可交付 Agent 项目</div>
            </button>
            <button onclick="openDoc('p50')" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors block">
              <div class="text-[13.5px] font-medium text-[var(--ink-primary)]">框架与平台怎么选</div>
              <div class="text-[12px] text-[var(--ink-muted)]">LangGraph / Agents SDK / Dify / Coze 横评</div>
            </button>
          </div>
        </div>

        <!-- Pillar 5: 职业与资源 -->
        <div class="nav-dropdown-wrap">
          <button class="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors">
            <span>职业与资源</span>
            <svg class="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="nav-dropdown-panel w-[260px]">
            <div class="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">Agent 职业</div>
            <button onclick="openDoc('p1')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">求职与 JD 分析</button>
            <button onclick="openDoc('p3')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">JD 清单 (44 岗位)</button>
            <button onclick="openDoc('p4')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">JD 知识点拆解</button>
            <button onclick="openDoc('p5')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">能力对标：简历该突出什么</button>
            <button onclick="openDoc('p2')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">面试题库 (10 道系统设计)</button>
            <div class="my-1 border-t border-[var(--border-hairline)]"></div>
            <div class="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">精选资源</div>
            <button onclick="openDoc('p52')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">核心术语表 (50+ 词条)</button>
            <button onclick="openDoc('p51')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">精选资源清单</button>
            <button onclick="openDoc('p53')" class="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-soft)] text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] block">系统提示词档案</button>
          </div>
        </div>

        <!-- Pillar 6: 深度专题 (Standalone Top-Level Tab) -->
        <button id="nav-tab-topics" onclick="switchView('topics')" class="px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors">
          深度专题
        </button>

        <!-- Pillar 7: 社区 (Standalone Top-Level Tab) -->
          <button id="nav-tab-community" onclick="switchView('community')" class="px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors">
          社区
        </button>
      </nav>

      <!-- Right Utility Controls -->
      <div class="flex items-center gap-1.5 sm:gap-2">
        <!-- View Switcher Pill -->
        <div class="inline-flex items-center p-0.5 rounded-full bg-[var(--bg-soft)] border border-[var(--border-hairline)]" role="tablist" aria-label="页面视图切换">
          <button id="pill-view-home" onclick="switchView('home')" class="px-2.5 sm:px-3 py-1 rounded-full text-[12px] font-semibold bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-xs transition-all">
            首页
          </button>
          <button id="pill-view-doc" onclick="openDoc(currentDocId)" class="px-2.5 sm:px-3 py-1 rounded-full text-[12px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-all">
            文档
          </button>
          <button id="pill-view-topics" onclick="switchView('topics')" class="px-2.5 sm:px-3 py-1 rounded-full text-[12px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-all">
            专题
          </button>
          <button id="pill-view-community" onclick="switchView('community')" class="px-2.5 sm:px-3 py-1 rounded-full text-[12px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-all">
            社区
          </button>
        </div>

        <!-- Command Palette Trigger -->
        <button onclick="openCmdPalette()" class="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] hover:bg-[var(--bg-hover)] border border-[var(--border-hairline)] text-[12.5px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors" aria-label="全局搜索">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <span class="hidden 2xl:inline">搜索</span>
          <kbd class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-muted)]">⌘K</kbd>
        </button>

        <!-- Mobile Search Icon -->
        <button onclick="openCmdPalette()" class="md:hidden p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]" aria-label="搜索">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </button>

        <!-- Bookmarks Drawer Button -->
        <button onclick="openBookmarksDrawer()" class="relative p-2 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors" aria-label="我的收藏夹" title="我的收藏夹">
          <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          <span id="header-fav-badge" class="hidden absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--brand-primary)] text-white font-mono text-[10px] font-semibold flex items-center justify-center">0</span>
        </button>

        <!-- Light / Dark Theme Toggle -->
        <button onclick="toggleTheme()" class="p-2 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] transition-colors" aria-label="切换浅色或深色主题" title="切换外观">
          <svg class="w-[18px] h-[18px] hidden dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          <svg class="w-[18px] h-[18px] block dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>

        <!-- Mobile Menu Hamburger -->
        <button onclick="openMobileMenu()" class="lg:hidden p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]" aria-label="打开全站目录">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
      </div>
    </div>
  </header>

  <!-- VIEW 1: HOMEPAGE (Default Visible) -->
  <main id="view-home" class="flex-1">
    <section class="relative hero-grid-bg border-b border-[var(--border-hairline)] overflow-hidden">
      <div class="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full bg-amber-500/[0.07] dark:bg-amber-500/[0.06] blur-[90px]"></div>

      <div class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 lg:pt-16 lg:pb-16 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div class="lg:col-span-7">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] mb-5">
              <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]"></span>
              <span class="font-mono text-[11.5px] font-semibold tracking-wider text-[var(--brand-primary)]">
                AGENT ENGINEERING · EVALS · HARNESS · 2026 EDITION
              </span>
            </div>

            <h1 class="text-[36px] sm:text-[46px] lg:text-[52px] font-extrabold tracking-[-0.03em] leading-[1.12] text-[var(--ink-primary)]">
              Agent 工程与评测实验室
            </h1>

            <p class="mt-5 text-[16.5px] sm:text-[17.5px] leading-[1.75] text-[var(--ink-secondary)] max-w-[600px]">
              帮助个人与 AI 团队，把 Agent 从 Demo 做成可评测、可控、可交付的系统。我们用 <strong class="text-[var(--ink-primary)] font-semibold">Harness</strong> 拆解底层结构，用 <strong class="text-[var(--ink-primary)] font-semibold">评测</strong> 证明改动是否真的有效。
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-3">
              <a href="#section-paths" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-deep)] text-white text-[14.5px] font-semibold shadow-sm transition-all">
                <span>从一个 Agent 问题开始</span>
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </a>
              <button onclick="openDoc('p40')" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] border border-[var(--border-strong)] text-[var(--ink-primary)] text-[14.5px] font-medium transition-all">
                <span>阅读 2026 前沿进展</span>
                <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--brand-soft)] text-[var(--brand-primary)]">NEW</span>
              </button>
            </div>

            <div class="mt-8 pl-4 py-3 pr-4 rounded-r-xl border-l-[3px] border-[var(--brand-primary)] bg-[var(--bg-elevated)]/80 border-y border-r border-y-[var(--border-hairline)] border-r-[var(--border-hairline)]">
              <p class="text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
                <strong class="text-[var(--ink-primary)] font-semibold">Agent 是你要解决的问题，Harness 是决定 Agent 能力上限的工程骨架，评测是证明它变好的反馈系统。</strong>
                <button onclick="openDoc('p36')" class="ml-1.5 text-[var(--brand-primary)] hover:underline font-medium inline-flex items-center gap-0.5">
                  深入了解
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </button>
              </p>
            </div>
          </div>

          <div class="lg:col-span-5">
            <div class="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-[var(--shadow-md)] p-5">
              <div class="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border-hairline)]">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span class="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">Interactive Harness Loop</span>
                </div>
                <span class="font-mono text-[11px] text-[var(--ink-muted)]">点击节点检视架构</span>
              </div>

              <div class="grid grid-cols-5 gap-1.5 sm:gap-2 mb-4" id="harness-nodes">
                <button onclick="selectHarnessNode(0)" class="harness-node active flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-center" data-node="0">
                  <svg class="w-4 h-4 mb-1.5 text-[var(--brand-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                  <span class="text-[11px] font-semibold text-[var(--ink-primary)] leading-tight">Context</span>
                  <span class="text-[10px] text-[var(--ink-muted)] mt-0.5">上下文</span>
                </button>
                <button onclick="selectHarnessNode(1)" class="harness-node flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-center" data-node="1">
                  <svg class="w-4 h-4 mb-1.5 text-[var(--brand-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>
                  <span class="text-[11px] font-semibold text-[var(--ink-primary)] leading-tight">LLM</span>
                  <span class="text-[10px] text-[var(--ink-muted)] mt-0.5">推理循环</span>
                </button>
                <button onclick="selectHarnessNode(2)" class="harness-node flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-center" data-node="2">
                  <svg class="w-4 h-4 mb-1.5 text-[var(--brand-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                  <span class="text-[11px] font-semibold text-[var(--ink-primary)] leading-tight">Tools</span>
                  <span class="text-[10px] text-[var(--ink-muted)] mt-0.5">工具&amp;MCP</span>
                </button>
                <button onclick="selectHarnessNode(3)" class="harness-node flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-center" data-node="3">
                  <svg class="w-4 h-4 mb-1.5 text-[var(--brand-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
                  <span class="text-[11px] font-semibold text-[var(--ink-primary)] leading-tight">Sandbox</span>
                  <span class="text-[10px] text-[var(--ink-muted)] mt-0.5">沙箱权限</span>
                </button>
                <button onclick="selectHarnessNode(4)" class="harness-node flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-center" data-node="4">
                  <svg class="w-4 h-4 mb-1.5 text-[var(--brand-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                  <span class="text-[11px] font-semibold text-[var(--ink-primary)] leading-tight">Evals</span>
                  <span class="text-[10px] text-[var(--ink-muted)] mt-0.5">轨迹评测</span>
                </button>
              </div>

              <div class="flex items-center justify-between px-4 mb-4 text-[10.5px] font-mono text-[var(--ink-muted)]">
                <span>Assemble</span><span>→</span><span>Reason</span><span>→</span><span>Act</span><span>→</span><span>Guard</span><span>→</span><span>Verify ↺</span>
              </div>

              <div id="harness-inspector" class="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4"></div>
            </div>
          </div>
        </div>

        <div class="mt-10 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] font-mono text-[var(--ink-muted)]">
          <span class="inline-flex items-center gap-1.5"><strong class="text-[var(--ink-primary)]">53</strong> 篇完整全文</span>
          <span class="opacity-40">·</span>
          <span class="inline-flex items-center gap-1.5"><strong class="text-[var(--ink-primary)]">15</strong> 个标杆产品拆解</span>
          <span class="opacity-40">·</span>
          <span class="inline-flex items-center gap-1.5"><strong class="text-[var(--ink-primary)]">44</strong> 份大厂真实 JD 调研</span>
          <span class="opacity-40">·</span>
          <span class="inline-flex items-center gap-1.5">数据更新至 <strong class="text-[var(--brand-primary)]">2026-12</strong></span>
        </div>
      </div>
    </section>

    <section id="section-paths" class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6 scroll-mt-20">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7">
        <div>
          <h2 class="text-[22px] sm:text-[24px] font-bold tracking-tight text-[var(--ink-primary)]">按你的目标开始</h2>
          <p class="text-[14px] text-[var(--ink-muted)] mt-1">先解决一个 Agent 问题，再进入对应的 Harness 方法与实践</p>
        </div>
        <button onclick="openDoc('p35')" class="text-[13px] font-medium text-[var(--brand-primary)] hover:underline inline-flex items-center gap-1 self-start sm:self-auto">
          查看完整学习路线图
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button onclick="openDoc('p43')" class="ed-card rounded-2xl p-6 text-left flex flex-col group">
          <div class="flex items-center justify-between mb-4">
            <div class="w-10 h-10 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] flex items-center justify-center text-[var(--brand-primary)]">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/></svg>
            </div>
            <span class="font-mono text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[var(--bg-soft)] text-[var(--ink-secondary)]">从零开始</span>
          </div>
          <h3 class="text-[17px] font-bold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors">构建一个 Agent</h3>
          <p class="mt-2 text-[13.5px] leading-[1.7] text-[var(--ink-secondary)] flex-1">
            理解 Agent Loop、工具调用、上下文和审批，做出一个真正能完成任务的最小 Agent。
          </p>
          <div class="mt-5 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <span class="font-mono text-[11px] text-[var(--ink-muted)] truncate">01 最小循环 → 02 工具与审批 → 03 记忆压缩</span>
            <svg class="w-4 h-4 shrink-0 text-[var(--brand-primary)] group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </div>
        </button>

        <button onclick="openDoc('p47')" class="ed-card rounded-2xl p-6 text-left flex flex-col group">
          <div class="flex items-center justify-between mb-4">
            <div class="w-10 h-10 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] flex items-center justify-center text-[var(--brand-primary)]">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/></svg>
            </div>
            <span class="font-mono text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[var(--bg-soft)] text-[var(--ink-secondary)]">从失败开始</span>
          </div>
          <h3 class="text-[17px] font-bold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors">让 Agent 稳定下来</h3>
          <p class="mt-2 text-[13.5px] leading-[1.7] text-[var(--ink-secondary)] flex-1">
            从真实失败轨迹建立评测集，定位 Agent 的过程问题、结果问题和成本问题。
          </p>
          <div class="mt-5 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <span class="font-mono text-[11px] text-[var(--ink-muted)] truncate">01 失败轨迹 → 02 三层断言 → 03 CI 回归</span>
            <svg class="w-4 h-4 shrink-0 text-[var(--brand-primary)] group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </div>
        </button>

        <button onclick="openDoc('p49')" class="ed-card rounded-2xl p-6 text-left flex flex-col group">
          <div class="flex items-center justify-between mb-4">
            <div class="w-10 h-10 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] flex items-center justify-center text-[var(--brand-primary)]">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            </div>
            <span class="font-mono text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[var(--bg-soft)] text-[var(--ink-secondary)]">面向岗位与项目</span>
          </div>
          <h3 class="text-[17px] font-bold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors">形成作品与能力证明</h3>
          <p class="mt-2 text-[13.5px] leading-[1.7] text-[var(--ink-secondary)] flex-1">
            把 Agent 项目、评测结果和失败复盘整理成能用于求职、协作和项目交付的证据。
          </p>
          <div class="mt-5 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <span class="font-mono text-[11px] text-[var(--ink-muted)] truncate">01 作品集选型 → 02 JD 能力对标 → 03 面试拆解</span>
            <svg class="w-4 h-4 shrink-0 text-[var(--brand-primary)] group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </div>
        </button>
      </div>
    </section>

    <section class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div>
          <h2 class="text-[22px] sm:text-[24px] font-bold tracking-tight text-[var(--ink-primary)]">先读这些关键方法</h2>
          <p class="text-[14px] text-[var(--ink-muted)] mt-1">从用户问题进入，理解 Agent 为什么会失败、如何评测和如何改进</p>
        </div>
        <span class="font-mono text-[12px] text-[var(--ink-muted)]">CURATED INDEX · 01–10</span>
      </div>

      <div id="featured-grid" class="grid grid-cols-1 md:grid-cols-2 gap-3.5"></div>

      <div class="mt-5 text-center">
        <button onclick="toggleFeaturedExpand()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] border border-[var(--border-hairline)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors">
          <span id="featured-toggle-text">展开全部 10 篇核心方法</span>
          <svg id="featured-toggle-icon" class="w-3.5 h-3.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
        </button>
      </div>
    </section>

    <section id="section-kb" class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 scroll-mt-20">
      <div class="mb-6">
        <h2 class="text-[22px] sm:text-[24px] font-bold tracking-tight text-[var(--ink-primary)]">完整知识库</h2>
        <p class="text-[14px] text-[var(--ink-muted)] mt-1">按学习路径有序排列：从导读与核心组件出发，用实践、案例与前沿论文验证</p>
      </div>

      <div class="sticky top-[68px] z-30 glass-bar rounded-2xl p-2.5 mb-6 shadow-[var(--shadow-sm)] flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        <div id="kb-cat-pills" class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 xl:pb-0"></div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <div class="relative flex-1 sm:flex-none">
            <svg class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="kb-search" type="search" placeholder="筛选 53 篇文档…" oninput="renderKB()" class="w-full sm:w-[190px] pl-8 pr-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] focus:border-[var(--brand-primary)] text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none transition-colors"  />
          </div>

          <button id="btn-filter-rec" onclick="toggleRecFilter()" class="px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[12.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors">
            仅看推荐
          </button>

          <button id="btn-filter-fav" onclick="toggleFavFilter()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[12.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
            <span>收藏</span>
            <span id="kb-fav-count" class="font-mono text-[11px] px-1.5 py-0.2 rounded-full bg-[var(--bg-soft)]">0</span>
          </button>

          <div class="inline-flex items-center p-0.5 rounded-xl bg-[var(--bg-soft)] border border-[var(--border-hairline)]">
            <button id="btn-mode-grid" onclick="setKBViewMode('grid')" class="p-1.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-xs" title="网格视图" aria-label="网格视图">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
            </button>
            <button id="btn-mode-list" onclick="setKBViewMode('list')" class="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)]" title="紧凑列表视图" aria-label="紧凑列表视图">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
            </button>
          </div>
        </div>
      </div>

      <div id="kb-container"></div>
    </section>

    <footer class="border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]/60 py-10">
      <div class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[var(--ink-muted)]">
        <div class="flex items-center gap-2">
          <span class="font-semibold text-[var(--ink-primary)]">Agent 工程与评测实验室</span>
          <span>·</span>
          <span>把 Agent 从 Demo 做成可评测、可控、可交付的系统</span>
        </div>
        <div class="font-mono text-[12px]">
          53 篇系统文档 · 更新至 2026-12
        </div>
      </div>
    </footer>
  </main>

  <!-- VIEW 2: DYNAMIC 53-PAGE 3-COLUMN DOCUMENT READER -->
  <div id="view-doc" class="hidden flex-1">
    <div class="xl:hidden sticky top-[60px] z-30 glass-header">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-2 text-[12.5px]">
        <button onclick="openMobileMenu()" class="lg:hidden inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="14" y1="12" y2="12"/><line x1="4" x2="18" y1="18" y2="18"/></svg>
          <span>全部目录 (53)</span>
        </button>
        <button onclick="openMobileToc()" class="ml-auto inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-primary)]">
          <span>本页大纲</span>
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
        </button>
      </div>
    </div>

    <div id="doc-shell" class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="doc-layout-grid flex flex-col lg:flex-row gap-6 xl:gap-8">

        <aside class="doc-sidebar-left hidden lg:block w-[240px] shrink-0">
          <div class="sticky top-[60px] h-[calc(100vh-60px)] overflow-y-auto no-scrollbar py-7 pr-4 border-r border-[var(--border-hairline)]">
            <button onclick="switchView('home')" class="w-full flex items-center gap-2 px-3 py-2 mb-5 rounded-xl bg-[var(--bg-soft)] hover:bg-[var(--bg-hover)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
              <span>返回首页知识库</span>
            </button>
            <nav id="doc-sidebar-nav" class="space-y-3" aria-label="文档侧边栏"></nav>
          </div>
        </aside>

        <article class="doc-main-col flex-1 min-w-0 max-w-[760px] py-8 lg:py-10">
          <nav class="flex items-center gap-1.5 text-[13px] text-[var(--ink-muted)] mb-4 flex-wrap" aria-label="面包屑">
            <button onclick="switchView('home')" class="hover:text-[var(--brand-primary)] transition-colors">首页</button>
            <svg class="w-3.5 h-3.5 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
            <span id="doc-crumb-cat"></span>
            <svg class="w-3.5 h-3.5 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
            <span id="doc-crumb-title" class="text-[var(--ink-primary)] font-medium"></span>
          </nav>

          <h1 id="doc-h1" class="text-[32px] sm:text-[38px] font-extrabold tracking-[-0.025em] leading-[1.2] text-[var(--ink-primary)]"></h1>

          <div class="mt-4 pb-6 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2.5 text-[12.5px] font-mono text-[var(--ink-muted)]">
              <span class="inline-flex items-center gap-1">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <span id="doc-readtime"></span>
              </span>
              <span class="opacity-40">·</span>
              <span id="doc-meta-cat"></span>
              <span class="opacity-40">·</span>
              <span id="doc-meta-id" class="px-2 py-0.5 rounded-md bg-[var(--brand-soft)] text-[var(--brand-primary)] font-medium"></span>
            </div>

            <div class="flex items-center gap-1.5 flex-wrap">
              <div class="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] overflow-hidden text-[12px] font-mono">
                <button onclick="adjustFontSize(-1)" class="px-2 py-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]" title="缩小字号">A-</button>
                <button onclick="adjustFontSize(1)" class="px-2 py-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)] border-l border-[var(--border-hairline)]" title="放大字号">A+</button>
              </div>
              <button id="btn-doc-bookmark" onclick="toggleCurrentDocBookmark()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] text-[12.5px] font-medium text-[var(--ink-secondary)] transition-colors">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                <span id="doc-bookmark-label">收藏本页</span>
              </button>
              <button id="btn-focus-mode" onclick="toggleFocusMode()" class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] text-[12.5px] font-medium text-[var(--ink-secondary)] transition-colors" title="隐藏侧边栏进入沉浸阅读">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
                <span id="focus-mode-label">专注模式</span>
              </button>
            </div>
          </div>

          <div class="mt-6 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border-hairline)] p-5">
            <div class="flex items-center gap-2 mb-2">
              <span class="font-mono text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--brand-primary)] text-white">本页速览 · TL;DR</span>
              <span id="doc-slug-label" class="font-mono text-[11.5px] text-[var(--ink-muted)]"></span>
            </div>
            <p id="doc-tldr" class="text-[14.5px] leading-[1.75] text-[var(--ink-secondary)] m-0"></p>
          </div>

          <div id="doc-prose-body" class="doc-prose mt-6"><Content /></div>
          <div id="doc-pager" class="mt-14 pt-6 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4"></div>
        </article>

        <aside class="doc-aside-right hidden xl:block w-[212px] shrink-0">
          <div class="sticky top-[60px] h-[calc(100vh-60px)] overflow-y-auto no-scrollbar py-8 pl-4">
            <div class="flex items-center justify-between mb-3">
              <span class="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">本页目录</span>
              <span id="toc-percent" class="font-mono text-[11.5px] font-semibold text-[var(--brand-primary)]">0%</span>
            </div>

            <div class="w-full h-1 rounded-full bg-[var(--bg-soft)] mb-4 overflow-hidden">
              <div id="toc-progress-bar" class="h-full bg-[var(--brand-primary)] w-0 transition-[width] duration-100"></div>
            </div>

            <div class="relative border-l border-[var(--border-hairline)] pl-3.5">
              <div id="toc-indicator" class="absolute -left-[1.5px] top-0 w-[2.5px] h-5 rounded-full bg-[var(--brand-primary)] opacity-0"></div>
              <ul id="toc-list" class="space-y-1.5 text-[13px]"></ul>
            </div>

            <div class="mt-7 pt-5 border-t border-[var(--border-hairline)] space-y-2">
              <button onclick="toggleFocusMode()" class="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)] transition-colors">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
                <span>切换专注阅读</span>
              </button>
              <button onclick="window.scrollTo({top:0,behavior:'smooth'})" class="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)] transition-colors">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 15-6-6-6 6"/></svg>
                <span>回到顶部</span>
              </button>
            </div>
          </div>
        </aside>

      </div>
    </div>
  </div>


  <!-- ========================================================================
       VIEW 3: STANDALONE COMMUNITY PAGE (Independent Top-Level Tab, No Doc Sidebars)
       ======================================================================== -->
  <section id="view-community" class="hidden flex-1">
    <div class="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 pt-9 pb-24">
      <div class="comm-layout">
        
        <!-- LEFT MAIN STREAM -->
        <div class="min-w-0">
          <CommunityFeed v-if="view === 'community'" />
        </div>

        <!-- RIGHT STICKY RAIL (312px, Exact 3 Cards matching Screenshot & ForumFeed.vue) -->
        <aside class="lg:sticky lg:top-[84px] space-y-4">
          <div class="comm-card p-5">
            <h4 class="text-[15px] font-bold text-[var(--ink-primary)] mb-3">规则（就两条）</h4>
            <ol class="pl-4 list-decimal space-y-2 text-[13.5px] leading-[1.7] text-[var(--ink-secondary)]">
              <li><strong class="text-[var(--ink-primary)] font-semibold">对事不对人。</strong>没有愚蠢的问题，只有没写清楚的问题。</li>
              <li><strong class="text-[var(--ink-primary)] font-semibold">不发广告、不灌水、不转载侵权内容。</strong></li>
            </ol>
            <details class="mt-3.5 group">
              <summary class="text-[13px] font-semibold text-[var(--brand-primary)] cursor-pointer select-none list-none inline-flex items-center gap-1">
                <svg class="w-3.5 h-3.5 group-open:rotate-90 transition-transform" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                <span>想让答案来得更快？</span>
              </summary>
              <div class="mt-2.5 p-3 rounded-xl bg-[var(--bg-soft)] border border-[var(--border-hairline)]">
                <pre class="m-0 font-sans text-[12.5px] leading-[1.75] text-[var(--ink-secondary)] whitespace-pre-wrap">提问带上上下文效果最好：
【我在哪】页面/教程名 + 具体小节
【我想做什么】一句话目标
【发生了什么】报错原文 / 实际现象
【我试过什么】已经尝试的排查</pre>
                <button type="button" onclick="fillQuestionTemplate()" class="mt-2 text-[12px] font-semibold text-[var(--brand-primary)] hover:underline">
                  一键填入左侧发布框 →
                </button>
              </div>
            </details>
          </div>

          <div class="comm-card p-5">
            <h4 class="text-[15px] font-bold text-[var(--ink-primary)] mb-3">话题怎么用</h4>
            <ul class="space-y-2 text-[13.5px] leading-[1.7] text-[var(--ink-secondary)]">
              <li><button onclick="selectForumTag('提问')" class="text-left hover:text-[var(--brand-primary)] transition-colors"><strong class="text-[var(--ink-primary)] font-semibold">#提问</strong> 学习或动手卡住了</button></li>
              <li><button onclick="selectForumTag('打卡')" class="text-left hover:text-[var(--brand-primary)] transition-colors"><strong class="text-[var(--ink-primary)] font-semibold">#打卡</strong> 记录三条路线上的进度</button></li>
              <li><button onclick="selectForumTag('许愿')" class="text-left hover:text-[var(--brand-primary)] transition-colors"><strong class="text-[var(--ink-primary)] font-semibold">#许愿</strong> 想让手册讲的主题，热度高的优先写</button></li>
              <li><button onclick="selectForumTag('碎碎念')" class="text-left hover:text-[var(--brand-primary)] transition-colors"><strong class="text-[var(--ink-primary)] font-semibold">#碎碎念</strong> 其他一切——读后感、踩坑、晒作品</button></li>
            </ul>
          </div>

          <div class="comm-card p-5">
            <h4 class="text-[15px] font-bold text-[var(--ink-primary)] mb-2.5">微信群</h4>
            <p class="text-[13px] leading-[1.7] text-[var(--ink-secondary)]">
              扫码加站主微信，备注「harness」，拉你进学习群。
            </p>
            <img src="data:image/png;base64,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" alt="微信群二维码" class="comm-qr"  />
            <p class="text-[12.5px] leading-[1.7] text-[var(--ink-muted)] mt-2">
              群里做即时讨论和通知；好内容还是发在这里，方便沉淀和被搜索到。
            </p>
          </div>
        </aside>

      </div>
    </div>
  </section>

    <!-- ========================================================================
       VIEW 4: STANDALONE DEEP-DIVE TOPICS PAGE (Independent Top-Level Tab)
       ======================================================================== -->
  <section id="view-topics" class="hidden flex-1">
    <div class="topics-wrap">
      <header class="topics-hero">
        <div class="topics-eyebrow">
          <span class="topics-eyebrow-dot"></span>
          <span>DEEP DIVE TOPICS · 独立研究专题</span>
        </div>
        <h1 class="topics-h1">深度专题</h1>
        <p class="topics-lead">
          主站 53 篇手册聚焦把 Agent 从 Demo 做成可评测、可控、可交付的工程系统；当一个前沿方向的体量与推演深度超出单篇文章的承载上限，我们会把它沉淀为独立的深度专题站——与主站共享评测纪律，各自拥有完整的认知阶梯与交互工作台。
        </p>
        <div class="topics-stats">
          <span>已上线 <strong>1</strong> 个独立专题</span>
          <span style="opacity:.4;">·</span>
          <span>筹备中 <strong>3</strong> 个方向</span>
          <span style="opacity:.4;">·</span>
          <span>同源暖纸编辑风 · 100% 离线可用</span>
        </div>
      </header>

      <!-- TOPIC 01: FLAGSHIP RSI CARD -->
      <article class="topic-flagship" aria-label="核心深度专题：RSI 递归自我改进知识域">
        <div class="topic-flagship-grid">
          <div class="tf-left">
            <div>
              <div class="tf-badges">
                <span class="tf-badge-live">● 已上线</span>
                <span class="tf-badge-num">TOPIC 01</span>
                <span class="tf-badge-meta">独立姊妹站 · 更新至 2026-12</span>
              </div>
              <h2 class="tf-title">RSI 递归自我改进知识域</h2>
              <p class="tf-subtitle">Recursive Self-Improvement · 当改进者与被改进者同体</p>
              <p class="tf-desc">
                当 Agent 不再止步于人工编排的静态骨架，而是开始反过来改写自己的提示词、技能库、工具链、Harness 甚至评价器时，一切工程假设都会发生变化。本专题用「五构件闭环」划清真递归与伪自改的边界，系统展开验证税经济学、Goodhart 击穿防御、19 例失败解剖与 30 项可证伪命题台账。
              </p>
            </div>

            <div class="tf-bridge-box">
              <div class="tf-bridge-row">
                <span class="tf-bridge-pill">主站 Harness · L0–L2</span>
                <span style="color:var(--brand-primary);">→</span>
                <span class="tf-bridge-pill accent">RSI 深度专题 · L2–L4</span>
              </div>
              <p class="tf-bridge-note">
                <strong style="color:var(--ink-primary);">推荐阅读时机：</strong>建议先读主站
                <button type="button" onclick="openDoc('p36')" style="border:none;background:none;padding:0;color:var(--brand-primary);font-weight:600;cursor:pointer;">《什么是 Agent Harness》</button>、
                <button type="button" onclick="openDoc('p47')" style="border:none;background:none;padding:0;color:var(--brand-primary);font-weight:600;cursor:pointer;">《从零搭 Agent 评测》</button> 或
                <button type="button" onclick="openDoc('p40')" style="border:none;background:none;padding:0;color:var(--brand-primary);font-weight:600;cursor:pointer;">《前沿进展 (2025–2026)》</button>
                建立静态骨架直觉后，再进入本专题探讨动态自进化与验证边界。
              </p>
            </div>

            <div>
              <div class="tf-mod-lbl">五阶认知阶梯</div>
              <div class="tf-stages">
                <span class="tf-stage-chip">① 边界与五构件</span>
                <span class="tf-stage-arr">→</span>
                <span class="tf-stage-chip">② 机理与验证税</span>
                <span class="tf-stage-arr">→</span>
                <span class="tf-stage-chip">③ 历史与 2026 坐标</span>
                <span class="tf-stage-arr">→</span>
                <span class="tf-stage-chip">④ 19 例失效与安全</span>
                <span class="tf-stage-arr">→</span>
                <span class="tf-stage-chip">⑤ 30 项命题审计</span>
              </div>
            </div>
          </div>

          <div class="tf-right">
            <div class="tf-kpi-grid">
              <div class="tf-kpi">
                <div class="tf-kpi-val">63 节</div>
                <div class="tf-kpi-lbl">五阶递进深度全文</div>
              </div>
              <div class="tf-kpi">
                <div class="tf-kpi-val">30 项</div>
                <div class="tf-kpi-lbl">C1–C30 贝叶斯命题</div>
              </div>
              <div class="tf-kpi">
                <div class="tf-kpi-val">19 × 5</div>
                <div class="tf-kpi-lbl">失败案例 × 五大根因</div>
              </div>
              <div class="tf-kpi">
                <div class="tf-kpi-val">151 篇</div>
                <div class="tf-kpi-lbl">站内唯一 arXiv 索引</div>
              </div>
            </div>

            <div>
              <div class="tf-mod-lbl">直达专题核心工具与台账</div>
              <div class="tf-mod-list">
                <a href="/rsi/#tools-premortem" target="_blank" rel="noopener noreferrer" data-rsi-portal data-rsi-hash="tools-premortem" class="tf-mod-link">
                  <div class="tf-mod-main">
                    <div class="tf-mod-name">系统风险预检诊断器</div>
                    <div class="tf-mod-sub">勾选 7 项配置测算 A–E 根因，一键导出 SKILL / Checklist</div>
                  </div>
                  <span class="tf-mod-arr">↗</span>
                </a>
                <a href="/rsi/#theory-economics" target="_blank" rel="noopener noreferrer" data-rsi-portal data-rsi-hash="theory-economics" class="tf-mod-link">
                  <div class="tf-mod-main">
                    <div class="tf-mod-name">边际经济学与验证税沙盘</div>
                    <div class="tf-mod-sub">实时测算验证税占比、累计净收益曲线与最优止损轮次</div>
                  </div>
                  <span class="tf-mod-arr">↗</span>
                </a>
                <a href="/rsi/#claims-index" target="_blank" rel="noopener noreferrer" data-rsi-portal data-rsi-hash="claims-index" class="tf-mod-link">
                  <div class="tf-mod-main">
                    <div class="tf-mod-name">30 项核心命题演化台账 (C1–C30)</div>
                    <div class="tf-mod-sub">支持/反方证据、置信度更新、证伪触发条件与 BibTeX</div>
                  </div>
                  <span class="tf-mod-arr">↗</span>
                </a>
                <a href="/rsi/#beyond-library" target="_blank" rel="noopener noreferrer" data-rsi-portal data-rsi-hash="beyond-library" class="tf-mod-link">
                  <div class="tf-mod-main">
                    <div class="tf-mod-name">X×Y 论文坐标图谱 &amp; RSI100 文献书架</div>
                    <div class="tf-mod-sub">16 代表系统拆解 + 100 篇核心文献筛选与 RIS / CSV 导出</div>
                  </div>
                  <span class="tf-mod-arr">↗</span>
                </a>
              </div>
            </div>

            <div>
              <a href="/rsi/" target="_blank" rel="noopener noreferrer" data-rsi-portal class="tf-cta-btn">
                <span>进入 RSI 知识域专题站</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
              </a>
              <div class="tf-cta-foot">新标签页打开独立专题站 · 进度本地持久保存</div>
            </div>
          </div>
        </div>
      </article>

      <!-- UPCOMING TOPICS / ROADMAP -->
      <section aria-label="筹备中的深度专题">
        <div class="topics-roadmap-head">
          <div>
            <h2 class="topics-roadmap-title">筹备中的深度专题</h2>
            <p class="topics-roadmap-sub">围绕 2026 工业界高频工程痛点持续扩展，优先写作社区呼声最高的方向</p>
          </div>
          <button type="button" onclick="wishForTopic('')" class="topics-wish-link">
            去社区 #许愿 提议新专题 →
          </button>
        </div>

        <div class="topics-upcoming-grid">
          <div class="topic-soon-card">
            <div>
              <div class="ts-top">
                <span class="ts-code">TOPIC 02</span>
                <span class="ts-status">规划中</span>
              </div>
              <h3 class="ts-title">Agent 安全工程与红队攻防</h3>
              <p class="ts-desc">
                超越单轮提示词过滤：系统拆解上下文特权提升、MCP / Hook 供应链攻击面、沙箱与凭证隔离，以及长时程安全护栏的评测范式。
              </p>
            </div>
            <div class="ts-foot">
              <span class="ts-prereq">衔接：权限与安全</span>
              <button type="button" onclick="wishForTopic('Agent 安全工程与红队攻防')" class="ts-vote-btn">#许愿 催更 →</button>
            </div>
          </div>

          <div class="topic-soon-card">
            <div>
              <div class="ts-top">
                <span class="ts-code">TOPIC 03</span>
                <span class="ts-status">规划中</span>
              </div>
              <h3 class="ts-title">多智能体编排与舰队治理</h3>
              <p class="ts-desc">
                从单机 Subagent 走向 40+ 并发常驻 Agent：预算封顶、成本归因、独立身份 IAM、在线/离线双层监视器与跨边界失败归因（A²-Failures）。
              </p>
            </div>
            <div class="ts-foot">
              <span class="ts-prereq">衔接：子代理与可观测</span>
              <button type="button" onclick="wishForTopic('多智能体编排与舰队治理')" class="ts-vote-btn">#许愿 催更 →</button>
            </div>
          </div>

          <div class="topic-soon-card">
            <div>
              <div class="ts-top">
                <span class="ts-code">TOPIC 04</span>
                <span class="ts-status">调研中</span>
              </div>
              <h3 class="ts-title">Harness-Native RL 与模型共演化</h3>
              <p class="ts-desc">
                当训练住进工程骨架：梳理 Agent Lightning、LEGO-RL、Harness-Zero 蒸馏与「训练期脚手架 → 部署期拆解」的实证方法论。
              </p>
            </div>
            <div class="ts-foot">
              <span class="ts-prereq">衔接：2026 前沿进展</span>
              <button type="button" onclick="wishForTopic('Harness-Native RL 与模型共演化')" class="ts-vote-btn">#许愿 催更 →</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </section>




  <!-- COMMAND PALETTE MODAL (⌘K Full-Text Search) -->
  <div id="cmd-modal" class="drawer-backdrop fixed inset-0 z-[80] bg-black/50 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4" onclick="if(event.target===this) closeCmdPalette()">
    <div class="modal-panel w-full max-w-[620px] rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-[var(--shadow-lg)] overflow-hidden">
      <div class="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-hairline)]">
        <svg class="w-4 h-4 text-[var(--brand-primary)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="cmd-input" type="text" placeholder="全文检索 53 篇标题、摘要、正文或快捷操作…" oninput="renderCmdResults()" class="flex-1 bg-transparent text-[14.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none"  />
        <kbd class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-soft)] text-[var(--ink-muted)]">ESC</kbd>
      </div>
      <div id="cmd-results" class="max-h-[400px] overflow-y-auto p-2 space-y-1"></div>
      <div class="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-soft)]/50 flex items-center justify-between text-[11.5px] font-mono text-[var(--ink-muted)]">
        <div class="flex items-center gap-3"><span>↑↓ 导航</span><span>↵ 打开</span></div>
        <span>Agent Lab Full-Text Search · 53 Docs</span>
      </div>
    </div>
  </div>

  <!-- SLIDE-OVER BOOKMARKS DRAWER -->
  <div id="bookmarks-drawer" class="drawer-backdrop fixed inset-0 z-[75] bg-black/40 backdrop-blur-xs flex justify-end" onclick="if(event.target===this) closeBookmarksDrawer()">
    <div class="drawer-panel w-full max-w-[380px] h-full bg-[var(--bg-elevated)] border-l border-[var(--border-hairline)] shadow-[var(--shadow-lg)] flex flex-col">
      <div class="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
        <div>
          <h3 class="text-[15.5px] font-bold text-[var(--ink-primary)]">我的收藏夹</h3>
          <p class="text-[12px] text-[var(--ink-muted)]">Reading List · 本地持久化保存</p>
        </div>
        <button onclick="closeBookmarksDrawer()" class="p-1.5 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div id="bookmarks-list" class="flex-1 overflow-y-auto p-4 space-y-2.5"></div>
    </div>
  </div>

  <!-- MOBILE FULL DIRECTORY DRAWER (All 8 Sections / 53 Pages) -->
  <div id="mobile-menu" class="drawer-backdrop fixed inset-0 z-[75] bg-black/40 backdrop-blur-xs flex justify-end lg:hidden" onclick="if(event.target===this) closeMobileMenu()">
    <div class="drawer-panel w-full max-w-[320px] h-full bg-[var(--bg-elevated)] border-l border-[var(--border-hairline)] p-5 flex flex-col overflow-hidden">
      <div class="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)] shrink-0">
        <span class="font-semibold text-[14.5px]">全站目录 (53 篇)</span>
        <button onclick="closeMobileMenu()" class="p-1.5 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="pt-3 pb-2 shrink-0">
        <div class="grid grid-cols-2 gap-2">
          <button onclick="switchView('home'); closeMobileMenu();" class="text-center px-3 py-2 rounded-xl bg-[var(--bg-soft)] hover:bg-[var(--bg-hover)] font-medium text-[13px]">首页全景</button>
          <button onclick="switchView('topics'); closeMobileMenu();" class="text-center px-2 py-2 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)] border border-[var(--brand-soft-border)] font-semibold text-[12.5px]">深度专题</button>
              <button onclick="switchView('community'); closeMobileMenu();" class="text-center px-3 py-2 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)] border border-[var(--brand-soft-border)] font-semibold text-[13px]">社区论坛</button>
        </div>
      </div>
      <nav id="mobile-sidebar-nav" class="flex-1 overflow-y-auto no-scrollbar space-y-2.5 pt-2" aria-label="移动端完整目录"></nav>
    </div>
  </div>

  <!-- MOBILE / TABLET TOC DRAWER -->
  <div id="mobile-toc" class="drawer-backdrop fixed inset-0 z-[75] bg-black/40 backdrop-blur-xs flex justify-end xl:hidden" onclick="if(event.target===this) closeMobileToc()">
    <div class="drawer-panel w-full max-w-[320px] h-full bg-[var(--bg-elevated)] border-l border-[var(--border-hairline)] p-5 flex flex-col overflow-hidden">
      <div class="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)] shrink-0">
        <span class="font-semibold text-[14.5px]">本页大纲</span>
        <button onclick="closeMobileToc()" class="p-1.5 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <ul id="mobile-toc-list" class="flex-1 overflow-y-auto no-scrollbar space-y-1.5 pt-3 text-[13.5px]"></ul>
    </div>
  </div>

  <!-- Clean Hidden Toast Notification -->
  <div id="toast" class="fixed bottom-5 right-5 z-[90] px-4 py-2.5 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-[13px] font-medium shadow-lg opacity-0 translate-y-2 pointer-events-none transition-all duration-200"></div>

  <!-- Embedded Full 53 Pages JSON -->

</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { withBase } from 'vitepress'
import { data as cards } from '../data/cards.data'

interface HarnessNode {
  short: string
  sub: string
  title: string
  role: string
  failure: string
  link: string
}

const HARNESS_NODES: HarnessNode[] = [
  {
    short: 'Context',
    sub: '上下文',
    title: 'Context · 上下文工程',
    role: '决定每个 Step 模型看到什么：系统提示、工具 Schema、历史轨迹、检索知识与 KV-Cache 前缀对齐。',
    failure: 'Context Rot（长文衰减）、Poisoning（错误轨迹污染导致 self-conditioning）与注意力分散。',
    link: '/components/context-engineering'
  },
  {
    short: 'LLM',
    sub: '推理循环',
    title: 'LLM · 智能体循环 (Agent Loop)',
    role: 'Harness 的心脏：while 循环驱动思考、决策工具调用、路由大小模型（Lead/Sidekick）并控制终止条件。',
    failure: '死循环空转、过早锁定错误假设（多轮迷失 -39%）、缺乏步数与 Token 预算熔断。',
    link: '/components/agent-loop'
  },
  {
    short: 'Tools',
    sub: '工具&MCP',
    title: 'Tools · 工具系统与 MCP',
    role: '模型与外部世界的界面（ACI）：极简正交的工具集、清晰的参数 Schema 与结构化报错回写。',
    failure: '工具爆炸导致选择困难、返回巨量原始日志撑爆上下文、静默失败未告知模型。',
    link: '/components/tools'
  },
  {
    short: 'Sandbox',
    sub: '沙箱权限',
    title: 'Sandbox · 权限与人类在环',
    role: '隔离执行环境（容器/OS 沙箱）、凭据保险库、读写分离与高危操作的人工审批闸口。',
    failure: 'Prompt Injection 越权执行、生命周期 Hook 供应链攻击、不可回滚的破坏性写入。',
    link: '/components/permissions'
  },
  {
    short: 'Evals',
    sub: '轨迹评测',
    title: 'Evals · 评测与轨迹可观测性',
    role: '证明改动真的有效的反馈系统：单元/轨迹/结果三层断言、pass^k 一致性测量与 CI 回归。',
    failure: '凭感觉改 Prompt、无外置验证器的伪自我改进、只测单次成功而忽视长程复合衰减。',
    link: '/components/observability'
  }
]

const PATHS = [
  {
    badge: '从零开始',
    name: '构建一个 Agent',
    desc: '理解 Agent Loop、工具调用、上下文和审批，做出一个真正能完成任务的最小 Agent。',
    steps: '01 最小循环 → 02 工具与审批 → 03 记忆压缩',
    link: '/practice/build-your-own',
    icon: 'cube'
  },
  {
    badge: '从失败开始',
    name: '让 Agent 稳定下来',
    desc: '从真实失败轨迹建立评测集，定位 Agent 的过程问题、结果问题和成本问题。',
    steps: '01 失败轨迹 → 02 三层断言 → 03 CI 回归',
    link: '/practice/evals-in-practice',
    icon: 'flask'
  },
  {
    badge: '面向岗位与项目',
    name: '形成作品与能力证明',
    desc: '把 Agent 项目、评测结果和失败复盘整理成能用于求职、协作和项目交付的证据。',
    steps: '01 作品集选型 → 02 JD 能力对标 → 03 面试拆解',
    link: '/practice/portfolio-projects',
    icon: 'briefcase'
  }
]

const CAT_TONE: Record<string, string> = {
  导读: 'tone-amber',
  核心组件: 'tone-orange',
  经典案例: 'tone-sky',
  论文精读: 'tone-violet',
  实践指南: 'tone-emerald',
  '求职与JD': 'tone-rose',
  学习论坛: 'tone-teal',
  资源: 'tone-stone'
}

const activeNodeIdx = ref(0)
const featuredExpanded = ref(false)
const activeCategory = ref('全部')
const query = ref('')
const onlyRecommended = ref(false)
const showFavorites = ref(false)
const viewMode = ref<'grid' | 'list'>('grid')
const favorites = ref<string[]>([])

const activeNode = computed(() => HARNESS_NODES[activeNodeIdx.value])
const categories = computed(() => ['全部', ...new Set(cards.map((c) => c.category))])
const featuredAll = computed(() => cards.filter((c) => c.recommended))
const featuredVisible = computed(() =>
  featuredExpanded.value ? featuredAll.value : featuredAll.value.slice(0, 6)
)

function loadFavorites() {
  if (typeof window === 'undefined') return
  try {
    const raw = JSON.parse(localStorage.getItem('ah-favorites') || '[]')
    favorites.value = Array.isArray(raw) ? raw : []
  } catch {
    favorites.value = []
  }
}

function toggleFav(link: string) {
  const idx = favorites.value.indexOf(link)
  if (idx >= 0) favorites.value.splice(idx, 1)
  else favorites.value.push(link)
  if (typeof window !== 'undefined') {
    localStorage.setItem('ah-favorites', JSON.stringify(favorites.value))
    window.dispatchEvent(new CustomEvent('ah-favorites-changed'))
  }
}

onMounted(() => {
  loadFavorites()
  window.addEventListener('ah-favorites-changed', loadFavorites)
  window.addEventListener('storage', loadFavorites)
})

onUnmounted(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('ah-favorites-changed', loadFavorites)
  window.removeEventListener('storage', loadFavorites)
})

const filtered = computed(() =>
  cards.filter((c) => {
    if (activeCategory.value !== '全部' && c.category !== activeCategory.value) return false
    if (onlyRecommended.value && !c.recommended) return false
    if (showFavorites.value && !favorites.value.includes(c.link)) return false
    if (query.value.trim()) {
      const q = query.value.trim().toLowerCase()
      const haystack = `${c.title} ${c.desc} ${c.category} ${c.tags.join(' ')}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
)

function catCount(cat: string) {
  if (cat === '全部') return cards.length
  return cards.filter((c) => c.category === cat).length
}

function toneClass(cat: string) {
  return CAT_TONE[cat] || 'tone-stone'
}
</script>

<template>
  <div class="rh-ed">
    <!-- HERO SECTION -->
    <section class="rh-hero-band">
      <div class="rh-hero-glow" aria-hidden="true" />
      <div class="rh-container rh-hero-inner">
        <div class="rh-hero-grid">
          <div class="rh-hero-copy">
            <div class="rh-eyebrow-pill">
              <span class="rh-dot" />
              <span>AGENT ENGINEERING · EVALS · HARNESS · 2026 EDITION</span>
            </div>

            <h1 class="rh-h1">Agent 工程与评测实验室</h1>

            <p class="rh-lead">
              帮助个人与 AI 团队，把 Agent 从 Demo 做成可评测、可控、可交付的系统。我们用
              <strong>Harness</strong> 拆解底层结构，用 <strong>评测</strong> 证明改动是否真的有效。
            </p>

            <div class="rh-cta-row">
              <a href="#section-paths" class="rh-btn-primary" data-event="start_agent_path">
                <span>从一个 Agent 问题开始</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </a>
              <a :href="withBase('/papers/frontier')" class="rh-btn-secondary" data-event="learn_harness">
                <span>阅读 2026 前沿进展</span>
                <span class="rh-new-tag">NEW</span>
              </a>
            </div>

            <div class="rh-metaphor-box">
              <p>
                <strong>Agent 是你要解决的问题，Harness 是决定 Agent 能力上限的工程骨架，评测是证明它变好的反馈系统。</strong>
                <a :href="withBase('/guide/what-is-harness')" class="rh-inline-link">深入了解 →</a>
              </p>
            </div>
          </div>

          <!-- INTERACTIVE HARNESS LOOP INSPECTOR -->
          <div class="rh-hero-panel">
            <div class="rh-loop-card">
              <div class="rh-loop-head">
                <div class="rh-loop-status">
                  <span class="rh-pulse-dot" />
                  <span>INTERACTIVE HARNESS LOOP</span>
                </div>
                <span class="rh-loop-hint">点击节点检视架构</span>
              </div>

              <div class="rh-loop-nodes">
                <button
                  v-for="(node, idx) in HARNESS_NODES"
                  :key="node.short"
                  type="button"
                  class="rh-node"
                  :class="{ active: activeNodeIdx === idx }"
                  @click="activeNodeIdx = idx"
                >
                  <span class="rh-node-title">{{ node.short }}</span>
                  <span class="rh-node-sub">{{ node.sub }}</span>
                </button>
              </div>

              <div class="rh-loop-flow" aria-hidden="true">
                <span>Assemble</span><span>→</span><span>Reason</span><span>→</span><span>Act</span><span>→</span><span>Guard</span><span>→</span><span>Verify ↺</span>
              </div>

              <div class="rh-loop-inspector">
                <div class="rh-insp-head">
                  <strong>{{ activeNode.title }}</strong>
                  <a :href="withBase(activeNode.link)" class="rh-insp-link">深入阅读 →</a>
                </div>
                <p class="rh-insp-row"><span>核心职责：</span>{{ activeNode.role }}</p>
                <p class="rh-insp-row rh-insp-warn"><span>典型失效：</span>{{ activeNode.failure }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="rh-stats-bar">
          <span><strong>{{ cards.length }}</strong> 篇体系化指南</span>
          <span class="rh-sep">·</span>
          <span><strong>15</strong> 个标杆产品拆解</span>
          <span class="rh-sep">·</span>
          <span><strong>44</strong> 份大厂真实 JD 调研</span>
          <span class="rh-sep">·</span>
          <span>数据更新至 <strong class="rh-brand-txt">2026-12</strong></span>
          <a :href="withBase('/agent-lab-offline.html')" target="_blank" class="rh-offline-link">
            <span class="rh-live-dot" />
            下载全站离线单文件版 →
          </a>
        </div>
      </div>
    </section>

    <!-- SECTION 1: GOAL PATHS -->
    <section id="section-paths" class="rh-container rh-sec">
      <div class="rh-sec-head">
        <div>
          <h2 class="rh-h2">按你的目标开始</h2>
          <p class="rh-sec-sub">先解决一个 Agent 问题，再进入对应的 Harness 方法与实践</p>
        </div>
        <a :href="withBase('/guide/paths')" class="rh-sec-link">查看完整学习路线图 →</a>
      </div>

      <div class="rh-paths-grid">
        <a
          v-for="p in PATHS"
          :key="p.name"
          :href="withBase(p.link)"
          class="rh-path-card"
          data-event="start_path"
          :data-event-value="p.name"
        >
          <div class="rh-path-top">
            <div class="rh-path-icon-box">
              <svg v-if="p.icon === 'cube'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/></svg>
              <svg v-else-if="p.icon === 'flask'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/></svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            </div>
            <span class="rh-path-badge">{{ p.badge }}</span>
          </div>
          <h3 class="rh-path-title">{{ p.name }}</h3>
          <p class="rh-path-desc">{{ p.desc }}</p>
          <div class="rh-path-foot">
            <span class="rh-path-steps">{{ p.steps }}</span>
            <span class="rh-arrow">→</span>
          </div>
        </a>
      </div>
    </section>

    <!-- SECTION 2: FEATURED METHODS -->
    <section class="rh-container rh-sec">
      <div class="rh-sec-head">
        <div>
          <h2 class="rh-h2">先读这些关键方法</h2>
          <p class="rh-sec-sub">从用户问题进入，理解 Agent 为什么会失败、如何评测和如何改进</p>
        </div>
        <span class="rh-mono-label">CURATED INDEX · 01–{{ String(featuredAll.length).padStart(2, '0') }}</span>
      </div>

      <div class="rh-featured-grid">
        <a
          v-for="(card, idx) in featuredVisible"
          :key="card.link"
          :href="withBase(card.link)"
          class="rh-featured-row"
        >
          <span class="rh-featured-num">{{ String(idx + 1).padStart(2, '0') }}</span>
          <div class="rh-featured-body">
            <div class="rh-featured-top">
              <span class="rh-featured-title">{{ card.title }}</span>
              <span class="rh-cat-badge" :class="toneClass(card.category)">{{ card.category }}</span>
            </div>
            <p class="rh-featured-desc">{{ card.desc }}</p>
          </div>
          <span class="rh-row-arrow">→</span>
        </a>
      </div>

      <div v-if="featuredAll.length > 6" class="rh-center-action">
        <button type="button" class="rh-pill-btn" @click="featuredExpanded = !featuredExpanded">
          {{ featuredExpanded ? '收起至前 6 篇精选' : `展开全部 ${featuredAll.length} 篇核心方法` }}
        </button>
      </div>
    </section>

    <!-- SECTION 3: FULL KNOWLEDGE BASE -->
    <section id="section-kb" class="rh-container rh-sec rh-sec-last">
      <div class="rh-sec-head">
        <div>
          <h2 class="rh-h2">完整知识库</h2>
          <p class="rh-sec-sub">按学习路径有序排列：从导读与核心组件出发，用实践、案例与前沿论文验证</p>
        </div>
      </div>

      <div class="rh-filter-bar">
        <div class="rh-cat-pills" role="tablist" aria-label="文档分类筛选">
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            class="rh-cat-pill"
            :class="{ active: activeCategory === cat }"
            @click="activeCategory = cat"
          >
            <span>{{ cat }}</span>
            <span class="rh-cat-cnt">{{ catCount(cat) }}</span>
          </button>
        </div>

        <div class="rh-filter-tools">
          <div class="rh-search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input
              v-model="query"
              type="search"
              :placeholder="`筛选 ${cards.length} 篇文档…`"
              aria-label="筛选文档"
            />
          </div>

          <button
            type="button"
            class="rh-tool-btn"
            :class="{ active: onlyRecommended }"
            @click="onlyRecommended = !onlyRecommended"
          >
            仅看推荐
          </button>

          <button
            type="button"
            class="rh-tool-btn"
            :class="{ active: showFavorites }"
            @click="showFavorites = !showFavorites"
          >
            <span>收藏</span>
            <span class="rh-fav-cnt">{{ favorites.length }}</span>
          </button>

          <div class="rh-mode-switch">
            <button
              type="button"
              :class="{ active: viewMode === 'grid' }"
              title="网格视图"
              aria-label="网格视图"
              @click="viewMode = 'grid'"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
            </button>
            <button
              type="button"
              :class="{ active: viewMode === 'list' }"
              title="列表视图"
              aria-label="列表视图"
              @click="viewMode = 'list'"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
            </button>
          </div>
        </div>
      </div>

      <div v-if="!filtered.length" class="rh-empty-box">
        <p>{{ showFavorites ? '还没有收藏文档，点击卡片右上角书签即可加入收藏夹' : '没有找到匹配的文档，试试清空筛选条件' }}</p>
      </div>

      <div v-else-if="viewMode === 'grid'" class="rh-kb-grid">
        <article v-for="card in filtered" :key="card.link" class="rh-kb-card">
          <div class="rh-kb-card-top">
            <span class="rh-cat-badge" :class="toneClass(card.category)">{{ card.category }}</span>
            <div class="rh-kb-card-right">
              <span v-if="card.recommended" class="rh-rec-tag">推荐</span>
              <button
                type="button"
                class="rh-bm-btn"
                :class="{ saved: favorites.includes(card.link) }"
                :aria-label="favorites.includes(card.link) ? '取消收藏' : '收藏'"
                @click.prevent="toggleFav(card.link)"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" :fill="favorites.includes(card.link) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              </button>
            </div>
          </div>
          <a :href="withBase(card.link)" class="rh-kb-link">
            <h3 class="rh-kb-title">{{ card.title }}</h3>
            <p class="rh-kb-desc">{{ card.desc }}</p>
          </a>
        </article>
      </div>

      <div v-else class="rh-kb-list">
        <div v-for="card in filtered" :key="card.link" class="rh-kb-list-row">
          <a :href="withBase(card.link)" class="rh-kb-list-main">
            <span class="rh-cat-badge" :class="toneClass(card.category)">{{ card.category }}</span>
            <span class="rh-kb-list-title">{{ card.title }}</span>
            <span v-if="card.recommended" class="rh-rec-tag">推荐</span>
            <span class="rh-kb-list-desc">{{ card.desc }}</span>
          </a>
          <button
            type="button"
            class="rh-bm-btn"
            :class="{ saved: favorites.includes(card.link) }"
            :aria-label="favorites.includes(card.link) ? '取消收藏' : '收藏'"
            @click.prevent="toggleFav(card.link)"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" :fill="favorites.includes(card.link) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </button>
        </div>
      </div>
    </section>

    <!-- FOOTER（对齐 v6） -->
    <footer class="rh-footer">
      <div class="rh-footer-inner">
        <div><strong>Agent 工程与评测实验室</strong> · 把 Agent 从 Demo 做成可评测、可控、可交付的系统</div>
        <div class="rh-footer-ver">53 / 53 全站视觉与交互完全版 · 2026-12</div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { data as cards } from '../data/cards.data'

const CATEGORY_ICONS: Record<string, string> = {
  导读: '🧭',
  核心组件: '⚙️',
  经典案例: '🔍',
  论文精读: '📄',
  实践指南: '🛠️',
  求职与JD: '💼',
  学习论坛: '💬',
  资源: '📚'
}

// 结果路径：先从 Agent 问题进入，再进入 Harness 方法论
const PATHS = [
  {
    icon: '🧱',
    name: '构建一个 Agent',
    duration: '从零开始',
    desc: '理解 Agent Loop、工具调用、上下文和审批，做出一个真正能完成任务的最小 Agent。',
    link: '/practice/build-your-own'
  },
  {
    icon: '🧪',
    name: '让 Agent 稳定下来',
    duration: '从失败开始',
    desc: '从真实失败轨迹建立评测集，定位 Agent 的过程问题、结果问题和成本问题。',
    link: '/practice/evals-in-practice'
  },
  {
    icon: '💼',
    name: '形成作品与能力证明',
    duration: '面向岗位与项目',
    desc: '把 Agent 项目、评测结果和失败复盘整理成能用于求职、协作和项目交付的证据。',
    link: '/practice/portfolio-projects'
  }
]

const categories = computed(() => [...new Set(cards.map((c) => c.category))])
const featured = computed(() => cards.filter((c) => c.recommended))

const activeCategory = ref('全部')
const query = ref('')
const showFavorites = ref(false)
const favorites = ref<string[]>([])

onMounted(() => {
  try {
    favorites.value = JSON.parse(localStorage.getItem('ah-favorites') || '[]')
  } catch {
    favorites.value = []
  }
})

function toggleFav(link: string) {
  const i = favorites.value.indexOf(link)
  if (i >= 0) favorites.value.splice(i, 1)
  else favorites.value.push(link)
  localStorage.setItem('ah-favorites', JSON.stringify(favorites.value))
}

const filtered = computed(() =>
  cards.filter((c) => {
    if (showFavorites.value && !favorites.value.includes(c.link)) return false
    if (activeCategory.value !== '全部' && c.category !== activeCategory.value)
      return false
    if (query.value.trim()) {
      const q = query.value.trim().toLowerCase()
      const haystack = (c.title + c.desc + c.tags.join(' ')).toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
)

function categoryIcon(category: string) {
  return CATEGORY_ICONS[category] || '📄'
}

const emptyText = computed(() =>
  showFavorites.value
    ? '还没有收藏内容，点击卡片右上角的星标收藏'
    : '没有匹配的内容，换个关键词或分类试试'
)
</script>

<template>
  <div class="rh">
    <!-- Hero -->
    <header class="rh-hero">
      <p class="rh-kicker">AGENT ENGINEERING · EVALS · HARNESS</p>
      <h1 class="rh-title">Agent 工程与评测实验室</h1>
      <p class="rh-subtitle">
        帮助个人与 AI 团队，把 Agent 从 Demo 做成可评测、可控、可交付的系统。我们用 Harness 拆解底层结构，用评测证明改动是否真的有效。
      </p>
      <div class="rh-actions">
        <a href="/guide/paths" class="rh-cta primary" data-event="start_agent_path">从一个 Agent 问题开始 →</a>
        <a href="/guide/what-is-harness" class="rh-cta" data-event="learn_harness">了解 Harness 方法</a>
      </div>
      <p class="rh-metaphor">
        <strong>Agent 是你要解决的问题，Harness 是决定 Agent 能力上限的工程骨架，评测是证明它变好的反馈系统。</strong> <a href="/guide/what-is-harness">深入了解 →</a>
      </p>
    </header>

    <!-- 学习路径 -->
    <section class="rh-section">
      <h2 class="rh-section-title">按你的目标开始</h2>
      <p class="rh-section-sub">先解决一个 Agent 问题，再进入对应的 Harness 方法与实践</p>
      <div class="rh-paths">
        <a v-for="p in PATHS" :key="p.name" :href="p.link" class="rh-path" data-event="start_path" :data-event-value="p.name">
          <div class="rh-path-head">
            <span class="rh-path-icon">{{ p.icon }}</span>
            <span class="rh-path-name">{{ p.name }}</span>
            <span class="rh-path-duration">{{ p.duration }}</span>
          </div>
          <p class="rh-path-desc">{{ p.desc }}</p>
          <span class="rh-path-go">查看路线 →</span>
        </a>
      </div>
    </section>

    <!-- 编辑推荐 -->
    <section class="rh-section">
      <h2 class="rh-section-title">✨ 先读这些关键方法</h2>
      <p class="rh-section-sub">从用户问题进入，理解 Agent 为什么会失败、如何评测和如何改进</p>
      <div class="rh-featured">
        <a
          v-for="(card, i) in featured"
          :key="card.link"
          :href="card.link"
          class="rh-fcard"
        >
          <span class="rh-fcard-num">{{ String(i + 1).padStart(2, '0') }}</span>
          <div class="rh-fcard-body">
            <h3 class="rh-fcard-title">
              {{ categoryIcon(card.category) }} {{ card.title }}
            </h3>
            <p class="rh-fcard-desc">{{ card.desc }}</p>
            <span class="rh-fcard-cat">{{ card.category }}</span>
          </div>
        </a>
      </div>
    </section>

    <!-- 全站浏览 -->
    <section class="rh-section">
      <h2 class="rh-section-title">完整知识库</h2>
      <p class="rh-section-sub">Harness 是底层方法，案例、论文和实践是验证它的材料</p>

      <div class="rh-browse-bar">
        <nav class="rh-cats" aria-label="内容分类">
          <button
            class="rh-pill"
            :class="{ active: activeCategory === '全部' && !showFavorites }"
            @click="((activeCategory = '全部'), (showFavorites = false))"
          >
            全部
          </button>
          <button
            v-for="cat in categories"
            :key="cat"
            class="rh-pill"
            :class="{ active: activeCategory === cat && !showFavorites }"
            @click="((activeCategory = cat), (showFavorites = false))"
          >
            {{ categoryIcon(cat) }} {{ cat }}
          </button>
        </nav>
        <div class="rh-browse-tools">
          <input
            v-model="query"
            class="rh-search"
            type="search"
            placeholder="搜索内容…"
            aria-label="搜索内容"
          />
          <button
            class="rh-pill rh-fav-pill"
            :class="{ active: showFavorites }"
            @click="showFavorites = !showFavorites"
          >
            ⭐ 收藏
            <span class="rh-fav-count">{{ favorites.length }}</span>
          </button>
        </div>
      </div>

      <div v-if="filtered.length" class="rh-grid">
        <article
          v-for="(card, i) in filtered"
          :key="card.link"
          class="rh-card"
          :style="{ animationDelay: Math.min(i, 12) * 35 + 'ms' }"
        >
          <button
            class="rh-star"
            :class="{ starred: favorites.includes(card.link) }"
            :aria-label="favorites.includes(card.link) ? '取消收藏' : '收藏'"
            @click.prevent="toggleFav(card.link)"
          >
            {{ favorites.includes(card.link) ? '★' : '☆' }}
          </button>
          <a :href="card.link" class="rh-card-link">
            <span v-if="card.recommended" class="rh-badge">✨ 推荐</span>
            <h3 class="rh-card-title">
              <span class="rh-card-icon">{{ categoryIcon(card.category) }}</span>
              {{ card.title }}
            </h3>
            <p class="rh-card-desc">{{ card.desc }}</p>
            <div class="rh-card-tags">
              <span v-for="tag in card.tags" :key="tag" class="rh-tag">{{ tag }}</span>
            </div>
          </a>
        </article>
      </div>
      <p v-else class="rh-empty">{{ emptyText }}</p>
    </section>
  </div>
</template>

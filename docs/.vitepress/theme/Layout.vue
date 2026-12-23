<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, useRouter, withBase } from 'vitepress'
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { data as cards } from '../data/cards.data'
import { enhanceDocPage } from './pageEnhancer'

const { frontmatter, page, theme } = useData()
const route = useRoute()
const router = useRouter()

const CATEGORY_MAP: Record<string, string> = {
  guide: '导读',
  components: '核心组件',
  'case-studies': '经典案例',
  papers: '论文精读',
  practice: '实践指南',
  career: '求职与JD',
  community: '学习论坛',
  resources: '资源'
}

function toLink(rel: string) {
  const p = rel.replace(/\.md$/, '')
  if (p === 'index') return '/'
  if (p.endsWith('/index')) return '/' + p.slice(0, -'index'.length)
  return '/' + p
}

function findTrail(items: any[], target: string, acc: string[]): string[] | null {
  for (const it of items) {
    if (it.link === target) return acc
    if (Array.isArray(it.items)) {
      const found = findTrail(it.items, target, [...acc, it.text])
      if (found) return found
    }
  }
  return null
}

const currentLink = computed(() => toLink(page.value.relativePath || ''))
const isDocPage = computed(() => {
  const rel = page.value.relativePath || ''
  return Boolean(rel) && rel !== 'index.md' && frontmatter.value.layout !== 'page'
})

const breadcrumb = computed(() => {
  const rel = page.value.relativePath || ''
  if (!rel || rel === 'index.md') return []
  const seg = rel.split('/')[0]
  const groups = theme.value.sidebar?.['/' + seg + '/']
  if (Array.isArray(groups)) {
    const target = toLink(rel)
    for (const g of groups) {
      if (!Array.isArray(g.items)) continue
      const trail = findTrail(g.items, target, g.link ? [] : [g.text])
      if (trail) return trail
    }
  }
  return CATEGORY_MAP[seg] ? [CATEGORY_MAP[seg]] : []
})

// Reading progress, font size, focus mode, bookmarks & toast
const progress = ref(0)
const focusMode = ref(false)
const drawerOpen = ref(false)
const favorites = ref<string[]>([])
const fontStep = ref(0) // -2 .. +3
const toastMsg = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null

const isCurrentFav = computed(() => favorites.value.includes(currentLink.value))
const favoriteCards = computed(() =>
  favorites.value
    .map((link) => cards.find((c) => c.link === link))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
)

function showToast(msg: string) {
  toastMsg.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMsg.value = ''
  }, 2200)
}

function loadFavorites() {
  if (typeof window === 'undefined') return
  try {
    const raw = JSON.parse(localStorage.getItem('ah-favorites') || '[]')
    favorites.value = Array.isArray(raw) ? raw : []
  } catch {
    favorites.value = []
  }
}

function saveFavorites() {
  if (typeof window === 'undefined') return
  localStorage.setItem('ah-favorites', JSON.stringify(favorites.value))
  window.dispatchEvent(new CustomEvent('ah-favorites-changed'))
}

function toggleCurrentBookmark() {
  const link = currentLink.value
  const idx = favorites.value.indexOf(link)
  if (idx >= 0) {
    favorites.value.splice(idx, 1)
    showToast('已从收藏夹移除')
  } else {
    favorites.value.push(link)
    showToast('已加入收藏夹')
  }
  saveFavorites()
}

function removeBookmark(link: string) {
  const idx = favorites.value.indexOf(link)
  if (idx >= 0) {
    favorites.value.splice(idx, 1)
    saveFavorites()
  }
}

function applyFontSize() {
  if (typeof document === 'undefined') return
  const baseRem = 1.015 + fontStep.value * 0.06
  document.documentElement.style.setProperty('--prose-size', `${baseRem.toFixed(3)}rem`)
}

function adjustFontSize(delta: number) {
  const next = Math.max(-2, Math.min(3, fontStep.value + delta))
  if (next === fontStep.value) return
  fontStep.value = next
  applyFontSize()
  if (typeof window !== 'undefined') {
    localStorage.setItem('agent-lab-font-step', String(next))
  }
  showToast(delta > 0 ? '已放大正文字号' : '已缩小正文字号')
}

function toggleFocusMode() {
  focusMode.value = !focusMode.value
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('focus-mode', focusMode.value)
  }
  showToast(focusMode.value ? '已进入专注阅读模式' : '已退出专注阅读模式')
}

function updateProgress() {
  if (typeof window === 'undefined' || !isDocPage.value) {
    progress.value = 0
    return
  }
  const docH = document.documentElement.scrollHeight - window.innerHeight
  progress.value = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && drawerOpen.value) drawerOpen.value = false
}

function runEnhancer() {
  nextTick(() => {
    setTimeout(() => {
      if (isDocPage.value) {
        enhanceDocPage(
          route.path,
          (url: string) => router.go(withBase(url)),
          showToast
        )
      }
      updateProgress()
    }, 30)
  })
}

onMounted(() => {
  loadFavorites()
  const savedStep = Number(localStorage.getItem('agent-lab-font-step') || '0')
  if (!Number.isNaN(savedStep)) {
    fontStep.value = Math.max(-2, Math.min(3, savedStep))
    applyFontSize()
  }
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('ah-favorites-changed', loadFavorites)
  window.addEventListener('storage', loadFavorites)
  window.addEventListener('keydown', onKeydown)
  runEnhancer()
})

onUnmounted(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('ah-favorites-changed', loadFavorites)
  window.removeEventListener('storage', loadFavorites)
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.classList.remove('focus-mode')
})

watch(
  () => route.path,
  () => {
    drawerOpen.value = false
    runEnhancer()
  }
)
</script>

<template>
  <!-- Top Reading Progress Bar -->
  <div v-if="isDocPage" class="ed-progress-wrap" aria-hidden="true">
    <div class="ed-progress-bar" :style="{ width: progress + '%' }" />
  </div>

  <DefaultTheme.Layout>
    <!-- Header Bookmarks Drawer Trigger -->
    <template #nav-bar-content-after>
      <button
        type="button"
        class="ed-nav-fav-btn"
        title="我的收藏夹"
        aria-label="我的收藏夹"
        @click="drawerOpen = true"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        <span v-if="favorites.length" class="ed-nav-fav-badge">{{ favorites.length }}</span>
      </button>
    </template>

    <!-- Document Editorial Header + Toolbar + TL;DR -->
    <template #doc-before>
      <div class="doc-header">
        <nav v-if="breadcrumb.length" class="breadcrumb" aria-label="面包屑导航">
          <a class="bc-link" :href="withBase('/')">首页</a>
          <template v-for="(item, i) in breadcrumb" :key="i">
            <span class="bc-sep">›</span>
            <span class="bc-text">{{ item }}</span>
          </template>
        </nav>

        <h1 class="dh-title">{{ frontmatter.title }}</h1>

        <div class="ed-doc-toolbar">
          <div class="ed-doc-meta">
            <span v-if="breadcrumb.length" class="ed-meta-cat">{{ breadcrumb[0] }}</span>
            <span v-if="frontmatter.dataAsOf" class="ed-meta-asof">数据截止 {{ frontmatter.dataAsOf }}</span>
          </div>

          <div class="ed-doc-actions">
            <div class="ed-font-group">
              <button type="button" title="缩小字号" @click="adjustFontSize(-1)">A-</button>
              <button type="button" title="放大字号" @click="adjustFontSize(1)">A+</button>
            </div>
            <button
              type="button"
              class="ed-tool-btn"
              :class="{ active: isCurrentFav }"
              @click="toggleCurrentBookmark"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" :fill="isCurrentFav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              <span>{{ isCurrentFav ? '已收藏' : '收藏本页' }}</span>
            </button>
            <button
              type="button"
              class="ed-tool-btn ed-focus-btn"
              :class="{ active: focusMode }"
              @click="toggleFocusMode"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
              <span>{{ focusMode ? '退出专注' : '专注模式' }}</span>
            </button>
          </div>
        </div>
      </div>

      <div v-if="frontmatter.abstract || frontmatter.description" class="ed-tldr-card">
        <div class="ed-tldr-head">
          <span class="ed-tldr-badge">本页速览 · TL;DR</span>
        </div>
        <p class="ed-tldr-text">{{ frontmatter.abstract || frontmatter.description }}</p>
      </div>

      <p v-if="frontmatter.dataAsOf" class="data-asof">
        本页含时效性内容，数据截止于 <strong>{{ frontmatter.dataAsOf }}</strong>；JD、价格、产品功能等信息可能已变化，引用前请核对原始出处。
      </p>
    </template>
  </DefaultTheme.Layout>

  <!-- Slide-over Bookmarks Drawer -->
  <div v-if="drawerOpen" class="ed-drawer-backdrop" @click.self="drawerOpen = false">
    <div class="ed-drawer-panel" role="dialog" aria-label="我的收藏夹">
      <div class="ed-drawer-head">
        <div>
          <h3>我的收藏夹</h3>
          <p>Reading List · 本地持久化保存</p>
        </div>
        <button type="button" class="ed-drawer-close" aria-label="关闭" @click="drawerOpen = false">✕</button>
      </div>
      <div class="ed-drawer-body">
        <p v-if="!favoriteCards.length" class="ed-drawer-empty">
          还没有收藏文档。在首页卡片或任意文档顶部点击「收藏」即可添加到这里。
        </p>
        <div v-for="c in favoriteCards" :key="c.link" class="ed-drawer-item">
          <a :href="withBase(c.link)" class="ed-drawer-link" @click="drawerOpen = false">
            <span class="ed-drawer-cat">{{ c.category }}</span>
            <strong>{{ c.title }}</strong>
            <p>{{ c.desc }}</p>
          </a>
          <button type="button" class="ed-drawer-rm" title="移除收藏" @click="removeBookmark(c.link)">✕</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Toast -->
  <div v-if="toastMsg" class="ed-toast" role="status">{{ toastMsg }}</div>
</template>

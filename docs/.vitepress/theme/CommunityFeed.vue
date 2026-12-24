<script setup>
// 圈子式论坛（单一信息流 + 可选话题标签），v6 社区 UI + Twikoo 真后端。
// 所有发言进同一条 Twikoo 讨论串；话题标签（#提问 等）只是前端筛选器，
// 不带标签的发言留在「全部」里，不拦任何人。
import { ref, onMounted, onUnmounted } from 'vue'
import { TWIKOO_ENV_ID, TWIKOO_SRC, patchCloudbaseAuth } from './twikoo-env'

const THREAD_PATH = '/community/circle'

const TAGS = [
  { key: 'all', name: '全部' },
  { key: '提问', name: '#提问' },
  { key: '打卡', name: '#打卡' },
  { key: '碎碎念', name: '#碎碎念' },
  { key: '许愿', name: '#许愿' }
]

const active = ref('all')
const wrap = ref(null)
const el = ref(null)
const emptyFilter = ref(false)
const counts = ref({ all: 0 })

// 前端标签筛选：遍历顶层评论，按正文是否含标签显隐；顺带统计各话题条数。
// 注意：twikoo.init 会替换掉挂载点元素本身，所以查询和观察都要走外层 wrap。
function applyFilter() {
  const root = wrap.value
  if (!root) return
  const comments = root.querySelectorAll('.tk-comments-container > .tk-comment')
  const cnt = { all: comments.length }
  TAGS.forEach((t) => { if (t.key !== 'all') cnt[t.key] = 0 })
  let visible = 0
  comments.forEach((c) => {
    const text = c.querySelector('.tk-content')?.textContent || ''
    TAGS.forEach((t) => {
      if (t.key !== 'all' && text.includes('#' + t.key)) cnt[t.key]++
    })
    const show = active.value === 'all' || text.includes('#' + active.value)
    c.style.display = show ? '' : 'none'
    if (show) visible++
  })
  counts.value = cnt
  emptyFilter.value = comments.length > 0 && visible === 0
  // 顺手把发布框占位文案改成圈子语境
  root
    .querySelector('.tk-input')
    ?.setAttribute(
      'placeholder',
      '随手写点什么… 愿意的话带上话题：#提问 #打卡 #碎碎念 #许愿，没带也不拦你'
    )
}

function switchTag(key) {
  active.value = key
  applyFilter()
}

function tabCount(key) {
  const n = counts.value[key]
  return n > 0 ? String(n) : ''
}

const initError = ref('')
const loading = ref(true)

let observer = null

async function initTwikoo() {
  if (!window.twikoo || !el.value) return
  el.value.innerHTML = ''
  patchCloudbaseAuth()
  try {
    await window.twikoo.init({ envId: TWIKOO_ENV_ID, el: el.value, path: THREAD_PATH, lang: 'zh-CN' })
    initError.value = ''
    loading.value = false
  } catch (e) {
    // 多为 CloudBase 控制台未开启「匿名登录」导致，恢复后刷新即可
    console.warn('[ForumFeed] twikoo init failed:', e)
    initError.value = '圈子开通中，还差最后一步配置。刷新没好的话，先去微信群里喊一声。'
    loading.value = false
  }
  // 评论异步渲染 / 分页加载后都要重新套用筛选与计数
  observer?.disconnect()
  observer = new MutationObserver(() => applyFilter())
  observer.observe(wrap.value, { childList: true, subtree: true })
}

onMounted(() => {
  window.__forumSwitch = (key) => switchTag(key)
  window.__forumInsert = (tag) => {
    const input = wrap.value?.querySelector('.tk-input')
    if (input) { input.value = (input.value ? input.value + ' ' : '') + tag + ' '; input.focus() }
  }
  window.__forumFillTemplate = () => {
    const input = wrap.value?.querySelector('.tk-input')
    if (input) {
      input.value = '#提问\n【我在哪】页面/教程名 + 具体小节\n【我想做什么】一句话目标\n【发生了什么】报错原文 / 实际现象\n【我试过什么】已经尝试的排查'
      input.focus()
    }
  }
  if (window.twikoo) {
    initTwikoo()
    return
  }
  let s = document.querySelector('script[data-twikoo]')
  if (s) {
    s.addEventListener('load', initTwikoo)
    return
  }
  s = document.createElement('script')
  s.src = TWIKOO_SRC
  s.dataset.twikoo = ''
  s.onload = initTwikoo
  document.head.appendChild(s)
})

onUnmounted(() => { observer?.disconnect(); delete window.__forumSwitch; delete window.__forumInsert; delete window.__forumFillTemplate })
</script>

<template>
  <div class="ff">
    <div class="ff-main">
      <nav class="ff-tabs" aria-label="按话题筛选">
        <button
          v-for="t in TAGS"
          :key="t.key"
          class="ff-tab"
          :class="{ active: active === t.key }"
          @click="switchTag(t.key)"
        >
          {{ t.name }}<span v-if="tabCount(t.key)" class="ff-tab-cnt">{{ tabCount(t.key) }}</span>
        </button>
      </nav>
      <p class="ff-hint">
        这里是朋友圈，不是办事大厅——随手写，不用选版块、不用管格式。发言即匿名，对事不对人。
      </p>
      <div ref="wrap" class="ff-feed-host">
        <div v-if="loading" class="ff-skeleton">
          <div class="ff-skel-card"><span class="ff-skel-avatar"></span><div class="ff-skel-lines"><span></span><span></span></div></div>
          <div class="ff-skel-note">正在连接圈子…</div>
        </div>
        <div ref="el" class="ff-feed"></div>
        <p v-if="initError" class="ff-init-error">{{ initError }}</p>
        <p v-else-if="emptyFilter" class="ff-empty">这个话题下还没有动态，来第一条？</p>
      </div>
    </div>
  </div>
</template>

<script setup>
// 学习论坛占位页：云端社区（Twikoo）尚未开放，当前为静态引导。
// 重新开放时恢复步骤见 git 历史（feat/editorial-ui 分支的 Twikoo 版本）。
import { ref } from 'vue'

const TAGS = [
  { key: 'all', name: '全部' },
  { key: '提问', name: '#提问' },
  { key: '打卡', name: '#打卡' },
  { key: '碎碎念', name: '#碎碎念' },
  { key: '许愿', name: '#许愿' }
]
const active = ref('all')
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
          @click="active = t.key"
        >
          {{ t.name }}
        </button>
      </nav>
      <p class="ff-hint">
        这里是朋友圈，不是办事大厅——随手写，不用选版块、不用管格式。发言即匿名，对事不对人。
      </p>
      <div class="ff-coming">
        <div class="ff-coming-badge">筹备中</div>
        <h3>圈子还没正式开张</h3>
        <p>云端讨论区正在筹备。想聊的、想问的、想许愿的专题，先来微信群——右侧扫码即入，好内容之后会在沉淀到这里。</p>
      </div>
    </div>
  </div>
</template>

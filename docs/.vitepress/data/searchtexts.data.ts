// 构建期生成：全站 md → 纯文本搜索索引（供 ⌘K 指令面板全文检索）
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ARTICLES } from '../theme/v6data'

declare const data: Record<string, string>
export { data }

const docsRoot = fileURLToPath(new URL('../..', import.meta.url))

function walk(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'public' || name === 'node_modules') continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...walk(p))
    else if (name.endsWith('.md')) out.push(p)
  }
  return out
}

export default {
  watch: [join(docsRoot, '**/*.md')],
  load() {
    const map: Record<string, string> = {}
    for (const f of walk(docsRoot)) {
      const slug = relative(docsRoot, f).replace(/\\/g, '/').replace(/\.md$/, '')
      const art = ARTICLES.find(a => a.slug === slug)
      if (!art) continue
      let txt = readFileSync(f, 'utf-8')
      txt = txt.replace(/^---[\s\S]*?---/, '')
      txt = txt.replace(/<[^>]+>/g, ' ')
      txt = txt.replace(/[#>*`|\-\[\]()!]/g, ' ')
      txt = txt.replace(/\s+/g, ' ').trim()
      map[art.id] = txt
    }
    return { data: map }
  }
}

export const SITES = {
  harness: { name: 'Agent Harness', color: '#5361d8', domain: 'harness.zhigouread.com' },
  'zhigou-read': { name: '知构', color: '#237b75', domain: 'read.zhigouread.com' },
  'waimao-handbook': { name: '外贸手册', color: '#b57c24', domain: 'waimao.zhigouread.com' },
  paiban: { name: '排版', color: '#a35f87', domain: 'paiban.zhigouread.com' },
  chengzhang: { name: '成长', color: '#288b72', domain: 'chengzhang.zhigouread.com' },
  rsiclub: { name: 'RSI 知识域', color: '#4338ca', domain: 'rsiclub.online', path: '/knowledge' },
  goutong: { name: '沟通知识域', color: '#b34a2e', domain: 'goutong.zhigouread.com' }
};

const CHAPTERS = {
  '/': '首页',
  '/chapters/00-qianyan': '写在前面',
  '/chapters/01-self': '第一章 · 立住自我',
  '/chapters/02-body': '第二章 · 身体与能量',
  '/chapters/03-money': '第三章 · 金钱与事业',
  '/chapters/04-family': '第四章 · 原生家庭',
  '/chapters/05-love': '第五章 · 亲密关系',
  '/chapters/06-social': '第六章 · 社交与人际网络',
  '/chapters/07-aesthetics': '第七章 · 审美与形象',
  '/chapters/08-algorithm': '第八章 · 人生算法',
  '/chapters/09-era': '第九章 · 时代认知',
  '/chapters/10-daodejing': '第十章 · 道德经与现代人',
  '/chapters/11-yangming': '第十一章 · 王阳明心学',
  '/chapters/12-stoic': '第十二章 · 斯多葛学派',
  '/chapters/13-mortality': '第十三章 · 向死而生'
};

export function numeric(value) {
  const match = String(value ?? '').replaceAll(',', '').match(/^-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

export function siteKey(path) {
  return path.match(/^\/stats\/sites\/([a-z0-9-]+)\/?$/)?.[1] || 'harness';
}

export function contentTitle(path, site) {
  let cleanPath = path.split('?')[0].replace(/\/$|\.html$/g, '') || '/';
  try { cleanPath = decodeURIComponent(cleanPath); } catch { return path; }
  if (site === 'chengzhang' && CHAPTERS[cleanPath]) return CHAPTERS[cleanPath];
  return cleanPath === '/' ? '首页' : cleanPath;
}

export function snapshotStatus(generatedAt, now = Date.now()) {
  const timestamp = Date.parse(generatedAt?.replace(' ', 'T') + '+08:00');
  if (!Number.isFinite(timestamp)) return { kind: 'unknown', label: '更新时间未知' };
  const minutes = (now - timestamp) / 60000;
  if (minutes < -5) return { kind: 'unknown', label: '请核对设备时间' };
  if (minutes > 20) return { kind: 'stale', label: '数据未更新' };
  return { kind: 'fresh', label: '近期已更新' };
}

export function trendSeries(trend, range, endDate) {
  const ordered = trend.filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row.date)).sort((first, second) => first.date.localeCompare(second.date));
  if (!ordered.length || !/^\d{4}-\d{2}-\d{2}$/.test(endDate || '')) return [];
  const end = Date.parse(endDate + 'T00:00:00Z');
  const start = Math.max(Date.parse(ordered[0].date + 'T00:00:00Z'), end - (range - 1) * 86400000);
  const byDate = new Map(ordered.map(row => [row.date, row]));
  const result = [];
  for (let stamp = start; stamp <= end; stamp += 86400000) {
    const date = new Date(stamp).toISOString().slice(0, 10);
    result.push(byDate.get(date) || { date, pv: 0, uv: 0 });
  }
  return result;
}

export function readDashboard(doc, path) {
  const wrap = doc.querySelector('.wrap');
  if (!wrap?.querySelector('h1')) throw new Error('找不到原始报表');
  const metrics = Array.from(wrap.querySelectorAll('.card')).map(card => ({
    label: card.querySelector('.label')?.textContent.trim() || '',
    value: numeric(card.querySelector('.value')?.textContent.trim())
  }));
  const metric = label => metrics.find(item => item.label.startsWith(label))?.value ?? null;
  const rows = label => {
    const heading = Array.from(wrap.querySelectorAll('h2')).find(item => item.textContent.startsWith(label));
    const table = heading?.nextElementSibling;
    if (table?.tagName !== 'TABLE') return [];
    return Array.from(table.rows).slice(1).map(row => Array.from(row.cells).map(cell => cell.textContent.trim()));
  };
  const generatedAt = wrap.querySelector('.sub')?.textContent.match(/生成于 (\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})/)?.[1] || null;
  const nav = Array.from(wrap.querySelectorAll('nav a')).map(link => ({
    name: link.textContent.trim(), path: link.getAttribute('href')
  })).filter(link => /^\/stats\/(?:sites\/[a-z0-9-]+\/)?$/.test(link.path || ''));
  const overview = /^\/stats\/sites\/?$/.test(path);
  const site = siteKey(path);
  const staySamples = metric('停留样本数') ?? metric('深度样本数');
  const depth = rows('阅读深度分布').map(row => ({ label: row[0], count: numeric(row[1]) }));
  const samples = depth.length && depth.every(bucket => bucket.count !== null) ? depth.reduce((total, bucket) => total + bucket.count, 0) : null;
  const data = {
    overview, site, nav, generatedAt, samples, staySamples,
    name: SITES[site]?.name || site,
    source: wrap.querySelector('.sub')?.textContent.includes('前端埋点') ? '前端埋点' : '服务器日志',
    visitors: metric('今日访客'), views: metric('今日 PV'),
    stay: staySamples === 0 ? null : metric('平均停留时长'),
    deep: !samples ? null : metric('读到底比例'),
    pagesPerSession: metric('人均浏览页数'),
    trend: rows('每日趋势').map(row => ({ date: row[0], pv: numeric(row[1]), uv: numeric(row[2]) })),
    pages: rows('热门页面').map(row => ({ path: row[1], views: numeric(row[2]) })),
    depth,
    channels: rows('渠道分布').map(row => ({ name: row[1], views: numeric(row[2]), visitors: numeric(row[3]) }))
  };
  if (!overview && (data.visitors === null || data.views === null)) throw new Error('缺少核心指标，保留原始报表');
  return data;
}

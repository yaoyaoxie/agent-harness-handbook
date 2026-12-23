import { SITES, readDashboard, trendSeries, snapshotStatus, contentTitle, siteKey } from './stats-data.js?v=20261223-2';

const numberFormat = new Intl.NumberFormat('zh-CN');
const formatNumber = value => value === null ? '—' : numberFormat.format(value);

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function svgNode(tag, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

function drawTrend(series, mini = false) {
  const width = 640;
  const height = mini ? 100 : 240;
  const left = mini ? 3 : 42;
  const right = width - (mini ? 3 : 15);
  const top = mini ? 6 : 18;
  const bottom = height - (mini ? 6 : 36);
  const max = Math.max(1, ...series.flatMap(point => [point.pv || 0, point.uv || 0]));
  const ceiling = max <= 4 ? 4 : Math.ceil(max / 4) * 4;
  const chart = svgNode('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': `访问趋势，${series.length} 天${mini ? '' : '，实线为浏览量，虚线为访客数'}` });
  chart.classList.add('stats-chart');
  if (!mini) {
    for (let tick = 0; tick <= 4; tick++) {
      const vertical = top + (bottom - top) * tick / 4;
      chart.append(svgNode('line', { x1: left, y1: vertical, x2: right, y2: vertical, stroke: '#edf0f4', 'stroke-dasharray': '3 4' }));
      const label = svgNode('text', { x: left - 10, y: vertical + 4, 'text-anchor': 'end' });
      label.textContent = String(ceiling * (4 - tick) / 4);
      chart.append(label);
    }
  }
  const position = (index, value) => [series.length === 1 ? (left + right) / 2 : left + (right - left) * index / (series.length - 1), bottom - (value || 0) / ceiling * (bottom - top)];
  const points = field => series.map((point, index) => position(index, point[field]).join(',')).join(' ');
  if (series.length > 1) {
    const start = position(0, 0);
    const end = position(series.length - 1, 0);
    chart.append(svgNode('polygon', { points: `${start.join(',')} ${points('pv')} ${end.join(',')}`, fill: 'var(--accent)', opacity: '.065' }));
    chart.append(svgNode('polyline', { points: points('pv'), fill: 'none', stroke: 'var(--accent)', 'stroke-width': mini ? 3 : 2.5, 'stroke-linejoin': 'round' }));
    if (!mini) chart.append(svgNode('polyline', { points: points('uv'), fill: 'none', stroke: '#aab9ce', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
  }
  series.forEach((point, index) => {
    const [horizontal, vertical] = position(index, point.pv);
    const dot = svgNode('circle', { cx: horizontal, cy: vertical, r: series.length === 1 ? 5 : 3, fill: 'var(--accent)', stroke: 'white', 'stroke-width': 1.5 });
    const title = svgNode('title', {});
    title.textContent = `${point.date} · 浏览 ${point.pv} · 访客 ${point.uv}`;
    dot.append(title);
    chart.append(dot);
    if (!mini) {
      const visitorPosition = position(index, point.uv);
      const visitor = svgNode('circle', { cx: visitorPosition[0], cy: visitorPosition[1], r: 3, fill: '#aab9ce', stroke: 'white', 'stroke-width': 1 });
      const visitorTitle = svgNode('title', {});
      visitorTitle.textContent = `${point.date} · 访客 ${point.uv}`;
      visitor.append(visitorTitle);
      chart.append(visitor);
    }
    if (mini || (index !== 0 && index !== series.length - 1 && index !== Math.floor(series.length / 2))) return;
    const label = svgNode('text', { x: horizontal, y: height - 10, 'text-anchor': index === 0 ? 'start' : index === series.length - 1 ? 'end' : 'middle' });
    label.textContent = point.date.slice(5).replace('-', '/');
    chart.append(label);
  });
  return chart;
}

function panel(title, subtitle) {
  const section = node('section', 'stats-panel');
  const header = node('div', 'stats-panel-head');
  const text = node('div');
  text.append(node('h2', '', title), node('p', '', subtitle));
  header.append(text);
  section.append(header);
  return { section, header };
}

function kpi(label, value, unit, note, index) {
  const card = node('div', 'stats-kpi');
  const heading = node('div', 'stats-kpi-label', label);
  heading.append(node('span', 'stats-kpi-index', `0${index}`));
  const figure = node('div', 'stats-kpi-value', formatNumber(value));
  if (unit && value !== null) figure.append(node('span', 'stats-kpi-unit', unit));
  card.append(heading, figure, node('div', 'stats-kpi-note', note));
  return card;
}

function trendPanel(data) {
  const { section, header } = panel('访问趋势', '每日浏览与访客 · 日期范围仅作用于此图');
  const controls = node('div', 'stats-range');
  const canvas = node('div');
  const legend = node('div', 'stats-legend');
  legend.append(node('span', '', '浏览量 PV'), node('span', '', '访客 UV'));
  const note = node('p', 'stats-chart-note');
  const buttons = [7, 30].map(range => {
    const button = node('button', '', `近 ${range} 天`);
    button.type = 'button';
    button.setAttribute('aria-pressed', range === 7 ? 'true' : 'false');
    button.addEventListener('click', () => render(range));
    controls.append(button);
    return button;
  });
  function render(range) {
    const series = trendSeries(data.trend, range, data.generatedAt?.slice(0, 10));
    canvas.replaceChildren(series.length ? drawTrend(series) : node('div', 'stats-empty', '当前日志没有可展示的每日记录'));
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String([7, 30][index] === range)));
    const prefix = series.length ? `${series[0].date} — ${series.at(-1).date} · 已知记录内 ${series.length} 天` : '暂无记录';
    note.textContent = `${prefix}。不推断日志范围外数据；快照当日可能未结束，不作整日环比。`;
  }
  header.append(controls);
  section.append(canvas, legend, note);
  render(7);
  return section;
}

function depthPanel(data) {
  const { section } = panel('阅读深度', '停留 / 深度为当前日志累计，非今日独立指标');
  if (!data.depth.length || !data.samples) {
    section.append(node('div', 'stats-empty', data.source === '服务器日志' ? '服务器日志不采集停留或滚动深度\n此项不以 0 代替' : '还没有阅读深度样本\n等待读者完成一次浏览'));
    return section;
  }
  const total = node('div', 'stats-depth-total', formatNumber(data.samples));
  total.append(node('span', '', '次深度上报'));
  const stack = node('div', 'stats-depth-stack');
  const shades = ['#dbe4eb', '#a3c9bd', '#68ad97', '#288b72'];
  data.depth.forEach((bucket, index) => {
    const percentage = bucket.count / data.samples * 100;
    const segment = node('div', 'stats-depth-segment');
    segment.style.width = `${percentage}%`;
    segment.style.background = shades[index];
    segment.title = `${bucket.label}：${bucket.count} 次`;
    stack.append(segment);
  });
  section.append(total, stack);
  data.depth.forEach((bucket, index) => {
    const row = node('div', 'stats-depth-row');
    const dot = node('span', 'stats-depth-dot');
    dot.style.background = shades[index];
    row.append(dot, node('span', '', bucket.label.split('（')[0]), node('strong', '', formatNumber(bucket.count)), node('span', 'stats-muted', `${Math.round(bucket.count / data.samples * 100)}%`));
    section.append(row);
  });
  section.append(node('p', 'stats-help', `${data.samples < 30 ? '样本少于 30 次，仅作观察。' : ''}深读比例按滚动 ≥90% 计算，与最后一档的 ≥75% 不同；不代表已理解或读完内容。`));
  return section;
}

function rankingPanel(data) {
  const { section } = panel(data.site === 'chengzhang' ? '哪些章节被看见' : '热门内容', '当前日志累计 · 按页面浏览次数排序');
  const ranking = node('div', 'stats-ranking');
  const maximum = Math.max(1, ...data.pages.map(page => page.views || 0));
  data.pages.slice(0, 8).forEach((page, index) => {
    const row = node('div', 'stats-rank-row');
    const content = node('div', 'stats-rank-content');
    const title = node('div', 'stats-rank-title', contentTitle(page.path, data.site));
    title.title = page.path;
    const track = node('div', 'stats-rank-track');
    const fill = node('div', 'stats-rank-fill');
    fill.style.width = `${(page.views || 0) / maximum * 100}%`;
    track.append(fill);
    content.append(title, track);
    row.append(node('span', 'stats-rank-index', String(index + 1).padStart(2, '0')), content, node('span', 'stats-rank-value', formatNumber(page.views)));
    ranking.append(row);
  });
  section.append(data.pages.length ? ranking : node('div', 'stats-empty', '当前日志暂无页面浏览记录'));
  section.append(node('p', 'stats-help', '浏览多不等于阅读质量高。当前仅有站点级停留与深度，不推算单篇完读率。'));
  return section;
}

function channelsPanel(data) {
  const { section } = panel('推广带来了什么', 'UTM 标记渠道 · 当前日志累计');
  const list = node('div', 'stats-ranking');
  const maximum = Math.max(1, ...data.channels.map(channel => channel.views || 0));
  data.channels.slice(0, 6).forEach((channel, index) => {
    const row = node('div', 'stats-rank-row');
    const content = node('div', 'stats-rank-content');
    const title = node('div', 'stats-rank-title', channel.name);
    title.title = channel.name;
    const track = node('div', 'stats-rank-track');
    const fill = node('div', 'stats-rank-fill');
    fill.style.width = `${(channel.views || 0) / maximum * 100}%`;
    track.append(fill);
    content.append(title, track);
    const value = node('div', 'stats-rank-value', `${formatNumber(channel.views)} PV`);
    value.append(node('small', '', `${formatNumber(channel.visitors)} 位访客`));
    row.append(node('span', 'stats-rank-index', String(index + 1).padStart(2, '0')), content, value);
    list.append(row);
  });
  section.append(data.channels.length ? list : node('div', 'stats-empty', '暂无带 UTM 标记的访问\n分享链接加上 utm_source 后可观察渠道'));
  section.append(node('p', 'stats-help', '只展示显式标记，不推测来源或转化。无 UTM 不等于直接访问；来源域名和设备在原始明细中查看。验收测试流量也会入账。'));
  return section;
}

function siteView(data, app) {
  const stale = snapshotStatus(data.generatedAt).kind !== 'fresh';
  const metrics = node('div', 'stats-metrics');
  const scope = stale ? '快照当日' : '今日';
  const date = data.generatedAt?.slice(0, 10) || '日期未知';
  metrics.append(
    kpi(`${scope}访客`, data.visitors, '位', `${date} · 本站 IP 去重`, 1),
    kpi(`${scope}浏览`, data.views, '次', `${date} · ${data.source}`, 2),
    kpi('平均停留', data.stay, '秒', data.stay === null ? '未采集或暂无样本' : `日志累计 · ${data.staySamples ?? '未知'} 次停留样本`, 3),
    kpi('深读比例', data.deep, '%', data.deep === null ? '未采集或暂无样本' : `滚动 ≥90% · ${data.samples} 次深度样本`, 4)
  );
  const first = node('div', 'stats-grid');
  first.append(trendPanel(data), depthPanel(data));
  const second = node('div', 'stats-grid equal');
  second.append(rankingPanel(data), channelsPanel(data));
  app.append(metrics, first, second);
}

async function fetchSite(link) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(link.path, { signal: controller.signal, cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    return { link, data: readDashboard(doc, link.path) };
  } catch {
    return { link, error: true };
  } finally {
    clearTimeout(timeout);
  }
}

function siteCard(result) {
  const { link, data } = result;
  const project = SITES[data?.site || siteKey(link.path)];
  const card = node('article', 'stats-site');
  card.style.setProperty('--accent', SITES[data?.site]?.color || '#8b96a5');
  const header = node('div', 'stats-site-header');
  const anchor = node('a', 'stats-site-name', data?.name || link.name);
  anchor.href = link.path;
  const status = data ? snapshotStatus(data.generatedAt) : { kind: 'error', label: '暂时无法读取' };
  header.append(anchor, node('span', `stats-status ${status.kind}`, status.label));
  card.append(header);
  if (project?.domain) {
    const address = node('div', 'stats-site-address');
    if (project.unavailable) {
      address.append(node('span', 'stats-muted', project.domain), node('span', 'stats-site-link-warning', '旧地址异常，暂不跳转'));
    } else {
      const sitePath = project.path || '/';
      const website = node('a', 'stats-website-link', `${project.domain}${sitePath === '/' ? '' : sitePath} ↗`);
      website.href = `https://${project.domain}${sitePath}`;
      website.target = '_blank';
      website.rel = 'noopener noreferrer';
      website.setAttribute('aria-label', `访问${project.name}网站 ${project.domain}${sitePath === '/' ? '' : sitePath}（新标签页）`);
      address.append(website);
    }
    card.append(address);
  }
  if (!data) {
    card.append(node('p', 'stats-empty', '读取失败，不记为 0\n点击站名查看原始看板'));
    return card;
  }
  const prefix = status.kind === 'fresh' ? '今日' : '快照当日';
  const figures = node('div', 'stats-site-numbers');
  [['访客', data.visitors], ['浏览', data.views]].forEach(([label, value]) => {
    const figure = node('div');
    figure.append(node('div', 'stats-muted', `${prefix}${label}`), node('div', 'stats-site-number', formatNumber(value)));
    figures.append(figure);
  });
  card.append(figures);
  const series = trendSeries(data.trend, 7, data.generatedAt?.slice(0, 10));
  card.append(series.length ? drawTrend(series, true) : node('p', 'stats-muted', '暂无趋势记录'));
  const footer = node('div', 'stats-site-footer');
  footer.append(node('span', '', `${data.source} · 近 7 天浏览`), node('span', '', data.generatedAt || '时间未知'));
  card.append(footer);
  return card;
}

async function overviewView(data, app) {
  const metrics = node('div', 'stats-metrics');
  const header = node('div', 'stats-overview-head');
  const heading = node('div');
  heading.append(node('h2', '', '每个网站，各自看清'), node('p', 'stats-muted', '不同采集口径不直接横比；不合计跨站独立访客。'));
  const label = node('label', 'stats-muted', '排序 ');
  const select = node('select', 'stats-sort');
  select.setAttribute('aria-label', '项目排序');
  [['default', '默认顺序'], ['visitors', '今日访客优先'], ['views', '今日浏览优先']].forEach(([value, text]) => {
    const option = node('option', '', text);
    option.value = value;
    select.append(option);
  });
  label.append(select);
  header.append(heading, label);
  const grid = node('div', 'stats-sites');
  grid.setAttribute('aria-live', 'polite');
  grid.setAttribute('aria-busy', 'true');
  grid.append(node('p', 'stats-empty', '正在读取各站最新快照…'));
  app.append(metrics, header, grid, node('p', 'stats-muted', '过期快照排在有效今日数据之后；“未更新”仅描述统计快照，不代表网站不可访问。'));
  const results = await Promise.all(data.nav.map(fetchSite));
  const count = kind => results.filter(result => result.data && snapshotStatus(result.data.generatedAt).kind === kind).length;
  metrics.append(kpi('独立网站', results.length, '个', '每站独立采集、独立看板', 1), kpi('近期已更新', count('fresh'), '个', '统计生成于最近 20 分钟内', 2), kpi('数据未更新', count('stale'), '个', '保留历史快照，不当作今日数据', 3), kpi('读取 / 时间异常', results.length - count('fresh') - count('stale'), '个', '不把未知状态或请求失败显示为 0', 4));
  function render() {
    const sorted = [...results];
    if (select.value !== 'default') {
      const score = result => result.data && snapshotStatus(result.data.generatedAt).kind === 'fresh' ? result.data[select.value] ?? -1 : -1;
      sorted.sort((first, second) => score(second) - score(first));
    }
    grid.replaceChildren(...sorted.map(siteCard));
    grid.setAttribute('aria-busy', 'false');
  }
  select.addEventListener('change', render);
  render();
}

function buildApp(data) {
  const app = node('main', 'stats-app');
  app.style.setProperty('--accent', SITES[data.site]?.color || '#5361d8');
  const top = node('header', 'stats-top');
  const brand = node('div', 'stats-brand');
  const icon = node('span', 'stats-brand-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.append(node('span'), node('span'), node('span'));
  brand.append(icon, node('span', '', '知构 / 访问洞察'));
  top.append(brand, node('span', 'stats-top-note', '公开聚合数据 · UTC+8'));
  const nav = node('nav', 'stats-nav');
  nav.setAttribute('aria-label', '统计项目');
  const links = [...data.nav, { name: '全部项目', path: '/stats/sites/' }];
  links.forEach(link => {
    const anchor = node('a', '', link.name);
    anchor.href = link.path;
    if (link.path.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')) anchor.setAttribute('aria-current', 'page');
    nav.append(anchor);
  });
  const hero = node('div', 'stats-hero');
  const intro = node('div');
  intro.append(node('div', 'stats-eyebrow', data.overview ? 'PORTFOLIO / OVERVIEW' : 'ANALYTICS / CONTENT'), node('h1', '', data.overview ? '网站运营，一眼看清。' : `${data.name} · 访问洞察`), node('p', 'stats-muted', data.overview ? '先看站点趋势，再深入每一篇内容。' : '看见访问的变化，也看见内容的价值。'));
  const status = snapshotStatus(data.generatedAt);
  const meta = node('div', 'stats-meta');
  meta.append(node('span', `stats-status ${status.kind}`, status.label), node('p', 'stats-muted', `${data.generatedAt || '生成时间未知'} · UTC+8`));
  hero.append(intro, meta);
  app.append(top, nav, hero);
  if (status.kind !== 'fresh') app.append(node('div', 'stats-notice', '当前展示历史或时间未知的统计快照，不代表今日实时访问；请结合生成时间阅读。未更新不等同于网站故障。'));
  return app;
}

function start() {
  const boot = window.statsDashboardBoot;
  if (!boot || boot.state !== 'pending') return;
  if (getComputedStyle(document.documentElement).getPropertyValue('--stats-dashboard-ready').trim() !== '1') {
    boot.finish('fallback');
    return;
  }
  const source = document.querySelector('body > .wrap');
  if (!source) {
    boot.finish('fallback');
    return;
  }
  let app;
  try {
    const data = readDashboard(document, location.pathname);
    app = buildApp(data);
    if (!data.overview) siteView(data, app);
    const details = node('details', 'stats-details');
    details.append(node('summary', '', '查看原始数据与口径 · 地域 / 设备 / 来源 / 历史明细'));
    const footer = node('footer', 'stats-footer');
    footer.append(node('span', '', '轻量自托管统计 · 无 Cookie · 无设备指纹'), node('span', '', '不跨站合计 UV · 不推断缺失样本 · 每 5 分钟生成'));
    app.append(details, footer);
    document.body.insertBefore(app, source);
    details.append(source);
    if (data.overview) {
      const container = node('div');
      details.before(container);
      overviewView(data, container).catch(() => container.replaceChildren(node('p', 'stats-notice', '总览加载失败，可展开原始明细或使用顶部项目入口。')));
    }
    document.documentElement.dataset.statsUi = '20261223-2';
    boot.finish();
  } catch (error) {
    if (source.parentElement !== document.body) document.body.append(source);
    app?.remove();
    boot.finish('fallback');
    console.warn('[stats-ui] 已保留原始报表', error.message);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();

// 由 agent-lab-final-v6.html 主脚本改造：数据外置（v6data.ts），导航走 VitePress 路由，搜索全文由构建期注入
import { ARTICLES, SIDEBAR_GROUPS, KB_ORDER_GROUPS, LEARNING_ORDER_IDS, ORDER_RANK, ORDERED_ARTICLES, ARTICLE_BY_ID, HARNESS_NODES, TIMELINE_DATA, P5_CHECKLIST_ITEMS, FORUM_TOPIC_TEMPLATES, CAT_COLORS } from './v6data'

const RSI_PORTAL_URL = 'https://rsi.zhigouread.com/'
    let __navigate = (url) => { window.location.href = url }
export function attachNavigator(fn) { __navigate = fn }

export function setSearchTexts(map) { loadedPages = map || {} }

export function setCurrentDoc(id) { currentDocId = id }
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'currentDocId', { get: () => currentDocId })
}

export { initGlobal, initHome, applyViewDom, buildDynamicTOC, renderDocSidebar, renderDocPager, enhanceProse, mountPageWidgets, updateBookmarkBadges, renderTimeline, updateReliabilitySim, renderP5Checklist, updateReadingProgress }





















    let loadedPages = {};
    let currentView = 'home';
    let currentDocId = 'p40';
    let selectedCat = '全部';
    let onlyRec = false;
    let onlyFav = false;
    let kbViewMode = 'grid';
    let featuredExpanded = false;
    let focusMode = false;
    let cmdSelectedIndex = 0;
    let proseFontLevel = 0;
    let bookmarks = new Set();
    let p5Checks = {};
    let tocObserver = null;

    function loadEmbeddedJSON() {
      try {
        const el = document.getElementById('embedded-docs-data');
        if (el && el.textContent.trim()) {
          const data = JSON.parse(el.textContent);
          Object.entries(data).forEach(([id, val]) => {
            if (typeof val === 'string' && val) loadedPages[id] = val;
            else if (val && typeof val.html === 'string') loadedPages[id] = val.html;
          });
        }
      } catch (e) { console.warn('Embedded JSON parse warning:', e); }
    }

    function matchArticleByUrlOrName(str) {
      const cleanPath = String(str || '').split('#')[0].split('?')[0];
      const norm = cleanPath.toLowerCase().replace(/\\/g, '/').replace(/^.*dist\//, '').replace(/^\/+/, '').replace(/\.html?$/, '').replace(/\/+$/, '');
      if (!norm) return null;
      for (const a of ARTICLES) {
        if (norm === a.id || norm === a.slug || norm === a.slug.replace(/\/index$/, '')) return a;
      }
      const noIdx = norm.replace(/\/index$/, '');
      for (const a of ARTICLES) {
        const cleanSlug = a.slug.replace(/\/index$/, '');
        if (noIdx === cleanSlug || norm.endsWith('/' + a.slug) || (cleanSlug.includes('/') && norm.endsWith('/' + cleanSlug))) return a;
      }
      return null;
    }

    function wishForTopic(topicName) {
      __navigate('/community/');
    }

    function switchView(view) {
      __navigate(view === 'community' ? '/community/' : view === 'topics' ? '/topics/' : '/');
    }

    function applyViewDom(view, scrollTop = true, updateHash = true) {
      closeNavDropdowns();
      currentView = view;
      const homeEl = document.getElementById('view-home');
      const topicsEl = document.getElementById('view-topics');
      const docEl = document.getElementById('view-doc');
      const commEl = document.getElementById('view-community');
      const pillHome = document.getElementById('pill-view-home');
      const pillDoc = document.getElementById('pill-view-doc');
      const pillComm = document.getElementById('pill-view-community');
      const pillTopics = document.getElementById('pill-view-topics');
      const navHome = document.getElementById('nav-tab-home');
      const navComm = document.getElementById('nav-tab-community');
      const navTopics = document.getElementById('nav-tab-topics');
      const progWrap = document.getElementById('reading-progress-wrap');

      const pillInactive = 'px-2.5 sm:px-3 py-1 rounded-full text-[12px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-all';
      const pillHomeAct = 'px-2.5 sm:px-3 py-1 rounded-full text-[12px] font-semibold bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-xs transition-all';
      const pillBrandAct = 'px-2.5 sm:px-3 py-1 rounded-full text-[12px] font-semibold bg-[var(--brand-primary)] text-white shadow-xs transition-all';

      homeEl.classList.toggle('hidden', view !== 'home');
      docEl.classList.toggle('hidden', view !== 'doc');
      if (commEl) commEl.classList.toggle('hidden', view !== 'community');
      if (topicsEl) topicsEl.classList.toggle('hidden', view !== 'topics');

      if (pillHome) pillHome.className = view === 'home' ? pillHomeAct : pillInactive;
      if (pillDoc) pillDoc.className = view === 'doc' ? pillBrandAct : pillInactive;
      if (pillComm) pillComm.className = view === 'community' ? pillBrandAct : pillInactive;
      if (pillTopics) pillTopics.className = view === 'topics' ? pillBrandAct : pillInactive;

      if (navHome) navHome.classList.toggle('nav-tab-active', view === 'home');
      if (navComm) navComm.classList.toggle('nav-tab-active', view === 'community');
      if (navTopics) navTopics.classList.toggle('nav-tab-active', view === 'topics');

      if (view === 'doc') {
        progWrap.classList.remove('opacity-0');
        updateReadingProgress();
      } else {
        progWrap.classList.add('opacity-0');
      }

      if (view === 'community') {
        renderForumFeed();
        if (updateHash && window.location.hash !== '#community') {
          
        }
      } else if (view === 'home') {
        if (updateHash && window.location.hash && window.location.hash !== '#home') {
          history.pushState(null, '', '#home');
        }
      }

      if (scrollTop) window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function openDoc(docId, scrollTop = true, targetAnchor = '') {
      closeNavDropdowns();
      if (docId === 'p21') { __navigate('/community/'); return; }
      const art = ARTICLES.find(a => a.id === docId);
      if (!art) return;
      const slug = '/' + art.slug.replace(/\/index$/, '/');
      __navigate(slug + (targetAnchor ? '#' + targetAnchor : ''));
    }

    function initForumOfflineTabs(container) {
      const tabs = container.querySelectorAll('.ff-tab');
      const tipBox = container.querySelector('#ff-topic-tip');
      if (!tabs.length || !tipBox) return;
      const setTopic = (label) => {
        tabs.forEach(t => t.classList.toggle('active', t.textContent.trim() === label));
        tipBox.textContent = FORUM_TOPIC_TEMPLATES[label] || FORUM_TOPIC_TEMPLATES['全部'];
      };
      tabs.forEach(t => { t.onclick = () => setTopic(t.textContent.trim()); });
      setTopic('全部');
    }

    function enhanceProse(container) {
      container.querySelectorAll('table').forEach(tbl => {
        if (!tbl.parentElement.classList.contains('ed-table-wrap') && !tbl.closest('.dg-wrap')) {
          const wrap = document.createElement('div');
          wrap.className = 'ed-table-wrap';
          tbl.parentNode.insertBefore(wrap, tbl);
          wrap.appendChild(tbl);
        }
      });

      container.querySelectorAll('pre').forEach(pre => {
        if (pre.classList.contains('ff-template') || pre.closest('.dg-wrap')) return;
        if (!pre.parentElement.classList.contains('ed-code-wrap')) {
          const parentDiv = pre.parentElement;
          const langSpan = parentDiv ? parentDiv.querySelector(':scope > span.lang') : null;
          let lang = langSpan ? langSpan.textContent.trim() : '';
          if (!lang && parentDiv && parentDiv.className) {
            const m = parentDiv.className.match(/language-([a-zA-Z0-9_+-]+)/);
            if (m) lang = m[1];
          }
          if (!lang) {
            const codeEl = pre.querySelector('code');
            const m2 = codeEl && codeEl.className ? codeEl.className.match(/language-([a-zA-Z0-9_+-]+)/) : null;
            if (m2) lang = m2[1];
          }
          const displayLang = (lang || 'text').toUpperCase();

          const wrap = document.createElement('div');
          wrap.className = 'ed-code-wrap';
          const head = document.createElement('div');
          head.className = 'ed-code-head';
          head.innerHTML = `<span class="font-semibold tracking-wider">${escapeHtml(displayLang)}</span>`;
          const btn = document.createElement('button');
          btn.className = 'px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[11px] font-sans text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]';
          btn.textContent = '复制';
          btn.onclick = () => copyToClipboard(pre.textContent || '', btn);
          head.appendChild(btn);
          pre.parentNode.insertBefore(wrap, pre);
          wrap.appendChild(head);
          wrap.appendChild(pre);
        }
      });

      container.querySelectorAll('a[href]').forEach(a => {
        const href = a.getAttribute('href');
        if (!href) return;
        if (/^https?:\/\//.test(href)) {
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noreferrer');
          return;
        }
        if (href.startsWith('#')) {
          const pMatch = href.match(/^#(p\d+)$/i);
          if (pMatch) {
            const targetArt = ARTICLES.find(x => x.id === pMatch[1].toLowerCase());
            if (targetArt) {
              a.onclick = (e) => { e.preventDefault(); openDoc(targetArt.id); };
            }
          } else {
            a.onclick = (e) => {
              e.preventDefault();
              let raw = href.slice(1);
              try { raw = decodeURIComponent(raw); } catch (err) {}
              const targetEl = document.getElementById(raw) || document.getElementById(href.slice(1));
              if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            };
          }
          return;
        }
        const [pathPart, hashPart] = href.split('#');
        const targetArt = matchArticleByUrlOrName(pathPart);
        if (targetArt) {
          a.onclick = (e) => { e.preventDefault(); openDoc(targetArt.id, true, hashPart || ''); };
        }
      });
    }

    function buildSidebarHTML(activeId, isMobile = false) {
      return SIDEBAR_GROUPS.map(g => {
        const hasActive = g.ids.includes(activeId);
        return `
          <details ${hasActive ? 'open' : ''} class="group">
            <summary class="flex items-center justify-between py-1.5 text-[13px] font-semibold text-[var(--ink-primary)] cursor-pointer list-none select-none">
              <span>${g.name} <span class="font-mono text-[11px] font-normal text-[var(--ink-muted)] ml-1">${g.ids.length}</span></span>
              <svg class="w-3.5 h-3.5 text-[var(--ink-muted)] group-open:rotate-90 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
            </summary>
            <ul class="mt-1 space-y-0.5 border-l border-[var(--border-hairline)] pl-3">
              ${g.ids.map(id => {
                const a = ARTICLES.find(x => x.id === id);
                if (!a) return '';
                const isAct = id === activeId;
                return `
                  <li>
                    <button onclick="openDoc('${id}');${isMobile ? 'closeMobileMenu();' : ''}" class="w-full flex items-center justify-between gap-2 text-left py-1.5 px-2.5 rounded-lg text-[13px] transition-colors ${
                      isAct
                        ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)] font-semibold'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
                    }">
                      <span class="truncate">${escapeHtml(a.title)}</span>
                    </button>
                  </li>
                `;
              }).join('')}
            </ul>
          </details>
        `;
      }).join('');
    }

    function renderDocSidebar(activeId) {
      const desktopNav = document.getElementById('doc-sidebar-nav');
      if (desktopNav) desktopNav.innerHTML = buildSidebarHTML(activeId, false);
      const mobileNav = document.getElementById('mobile-sidebar-nav');
      if (mobileNav) mobileNav.innerHTML = buildSidebarHTML(activeId, true);
    }

    function renderDocPager(activeId) {
      const orderedIds = SIDEBAR_GROUPS.flatMap(g => g.ids).filter(id => id !== 'p21');
      const idx = orderedIds.indexOf(activeId);
      const prev = idx > 0 ? ARTICLES.find(a => a.id === orderedIds[idx - 1]) : null;
      const next = idx >= 0 && idx < orderedIds.length - 1 ? ARTICLES.find(a => a.id === orderedIds[idx + 1]) : null;
      document.getElementById('doc-pager').innerHTML = `
        ${prev ? `<button onclick="openDoc('${prev.id}')" class="ed-card rounded-xl p-4 text-left group"><div class="text-[12px] font-mono text-[var(--ink-muted)] mb-1">← 上一页</div><div class="text-[14.5px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors">${escapeHtml(prev.title)}</div></button>` : '<div></div>'}
        ${next ? `<button onclick="openDoc('${next.id}')" class="ed-card rounded-xl p-4 text-right group"><div class="text-[12px] font-mono text-[var(--ink-muted)] mb-1">下一页 →</div><div class="text-[14.5px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors">${escapeHtml(next.title)}</div></button>` : '<div></div>'}
      `;
    }

    function buildDynamicTOC() {
      if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
      const prose = document.getElementById('doc-prose-body');
      const tocList = document.getElementById('toc-list');
      const mobileTocList = document.getElementById('mobile-toc-list');
      const indicator = document.getElementById('toc-indicator');
      indicator.style.opacity = '0';

      const headings = Array.from(prose.querySelectorAll('h2, h3'));
      if (!headings.length) {
        const emptyHtml = `<li class="text-[12px] text-[var(--ink-muted)] py-1">本页暂无二级大纲</li>`;
        tocList.innerHTML = emptyHtml;
        if (mobileTocList) mobileTocList.innerHTML = emptyHtml;
        return;
      }

      tocList.innerHTML = headings.map((h, i) => {
        if (!h.id) h.id = 'sec-h-' + i;
        const isH3 = h.tagName === 'H3';
        const cleanTitle = h.textContent.replace(/\u200B/g, '').trim();
        return `<li><a href="#${encodeURIComponent(h.id)}" data-toc="${escapeHtml(h.id)}" class="toc-link block py-1 ${isH3 ? 'pl-3 text-[12px]' : ''} text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors truncate">${escapeHtml(cleanTitle)}</a></li>`;
      }).join('');

      if (mobileTocList) {
        mobileTocList.innerHTML = headings.map((h) => {
          const isH3 = h.tagName === 'H3';
          const cleanTitle = h.textContent.replace(/\u200B/g, '').trim();
          return `<li><button onclick="scrollToHeading('${escapeHtml(h.id)}'); closeMobileToc();" class="w-full text-left py-1.5 px-2.5 rounded-lg hover:bg-[var(--bg-soft)] ${isH3 ? 'pl-5 text-[12.5px] text-[var(--ink-muted)]' : 'font-medium text-[var(--ink-primary)]'} truncate">${escapeHtml(cleanTitle)}</button></li>`;
        }).join('');
      }

      tocList.querySelectorAll('.toc-link').forEach(link => {
        link.onclick = (e) => {
          e.preventDefault();
          scrollToHeading(link.dataset.toc);
        };
      });

      const tocLinks = tocList.querySelectorAll('.toc-link');
      tocObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLinks.forEach(link => {
              const active = link.dataset.toc === id;
              link.classList.toggle('text-[var(--brand-primary)]', active);
              link.classList.toggle('font-semibold', active);
              link.classList.toggle('text-[var(--ink-muted)]', !active);
              if (active) {
                indicator.style.top = link.offsetTop + 4 + 'px';
                indicator.style.height = Math.max(14, link.offsetHeight - 8) + 'px';
                indicator.style.opacity = '1';
              }
            });
          }
        });
      }, { rootMargin: '-80px 0px -70% 0px' });

      headings.forEach(h => tocObserver.observe(h));
    }

    function scrollToHeading(id) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function selectHarnessNode(idx) {
      document.querySelectorAll('.harness-node').forEach((btn, i) => btn.classList.toggle('active', i === idx));
      const node = HARNESS_NODES[idx];
      document.getElementById('harness-inspector').innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-2">
          <h4 class="text-[14px] font-bold text-[var(--ink-primary)]">${node.title}</h4>
          <button onclick="openDoc('${node.docId}')" class="text-[12px] font-medium text-[var(--brand-primary)] hover:underline shrink-0">查看专题 →</button>
        </div>
        <p class="text-[12.5px] leading-[1.65] text-[var(--ink-secondary)] mb-2.5">${node.role}</p>
        <div class="flex items-start gap-1.5 text-[12px] text-rose-600 dark:text-rose-400 bg-rose-500/[0.06] px-2.5 py-1.5 rounded-lg">
          <span class="font-mono font-semibold shrink-0">失效模式:</span>
          <span class="leading-snug">${node.failure}</span>
        </div>
      `;
    }

    function renderFeatured() {
      const items = ARTICLES.filter(a => a.featured).sort((a, b) => Number(a.featured) - Number(b.featured));
      const visible = featuredExpanded ? items : items.slice(0, 6);
      document.getElementById('featured-grid').innerHTML = visible.map(item => `
        <button onclick="openDoc('${item.id}')" class="featured-row rounded-2xl p-4 sm:p-5 text-left flex items-start gap-4 group">
          <span class="font-mono text-[20px] font-bold text-[var(--brand-primary)]/80 leading-none pt-0.5 shrink-0">${item.featured}</span>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2 mb-1">
              <h3 class="text-[15px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors truncate">${item.title}</h3>
              <span class="text-[11px] px-2 py-0.5 rounded-full border shrink-0 ${CAT_COLORS[item.cat]}">${item.cat}</span>
            </div>
            <p class="text-[13px] leading-[1.65] text-[var(--ink-secondary)] line-clamp-2">${item.desc}</p>
          </div>
          <svg class="row-arrow w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-1 transition-all" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </button>
      `).join('');
    }

    function toggleFeaturedExpand() {
      featuredExpanded = !featuredExpanded;
      document.getElementById('featured-toggle-text').textContent = featuredExpanded ? '收起至前 6 篇核心方法' : '展开全部 10 篇核心方法';
      document.getElementById('featured-toggle-icon').style.transform = featuredExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
      renderFeatured();
    }

    function renderCatPills() {
      const cats = ['全部', ...KB_ORDER_GROUPS];
      document.getElementById('kb-cat-pills').innerHTML = cats.map(c => {
        const count = c === '全部' ? ORDERED_ARTICLES.length : ORDERED_ARTICLES.filter(a => a.cat === c).length;
        const active = selectedCat === c;
        return `
          <button onclick="selectCategory('${c}')" class="shrink-0 px-3 py-1.5 rounded-xl text-[12.5px] font-medium transition-all ${
            active ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-xs' : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)] hover:text-[var(--ink-primary)]'
          }">
            ${c} <span class="font-mono text-[11px] opacity-70 ml-0.5">${count}</span>
          </button>
        `;
      }).join('');
    }

    function selectCategory(cat) { selectedCat = cat; renderCatPills(); renderKB(); }
    function toggleRecFilter() {
      onlyRec = !onlyRec;
      document.getElementById('btn-filter-rec').className = onlyRec
        ? 'px-3 py-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[12.5px] font-semibold text-[var(--brand-primary)] transition-colors'
        : 'px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[12.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors';
      renderKB();
    }
    function toggleFavFilter() {
      onlyFav = !onlyFav;
      document.getElementById('btn-filter-fav').className = onlyFav
        ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[12.5px] font-semibold text-[var(--brand-primary)] transition-colors'
        : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[12.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors';
      renderKB();
    }
    function setKBViewMode(mode) {
      kbViewMode = mode;
      document.getElementById('btn-mode-grid').className = mode === 'grid' ? 'p-1.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-xs' : 'p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)]';
      document.getElementById('btn-mode-list').className = mode === 'list' ? 'p-1.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-xs' : 'p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)]';
      renderKB();
    }

    function renderKB() {
      const q = (document.getElementById('kb-search').value || '').trim().toLowerCase();
      const filtered = ORDERED_ARTICLES.filter(a => {
        if (selectedCat !== '全部' && a.cat !== selectedCat) return false;
        if (onlyRec && !a.rec) return false;
        if (onlyFav && !bookmarks.has(a.id)) return false;
        if (q && !a.title.toLowerCase().includes(q) && !a.desc.toLowerCase().includes(q) && !a.cat.toLowerCase().includes(q)) return false;
        return true;
      });

      const container = document.getElementById('kb-container');
      if (!filtered.length) {
        container.className = '';
        container.innerHTML = `<div class="py-16 text-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/40"><p class="text-[14.5px] text-[var(--ink-muted)]">没有找到匹配的文档，试试清空筛选条件</p></div>`;
        return;
      }

      if (kbViewMode === 'grid') {
        container.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4';
        container.innerHTML = filtered.map(a => {
          const isFav = bookmarks.has(a.id);
          return `
            <article class="ed-card rounded-2xl p-5 flex flex-col justify-between group relative">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[11px] font-medium px-2 py-0.5 rounded-full border ${CAT_COLORS[a.cat]}">${a.cat}</span>
                    ${a.rec ? `<span class="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)]"><span class="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]"></span>推荐</span>` : ''}
                  </div>
                  <button onclick="event.stopPropagation(); toggleBookmarkById('${a.id}')" class="p-1.5 rounded-lg hover:bg-[var(--bg-soft)] transition-colors ${isFav ? 'text-[var(--brand-primary)]' : 'text-[var(--ink-muted)]'}" aria-label="收藏">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                  </button>
                </div>
                <button onclick="openDoc('${a.id}')" class="text-left w-full">
                  <h3 class="text-[15.5px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] transition-colors leading-snug mb-2">${a.title}</h3>
                  <p class="text-[13px] leading-[1.68] text-[var(--ink-secondary)] line-clamp-2">${a.desc}</p>
                </button>
              </div>
            </article>
          `;
        }).join('');
      } else {
        container.className = 'rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] divide-y divide-[var(--border-hairline)] overflow-hidden';
        container.innerHTML = filtered.map(a => {
          const isFav = bookmarks.has(a.id);
          return `
            <div class="flex items-center justify-between gap-4 px-4 py-3 hover:bg-[var(--bg-soft)]/60 transition-colors">
              <button onclick="openDoc('${a.id}')" class="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-left group">
                <span class="text-[11px] font-medium px-2 py-0.5 rounded-full border w-fit shrink-0 ${CAT_COLORS[a.cat]}">${a.cat}</span>
                <span class="text-[14px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] truncate">${a.title}</span>
                ${a.rec ? `<span class="text-[10.5px] font-semibold text-[var(--brand-primary)] shrink-0">• 推荐</span>` : ''}
                <span class="hidden lg:inline text-[12.5px] text-[var(--ink-muted)] truncate flex-1">${a.desc}</span>
              </button>
              <button onclick="toggleBookmarkById('${a.id}')" class="p-1.5 rounded-lg hover:bg-[var(--bg-soft)] shrink-0 ${isFav ? 'text-[var(--brand-primary)]' : 'text-[var(--ink-muted)]'}" aria-label="收藏">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              </button>
            </div>
          `;
        }).join('');
      }
    }

    function renderTimeline(filter) {
      const list = document.getElementById('timeline-list');
      if (!list) return;
      const items = filter === 'all' ? TIMELINE_DATA : TIMELINE_DATA.filter(t => t.group === filter);
      list.innerHTML = items.map(t => `
        <button onclick="scrollToHeading('${t.target}')" class="w-full text-left flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--bg-soft)] transition-colors group">
          <span class="font-mono text-[11.5px] font-semibold text-[var(--brand-primary)] bg-[var(--brand-soft)] px-2 py-0.5 rounded shrink-0 mt-0.5">${t.date}</span>
          <div class="min-w-0">
            <div class="text-[13px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] truncate">${t.title}</div>
            <div class="text-[12px] text-[var(--ink-muted)] truncate">${t.desc}</div>
          </div>
        </button>
      `).join('');
    }

    function filterTimeline(filter) {
      document.querySelectorAll('.tl-pill').forEach(btn => {
        const isMatch = btn.getAttribute('onclick').includes(`'${filter}'`);
        btn.className = isMatch
          ? 'tl-pill active px-2.5 py-1 rounded-lg text-[12px] font-medium bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
          : 'tl-pill px-2.5 py-1 rounded-lg text-[12px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]';
      });
      renderTimeline(filter);
    }

    function updateReliabilitySim() {
      const pEl = document.getElementById('sim-p');
      const nEl = document.getElementById('sim-n');
      if (!pEl || !nEl) return;
      const p = Number(pEl.value) / 1000;
      const n = Number(nEl.value);
      const total = Math.pow(p, n) * 100;
      const pPct = (p * 100).toFixed(1);
      const totalStr = total < 0.01 ? '< 0.01%' : total.toFixed(total >= 10 ? 1 : 2) + '%';

      document.getElementById('sim-p-val').textContent = pPct + '%';
      document.getElementById('sim-n-val').textContent = n + ' 步';
      document.getElementById('sim-formula').textContent = `${pPct}%^${n} = ${totalStr}`;

      const resEl = document.getElementById('sim-result');
      const barEl = document.getElementById('sim-bar');
      resEl.textContent = totalStr;
      barEl.style.width = Math.max(1.5, Math.min(100, total)) + '%';

      if (total >= 60) {
        resEl.className = 'font-mono text-[18px] font-bold text-emerald-600 dark:text-emerald-400';
        barEl.className = 'h-full rounded-full bg-emerald-500 transition-all duration-150';
      } else if (total >= 20) {
        resEl.className = 'font-mono text-[18px] font-bold text-amber-600 dark:text-amber-400';
        barEl.className = 'h-full rounded-full bg-amber-500 transition-all duration-150';
      } else {
        resEl.className = 'font-mono text-[18px] font-bold text-rose-600 dark:text-rose-400';
        barEl.className = 'h-full rounded-full bg-rose-500 transition-all duration-150';
      }
    }

    function renderP5Checklist() {
      const box = document.getElementById('p5-checklist');
      if (!box) return;
      const done = P5_CHECKLIST_ITEMS.filter((_, i) => p5Checks[i]).length;
      box.innerHTML = `
        <div class="text-[13px] font-mono font-semibold text-[var(--brand-primary)] mb-2">已完成 ${done} / ${P5_CHECKLIST_ITEMS.length} 项（本地自动保存）</div>
        ${P5_CHECKLIST_ITEMS.map((txt, i) => `
          <label class="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--bg-soft)]/70 border border-[var(--border-hairline)] cursor-pointer hover:border-[var(--brand-soft-border)] transition-colors">
            <input type="checkbox" ${p5Checks[i] ? 'checked' : ''} onchange="toggleP5Check(${i}, this.checked)" class="mt-1 accent-amber-600 w-4 h-4 shrink-0" />
            <span class="text-[13.5px] leading-relaxed ${p5Checks[i] ? 'line-through opacity-60' : 'text-[var(--ink-primary)]'}">${txt}</span>
          </label>
        `).join('')}
      `;
    }

    function toggleP5Check(idx, val) {
      p5Checks[idx] = val;
      localStorage.setItem('agent-lab-p5checks', JSON.stringify(p5Checks));
      renderP5Checklist();
    }

    function toggleBookmarkById(id) {
      const art = ARTICLES.find(a => a.id === id);
      const label = art ? art.title : id;
      if (bookmarks.has(id)) {
        bookmarks.delete(id); showToast('已移出收藏夹');
        if (window.AgentStats) window.AgentStats.track('bookmark_remove', label);
      } else {
        bookmarks.add(id); showToast('已加入收藏夹');
        if (window.AgentStats) window.AgentStats.track('bookmark_add', label);
      }
      localStorage.setItem('agent-lab-favs', JSON.stringify([...bookmarks]));
      updateBookmarkBadges();
      renderKB();
      renderBookmarksList();
    }

    function toggleCurrentDocBookmark() { toggleBookmarkById(currentDocId); }

    function updateBookmarkBadges() {
      const count = bookmarks.size;
      const badge = document.getElementById('header-fav-badge');
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
      document.getElementById('kb-fav-count').textContent = count;

      const docFavBtn = document.getElementById('btn-doc-bookmark');
      const docFavLabel = document.getElementById('doc-bookmark-label');
      if (bookmarks.has(currentDocId)) {
        docFavBtn.classList.add('border-[var(--brand-primary)]', 'text-[var(--brand-primary)]', 'bg-[var(--brand-soft)]');
        docFavLabel.textContent = '已收藏';
      } else {
        docFavBtn.classList.remove('border-[var(--brand-primary)]', 'text-[var(--brand-primary)]', 'bg-[var(--brand-soft)]');
        docFavLabel.textContent = '收藏本页';
      }
    }

    function renderBookmarksList() {
      const list = document.getElementById('bookmarks-list');
      const items = ORDERED_ARTICLES.filter(a => bookmarks.has(a.id));
      if (!items.length) {
        list.innerHTML = `<div class="py-16 text-center text-[13.5px] text-[var(--ink-muted)]">还没有收藏任何文档</div>`;
        return;
      }
      list.innerHTML = items.map(a => `
        <div class="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-start justify-between gap-2">
          <button onclick="closeBookmarksDrawer(); openDoc('${a.id}')" class="text-left flex-1 min-w-0 group">
            <div class="text-[11px] font-mono text-[var(--brand-primary)] mb-0.5">${a.cat}</div>
            <div class="text-[13.5px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] truncate">${a.title}</div>
          </button>
          <button onclick="toggleBookmarkById('${a.id}')" class="p-1 text-[var(--ink-muted)] hover:text-rose-500" title="移除">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
      `).join('');
    }

    function openBookmarksDrawer() { renderBookmarksList(); document.getElementById('bookmarks-drawer').classList.add('open'); }
    function closeBookmarksDrawer() { document.getElementById('bookmarks-drawer').classList.remove('open'); }
    function openMobileMenu() { renderDocSidebar(currentDocId); document.getElementById('mobile-menu').classList.add('open'); }
    function closeMobileMenu() { document.getElementById('mobile-menu').classList.remove('open'); }
    function openMobileToc() { document.getElementById('mobile-toc').classList.add('open'); }
    function closeMobileToc() { document.getElementById('mobile-toc').classList.remove('open'); }

    function openCmdPalette() {
      document.getElementById('cmd-modal').classList.add('open');
      const input = document.getElementById('cmd-input');
      input.value = '';
      cmdSelectedIndex = 0;
      renderCmdResults();
      setTimeout(() => input.focus(), 40);
    }
    function closeCmdPalette() { document.getElementById('cmd-modal').classList.remove('open'); }

    function getCmdItems() {
      const q = (document.getElementById('cmd-input').value || '').trim().toLowerCase();
      const quickActions = [
        { type: 'action', title: '进入深度专题 · RSI 递归自我改进等', sub: '独立专题导览页', run: () => switchView('topics') },
        { type: 'action', title: '打开：前沿进展 (2025–2026)', sub: '28 节点交互时间轴 + 复合可靠性模拟器', run: () => openDoc('p40') },
        { type: 'action', title: '进入社区 · 学习论坛', sub: '独立圈子页：#提问 #打卡 #碎碎念 #许愿 与微信群', run: () => switchView('community') },
        { type: 'action', title: '返回首页知识库全景', sub: '浏览全部 53 篇系统文档', run: () => switchView('home') },
        { type: 'action', title: '切换浅色 / 深色外观模式', sub: '即时切换全局主题', run: () => toggleTheme() }
      ];
      const matchedActions = q ? quickActions.filter(a => a.title.toLowerCase().includes(q)) : quickActions;

      const matchedDocs = [];
      for (const a of ORDERED_ARTICLES) {
        if (!q) {
          if (a.rec) matchedDocs.push({ type: 'doc', title: a.title, sub: `${a.cat} · ${a.desc}`, run: () => openDoc(a.id) });
          continue;
        }
        const inMeta = a.title.toLowerCase().includes(q) || a.cat.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q) || a.id === q;
        let snippet = '';
        const html = loadedPages[a.id];
        if (html) {
          const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
          const pos = plain.toLowerCase().indexOf(q);
          if (pos >= 0) {
            const start = Math.max(0, pos - 20);
            snippet = (start > 0 ? '…' : '') + plain.slice(start, pos + q.length + 48) + '…';
          }
        }
        if (inMeta || snippet) {
          matchedDocs.push({ type: 'doc', title: a.title, sub: snippet || `${a.cat} · ${a.desc}`, run: () => openDoc(a.id) });
        }
      }
      return [...matchedActions, ...matchedDocs.slice(0, 12)];
    }

    function renderCmdResults() {
      const q = (document.getElementById('cmd-input').value || '').trim();
      const items = getCmdItems();
      if (cmdSelectedIndex >= items.length) cmdSelectedIndex = 0;
      const wrap = document.getElementById('cmd-results');
      if (!items.length) {
        wrap.innerHTML = `<div class="py-10 text-center text-[13.5px] text-[var(--ink-muted)]">没有匹配的文档或命令</div>`;
        return;
      }
      const hi = (txt) => {
        const safe = escapeHtml(txt);
        if (!q) return safe;
        const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return safe.replace(re, '<span class="cmd-hl">$1</span>');
      };
      wrap.innerHTML = items.map((item, idx) => `
        <button onclick="executeCmdItem(${idx})" class="w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
          idx === cmdSelectedIndex ? 'bg-[var(--brand-soft)] text-[var(--brand-primary)]' : 'hover:bg-[var(--bg-soft)] text-[var(--ink-primary)]'
        }">
          <div class="min-w-0">
            <div class="text-[13.5px] font-medium truncate">${hi(item.title)}</div>
            <div class="text-[11.5px] text-[var(--ink-muted)] truncate">${hi(item.sub)}</div>
          </div>
          <span class="font-mono text-[10.5px] uppercase px-1.5 py-0.5 rounded bg-[var(--bg-soft)] text-[var(--ink-muted)] shrink-0">${item.type === 'action' ? 'CMD' : 'DOC'}</span>
        </button>
      `).join('');
    }

    function executeCmdItem(idx) {
      const items = getCmdItems();
      if (items[idx]) { closeCmdPalette(); items[idx].run(); }
    }

    function adjustFontSize(delta) {
      proseFontLevel = Math.max(-2, Math.min(3, proseFontLevel + delta));
      localStorage.setItem('agent-lab-flevel', String(proseFontLevel));
      applyFontSize();
    }
    function applyFontSize() {
      const sizes = ['0.9rem', '0.95rem', '1.015rem', '1.08rem', '1.15rem', '1.22rem'];
      document.documentElement.style.setProperty('--prose-size', sizes[proseFontLevel + 2] || '1.015rem');
    }

    function toggleFocusMode() {
      focusMode = !focusMode;
      document.getElementById('doc-shell').classList.toggle('focus-mode', focusMode);
      document.getElementById('focus-mode-label').textContent = focusMode ? '退出专注' : '专注模式';
      showToast(focusMode ? '已进入专注阅读模式' : '已恢复三栏阅读视图');
    }

    function toggleTheme() {
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('agent-lab-theme', isDark ? 'dark' : 'light');
      showToast(isDark ? '已切换至深色模式' : '已切换至浅色模式');
    }

    let toastTimer;
    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.remove('opacity-0', 'translate-y-2');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('opacity-0', 'translate-y-2'), 2400);
    }

    function copyToClipboard(text, btn) {
      const onSuccess = () => {
        if (btn) { btn.textContent = '已复制 ✓'; setTimeout(() => btn.textContent = '复制', 1400); }
        showToast('代码已复制到剪贴板');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(() => fallbackCopy(text, onSuccess));
      } else {
        fallbackCopy(text, onSuccess);
      }
    }

    function fallbackCopy(text, onSuccess) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); onSuccess(); }
      catch (e) { showToast('复制失败'); }
      document.body.removeChild(ta);
    }

    function cleanText(el) {
  return (el?.textContent || '').replace(/[\u200B\u200C\u200D\uFEFF]/g, '').replace(/\s*#\s*$/, '').trim();
}

function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    }

    function updateReadingProgress() {
      if (currentView !== 'doc') return;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0;
      document.getElementById('reading-progress-bar').style.width = pct + '%';
      document.getElementById('toc-progress-bar').style.width = pct + '%';
      document.getElementById('toc-percent').textContent = pct + '%';
    }


    // ========================================================================
    // 6. STANDALONE COMMUNITY FORUM LOGIC (LocalStorage Persistent + Filter)
    // ========================================================================
    const DEFAULT_FORUM_POSTS = [
      {
        id: 'seed-1',
        pinned: true,
        nick: '实验室站主',
        time: '置顶引导',
        content: '#打卡 欢迎来到 Agent 工程与评测实验室学习圈子！\n这里像朋友圈一样随手写即可：读完「什么是 Agent Harness」或跑通 130 行最小 Harness 后，欢迎发一条 #打卡 记录进度，卡住了直接带上下文发 #提问。'
      },
      {
        id: 'seed-2',
        pinned: true,
        nick: '提问示例',
        time: '模板参考',
        content: '#提问\n【我在哪】从零构建一个最小 Harness · 第四步审批闸口\n【我想做什么】给 bash 工具加白名单，只读命令自动放行\n【发生了什么】管道命令如 ls | grep 仍被拦截\n【我试过什么】按首词切分可以放行，但担心分号注入，想请教生产里怎么写最稳？'
      },
      {
        id: 'seed-3',
        pinned: true,
        nick: '许愿示例',
        time: '模板参考',
        content: '#许愿 希望案例拆解区后续补充一篇「把 Agent 评测集接入 GitHub Actions 做 PR 回归门禁」的完整实战拆解，包括 LLM-as-judge 成本怎么压下来。'
      }
    ];

    let activeForumTag = 'all';
    let forumPosts = (() => {
      try {
        const saved = JSON.parse(localStorage.getItem('agent-lab-forum-posts') || 'null');
        if (Array.isArray(saved) && saved.length) return saved;
      } catch (e) {}
      return DEFAULT_FORUM_POSTS;
    })();

    function saveForumPosts() {
      try { localStorage.setItem('agent-lab-forum-posts', JSON.stringify(forumPosts)); } catch (e) {}
    }

    function selectForumTag(tag) {
      if (window.__forumSwitch) window.__forumSwitch(tag);
    }

    function insertForumTag(tag) {
      if (window.__forumInsert) window.__forumInsert(tag);
    }

    function fillQuestionTemplate() {
      if (window.__forumFillTemplate) window.__forumFillTemplate();
    }

    function submitForumPost() {
      const ta = document.getElementById('comm-input');
      const nickEl = document.getElementById('comm-nick');
      if (!ta) return;
      const content = ta.value.trim();
      if (!content) {
        showToast('先随手写点什么再发布吧');
        ta.focus();
        return;
      }
      const nick = (nickEl && nickEl.value.trim()) || '匿名同学';
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const timeStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      const newPost = { id: 'post-' + Date.now(), pinned: false, nick, time: timeStr, content };
      forumPosts = [newPost, ...forumPosts];
      saveForumPosts();
      ta.value = '';
      if (activeForumTag !== 'all' && !content.includes('#' + activeForumTag)) {
        selectForumTag('all');
      } else {
        renderForumFeed();
      }
      showToast('已发布到本地圈子');
    }

    function deleteForumPost(postId) {
      forumPosts = forumPosts.filter(p => p.id !== postId);
      saveForumPosts();
      renderForumFeed();
      showToast('已删除该条动态');
    }

    function formatForumContent(raw) {
      let safe = escapeHtml(raw);
      safe = safe.replace(/(#(?:提问|打卡|碎碎念|许愿))/g, '<span class="comm-inline-tag">$1</span>');
      return safe.replace(/\n/g, '<br/>');
    }

    function renderForumFeed() {
      const list = document.getElementById('comm-feed-list');
      if (!list) return;

      const tags = ['all', '提问', '打卡', '碎碎念', '许愿'];
      tags.forEach(t => {
        const el = document.getElementById('fcnt-' + t);
        if (!el) return;
        const cnt = t === 'all' ? forumPosts.length : forumPosts.filter(p => p.content.includes('#' + t)).length;
        el.textContent = cnt > 0 ? cnt : '';
      });

      const visible = activeForumTag === 'all'
        ? forumPosts
        : forumPosts.filter(p => p.content.includes('#' + activeForumTag));

      if (!visible.length) {
        list.innerHTML = `
          <div class="py-12 text-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/40 text-[14px] text-[var(--ink-muted)]">
            还没有带「#${escapeHtml(activeForumTag)}」话题的发言，来发第一条？
          </div>`;
        return;
      }

      list.innerHTML = visible.map(p => `
        <article class="comm-card comm-post-card p-5">
          <div class="flex items-center justify-between gap-3 mb-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-full bg-[var(--brand-soft)] border border-[var(--brand-soft-border)] text-[var(--brand-primary)] font-mono text-[12px] font-bold flex items-center justify-center shrink-0">
                ${escapeHtml(p.nick.slice(0, 1))}
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-[14px] font-semibold text-[var(--ink-primary)] truncate">${escapeHtml(p.nick)}</span>
                  ${p.pinned ? '<span class="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-soft)] text-[var(--ink-muted)]">示例</span>' : '<span class="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">本地动态</span>'}
                </div>
                <div class="text-[11.5px] font-mono text-[var(--ink-muted)]">${escapeHtml(p.time)}</div>
              </div>
            </div>
            ${!p.pinned ? `<button onclick="deleteForumPost('${p.id}')" class="text-[12px] text-[var(--ink-muted)] hover:text-rose-500 px-2 py-1 rounded-lg hover:bg-[var(--bg-soft)] transition-colors">删除</button>` : ''}
          </div>
          <div class="text-[14px] leading-[1.8] text-[var(--ink-secondary)]">${formatForumContent(p.content)}</div>
        </article>
      `).join('');
    }

    
    function initGlobal() {
      const savedTheme = localStorage.getItem('agent-lab-theme');
      if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
      }
      proseFontLevel = Number(localStorage.getItem('agent-lab-flevel') || '0');
      try { bookmarks = new Set(JSON.parse(localStorage.getItem('agent-lab-favs') || '["p36","p40"]')); } catch (e) {}
      try { p5Checks = JSON.parse(localStorage.getItem('agent-lab-p5checks') || '{}'); } catch (e) {}
      applyFontSize();

      window.addEventListener('scroll', updateReadingProgress, { passive: true });

      document.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          const cm = document.getElementById('cmd-modal');
          if (cm) cm.classList.contains('open') ? closeCmdPalette() : openCmdPalette();
        }
        if (e.key === 'Escape') { closeNavDropdowns(); closeCmdPalette(); closeBookmarksDrawer(); closeMobileMenu(); closeMobileToc(); }
        const cm2 = document.getElementById('cmd-modal');
        if (cm2 && cm2.classList.contains('open')) {
          if (e.key === 'ArrowDown') { e.preventDefault(); cmdSelectedIndex++; renderCmdResults(); }
          if (e.key === 'ArrowUp') { e.preventDefault(); cmdSelectedIndex = Math.max(0, cmdSelectedIndex - 1); renderCmdResults(); }
          if (e.key === 'Enter') { e.preventDefault(); executeCmdItem(cmdSelectedIndex); }
        }
      });

      initNavDropdowns();
    }

    function initHome() {
      selectHarnessNode(0);
      renderFeatured();
      renderCatPills();
      renderKB();
      updateBookmarkBadges();
    }

    
    function closeNavDropdowns() {
      const active = document.activeElement;
      if (active && active.closest && active.closest('.nav-dropdown-wrap')) {
        active.blur();
      }
      document.querySelectorAll('.nav-dropdown-wrap').forEach(wrap => {
        wrap.classList.add('nav-dropdown-closed');
        setTimeout(() => {
          if (!wrap.matches(':hover')) {
            wrap.classList.remove('nav-dropdown-closed');
          }
        }, 180);
      });
    }

    function initNavDropdowns() {
      document.querySelectorAll('.nav-dropdown-wrap').forEach(wrap => {
        const trigger = wrap.querySelector(':scope > button');
        const panel = wrap.querySelector('.nav-dropdown-panel');
        if (panel) {
          panel.addEventListener('click', e => {
            if (e.target.closest('button, a')) {
              closeNavDropdowns();
            }
          });
        }
        wrap.addEventListener('mouseleave', () => {
          wrap.classList.remove('nav-dropdown-closed');
          if (document.activeElement && wrap.contains(document.activeElement)) {
            document.activeElement.blur();
          }
        });
        if (trigger) {
          trigger.addEventListener('mouseenter', () => {
            wrap.classList.remove('nav-dropdown-closed');
          });
          trigger.addEventListener('click', () => {
            wrap.classList.remove('nav-dropdown-closed');
          });
        }
      });

      document.addEventListener('click', e => {
        if (!e.target.closest('.nav-dropdown-wrap')) {
          closeNavDropdowns();
        }
      });
    }



    // ========================================================================
    // 7. UNIVERSAL + PAGE-SPECIFIC INTERACTIVE WIDGET ENGINE (v4)
    // ========================================================================

    // 7.1 — 15 Case Studies Unified Editorial Spec Profiles (p6–p20)
    const CASE_PROFILES = {
      p7:  { tag: "CLI 原语派标杆", runtime: "本地终端 · 单二进制", loop: "极简自由 Agent Loop", edge: "Unix 极简工具集 + TodoWrite + CLAUDE.md + 四级权限/Hooks", autonomy: 3 },
      p10: { tag: "IDE 深度融合派", runtime: "本地 IDE + 云端索引", loop: "编辑器状态驱动双模", edge: "Merkle 树语义索引 + 专用 Apply 模型 + Tab/Agent 分工", autonomy: 3 },
      p16: { tag: "学术 ACI 典范", runtime: "Docker 隔离容器", loop: "受控 Bash + ACI 循环", edge: "专为 LLM 设计的 Agent-Computer Interface（分页查看+语法校验）", autonomy: 4 },
      p11: { tag: "开源全功能平台", runtime: "宿主进程 + Docker 沙箱", loop: "事件流驱动状态机", edge: "Append-only Event Stream + CodeAct 统一动作 + Microagent", autonomy: 4 },
      p6:  { tag: "轻量结对编程标杆", runtime: "本地 Python CLI + Git", loop: "人选文件 + 编辑验证环", edge: "Tree-sitter Repo Map + 弹性 Diff 格式 + Lint/Test/Git 自动提交", autonomy: 2 },
      p8:  { tag: "全自主云端工程师", runtime: "每任务独立云端 VM", loop: "长程多工具 + Fusion 分工", edge: "Shell/浏览器/IDE 完整沙箱 + Lead/Sidekick 大小模型分工", autonomy: 5 },
      p19: { tag: "云端异步任务闭环", runtime: "云端隔离沙箱", loop: "Harness 严格责任闭环", edge: "清晰划定 LLM 决策与 Harness 执行边界的 15 步闭环", autonomy: 4 },
      p14: { tag: "状态图框架派", runtime: "Python / JS 代码运行时", loop: "显式有向状态图 (Graph)", edge: "Checkpointer 持久化 + 断点人审 + 确定性边与条件边混排", autonomy: 3 },
      p12: { tag: "全插件化开源骨架", runtime: "Cordis 插件容器", loop: "Loop 本身即插件", edge: "Everything is a Plugin：模型、工具、沙箱、循环均可热插拔", autonomy: 3 },
      p9:  { tag: "模型-骨架联合训练", runtime: "本地二进制 + 云端推理", loop: "Co-design 持久事件流", edge: "与 Muse Spark 联合训练 + 隔离 Git Worktree 持久子代理", autonomy: 4 },
      p15: { tag: "托管低代码平台派", runtime: "云端托管 SaaS 平台", loop: "单 Agent / Workflow / 多 Agent", edge: "把记忆、工具、知识库、渠道发布全部产品化为可视化开关", autonomy: 2 },
      p20: { tag: "通用云端自主 Agent", runtime: "每任务专属云端 VM", loop: "Cascade 按需加载循环", edge: "KV-Cache 稳定前缀 + todo.md 复诵 + 文件系统外置上下文", autonomy: 5 },
      p13: { tag: "自托管中间件派", runtime: "Docker / K8s 自托管", loop: "Chatflow / Workflow 双画布", edge: "开源自托管 + 内置 RAG 管线 + 统一模型与插件网关", autonomy: 2 },
      p17: { tag: "四级自主性阶梯", runtime: "桌面客户端 + 内置终端/浏览器", loop: "对话/Plan/Goal/Swarm 四档", edge: "按任务复杂度平滑升档自主权 + 浏览器验证闭环", autonomy: 4 },
      p18: { tag: "组织内嵌研发派", runtime: "飞书协作生态 + 云端沙箱", loop: "协作上下文驱动闭环", edge: "直接吞吐群聊/文档/需求单作为上下文 + 企业级分级授权", autonomy: 3 }
    };

    // 7.2 — Universal C8: Auto-Collapse References (>= 6 items) + Instant Search
    function enhanceReferencesAccordion(container) {
      const refH2 = Array.from(container.querySelectorAll('h2')).find(h => h.textContent.trim().startsWith('参考资料'));
      if (!refH2) return;
      const ul = refH2.nextElementSibling;
      if (!ul || ul.tagName !== 'UL') return;
      const items = ul.querySelectorAll(':scope > li');
      if (items.length < 6) return;

      const details = document.createElement('details');
      details.className = 'refs-accordion';
      details.innerHTML = `
        <summary>
          <div class="flex items-center gap-2.5 flex-wrap">
            <span class="font-mono text-[11.5px] px-2 py-0.5 rounded-md bg-[var(--brand-soft)] text-[var(--brand-primary)] font-semibold">${items.length} 篇核实文献</span>
            <span class="text-[14px] font-semibold text-[var(--ink-primary)]">点击展开查看本页全部参考资料与一手出处</span>
          </div>
          <svg class="w-4 h-4 text-[var(--ink-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
        </summary>
        <div class="refs-accordion-body">
          <input type="search" class="iw-input ref-search-input" placeholder="在 ${items.length} 条参考资料中筛选关键词、机构或 arXiv 编号…" />
        </div>
      `;
      const body = details.querySelector('.refs-accordion-body');
      ul.parentNode.insertBefore(details, ul);
      body.appendChild(ul);

      const input = details.querySelector('.ref-search-input');
      input.oninput = () => {
        const q = input.value.trim().toLowerCase();
        items.forEach(li => {
          li.style.display = (!q || li.textContent.toLowerCase().includes(q)) ? '' : 'none';
        });
      };
    }

    // 7.3 — Universal C5-Auto: Instant Search Bar for Long Tables (>= 7 rows)
    function enhanceLongTables(container, docId) {
      if (docId === 'p3') return; // p3 has its own dedicated 44-JD interactive database bar
      container.querySelectorAll('.ed-table-wrap').forEach(wrap => {
        if (wrap.dataset.enhancedTable) return;
        const tbl = wrap.querySelector('table');
        if (!tbl) return;
        const rows = Array.from(tbl.querySelectorAll('tbody tr'));
        if (rows.length < 7) return;
        wrap.dataset.enhancedTable = '1';

        const bar = document.createElement('div');
        bar.className = 'tbl-filter-bar';
        bar.innerHTML = `
          <input type="search" class="tbl-filter-input" placeholder="筛选本表（共 ${rows.length} 行）…" />
          <span class="font-mono text-[11.5px] text-[var(--ink-muted)] tbl-filter-stat">显示 ${rows.length} / ${rows.length} 行</span>
        `;
        wrap.insertBefore(bar, tbl);
        const inp = bar.querySelector('input');
        const stat = bar.querySelector('.tbl-filter-stat');
        inp.oninput = () => {
          const q = inp.value.trim().toLowerCase();
          let vis = 0;
          rows.forEach(r => {
            const ok = !q || r.textContent.toLowerCase().includes(q);
            r.style.display = ok ? '' : 'none';
            if (ok) vis++;
          });
          stat.textContent = `显示 ${vis} / ${rows.length} 行`;
        };
      });
    }

    // 7.4 — Mount All Page-Specific Interactive Modules
    function mountP40FrontierWidgets(container) {
  const firstH2 = container.querySelector('h2');
  const asciiTimeline = Array.from(container.querySelectorAll('div[class*="language-"]')).find((el) =>
    (el.textContent || '').includes('2025.02') && (el.textContent || '').includes('2026.12')
  );

  const tlCard = document.createElement('div');
  tlCard.className = 'iw-card';
  tlCard.innerHTML = `
    <div class="iw-head">
      <div>
        <div class="iw-eyebrow">EVOLUTION TIMELINE · 2025.02 – 2026.12</div>
        <div class="iw-title">Agent Harness 两年关键演进脉络</div>
      </div>
      <div class="iw-pills" id="vp-tl-filters">
        <button type="button" class="iw-pill active" data-tl="all">全部 28 节点</button>
        <button type="button" class="iw-pill" data-tl="2025">2025 奠基与反思</button>
        <button type="button" class="iw-pill" data-tl="2026-arch">2026 架构与工业化</button>
        <button type="button" class="iw-pill" data-tl="eval">评测与安全</button>
      </div>
    </div>
    <div class="iw-body">
      <div id="vp-tl-list" class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto"></div>
    </div>
  `;

  if (asciiTimeline && asciiTimeline.parentNode) {
    const swapTarget = asciiTimeline.closest('.iw-swap-src') || asciiTimeline;
      swapTarget.parentNode.replaceChild(tlCard, swapTarget);
  } else if (firstH2 && firstH2.parentNode) {
    firstH2.parentNode.insertBefore(tlCard, firstH2);
  }

  const renderTl = (filter) => {
    const list = tlCard.querySelector('#vp-tl-list');
    if (!list) return;
    const rows = filter === 'all' ? TIMELINE_DATA : TIMELINE_DATA.filter((x) => x.group === filter);
    list.innerHTML = rows.map((item) => `
      <a href="#${encodeURIComponent(item.target)}" class="iw-subcard selectable block text-left" style="text-decoration:none;padding:10px 12px;">
        <div class="flex items-center justify-between gap-2 mb-0.5">
          <span class="font-semibold text-[13px] text-[var(--ink-primary)]">${escapeHtml(item.title)}</span>
          <span class="font-mono text-[11px] font-semibold text-[var(--brand-primary)] shrink-0">${escapeHtml(item.date)}</span>
        </div>
        <div class="text-[12px] text-[var(--ink-secondary)]">${escapeHtml(item.desc)}</div>
      </a>
    `).join('');
  };

  tlCard.querySelectorAll('#vp-tl-filters .iw-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      tlCard.querySelectorAll('#vp-tl-filters .iw-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderTl(btn.getAttribute('data-tl') || 'all');
    });
  });
  renderTl('all');

  const illusionP = Array.from(container.querySelectorAll('p')).find((p) =>
    (p.textContent || '').includes('递减回报的错觉')
  );
  const simAnchor = illusionP?.nextElementSibling?.tagName === 'UL' ? illusionP.nextElementSibling : illusionP;
  if (simAnchor && simAnchor.parentNode) {
    const simCard = document.createElement('div');
    simCard.className = 'iw-card';
    simCard.innerHTML = `
      <div class="iw-head">
        <div>
          <div class="iw-eyebrow">INTERACTIVE SIMULATOR</div>
          <div class="iw-title">单步可靠性的复合效应模拟器 (pⁿ)</div>
        </div>
        <span id="vp-sim-formula" class="font-mono text-[13px] font-semibold px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">95.0%^100 = 0.59%</span>
      </div>
      <div class="iw-body space-y-4">
        <div class="iw-grid-2">
          <div>
            <div class="flex justify-between text-[13px] mb-1.5">
              <span class="text-[var(--ink-secondary)] font-medium">单步成功率 (p)</span>
              <span id="vp-sim-p-val" class="font-mono font-semibold text-[var(--brand-primary)]">95.0%</span>
            </div>
            <input id="vp-sim-p" type="range" min="900" max="999" value="950" class="ed-slider" />
            <div class="flex justify-between text-[11px] font-mono text-[var(--ink-muted)] mt-1"><span>90.0%</span><span>99.0%</span><span>99.9%</span></div>
          </div>
          <div>
            <div class="flex justify-between text-[13px] mb-1.5">
              <span class="text-[var(--ink-secondary)] font-medium">连续执行步数 (n)</span>
              <span id="vp-sim-n-val" class="font-mono font-semibold text-[var(--brand-primary)]">100 步</span>
            </div>
            <input id="vp-sim-n" type="range" min="10" max="1000" step="10" value="100" class="ed-slider" />
            <div class="flex justify-between text-[11px] font-mono text-[var(--ink-muted)] mt-1"><span>10</span><span>500</span><span>1000</span></div>
          </div>
        </div>
        <div class="iw-subcard">
          <div class="flex items-center justify-between text-[13px] mb-2">
            <span class="text-[var(--ink-secondary)]">整体任务端到端成功率</span>
            <span id="vp-sim-result" class="font-mono text-[18px] font-bold text-rose-600 dark:text-rose-400">0.59%</span>
          </div>
          <div class="iw-bar-track"><div id="vp-sim-bar" class="iw-bar-fill rose" style="width:2%"></div></div>
          <p class="text-[12.5px] text-[var(--ink-muted)] mt-2 m-0 leading-relaxed">长任务下，Harness 的每一次错误拦截、每一次轨迹清理，都在指数曲线上做功。</p>
        </div>
      </div>
    `;
    simAnchor.parentNode.insertBefore(simCard, simAnchor.nextSibling);

    const updateSim = () => {
      const pEl = simCard.querySelector('#vp-sim-p');
      const nEl = simCard.querySelector('#vp-sim-n');
      if (!pEl || !nEl) return;
      const p = Number(pEl.value) / 1000;
      const n = Number(nEl.value);
      const total = Math.pow(p, n) * 100;
      const pPct = (p * 100).toFixed(1);
      const totalStr = total < 0.01 ? '< 0.01%' : total.toFixed(total >= 10 ? 1 : 2) + '%';
      simCard.querySelector('#vp-sim-p-val').textContent = pPct + '%';
      simCard.querySelector('#vp-sim-n-val').textContent = n + ' 步';
      simCard.querySelector('#vp-sim-formula').textContent = `${pPct}%^${n} = ${totalStr}`;
      const resEl = simCard.querySelector('#vp-sim-result');
      const barEl = simCard.querySelector('#vp-sim-bar');
      resEl.textContent = totalStr;
      barEl.style.width = Math.max(1.5, Math.min(100, total)) + '%';
      if (total >= 60) {
        resEl.className = 'font-mono text-[18px] font-bold text-emerald-600 dark:text-emerald-400';
        barEl.className = 'iw-bar-fill emerald';
      } else if (total >= 20) {
        resEl.className = 'font-mono text-[18px] font-bold text-[var(--brand-primary)]';
        barEl.className = 'iw-bar-fill';
      } else {
        resEl.className = 'font-mono text-[18px] font-bold text-rose-600 dark:text-rose-400';
        barEl.className = 'iw-bar-fill rose';
      }
    };
    simCard.querySelector('#vp-sim-p')?.addEventListener('input', updateSim);
    simCard.querySelector('#vp-sim-n')?.addEventListener('input', updateSim);
    updateSim();
  }
}

function mountP5ChecklistUpgrade(container) {
  const h2 = Array.from(container.querySelectorAll('h2')).find((h) => cleanText(h).includes('投递前自查清单'));
  if (!h2) return;
  let cur = h2.nextElementSibling;
  let ul = null;
  while (cur && cur.tagName !== 'H2') {
    if (cur.tagName === 'UL') { ul = cur; break; }
    cur = cur.nextElementSibling;
  }
  if (!ul) return;
  const items = Array.from(ul.querySelectorAll(':scope > li')).map((li) =>
    (li.textContent || '').replace(/^\[[ xX]?\]\s*/, '').trim()
  ).filter(Boolean);
  if (!items.length) return;

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('agent-lab-p5checks') || '{}'); } catch {}

  const box = document.createElement('div');
  box.className = 'iw-card';
  ul.parentNode?.replaceChild(box, ul);

  const render = () => {
    const done = items.filter((_, i) => saved[i]).length;
    box.innerHTML = `
      <div class="iw-head">
        <div>
          <div class="iw-eyebrow">RESUME SELF-CHECK · 本地自动保存</div>
          <div class="iw-title">投递前 10 项工程证据自查</div>
        </div>
        <span class="font-mono text-[12.5px] font-bold text-[var(--brand-primary)]">已完成 ${done} / ${items.length} 项</span>
      </div>
      <div class="iw-body space-y-2">
        ${items.map((txt, i) => `
          <label class="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] cursor-pointer hover:border-[var(--brand-soft-border)] transition-colors">
            <input type="checkbox" data-p5-idx="${i}" ${saved[i] ? 'checked' : ''} class="mt-1 accent-amber-600 w-4 h-4 shrink-0" />
            <span class="text-[13.5px] leading-relaxed ${saved[i] ? 'line-through opacity-60' : 'text-[var(--ink-primary)]'}">${escapeHtml(txt)}</span>
          </label>
        `).join('')}
      </div>
    `;
    box.querySelectorAll('input[data-p5-idx]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const idx = Number(chk.getAttribute('data-p5-idx'));
        saved[idx] = e.target.checked;
        try { localStorage.setItem('agent-lab-p5checks', JSON.stringify(saved)); } catch {}
        render();
      });
    });
  };
  render();
}

function mountPageWidgets(docId, container) {
      // 15 Case Studies Unified Top Profile Card
      if (CASE_PROFILES[docId]) {
        mountCaseProfileCard(docId, container);
      }

      // Dedicated Interactive Modules (Wave 1 + Wave 2 + Wave 3 Highlights)
      switch (docId) {
        case 'p3':  mountP3JDDatabase(container); break;
        case 'p52': mountP52GlossarySearch(container); break;
        case 'p2':  mountP2InterviewQuiz(container); break;
        case 'p4':  mountP4WordFreqChart(container); break;
        case 'p1':  mountP1SalaryChart(container); break;
        case 'p35': mountP35PathWizard(container); break;
        case 'p50': mountP50FrameworkWizard(container); break;
        case 'p45': mountP45SymptomDiagnoser(container); break;
        case 'p25': mountP25CostSimulator(container); break;
        case 'p23': mountP23ContextSimulator(container); break;
        case 'p27': mountP27PermissionWidgets(container); break;
        case 'p33': mountP33HistoryTimeline(container); break;
        case 'p42': mountP42PaperMapWidgets(container); break;
        case 'p38': mountP38CorePapersWidgets(container); break;
        case 'p36': mountP36BenchmarkChart(container); break;
        case 'p44': mountP44PrinciplesChecklist(container); break;
        case 'p32': mountP32DataFlowStepper(container); break;
        case 'p22': mountP22LoopSimulator(container); break;
        case 'p39': mountP39FaqAccordion(container); break;
        case 'p40': mountP40FrontierWidgets(container); break;
        case 'p5':  mountP5PersonaSwitcher(container); mountP5ChecklistUpgrade(container); break;
      }

      // Universal Upgrades (run last so they respect custom widgets)
      enhanceLongTables(container, docId);
      enhanceReferencesAccordion(container);
    }

    // --- Case Study Unified Header Spec Card (15 pages: p6..p20) ---
    function mountCaseProfileCard(docId, container) {
      const p = CASE_PROFILES[docId];
      if (!p) return;
      const dots = Array.from({ length: 5 }, (_, i) => `<span class="auto-dot ${i < p.autonomy ? 'on' : ''}"></span>`).join('');
      const card = document.createElement('div');
      card.className = 'case-spec-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">CASE STUDY PROFILE · 标杆产品架构档案</div>
            <div class="iw-title">${escapeHtml(p.tag)}</div>
          </div>
          <div class="flex items-center gap-2 text-[12px] font-mono text-[var(--ink-secondary)]">
            <span>自主性</span>
            <span class="auto-dots">${dots}</span>
            <strong class="text-[var(--brand-primary)]">${p.autonomy}/5</strong>
          </div>
        </div>
        <div class="case-spec-grid">
          <div class="case-spec-cell">
            <div class="case-spec-label">运行形态</div>
            <div class="case-spec-val">${escapeHtml(p.runtime)}</div>
          </div>
          <div class="case-spec-cell">
            <div class="case-spec-label">控制流哲学</div>
            <div class="case-spec-val">${escapeHtml(p.loop)}</div>
          </div>
          <div class="case-spec-cell" style="grid-column: span 2;">
            <div class="case-spec-label">核心杀手锏</div>
            <div class="case-spec-val">${escapeHtml(p.edge)}</div>
          </div>
        </div>
      `;
      container.insertBefore(card, container.firstChild);
    }

    // --- p3: 44-JD Interactive Filterable Database ---
    function mountP3JDDatabase(container) {
      const targetH2 = document.getElementById('总览速查表');
      if (!targetH2) return;
      const wraps = Array.from(container.querySelectorAll('.ed-table-wrap'));
      if (wraps.length < 2) return;
      const intlRows = Array.from(wraps[0].querySelectorAll('tbody tr'));
      const cnRows = Array.from(wraps[1].querySelectorAll('tbody tr'));
      const totalCount = intlRows.length + cnRows.length;

      const bar = document.createElement('div');
      bar.className = 'iw-card';
      bar.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">INTERACTIVE JD DATABASE · 44 岗位实时筛查</div>
            <div class="iw-title">按地域、来源可信度、Harness 关键词与在招状态筛选</div>
          </div>
          <span id="p3-stat" class="font-mono text-[12px] font-semibold text-[var(--brand-primary)]">显示 ${totalCount} / ${totalCount} 岗</span>
        </div>
        <div class="iw-body space-y-3">
          <div class="flex flex-wrap gap-2 items-center">
            <input id="p3-q" type="search" class="iw-input" style="max-width:260px;" placeholder="搜公司、岗位、城市（如 腾讯 / FDE / 北京）…" />
            <div class="iw-pills" id="p3-region-pills">
              <button class="iw-pill active" data-reg="all">全部 (${totalCount})</button>
              <button class="iw-pill" data-reg="intl">国外 (${intlRows.length})</button>
              <button class="iw-pill" data-reg="cn">国内 (${cnRows.length})</button>
            </div>
          </div>
          <div class="iw-pills">
            <button id="p3-only-harness" class="iw-pill">仅看含 Harness 岗</button>
            <button id="p3-only-official" class="iw-pill">仅看官方全文</button>
            <button id="p3-hide-closed" class="iw-pill">隐藏已下线岗位</button>
          </div>
        </div>
      `;
      targetH2.parentNode.insertBefore(bar, targetH2.nextSibling);

      let region = 'all', onlyHarness = false, onlyOfficial = false, hideClosed = false;
      const applyP3 = () => {
        const q = (bar.querySelector('#p3-q').value || '').trim().toLowerCase();
        let vis = 0;
        const filterSet = (rows, regName, wrapEl) => {
          let rVis = 0;
          const regMatch = region === 'all' || region === regName;
          rows.forEach(tr => {
            const txt = tr.textContent;
            const low = txt.toLowerCase();
            let ok = regMatch;
            if (ok && q && !low.includes(q)) ok = false;
            if (ok && onlyHarness && !low.includes('harness')) ok = false;
            if (ok && onlyOfficial && !txt.includes('官方全文')) ok = false;
            if (ok && hideClosed && txt.includes('已下线')) ok = false;
            tr.style.display = ok ? '' : 'none';
            if (ok) { rVis++; vis++; }
          });
          wrapEl.style.display = regMatch ? '' : 'none';
          const prevH3 = wrapEl.previousElementSibling;
          if (prevH3 && prevH3.tagName === 'H3') prevH3.style.display = regMatch ? '' : 'none';
        };
        filterSet(intlRows, 'intl', wraps[0]);
        filterSet(cnRows, 'cn', wraps[1]);
        bar.querySelector('#p3-stat').textContent = `显示 ${vis} / ${totalCount} 岗`;
      };

      bar.querySelector('#p3-q').oninput = applyP3;
      bar.querySelectorAll('#p3-region-pills .iw-pill').forEach(btn => {
        btn.onclick = () => {
          region = btn.dataset.reg;
          bar.querySelectorAll('#p3-region-pills .iw-pill').forEach(b => b.classList.toggle('active', b === btn));
          applyP3();
        };
      });
      const toggleFlag = (id, setter) => {
        const el = bar.querySelector(id);
        el.onclick = () => { const nv = setter(); el.classList.toggle('brand-active', nv); applyP3(); };
      };
      toggleFlag('#p3-only-harness', () => { onlyHarness = !onlyHarness; return onlyHarness; });
      toggleFlag('#p3-only-official', () => { onlyOfficial = !onlyOfficial; return onlyOfficial; });
      toggleFlag('#p3-hide-closed', () => { hideClosed = !hideClosed; return hideClosed; });
    }

    // --- p52: Glossary Instant Search & Category Filter ---
    function mountP52GlossarySearch(container) {
      const h2s = Array.from(container.querySelectorAll('h2')).filter(h => !['延伸阅读', '参考资料'].includes(h.textContent.trim()));
      const sections = [];
      h2s.forEach(h2 => {
        const items = [];
        let cur = h2.nextElementSibling;
        while (cur && cur.tagName !== 'H2') {
          items.push(cur);
          cur = cur.nextElementSibling;
        }
        sections.push({ h2, cat: h2.textContent.trim(), items });
      });
      const totalTerms = sections.reduce((s, sec) => s + sec.items.filter(el => el.tagName === 'P' && el.querySelector('strong')).length, 0);

      const box = document.createElement('div');
      box.className = 'iw-card';
      box.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">GLOSSARY EXPLORER · 术语秒搜工具</div>
            <div class="iw-title">输入中文或英文缩写即刻定位（收录 ${totalTerms}+ 核心词条）</div>
          </div>
          <span id="p52-stat" class="font-mono text-[12px] font-semibold text-[var(--brand-primary)]">全部展示</span>
        </div>
        <div class="iw-body space-y-3">
          <input id="p52-q" type="search" class="iw-input" placeholder="搜索术语、英文缩写或概念（例如：ACI、MCP、KV、pass^k、context rot、RAG）…" />
          <div class="iw-pills" id="p52-cats">
            <button class="iw-pill active" data-cat="all">全部分类</button>
            ${sections.map(s => `<button class="iw-pill" data-cat="${escapeHtml(s.cat)}">${escapeHtml(s.cat)}</button>`).join('')}
          </div>
        </div>
      `;
      container.insertBefore(box, container.firstChild);

      let activeCat = 'all';
      const applyFilter = () => {
        const q = (box.querySelector('#p52-q').value || '').trim().toLowerCase();
        let matched = 0;
        sections.forEach(sec => {
          const catOk = activeCat === 'all' || sec.cat === activeCat;
          let secVis = 0;
          sec.items.forEach(el => {
            const ok = catOk && (!q || el.textContent.toLowerCase().includes(q));
            el.style.display = ok ? '' : 'none';
            if (ok) { secVis++; if (el.tagName === 'P') matched++; }
          });
          sec.h2.style.display = (catOk && secVis > 0) ? '' : 'none';
        });
        box.querySelector('#p52-stat').textContent = (q || activeCat !== 'all') ? `命中 ${matched} 条` : `全部展示 (${totalTerms}+)`;
      };

      box.querySelector('#p52-q').oninput = applyFilter;
      box.querySelectorAll('#p52-cats .iw-pill').forEach(btn => {
        btn.onclick = () => {
          activeCat = btn.dataset.cat;
          box.querySelectorAll('#p52-cats .iw-pill').forEach(b => b.classList.toggle('active', b === btn));
          applyFilter();
        };
      });
    }

    // --- p2: Interview Q1–Q10 Interactive Quiz Mode + Persistent Mastery ---
    function mountP2InterviewQuiz(container) {
      const qH2s = Array.from(container.querySelectorAll('h2')).filter(h => /^Q\d+/.test(h.textContent.trim()));
      if (!qH2s.length) return;

      let mastery = {};
      try { mastery = JSON.parse(localStorage.getItem('agent-lab-p2-mastery') || '{}'); } catch (e) {}
      let quizMode = false;

      const banner = document.createElement('div');
      banner.className = 'iw-card';
      banner.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">INTERVIEW PRACTICE MODE · 10 道系统设计题刷题面板</div>
            <div class="iw-title">先看题干与考察点自己构思，再展开对照「好答案骨架」与「踩坑回答」</div>
          </div>
          <button id="p2-mode-btn" class="iw-btn iw-btn-primary">开启刷题自测模式</button>
        </div>
        <div class="iw-body">
          <div class="flex items-center justify-between text-[13px] mb-2">
            <span class="text-[var(--ink-secondary)]">我的掌握进度（自动保存在本地）</span>
            <span id="p2-prog-txt" class="font-mono font-semibold text-[var(--brand-primary)]">0 / ${qH2s.length}</span>
          </div>
          <div class="iw-bar-track"><div id="p2-prog-bar" class="iw-bar-fill emerald" style="width:0%"></div></div>
        </div>
      `;
      container.insertBefore(banner, container.firstChild);

      const answerDrawers = [];
      const updateMasteryUI = () => {
        const done = qH2s.filter((_, i) => mastery[i]).length;
        banner.querySelector('#p2-prog-txt').textContent = `${done} / ${qH2s.length} 已掌握`;
        banner.querySelector('#p2-prog-bar').style.width = Math.round((done / qH2s.length) * 100) + '%';
      };

      qH2s.forEach((h2, idx) => {
        // Add mastery toggle bar right below h2
        const bar = document.createElement('div');
        bar.className = 'q-toolbar';
        const btn = document.createElement('button');
        const refreshBtn = () => {
          btn.className = 'q-master-btn' + (mastery[idx] ? ' done' : '');
          btn.textContent = mastery[idx] ? '✓ 已掌握此题' : '○ 标记为已掌握';
        };
        refreshBtn();
        btn.onclick = () => {
          mastery[idx] = !mastery[idx];
          try { localStorage.setItem('agent-lab-p2-mastery', JSON.stringify(mastery)); } catch (e) {}
          refreshBtn();
          updateMasteryUI();
        };
        bar.appendChild(btn);
        h2.parentNode.insertBefore(bar, h2.nextSibling);

        // Wrap "好答案的骨架" and "常见踩坑回答" sections into toggleable drawers
        let cur = bar.nextElementSibling;
        while (cur && cur.tagName !== 'H2') {
          const next = cur.nextElementSibling;
          if (cur.tagName === 'P' && next && next.tagName === 'UL') {
            const strongTxt = (cur.querySelector('strong') || {}).textContent || '';
            if (strongTxt.includes('好答案') || strongTxt.includes('踩坑')) {
              const det = document.createElement('details');
              det.className = 'quiz-reveal-card';
              det.open = true;
              const isGood = strongTxt.includes('好答案');
              det.innerHTML = `<summary><span>${isGood ? '✅ 好答案的骨架' : '⚠️ 常见踩坑回答'}</span><span class="font-mono text-[11px] text-[var(--ink-muted)]">点击展开 / 收起</span></summary><div class="quiz-reveal-inner"></div>`;
              const inner = det.querySelector('.quiz-reveal-inner');
              cur.parentNode.insertBefore(det, cur);
              cur.remove();
              inner.appendChild(next);
              answerDrawers.push(det);
              cur = det.nextElementSibling;
              continue;
            }
          }
          cur = next;
        }
      });

      const modeBtn = banner.querySelector('#p2-mode-btn');
      modeBtn.onclick = () => {
        quizMode = !quizMode;
        answerDrawers.forEach(d => { d.open = !quizMode; });
        modeBtn.textContent = quizMode ? '退出自测（展开全部答案）' : '开启刷题自测模式';
        modeBtn.className = quizMode ? 'iw-btn' : 'iw-btn iw-btn-primary';
        showToast(quizMode ? '已折叠全部参考答案，开始自测！' : '已展开全部参考答案');
      };

      updateMasteryUI();
    }

    // --- p4: JD Keyword Frequency Dual-Column Visual Bar Chart ---
    function mountP4WordFreqChart(container) {
      const codeWraps = container.querySelectorAll('.ed-code-wrap');
      const targetBlock = Array.from(codeWraps).find(w => w.textContent.includes('国外（17 个 JD）'));
      if (!targetBlock) return;

      const intl = [
        { label: "agents / agentic 工作流", n: 11, max: 17, anchor: "agent-loop-运行时-harness-本体" },
        { label: "evals / 评估框架", n: 10, max: 17, anchor: "评测与可观测-evals-observability" },
        { label: "fine-tuning / post-train", n: 6, max: 17, anchor: "手册覆盖较弱的知识点" },
        { label: "safety / alignment", n: 5, max: 17, anchor: "权限与安全-permissions-safety-guardrails" },
        { label: "RAG / retrieval", n: 4, max: 17, anchor: "上下文工程-context-engineering" },
        { label: "orchestration / 多 agent", n: 4, max: 17, anchor: "多智能体-multi-agent-orchestration" },
        { label: "observability", n: 4, max: 17, anchor: "评测与可观测-evals-observability" },
        { label: "prompt engineering", n: 4, max: 17, anchor: "上下文工程-context-engineering" },
        { label: "context engineering", n: 3, max: 17, anchor: "上下文工程-context-engineering" },
        { label: "tool use", n: 3, max: 17, anchor: "工具调用-function-calling-mcp" }
      ];
      const cn = [
        { label: "Agent 运行时 / Harness", n: 15, max: 27, anchor: "agent-loop-运行时-harness-本体" },
        { label: "工具调用 / 工具编排", n: 13, max: 27, anchor: "工具调用-function-calling-mcp" },
        { label: "评测 / eval / benchmark", n: 12, max: 27, anchor: "评测与可观测-evals-observability" },
        { label: "上下文工程 / 长上下文", n: 10, max: 27, anchor: "上下文工程-context-engineering" },
        { label: "多智能体 / Multi-Agent", n: 9, max: 27, anchor: "多智能体-multi-agent-orchestration" },
        { label: "可观测 / Trace", n: 7, max: 27, anchor: "评测与可观测-evals-observability" },
        { label: "prompt 工程", n: 6, max: 27, anchor: "上下文工程-context-engineering" },
        { label: "SFT / 后训练", n: 6, max: 27, anchor: "手册覆盖较弱的知识点" },
        { label: "AI Coding 工具熟练度", n: 6, max: 27, anchor: "国内外要求的结构性差异" },
        { label: "RAG", n: 6, max: 27, anchor: "上下文工程-context-engineering" }
      ];

      const renderCol = (title, list, colorCls) => `
        <div class="iw-subcard">
          <div class="text-[13.5px] font-bold text-[var(--ink-primary)] mb-3">${title}</div>
          <div class="space-y-2.5">
            ${list.map(item => {
              const pct = Math.round((item.n / item.max) * 100);
              return `
                <button onclick="scrollToHeading('${item.anchor}')" class="w-full text-left group block">
                  <div class="flex items-center justify-between text-[12.5px] mb-1">
                    <span class="text-[var(--ink-secondary)] group-hover:text-[var(--brand-primary)] transition-colors truncate">${item.label}</span>
                    <span class="font-mono text-[11.5px] font-semibold text-[var(--ink-primary)] shrink-0 ml-2">${item.n}/${item.max} (${pct}%)</span>
                  </div>
                  <div class="iw-bar-track"><div class="iw-bar-fill ${colorCls}" style="width:${pct}%"></div></div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const widget = document.createElement('div');
      widget.className = 'iw-card';
      widget.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">INTERACTIVE KEYWORD CHART · 44 份 JD 词频可视化</div>
            <div class="iw-title">点击任意能力条，直达下方对应的深度拆解与达标标尺</div>
          </div>
        </div>
        <div class="iw-body iw-grid-2">
          ${renderCol('国外市场（17 个真实 JD）', intl, 'sky')}
          ${renderCol('国内市场（27 个真实 JD）', cn, '')}
        </div>
      `;
      const outer = targetBlock.closest('.iw-swap-src, div[class*="language-"]') || targetBlock;
      outer.parentNode.replaceChild(widget, outer);
    }

    // --- p1: Foreign Salary Range Bar Chart ---
    function mountP1SalaryChart(container) {
      const target = Array.from(container.querySelectorAll('.ed-table-wrap')).find(w => w.textContent.includes('Anthropic Applied AI'));
      if (!target) return;
      const rows = [
        { role: "Microsoft FDE (Health IC6 NYC)", cat: "客户交付", min: 221, max: 331, cls: "" },
        { role: "Anthropic Applied AI (SF/NYC)", cat: "客户交付", min: 200, max: 320, cls: "" },
        { role: "OpenAI FDE (2026-12 SF)", cat: "客户交付", min: 185, max: 300, cls: "" },
        { role: "Cognition Applied AI Engineer", cat: "客户交付", min: 180, max: 225, cls: "" },
        { role: "Amazon Applied Scientist II (PhD)", cat: "研究/模型", min: 172, max: 222, cls: "violet" },
        { role: "DeepMind Research Engineer", cat: "研究/模型", min: 141, max: 202, cls: "violet" },
        { role: "Notion Early Career AI (<2y)", cat: "早期职业", min: 130, max: 150, cls: "emerald" }
      ];
      const maxScale = 350;
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">SALARY BAND VISUALIZER · 官方披露年薪 Base（USD, 不含股票）</div>
            <div class="iw-title">客户交付（FDE / Applied AI）与研究岗薪资带宽对比</div>
          </div>
        </div>
        <div class="iw-body space-y-3">
          ${rows.map(r => {
            const left = Math.round((r.min / maxScale) * 100);
            const width = Math.max(6, Math.round(((r.max - r.min) / maxScale) * 100));
            return `
              <div>
                <div class="flex items-center justify-between text-[12.5px] mb-1 gap-2">
                  <span class="font-medium text-[var(--ink-primary)] truncate">${r.role} <span class="text-[11px] text-[var(--ink-muted)]">· ${r.cat}</span></span>
                  <span class="font-mono text-[12px] font-semibold text-[var(--brand-primary)] shrink-0">$${r.min}K – $${r.max}K</span>
                </div>
                <div class="iw-bar-track" style="height:10px;">
                  <div class="iw-bar-fill ${r.cls}" style="position:absolute; left:${left}%; width:${width}%;"></div>
                </div>
              </div>
            `;
          }).join('')}
          <div class="flex justify-between font-mono text-[11px] text-[var(--ink-muted)] pt-1">
            <span>$0</span><span>$100K</span><span>$200K</span><span>$300K</span><span>$350K</span>
          </div>
        </div>
      `;
      target.parentNode.insertBefore(card, target);
    }

    // --- p5: Three Candidate Personas Interactive Switcher ---
    function mountP5PersonaSwitcher(container) {
      const h2 = document.getElementById('三类候选人画像对标');
      if (!h2) return;
      const personas = [
        {
          name: "后端转 Agent 工程",
          pros: "分布式、高可用、并发、故障排查等工程底盘天然扎实，直接命中 JD 里的运行时与稳定性要求。",
          gaps: "评测方法论（Evals）空白；上下文工程策略不系统；对「模型会怎么犯错」缺少一手体感。",
          steps: [
            { label: "01 手搓 130 行最小 Harness", id: "p43" },
            { label: "02 从零搭一套三层评测", id: "p47" },
            { label: "03 拆解 Claude Code 架构", id: "p7" }
          ]
        },
        {
          name: "算法 / ML 背景",
          pros: "理解模型原理与实验对照思维，做 Evals 与后训练数据闭环有天然优势。",
          gaps: "生产级运行时细节（熔断、权限、断点恢复、并发隔离）与真实线上故障处置经验偏薄。",
          steps: [
            { label: "01 补齐 Agent Loop 稳定性", id: "p22" },
            { label: "02 补齐可观测与轨迹回放", id: "p26" },
            { label: "03 避开 10 大工程反模式", id: "p45" }
          ]
        },
        {
          name: "应届 / 初级工程师",
          pros: "AI Coding 工具原生一代，无历史包袱，大厂实习与 Early Career 通道明确。",
          gaps: "缺少生产级系统规模，简历项目容易停留在「调 API 的 Demo」层面。",
          steps: [
            { label: "01 选 1 个可写进简历的作品集项目", id: "p49" },
            { label: "02 为项目补齐离线评测集", id: "p47" },
            { label: "03 对照 10 道面试题练叙事", id: "p2" }
          ]
        }
      ];

      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">PERSONA MATCHER · 按你的背景定制补课路线</div>
            <div class="iw-title">点击切换你的候选人画像，查看优势、差距与直达入口</div>
          </div>
          <div class="iw-pills" id="p5-persona-tabs">
            ${personas.map((p, i) => `<button class="iw-pill ${i===0?'brand-active':''}" data-idx="${i}">${p.name}</button>`).join('')}
          </div>
        </div>
        <div id="p5-persona-body" class="iw-body"></div>
      `;
      h2.parentNode.insertBefore(card, h2.nextSibling);

      const renderP = (i) => {
        const p = personas[i];
        card.querySelector('#p5-persona-body').innerHTML = `
          <div class="iw-grid-2 mb-4">
            <div class="iw-subcard">
              <div class="text-[12px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 mb-1">✓ 你的天然优势</div>
              <div class="text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">${p.pros}</div>
            </div>
            <div class="iw-subcard">
              <div class="text-[12px] font-mono font-semibold text-rose-600 dark:text-rose-400 mb-1">! 需要补齐的差距项</div>
              <div class="text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">${p.gaps}</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[12.5px] font-semibold text-[var(--ink-primary)] mr-1">推荐直达：</span>
            ${p.steps.map(s => `<button onclick="openDoc('${s.id}')" class="iw-btn">${s.label} →</button>`).join('')}
          </div>
        `;
      };
      card.querySelectorAll('#p5-persona-tabs .iw-pill').forEach(btn => {
        btn.onclick = () => {
          card.querySelectorAll('#p5-persona-tabs .iw-pill').forEach(b => b.classList.toggle('brand-active', b === btn));
          renderP(Number(btn.dataset.idx));
        };
      });
      renderP(0);
    }

    // --- p35: 30-Second Learning Path Wizard ---
    function mountP35PathWizard(container) {
      const codeWrap = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('你的处境是什么'));
      if (!codeWrap) return;
      const paths = [
        {
          id: "路线一-求职冲刺线-约-2-周",
          badge: "约 2 周 · 高频冲刺",
          title: "1–3 个月内面试求职",
          desc: "聚焦 career 模块四篇 + 最高频被考的组件（Loop / 上下文 / 工具 / 评测）+ 1 个带评测的最小 Demo。",
          startDoc: "p1",
          startLabel: "立即进入：求职与 JD 分析"
        },
        {
          id: "路线二-系统转兵线-约-6-周",
          badge: "约 6 周 · 体系构建",
          title: "时间充裕，系统转 Agent 工程",
          desc: "按「导读 → 核心组件 → 标杆案例 → 动手实践 → 论文精读」逐周推进，每周自带明确验收标准。",
          startDoc: "p36",
          startLabel: "立即进入：什么是 Agent Harness"
        },
        {
          id: "路线三-案头速查线-在职建造者",
          badge: "随时查阅 · 症状驱动",
          title: "已经在做 Agent，遇到具体坑",
          desc: "不必通读全站：直接在下方 17 条「症状 → 页面」速查表里搜你此刻卡住的问题，解决后立刻回工作。",
          startDoc: "p45",
          startLabel: "直达：10 大常见陷阱与反模式"
        }
      ];
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">LEARNING PATH WIZARD · 30 秒选定你的路线</div>
            <div class="iw-title">你此刻最符合哪种处境？点击卡片查看行动方案</div>
          </div>
        </div>
        <div class="iw-body">
          <div class="iw-grid-3 mb-4" id="p35-cards">
            ${paths.map((p, i) => `
              <button class="iw-subcard selectable text-left ${i===0?'selected':''}" data-idx="${i}">
                <div class="font-mono text-[11px] font-semibold text-[var(--brand-primary)] mb-1">${p.badge}</div>
                <div class="text-[14.5px] font-bold text-[var(--ink-primary)]">${p.title}</div>
              </button>
            `).join('')}
          </div>
          <div id="p35-detail" class="iw-subcard"></div>
        </div>
      `;
      const outer = codeWrap.closest('.iw-swap-src, div[class*="language-"]') || codeWrap;
      outer.parentNode.replaceChild(card, outer);

      const showPath = (i) => {
        const p = paths[i];
        card.querySelector('#p35-detail').innerHTML = `
          <p class="text-[14px] leading-relaxed text-[var(--ink-secondary)] m-0 mb-3">${p.desc}</p>
          <div class="flex flex-wrap gap-2">
            <button onclick="scrollToHeading('${p.id}')" class="iw-btn">查看本页完整路线细则 ↓</button>
            <button onclick="openDoc('${p.startDoc}')" class="iw-btn iw-btn-primary">${p.startLabel} →</button>
          </div>
        `;
      };
      card.querySelectorAll('#p35-cards .iw-subcard').forEach(btn => {
        btn.onclick = () => {
          card.querySelectorAll('#p35-cards .iw-subcard').forEach(b => b.classList.toggle('selected', b === btn));
          showPath(Number(btn.dataset.idx));
        };
      });
      showPath(0);
    }

    // --- p50: 30-Second Framework & Platform Decision Wizard ---
    function mountP50FrameworkWizard(container) {
      const targetBlock = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('Q1. 团队里有人写代码吗'));
      if (!targetBlock) return;

      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">STACK DECISION WIZARD · 30 秒框架与平台选型</div>
            <div class="iw-title">点选你的团队条件，直接生成推荐技术底座与避坑说明</div>
          </div>
          <button id="p50-reset" class="iw-btn">重置选项</button>
        </div>
        <div class="iw-body space-y-4">
          <div>
            <div class="text-[13px] font-semibold text-[var(--ink-primary)] mb-2">1. 团队里有人写代码并维护工程吗？</div>
            <div class="iw-pills" id="p50-q1">
              <button class="iw-pill" data-v="no">没有（业务/运营主导）</button>
              <button class="iw-pill active" data-v="yes">有研发团队</button>
            </div>
          </div>
          <div id="p50-q2-wrap">
            <div class="text-[13px] font-semibold text-[var(--ink-primary)] mb-2">2. 是否要求数据不出内网 / 自托管，且以知识库与固定流程为主？</div>
            <div class="iw-pills" id="p50-q2">
              <button class="iw-pill" data-v="dify">是（私有化 + RAG/流程为主）</button>
              <button class="iw-pill active" data-v="custom">不强制，或需要高度定制 Agent 行为</button>
            </div>
          </div>
          <div id="p50-q3-wrap">
            <div class="text-[13px] font-semibold text-[var(--ink-primary)] mb-2">3. 核心任务形态是什么？</div>
            <div class="iw-pills" id="p50-q3">
              <button class="iw-pill active" data-v="coding">生产级 Coding / 通用 Agent</button>
              <button class="iw-pill" data-v="enterprise">企业长程审批流（需断点恢复/强审计）</button>
              <button class="iw-pill" data-v="proto">一周内出原型 Demo</button>
              <button class="iw-pill" data-v="research">深度定制 / 探索新 Harness 范式</button>
            </div>
          </div>
          <div id="p50-verdict" class="iw-subcard selected"></div>
        </div>
      `;
      const outer = targetBlock.closest('.iw-swap-src, div[class*="language-"]') || targetBlock;
      outer.parentNode.replaceChild(card, outer);

      let q1 = 'yes', q2 = 'custom', q3 = 'coding';
      const compute = () => {
        card.querySelector('#p50-q2-wrap').style.display = q1 === 'yes' ? '' : 'none';
        card.querySelector('#p50-q3-wrap').style.display = (q1 === 'yes' && q2 === 'custom') ? '' : 'none';
        let rec, reason, docId, docLbl;
        if (q1 === 'no') {
          rec = "扣子 Coze（托管低代码 SaaS）";
          reason = "零代码上手最快，记忆、插件、飞书/微信渠道发布开箱即用；代价是无法触碰底层 Loop 与强厂商锁入。";
          docId = "p15"; docLbl = "深入阅读：扣子 Coze 案例拆解";
        } else if (q2 === 'dify') {
          rec = "Dify（可自托管中间件）";
          reason = "Docker 一键私有部署，可视化 RAG 与 Workflow 成熟，适合企业知识库与标准客服场景；注意核对企业多租户授权条款。";
          docId = "p13"; docLbl = "深入阅读：Dify 案例拆解";
        } else if (q3 === 'enterprise') {
          rec = "LangGraph（首选） / Microsoft Agent Framework";
          reason = "需要显式状态图、Checkpointer 持久化、跨天人工审批与可审计回放时，框架派的图控制流价值最大。";
          docId = "p14"; docLbl = "深入阅读：LangGraph 案例拆解";
        } else if (q3 === 'proto') {
          rec = "Claude Agent SDK / OpenAI Agents SDK";
          reason = "一周内验证想法优先用官方极简 SDK（原语薄、贴近模型能力），不要为了 Demo 扛进重型多代理抽象。";
          docId = "p7"; docLbl = "深入阅读：Claude Code 案例拆解";
        } else if (q3 === 'coding') {
          rec = "Claude Agent SDK 或 直接自写 Loop";
          reason = "生产级 Coding Agent 的核心壁垒在工具 ACI、权限沙箱与上下文压缩——重型编排框架在这里往往是负资产。";
          docId = "p43"; docLbl = "动手实践：130 行无框架自写最小 Harness";
        } else {
          rec = "裸 API + 自己写 Agent Loop";
          reason = "完全掌控上下文组装、KV-Cache 前缀、错误回灌与评测轨迹，没有任何黑盒抽象挡路。";
          docId = "p43"; docLbl = "动手实践：从零构建一个最小 Harness";
        }
        card.querySelector('#p50-verdict').innerHTML = `
          <div class="font-mono text-[11px] font-semibold text-[var(--brand-primary)] mb-1">推荐选型结果</div>
          <div class="text-[16px] font-bold text-[var(--ink-primary)] mb-1.5">${rec}</div>
          <p class="text-[13.5px] leading-relaxed text-[var(--ink-secondary)] m-0 mb-3">${reason}</p>
          <button onclick="openDoc('${docId}')" class="iw-btn iw-btn-primary">${docLbl} →</button>
        `;
      };

      const bindGroup = (sel, setter) => {
        card.querySelectorAll(sel + ' .iw-pill').forEach(btn => {
          btn.onclick = () => {
            card.querySelectorAll(sel + ' .iw-pill').forEach(b => b.classList.toggle('active', b === btn));
            setter(btn.dataset.v);
            compute();
          };
        });
      };
      bindGroup('#p50-q1', v => q1 = v);
      bindGroup('#p50-q2', v => q2 = v);
      bindGroup('#p50-q3', v => q3 = v);
      card.querySelector('#p50-reset').onclick = () => {
        q1 = 'yes'; q2 = 'custom'; q3 = 'coding';
        ['#p50-q1', '#p50-q2', '#p50-q3'].forEach((s, idx) => {
          const defVal = ['yes', 'custom', 'coding'][idx];
          card.querySelectorAll(s + ' .iw-pill').forEach(b => b.classList.toggle('active', b.dataset.v === defVal));
        });
        compute();
      };
      compute();
    }

    // --- p45: Symptom -> Anti-Pattern Rapid Diagnoser ---
    function mountP45SymptomDiagnoser(container) {
      const h2 = document.getElementById('速查表');
      if (!h2) return;
      const cases = [
        { sym: "改行为要读三层框架源码", name: "1. 过度框架化", cure: "先用裸 API + 一个 while 循环跑通，等真正痛点出现再引抽象。", anchor: "_1-过度框架化-framework-first" },
        { sym: "模型老是选错工具/填错参数", name: "2. 工具爆炸", cure: "收敛到少量正交原语工具，其余工具按需加载或用 Skills 渐进披露。", anchor: "_2-工具爆炸-tool-sprawl" },
        { sym: "对话越长越蠢、Token 暴涨", name: "3. 上下文垃圾堆积", cure: "所有工具输出强制截头去尾截断，超长内容外置文件并做滚动摘要。", anchor: "_3-上下文垃圾堆积-context-hoarding" },
        { sym: "半夜死循环烧干 API 账单", name: "4. 无终止条件", cure: "在 Harness 代码里写死步数、Token 成本、耗时与重复调用熔断。", anchor: "_4-无终止条件-runaway-loop" },
        { sym: "连续十次重复同一失败动作", name: "5. 静默失败", cure: "把工具异常包装成可行动的自然语言提示回灌上下文，绝不吞错误。", anchor: "_5-静默失败-swallowed-errors" },
        { sym: "Agent 误删文件或误发外网", name: "6. 过度自动化", cure: "按操作不可逆性分级拦截，写/外发动作必须过人工审批或沙箱。", anchor: "_6-过度自动化-full-auto-everything" },
        { sym: "System Prompt 写到 3000 行反而变差", name: "7. 把 Prompt 当银弹", cure: "把确定性约束搬回代码（参数校验、Hooks、权限门控），不要靠祈祷。", anchor: "_7-把-prompt-当银弹-prompt-only-tuning" },
        { sym: "演示很惊艳，上线一用就崩", name: "8. Demo 驱动开发", cure: "从真实失败轨迹攒 20 条起步评测集，接入 CI 做回归门禁。", anchor: "_8-demo-驱动开发-demo-driven-development" },
        { sym: "单任务花 $8、首字等 40 秒", name: "9. 忽视成本与延迟", cure: "接入 Trace 成本观测，固定稳定前缀吃满 Prompt 缓存并做大小模型路由。", anchor: "_9-忽视成本与延迟-blind-to-cost-latency" },
        { sym: "多个 Agent 互相踢皮球越聊越偏", name: "10. 过早多智能体化", cure: "先把单 Agent + 子任务隔离做到极致，并行收益明确跑赢 15× 成本再拆。", anchor: "_10-过早多智能体化-premature-multi-agent" }
      ];

      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">FAILURE DIAGNOSER · 按线上症状秒查反模式</div>
            <div class="iw-title">点击你此刻遇到的故障症状，立刻定位病根与解药</div>
          </div>
        </div>
        <div class="iw-body space-y-3.5">
          <div class="iw-pills" id="p45-syms">
            ${cases.map((c, i) => `<button class="iw-pill ${i===0?'brand-active':''}" data-idx="${i}">${c.sym}</button>`).join('')}
          </div>
          <div id="p45-rx" class="iw-subcard selected"></div>
        </div>
      `;
      h2.parentNode.insertBefore(card, h2.nextSibling);

      const renderRx = (i) => {
        const c = cases[i];
        card.querySelector('#p45-rx').innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span class="text-[15px] font-bold text-[var(--ink-primary)]">诊断结果：${c.name}</span>
            <button onclick="scrollToHeading('${c.anchor}')" class="iw-btn">直达完整案例与剖析 ↓</button>
          </div>
          <p class="text-[13.5px] leading-relaxed text-[var(--ink-secondary)] m-0"><strong>一句话解药：</strong>${c.cure}</p>
        `;
      };
      card.querySelectorAll('#p45-syms .iw-pill').forEach(btn => {
        btn.onclick = () => {
          card.querySelectorAll('#p45-syms .iw-pill').forEach(b => b.classList.toggle('brand-active', b === btn));
          renderRx(Number(btn.dataset.idx));
        };
      });
      renderRx(0);
    }

    // --- p25: Agent Model Routing & Prompt Cache Cost Simulator ---
    function mountP25CostSimulator(container) {
      const h2 = document.getElementById('模型分层的经济学');
      if (!h2) return;
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">INTERACTIVE COST SIMULATOR · 模型路由与缓存经济学</div>
            <div class="iw-title">调节任务步数、Prompt 缓存命中率与大小模型分流比例，实时测算账单</div>
          </div>
          <span id="p25-save-badge" class="font-mono text-[12.5px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">节省 0%</span>
        </div>
        <div class="iw-body space-y-4">
          <div class="iw-grid-2">
            <div>
              <div class="flex justify-between text-[13px] mb-1"><span>单任务平均步数</span><strong id="p25-steps-v" class="font-mono text-[var(--brand-primary)]">25 步</strong></div>
              <input id="p25-steps" type="range" min="5" max="100" step="5" value="25" class="ed-slider" />
            </div>
            <div>
              <div class="flex justify-between text-[13px] mb-1"><span>单步平均输入上下文</span><strong id="p25-ctx-v" class="font-mono text-[var(--brand-primary)]">16K tokens</strong></div>
              <input id="p25-ctx" type="range" min="2" max="60" step="2" value="16" class="ed-slider" />
            </div>
            <div>
              <div class="flex justify-between text-[13px] mb-1"><span>Prompt 缓存命中率（前缀稳定）</span><strong id="p25-cache-v" class="font-mono text-[var(--brand-primary)]">75%</strong></div>
              <input id="p25-cache" type="range" min="0" max="90" step="5" value="75" class="ed-slider" />
            </div>
            <div>
              <div class="flex justify-between text-[13px] mb-1"><span>轻量/中档模型分流占比</span><strong id="p25-route-v" class="font-mono text-[var(--brand-primary)]">70%</strong></div>
              <input id="p25-route" type="range" min="0" max="85" step="5" value="70" class="ed-slider" />
            </div>
          </div>
          <div class="iw-grid-3">
            <div class="iw-subcard">
              <div class="text-[11.5px] font-mono text-[var(--ink-muted)]">全旗舰直跑（无缓存）</div>
              <div id="p25-base-cost" class="font-mono text-[20px] font-bold text-rose-600 dark:text-rose-400 mt-1">$0.00</div>
              <div class="text-[11.5px] text-[var(--ink-muted)] mt-0.5">按 $5 / $25 每百万 token 估算</div>
            </div>
            <div class="iw-subcard">
              <div class="text-[11.5px] font-mono text-[var(--ink-muted)]">路由 + 缓存优化后</div>
              <div id="p25-opt-cost" class="font-mono text-[20px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">$0.00</div>
              <div class="text-[11.5px] text-[var(--ink-muted)] mt-0.5">缓存读享 90% 折扣 · 轻量档约 1/5 价</div>
            </div>
            <div class="iw-subcard">
              <div class="text-[11.5px] font-mono text-[var(--ink-muted)]">月跑 10,000 次任务节省</div>
              <div id="p25-month-save" class="font-mono text-[20px] font-bold text-[var(--brand-primary)] mt-1">$0</div>
              <div class="text-[11.5px] text-[var(--ink-muted)] mt-0.5">直接决定商业化毛利空间</div>
            </div>
          </div>
        </div>
      `;
      h2.parentNode.insertBefore(card, h2.nextSibling);

      const calc = () => {
        const steps = Number(card.querySelector('#p25-steps').value);
        const ctxK = Number(card.querySelector('#p25-ctx').value);
        const cache = Number(card.querySelector('#p25-cache').value) / 100;
        const route = Number(card.querySelector('#p25-route').value) / 100;
        card.querySelector('#p25-steps-v').textContent = steps + ' 步';
        card.querySelector('#p25-ctx-v').textContent = ctxK + 'K tokens';
        card.querySelector('#p25-cache-v').textContent = Math.round(cache * 100) + '%';
        card.querySelector('#p25-route-v').textContent = Math.round(route * 100) + '%';

        const inM = (steps * ctxK) / 1000; // million input tokens
        const outM = (steps * 0.6) / 1000; // assume 600 output tokens/step
        const base = inM * 5.0 + outM * 25.0;
        const effInPrice = (1 - route) * 5.0 + route * 1.0;
        const effOutPrice = (1 - route) * 25.0 + route * 5.0;
        const cachedInFactor = (1 - cache) * 1.0 + cache * 0.1;
        const opt = inM * effInPrice * cachedInFactor + outM * effOutPrice;
        const savePct = base > 0 ? Math.round(((base - opt) / base) * 100) : 0;

        card.querySelector('#p25-base-cost').textContent = '$' + base.toFixed(3);
        card.querySelector('#p25-opt-cost').textContent = '$' + opt.toFixed(3);
        card.querySelector('#p25-save-badge').textContent = `成本降低 ${savePct}%`;
        card.querySelector('#p25-month-save').textContent = '$' + Math.round((base - opt) * 10000).toLocaleString();
      };
      ['#p25-steps', '#p25-ctx', '#p25-cache', '#p25-route'].forEach(id => {
        card.querySelector(id).oninput = calc;
      });
      calc();
    }

    // --- p23: Context Window Token Budget & Context Rot Simulator ---
    function mountP23ContextSimulator(container) {
      const h2 = document.getElementById('上下文里到底有什么');
      if (!h2) return;
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">CONTEXT BUDGET SIMULATOR · 上下文窗口占用与衰减模拟</div>
            <div class="iw-title">观察工具数量与长对话如何撑爆 128K 窗口，试试打开截断与压缩</div>
          </div>
          <span id="p23-health" class="font-mono text-[12px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">健康</span>
        </div>
        <div class="iw-body space-y-4">
          <div class="iw-grid-3">
            <div>
              <div class="flex justify-between text-[12.5px] mb-1"><span>挂载工具数</span><strong id="p23-tools-v" class="font-mono text-[var(--brand-primary)]">12 个</strong></div>
              <input id="p23-tools" type="range" min="3" max="80" value="12" class="ed-slider" />
            </div>
            <div>
              <div class="flex justify-between text-[12.5px] mb-1"><span>任务执行轮数</span><strong id="p23-turns-v" class="font-mono text-[var(--brand-primary)]">20 轮</strong></div>
              <input id="p23-turns" type="range" min="5" max="60" value="20" class="ed-slider" />
            </div>
            <div>
              <div class="flex justify-between text-[12.5px] mb-1"><span>单次工具输出</span><strong id="p23-out-v" class="font-mono text-[var(--brand-primary)]">2.5K</strong></div>
              <input id="p23-out" type="range" min="300" max="6000" step="100" value="2500" class="ed-slider" />
            </div>
          </div>
          <div class="flex flex-wrap gap-3 text-[13px]">
            <label class="inline-flex items-center gap-2 cursor-pointer"><input id="p23-trunc" type="checkbox" class="accent-amber-600 w-4 h-4" /><span>开启工具输出截断（上限 800 tokens）</span></label>
            <label class="inline-flex items-center gap-2 cursor-pointer"><input id="p23-comp" type="checkbox" class="accent-amber-600 w-4 h-4" /><span>开启旧轮次滚动摘要（压缩 70%）</span></label>
          </div>
          <div>
            <div class="flex justify-between text-[12.5px] font-mono mb-1.5">
              <span id="p23-total-txt" class="font-semibold text-[var(--ink-primary)]">总计 0K / 128K</span>
              <span id="p23-pct-txt" class="text-[var(--ink-muted)]">0%</span>
            </div>
            <div class="iw-stacked-bar">
              <div id="p23-s1" class="iw-seg" style="background:#78716C;" title="System Prompt"></div>
              <div id="p23-s2" class="iw-seg" style="background:#0284C7;" title="Tools Schema"></div>
              <div id="p23-s3" class="iw-seg" style="background:#F59E0B;" title="对话历史"></div>
              <div id="p23-s4" class="iw-seg" style="background:#E11D48;" title="工具返回结果"></div>
            </div>
            <div class="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11.5px] font-mono text-[var(--ink-muted)]">
              <span><b style="color:#78716C">■</b> 系统提示 <span id="p23-l1"></span></span>
              <span><b style="color:#0284C7">■</b> 工具 Schema <span id="p23-l2"></span></span>
              <span><b style="color:#F59E0B">■</b> 对话推理 <span id="p23-l3"></span></span>
              <span><b style="color:#E11D48">■</b> 工具输出 <span id="p23-l4"></span></span>
            </div>
          </div>
        </div>
      `;
      h2.parentNode.insertBefore(card, h2.nextSibling);

      const update = () => {
        const tools = Number(card.querySelector('#p23-tools').value);
        const turns = Number(card.querySelector('#p23-turns').value);
        const rawOut = Number(card.querySelector('#p23-out').value);
        const trunc = card.querySelector('#p23-trunc').checked;
        const comp = card.querySelector('#p23-comp').checked;

        card.querySelector('#p23-tools-v').textContent = tools + ' 个';
        card.querySelector('#p23-turns-v').textContent = turns + ' 轮';
        card.querySelector('#p23-out-v').textContent = (rawOut / 1000).toFixed(1) + 'K';

        const sysT = 3000;
        const schemaT = tools * 450;
        const effOut = trunc ? Math.min(rawOut, 800) : rawOut;
        const histFactor = comp ? 0.35 : 1.0;
        const chatT = Math.round(turns * 550 * histFactor);
        const outT = Math.round(turns * effOut * (comp ? 0.45 : 1.0));
        const total = sysT + schemaT + chatT + outT;
        const limit = 128000;
        const pct = Math.round((total / limit) * 100);
        const norm = Math.max(limit, total);

        card.querySelector('#p23-s1').style.width = (sysT / norm * 100) + '%';
        card.querySelector('#p23-s2').style.width = (schemaT / norm * 100) + '%';
        card.querySelector('#p23-s3').style.width = (chatT / norm * 100) + '%';
        card.querySelector('#p23-s4').style.width = (outT / norm * 100) + '%';
        card.querySelector('#p23-l1').textContent = (sysT/1000).toFixed(1)+'K';
        card.querySelector('#p23-l2').textContent = (schemaT/1000).toFixed(1)+'K';
        card.querySelector('#p23-l3').textContent = (chatT/1000).toFixed(1)+'K';
        card.querySelector('#p23-l4').textContent = (outT/1000).toFixed(1)+'K';
        card.querySelector('#p23-total-txt').textContent = `总计 ${(total/1000).toFixed(1)}K / 128K tokens`;
        card.querySelector('#p23-pct-txt').textContent = `${pct}% 占用`;

        const h = card.querySelector('#p23-health');
        if (pct > 100) {
          h.className = 'font-mono text-[12px] font-bold px-2.5 py-1 rounded-lg bg-rose-500/12 text-rose-700 dark:text-rose-400';
          h.textContent = '⚠ 窗口溢出！必须截断/压缩';
        } else if (pct >= 55) {
          h.className = 'font-mono text-[12px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-400';
          h.textContent = '⚡ 进入 Context Rot 衰减区';
        } else {
          h.className = 'font-mono text-[12px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-400';
          h.textContent = '✓ 注意力高密度健康区';
        }
      };
      ['#p23-tools', '#p23-turns', '#p23-out', '#p23-trunc', '#p23-comp'].forEach(id => {
        card.querySelector(id).oninput = update;
        card.querySelector(id).onchange = update;
      });
      update();
    }

    // --- p27: Permission Spectrum Slider + Lethal Trifecta Interactive Alarm ---
    function mountP27PermissionWidgets(container) {
      // Widget 1: Permission Spectrum Slider
      const specWrap = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('全人工审批'));
      if (specWrap) {
        const levels = [
          { name: "全人工审批", auto: "最低", fatigue: "极高（弹窗点到手麻）", verdict: "安全但不可用，易诱发审批疲劳反而闭眼全点同意。" },
          { name: "规则白名单", auto: "较低", fatigue: "中（维护规则累）", verdict: "allow / deny 精确匹配，适合确定性较高的团队基线。" },
          { name: "模式换挡 (default / plan / acceptEdits)", auto: "可调", fatigue: "低", verdict: "Claude Code 路线：按当前任务风险实时切挡位。" },
          { name: "沙箱内自治 + 越界问人", auto: "高", fatigue: "极低", verdict: "当前最优工程折中：用容器/OS 沙箱收紧爆炸半径，边界内免打扰。" },
          { name: "全自动 YOLO（无沙箱）", auto: "最高", fatigue: "无", verdict: "事故的前奏：仅限完全一次性、无凭据的隔离容器环境。" }
        ];
        const card = document.createElement('div');
        card.className = 'iw-card';
        card.innerHTML = `
          <div class="iw-head">
            <div>
              <div class="iw-eyebrow">PERMISSION SPECTRUM · 自主权与安全边界滑块</div>
              <div class="iw-title">拖动体验 5 档权限模式在「自主权」与「审批疲劳」间的取舍</div>
            </div>
            <span id="p27-lvl-tag" class="font-mono text-[12px] font-bold text-[var(--brand-primary)]">3 / 5</span>
          </div>
          <div class="iw-body space-y-3">
            <input id="p27-slider" type="range" min="0" max="4" step="1" value="2" class="ed-slider" />
            <div class="flex justify-between font-mono text-[11px] text-[var(--ink-muted)]">
              <span>全人工审批</span><span>白名单</span><span>模式换挡</span><span>沙箱自治</span><span>YOLO</span>
            </div>
            <div id="p27-lvl-box" class="iw-subcard selected"></div>
          </div>
        `;
        const outer = specWrap.closest('.iw-swap-src, div[class*="language-"]') || specWrap;
        outer.parentNode.replaceChild(card, outer);

        const renderLvl = () => {
          const idx = Number(card.querySelector('#p27-slider').value);
          const l = levels[idx];
          card.querySelector('#p27-lvl-tag').textContent = `挡位 ${idx + 1} / 5`;
          card.querySelector('#p27-lvl-box').innerHTML = `
            <div class="text-[15px] font-bold text-[var(--ink-primary)] mb-1">${l.name}</div>
            <div class="text-[12.5px] font-mono text-[var(--ink-muted)] mb-1.5">自主权：${l.auto} · 审批疲劳：${l.fatigue}</div>
            <div class="text-[13.5px] text-[var(--ink-secondary)]">${l.verdict}</div>
          `;
        };
        card.querySelector('#p27-slider').oninput = renderLvl;
        renderLvl();
      }

      // Widget 2: Lethal Trifecta Interactive Alarm
      const triWrap = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('lethal trifecta'));
      if (triWrap) {
        const card = document.createElement('div');
        card.className = 'iw-card';
        card.innerHTML = `
          <div class="iw-head">
            <div>
              <div class="iw-eyebrow">LETHAL TRIFECTA CHECKER · 致命三要素交互式检测</div>
              <div class="iw-title">勾选你的 Agent 同时具备的能力，检测是否存在「一针注入即窃密外发」风险</div>
            </div>
          </div>
          <div class="iw-body space-y-3">
            <div class="iw-grid-3">
              <label class="iw-subcard selectable flex items-start gap-2.5"><input type="checkbox" checked class="p27-tri accent-amber-600 mt-1 w-4 h-4 shrink-0" /><div><div class="text-[13.5px] font-bold text-[var(--ink-primary)]">① 访问私有数据</div><div class="text-[12px] text-[var(--ink-muted)]">代码库、密钥、邮件、数据库</div></div></label>
              <label class="iw-subcard selectable flex items-start gap-2.5"><input type="checkbox" checked class="p27-tri accent-amber-600 mt-1 w-4 h-4 shrink-0" /><div><div class="text-[13.5px] font-bold text-[var(--ink-primary)]">② 接触不可信内容</div><div class="text-[12px] text-[var(--ink-muted)]">网页、Issue、外部文档、工具输出</div></div></label>
              <label class="iw-subcard selectable flex items-start gap-2.5"><input type="checkbox" checked class="p27-tri accent-amber-600 mt-1 w-4 h-4 shrink-0" /><div><div class="text-[13.5px] font-bold text-[var(--ink-primary)]">③ 能够对外通信</div><div class="text-[12px] text-[var(--ink-muted)]">HTTP 请求、发 PR、发消息/邮件</div></div></label>
            </div>
            <div id="p27-tri-status" class="p-3.5 rounded-xl border text-[13.5px] leading-relaxed"></div>
          </div>
        `;
        const outer = triWrap.closest('.iw-swap-src, div[class*="language-"]') || triWrap;
        outer.parentNode.replaceChild(card, outer);

        const checkTri = () => {
          const cnt = Array.from(card.querySelectorAll('.p27-tri')).filter(c => c.checked).length;
          const box = card.querySelector('#p27-tri-status');
          if (cnt === 3) {
            box.style.background = 'rgba(244, 63, 94, 0.08)';
            box.style.borderColor = 'rgba(244, 63, 94, 0.35)';
            box.innerHTML = `<strong class="text-rose-600 dark:text-rose-400">🚨 高危告警：致命三要素齐备！</strong><br/>单靠 System Prompt 无法防御 Prompt Injection。必须从架构上「拆掉一条腿」：例如沙箱断网、凭据隔离在代理外、或将读取外部内容拆进无写权限的子代理。`;
          } else {
            box.style.background = 'rgba(16, 185, 129, 0.08)';
            box.style.borderColor = 'rgba(16, 185, 129, 0.3)';
            box.innerHTML = `<strong class="text-emerald-700 dark:text-emerald-400">✓ 结构风险受控（当前命中 ${cnt}/3 项）</strong><br/>已从结构层切断「注入 → 窃密 → 外发」完整攻击链，仍建议对高危写操作保留人工审批闸口。`;
          }
        };
        card.querySelectorAll('.p27-tri').forEach(c => c.onchange = checkTri);
        checkTri();
      }
    }

    // --- Shared Timeline Builder (for p33, p42, p38) ---
    function createInteractiveTimelineCard(eyebrow, title, filters, items) {
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">${eyebrow}</div>
            <div class="iw-title">${title}</div>
          </div>
          <div class="iw-pills">
            ${filters.map((f, i) => `<button class="iw-pill ${i===0?'active':''}" data-f="${f.key}">${f.label}</button>`).join('')}
          </div>
        </div>
        <div class="p-4 max-h-[380px] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2 tl-grid-body"></div>
      `;
      const body = card.querySelector('.tl-grid-body');
      const render = (key) => {
        const list = key === 'all' ? items : items.filter(x => x.group === key);
        body.innerHTML = list.map(t => `
          <button onclick="scrollToHeading('${t.target}')" class="w-full text-left flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--bg-soft)] transition-colors group">
            <span class="font-mono text-[11.5px] font-semibold text-[var(--brand-primary)] bg-[var(--brand-soft)] px-2 py-0.5 rounded shrink-0 mt-0.5">${t.date}</span>
            <div class="min-w-0">
              <div class="text-[13px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-primary)] truncate">${t.title}</div>
              <div class="text-[12px] text-[var(--ink-muted)] truncate">${t.desc}</div>
            </div>
          </button>
        `).join('');
      };
      card.querySelectorAll('.iw-pill').forEach(btn => {
        btn.onclick = () => {
          card.querySelectorAll('.iw-pill').forEach(b => b.classList.toggle('active', b === btn));
          render(btn.dataset.f);
        };
      });
      render('all');
      return card;
    }

    // --- p33: History 2022–2026 Interactive Timeline ---
    function mountP33HistoryTimeline(container) {
      const target = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('2022.10  ReAct'));
      if (!target) return;
      const items = [
        { date: "2022.10", title: "ReAct 论文", desc: "reasoning + acting 交替，agent loop 原型", group: "2022", target: "_2022-地基——react-与-toolformer" },
        { date: "2022.10", title: "LangChain 开源", desc: "第一代 harness 框架诞生", group: "2022", target: "_2022-地基——react-与-toolformer" },
        { date: "2023.02", title: "Toolformer", desc: "工具使用变成可训练的能力", group: "2023", target: "_2022-地基——react-与-toolformer" },
        { date: "2023.03", title: "GPT-4 / ChatGPT API", desc: "自主 agent 的经济学首次成立", group: "2023", target: "_2023-autogpt-之夏——爆发与幻灭" },
        { date: "2023.03", title: "BabyAGI / AutoGPT", desc: "第一次爆发与第一次幻灭", group: "2023", target: "_2023-autogpt-之夏——爆发与幻灭" },
        { date: "2023.06", title: "OpenAI Function Calling", desc: "工具调用成为 API 一等原语", group: "2023", target: "_2023-autogpt-之夏——爆发与幻灭" },
        { date: "2023.10", title: "SWE-bench", desc: "第一把可复现的真实软件工程标尺", group: "2024", target: "_2024-swe-bench-与-coding-agent-的突围" },
        { date: "2024.03", title: "Devin", desc: "「AI 软件工程师」产品化宣言", group: "2024", target: "_2024-swe-bench-与-coding-agent-的突围" },
        { date: "2024.04", title: "SWE-agent / OpenDevin", desc: "开源反攻，提出 ACI 概念", group: "2024", target: "_2024-swe-bench-与-coding-agent-的突围" },
        { date: "2024.11", title: "Cursor Agent / MCP", desc: "形态收敛 + 工具协议标准化（同一周）", group: "2025", target: "_2024-底–2025-形态收敛与话语转向" },
        { date: "2024.12", title: "Building Effective Agents", desc: "workflow vs agent 之争定调", group: "2025", target: "_2024-底–2025-形态收敛与话语转向" },
        { date: "2025.02", title: "Claude Code", desc: "终端原生 coding agent 定型", group: "2025", target: "_2025–2026-harness-得名-前沿转向" },
        { date: "2025.03", title: "METR 长时程测量", desc: "前沿转向长任务时间跨度与可靠性", group: "2025", target: "_2025–2026-harness-得名-前沿转向" },
        { date: "2025.06", title: "Context Engineering", desc: "话语转向：提示工程退场", group: "2025", target: "_2025–2026-harness-得名-前沿转向" },
        { date: "2025.09", title: "Claude Agent SDK", desc: "「harness」成为正式工程术语", group: "2025", target: "_2025–2026-harness-得名-前沿转向" }
      ];
      const filters = [
        { key: "all", label: "全部 15 节点" },
        { key: "2022", label: "2022 奠基" },
        { key: "2023", label: "2023 爆发与幻灭" },
        { key: "2024", label: "2024 标尺与突围" },
        { key: "2025", label: "2025–26 收敛与得名" }
      ];
      const card = createInteractiveTimelineCard("HISTORY TIMELINE · 2022 – 2026", "Agent Harness 五年关键转折点（点击节点直达对应时代）", filters, items);
      const outer = target.closest('.iw-swap-src, div[class*="language-"]') || target;
      outer.parentNode.replaceChild(card, outer);
    }

    // --- p42: Paper Map Interactive Paradigm Timeline ---
    function mountP42PaperMapWidgets(container) {
      const target = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('HumanEval'));
      if (!target) return;
      const items = [
        { date: "2021", title: "HumanEval (Codex)", desc: "代码生成评测基准起点", group: "eval", target: "评测基准" },
        { date: "2022", title: "CoT / SayCan / STaR", desc: "思维链推理与具身落地奠基", group: "core", target: "推理与行动范式" },
        { date: "2023", title: "ReAct", desc: "确立推理与行动交织的 Agent Loop 范式", group: "core", target: "推理与行动范式" },
        { date: "2023", title: "Toolformer / Gorilla / ToolLLM", desc: "工具学习与大规模 API 检索调用", group: "core", target: "工具学习" },
        { date: "2023", title: "Generative Agents / MemGPT", desc: "记忆流、反思与 OS 式分页上下文管理", group: "mem", target: "记忆" },
        { date: "2023", title: "Voyager / Reflexion / Self-Refine", desc: "技能库沉淀与语言化反思自我改进", group: "mem", target: "自我改进" },
        { date: "2023", title: "WebArena / AgentBench / GAIA", desc: "多环境真实交互评测基准涌现", group: "eval", target: "评测基准" },
        { date: "2023", title: "SWE-bench", desc: "真实 GitHub Issue 修复标尺", group: "swe", target: "评测基准" },
        { date: "2024", title: "SWE-agent (ACI) / CodeAct", desc: "界面即能力 + 代码作为统一动作空间", group: "swe", target: "软件工程-agent" },
        { date: "2024", title: "AutoCodeRover / Agentless / OpenHands", desc: "结构化代码检索、极简管线与开源事件流平台", group: "swe", target: "软件工程-agent" }
      ];
      const filters = [
        { key: "all", label: "全部脉络" },
        { key: "core", label: "循环与工具" },
        { key: "mem", label: "记忆与自进化" },
        { key: "swe", label: "软件工程 Agent" },
        { key: "eval", label: "评测基准" }
      ];
      const card = createInteractiveTimelineCard("ACADEMIC MAP · 2021 – 2024 学术范式迁移", "点击任意代表论文直达对应主题论文表", filters, items);
      const outer = target.closest('.iw-swap-src, div[class*="language-"]') || target;
      outer.parentNode.replaceChild(card, outer);
    }

    // --- p38: Classic 7 Papers Interactive Timeline + Colored ReAct Trace ---
    function mountP38CorePapersWidgets(container) {
      // 1. Replace end timeline ASCII
      const tlBlock = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('2022.05  MRKL'));
      if (tlBlock) {
        const items = [
          { date: "2022.05", title: "MRKL", desc: "路由器 + 专家：工具系统概念成形", group: "2022", target: "_2-mrkl-神经符号的模块化架构-2022" },
          { date: "2022.10", title: "ReAct", desc: "推理与行动交织：agent 循环定型", group: "2022", target: "_1-react-推理与行动的交织-2022" },
          { date: "2023.02", title: "Toolformer", desc: "工具调用从提示技巧变成可训练能力", group: "2023", target: "_3-toolformer-模型自学使用工具-2023" },
          { date: "2023.03", title: "Reflexion", desc: "失败的语言化记忆：从错误中学习", group: "2023", target: "_4-reflexion-用语言做强化学习-2023" },
          { date: "2023.04", title: "Generative Agents", desc: "记忆流 + 反思 + 规划三件套", group: "2023", target: "_5-generative-agents-记忆流、反思与规划-2023" },
          { date: "2023.05", title: "Voyager", desc: "技能库：可执行的终身记忆", group: "2023", target: "_6-voyager-会积累技能的终身学习-agent-2023" },
          { date: "2024.05", title: "SWE-agent", desc: "ACI：界面设计即系统能力", group: "2024", target: "_7-swe-agent-界面即能力-2024" }
        ];
        const card = createInteractiveTimelineCard("7 CLASSIC PAPERS · 奠基论文脉络", "点击任意一篇直达上方精读拆解", [
          { key: "all", label: "全部 7 篇" }, { key: "2022", label: "2022" }, { key: "2023", label: "2023" }, { key: "2024", label: "2024" }
        ], items);
        const outer = tlBlock.closest('.iw-swap-src, div[class*="language-"]') || tlBlock;
        outer.parentNode.replaceChild(card, outer);
      }

      // 2. Style ReAct Thought/Action/Observation trace as colored step bubbles
      const reactBlock = Array.from(container.querySelectorAll('.ed-code-wrap')).find(w => w.textContent.includes('Thought 1:') && w.textContent.includes('Action 1:'));
      if (reactBlock) {
        const lines = (reactBlock.querySelector('pre') || reactBlock).textContent.split('\n').map(s => s.trim()).filter(Boolean);
        const card = document.createElement('div');
        card.className = 'iw-card';
        card.innerHTML = `
          <div class="iw-head">
            <div><div class="iw-eyebrow">REACT TRACE · 推理与行动交织示例</div><div class="iw-title">Thought（思考）→ Action（动作）→ Observation（观察）三步闭环</div></div>
          </div>
          <div class="iw-body">
            ${lines.map(l => {
              const m = l.match(/^(Thought \d+|Action \d+|Observation \d+):\s*(.*)$/);
              if (!m) return `<div class="text-[13px] text-[var(--ink-muted)] mb-1">${escapeHtml(l)}</div>`;
              const cls = m[1].startsWith('Thought') ? 'react-thought' : m[1].startsWith('Action') ? 'react-action' : 'react-obs';
              return `<div class="react-bubble ${cls}"><span class="react-tag">${escapeHtml(m[1])}</span><span>${escapeHtml(m[2])}</span></div>`;
            }).join('')}
          </div>
        `;
        const outer = reactBlock.closest('.iw-swap-src, div[class*="language-"]') || reactBlock;
        outer.parentNode.replaceChild(card, outer);
      }
    }

    // --- p36: SWE-bench Same-Model Different-Scaffold Visual Bar Chart ---
    function mountP36BenchmarkChart(container) {
      const target = Array.from(container.querySelectorAll('.ed-table-wrap')).find(w => w.textContent.includes('Claude 4.5 Sonnet') && w.textContent.includes('CCA'));
      if (!target) return;
      const rows = [
        { model: "Claude 4 Sonnet", scaf: "SWE-Agent", score: 42.7, hi: false },
        { model: "Claude 4 Sonnet", scaf: "CCA", score: 45.5, hi: false },
        { model: "Claude 4.5 Sonnet", scaf: "SWE-Agent", score: 43.6, hi: false },
        { model: "Claude 4.5 Sonnet", scaf: "Live-SWE-Agent", score: 45.8, hi: false },
        { model: "Claude 4.5 Sonnet", scaf: "CCA（同模型 +9.1pp！）", score: 52.7, hi: true },
        { model: "Claude 4.5 Opus", scaf: "Anthropic 私有 scaffold", score: 52.0, hi: false },
        { model: "Claude 4.5 Opus", scaf: "CCA（超越私有骨架）", score: 54.3, hi: true }
      ];
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">EMPIRICAL EVIDENCE · 同模型换骨架的实证差距</div>
            <div class="iw-title">SWE-bench Pass@1：Claude 4.5 Sonnet 仅换 Harness 从 43.6% 跃升至 52.7%</div>
          </div>
        </div>
        <div class="iw-body space-y-2.5">
          ${rows.map(r => `
            <div>
              <div class="flex justify-between text-[12.5px] mb-1">
                <span class="${r.hi ? 'font-bold text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]'}">${r.model} · <span class="font-mono">${r.scaf}</span></span>
                <span class="font-mono font-bold ${r.hi ? 'text-[var(--brand-primary)]' : 'text-[var(--ink-primary)]'}">${r.score.toFixed(1)}%</span>
              </div>
              <div class="iw-bar-track"><div class="iw-bar-fill ${r.hi ? '' : 'sky'}" style="width:${Math.round((r.score / 60) * 100)}%"></div></div>
            </div>
          `).join('')}
        </div>
      `;
      target.parentNode.insertBefore(card, target);
    }

    // --- p44: 8 Design Principles Interactive Maturity Self-Check ---
    function mountP44PrinciplesChecklist(container) {
      const h2 = document.getElementById('一张速查表');
      if (!h2) return;
      const items = [
        { p: "1. 简单优先", q: "这层复杂度换来的是什么具体问题被解决？" },
        { p: "2. 模型决策、Harness 约束", q: "这条关键约束是写在代码里（不可绕过），而不是只写在提示词里？" },
        { p: "3. 工具少而精", q: "删掉这个工具，任务成功率真的会降吗？" },
        { p: "4. 上下文即一切", q: "如果我是模型，只看到当前上下文，我能做对这一步吗？" },
        { p: "5. 失败可见可恢复", q: "这个错误现在去了哪里？模型知道吗？能重来吗？" },
        { p: "6. 为不确定性设计", q: "这一步如果模型答错了，谁会第一个发现？" },
        { p: "7. Evals 驱动迭代", q: "上次改 Prompt 或换模型有没有离线 Eval 回归数据支持？" },
        { p: "8. 自主性配护栏", q: "这个动作不可逆吗？由哪一层权限或谁来批准？" }
      ];
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem('agent-lab-p44-checks') || '{}'); } catch (e) {}

      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">MATURITY SELF-CHECK · 项目 Harness 成熟度自检</div>
            <div class="iw-title">对照 8 条原则逐项勾选，检验你的 Agent 离生产级有多远</div>
          </div>
          <span id="p44-score" class="font-mono text-[13px] font-bold text-[var(--brand-primary)]">0 / 8</span>
        </div>
        <div class="iw-body space-y-2" id="p44-list"></div>
      `;
      h2.parentNode.insertBefore(card, h2.nextSibling);

      const render = () => {
        const done = items.filter((_, i) => saved[i]).length;
        const level = done >= 7 ? '生产级就绪' : done >= 4 ? '工程化进阶中' : 'Demo 起步阶段';
        card.querySelector('#p44-score').textContent = `${done} / 8 · ${level}`;
        card.querySelector('#p44-list').innerHTML = items.map((it, i) => `
          <label class="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] cursor-pointer hover:border-[var(--brand-soft-border)] transition-colors">
            <input type="checkbox" ${saved[i] ? 'checked' : ''} data-i="${i}" class="p44-chk mt-1 accent-amber-600 w-4 h-4 shrink-0" />
            <div class="${saved[i] ? 'opacity-60' : ''}">
              <div class="text-[13.5px] font-bold text-[var(--ink-primary)] ${saved[i] ? 'line-through' : ''}">${it.p}</div>
              <div class="text-[12.5px] text-[var(--ink-secondary)]">${it.q}</div>
            </div>
          </label>
        `).join('');
        card.querySelectorAll('.p44-chk').forEach(chk => {
          chk.onchange = () => {
            saved[chk.dataset.i] = chk.checked;
            try { localStorage.setItem('agent-lab-p44-checks', JSON.stringify(saved)); } catch (e) {}
            render();
          };
        });
      };
      render();
    }

    // --- p32: Anatomy 0–8 Step Data Flow Interactive Stepper ---
    function mountP32DataFlowStepper(container) {
      const h2 = document.getElementById('完整走一遍数据流');
      if (!h2) return;
      const steps = [
        { s: "0", layer: "用户层 → Harness 初始化", title: "任务进入与环境加载", detail: "用户输入「给登录接口加上速率限制」。Harness 加载 CLAUDE.md 项目记忆、匹配速率限制 Skill、初始化权限会话。" },
        { s: "1", layer: "上下文工程", title: "组装第一轮上下文", detail: "拼接稳定系统前缀（吃满 KV-Cache）+ 项目记忆 + 技能 + 用户任务 + 5 个核心工具 Schema。" },
        { s: "2", layer: "模型层 (LLM)", title: "首次推理：输出工具调用", detail: "模型不盲写代码，而是输出结构化 tool_call：grep(pattern='login', path='src/', type='py')。" },
        { s: "3", layer: "权限 + 工具运行时", title: "鉴权放行与输出降噪", detail: "权限系统判定 grep 只读直接放行；执行返回 47 条匹配，工具层降噪截断至最相关的 10 条。" },
        { s: "4", layer: "上下文回灌", title: "观察结果写入对话历史", detail: "降噪后的结果作为 tool_result 追加进 history——模型从未直接看见仓库，它看到的是 Harness 转译后的视图。" },
        { s: "5", layer: "规划与循环", title: "读取文件并制定 3 步计划", detail: "模型读核心路由与中间件代码，调用 todo_write 写下 3 步计划，起草 edit_file 修改方案。" },
        { s: "6", layer: "权限拦截 → 人类在环", title: "测试命令触发人工审批", detail: "edit_file 按规则放行；但 bash pytest 触发人工审批弹窗，用户点击「本会话允许测试命令」，决策写入会话白名单。" },
        { s: "7", layer: "验证驱动收敛", title: "失败堆栈驱动两轮自修", detail: "并发竞态导致单测红灯两轮，失败日志回灌上下文，模型定位竞态锁并修复，第三轮测试全绿。" },
        { s: "8", layer: "记忆 + 可观测性", title: "外部验证通过与经验沉淀", detail: "确认测试通过且 diff 非空后退出循环；记忆系统沉淀 pytest 命令习惯，Trace 记录 23 轮 / 41k tokens / 2 次审批。" }
      ];
      let curStep = 0;
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">DATAFLOW STEPPER · 「登录接口加限流」全链路步进走查</div>
            <div class="iw-title">点击步骤序号或「下一步」，看 Harness 如何把 9 个组件咬合成闭环</div>
          </div>
          <div class="flex items-center gap-1.5">
            <button id="p32-prev" class="iw-btn">← 上一步</button>
            <button id="p32-next" class="iw-btn iw-btn-primary">下一步 →</button>
          </div>
        </div>
        <div class="iw-body space-y-3.5">
          <div class="flex flex-wrap gap-1.5" id="p32-steps">
            ${steps.map((st, i) => `<button class="step-btn ${i===0?'active':''}" data-i="${i}">Step ${st.s}</button>`).join('')}
          </div>
          <div id="p32-panel" class="iw-subcard selected"></div>
        </div>
      `;
      h2.parentNode.insertBefore(card, h2.nextSibling);

      const render = () => {
        const st = steps[curStep];
        card.querySelectorAll('#p32-steps .step-btn').forEach((b, i) => b.classList.toggle('active', i === curStep));
        card.querySelector('#p32-panel').innerHTML = `
          <div class="font-mono text-[11.5px] font-semibold text-[var(--brand-primary)] mb-1">第 ${st.s} 步 · ${st.layer}</div>
          <div class="text-[15.5px] font-bold text-[var(--ink-primary)] mb-1.5">${st.title}</div>
          <p class="text-[13.5px] leading-relaxed text-[var(--ink-secondary)] m-0">${st.detail}</p>
        `;
      };
      card.querySelectorAll('#p32-steps .step-btn').forEach(b => { b.onclick = () => { curStep = Number(b.dataset.i); render(); }; });
      card.querySelector('#p32-prev').onclick = () => { curStep = (curStep - 1 + steps.length) % steps.length; render(); };
      card.querySelector('#p32-next').onclick = () => { curStep = (curStep + 1) % steps.length; render(); };
      render();
    }

    // --- p22: Agent Loop 3-Scenario Interactive Stepper ---
    function mountP22LoopSimulator(container) {
      const h2 = container.querySelector('h2');
      if (!h2) return;
      const scenarios = {
        ok: {
          name: "剧本 A：正常收敛完成",
          steps: [
            { tag: "Step 1 · 组装 & 推理", status: "RUNNING", msg: "模型收到任务「统计 src 行数」→ 输出 tool_call: bash('wc -l src/*.py')。" },
            { tag: "Step 2 · 执行 & 回灌", status: "OBSERVED", msg: "权限放行并执行 → 返回 'total 412' → 追加进 messages 历史。" },
            { tag: "Step 3 · 终止退出", status: "DONE ✓", msg: "模型无新工具调用，输出最终总结 → 循环正常退出（消耗 2 轮）。" }
          ]
        },
        recover: {
          name: "剧本 B：格式错误自愈",
          steps: [
            { tag: "Step 1 · 非法输出", status: "PARSE ERROR", msg: "模型输出了带 Markdown 解释的非合法 JSON → json.loads() 捕获异常。" },
            { tag: "Step 2 · 错误回灌上下文", status: "SELF-HEAL", msg: "Harness 不崩溃，而是追加 user 消息：「格式错误：请仅输出一个合法 JSON 对象」。" },
            { tag: "Step 3 · 模型纠偏成功", status: "DONE ✓", msg: "下一轮模型看到报错后修正为合法 JSON 工具调用并完成任务——可见的错误才可恢复。" }
          ]
        },
        fuse: {
          name: "剧本 C：死循环触发熔断",
          steps: [
            { tag: "Step 1 · 首次失败", status: "TOOL ERROR", msg: "模型调用 read('config.yml') → 返回「文件不存在」。" },
            { tag: "Step 2 · 重复陷入循环", status: "CONSECUTIVE FAIL ×3", msg: "模型固执地连续 3 次用相同参数重试 read('config.yml')，consecutive_failures 达到 3。" },
            { tag: "Step 3 · Harness 硬熔断", status: "FUSED ⛔", msg: "循环层强制触发熔断刹车，停止空转烧 Token，体面退出并向人类求助。" }
          ]
        }
      };
      let curKey = 'ok', curIdx = 0;
      const card = document.createElement('div');
      card.className = 'iw-card';
      card.innerHTML = `
        <div class="iw-head">
          <div>
            <div class="iw-eyebrow">AGENT LOOP SIMULATOR · 三剧本循环状态演练</div>
            <div class="iw-title">切换正常 / 报错自愈 / 死循环熔断剧本，点击步进观察 Harness 决策</div>
          </div>
          <div class="iw-pills" id="p22-scen">
            <button class="iw-pill active" data-k="ok">正常收敛</button>
            <button class="iw-pill" data-k="recover">报错自愈</button>
            <button class="iw-pill" data-k="fuse">死循环熔断</button>
          </div>
        </div>
        <div class="iw-body space-y-3">
          <div id="p22-box" class="iw-subcard selected"></div>
          <div class="flex items-center justify-between">
            <span id="p22-counter" class="font-mono text-[12px] text-[var(--ink-muted)]"></span>
            <button id="p22-next" class="iw-btn iw-btn-primary">执行下一步 →</button>
          </div>
        </div>
      `;
      h2.parentNode.insertBefore(card, h2);

      const render = () => {
        const sc = scenarios[curKey];
        const st = sc.steps[curIdx];
        card.querySelector('#p22-box').innerHTML = `
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="font-mono text-[12px] font-bold text-[var(--brand-primary)]">${st.tag}</span>
            <span class="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)]">${st.status}</span>
          </div>
          <p class="text-[13.5px] leading-relaxed text-[var(--ink-secondary)] m-0">${st.msg}</p>
        `;
        card.querySelector('#p22-counter').textContent = `${sc.name} · 阶段 ${curIdx + 1} / ${sc.steps.length}`;
        card.querySelector('#p22-next').textContent = curIdx < sc.steps.length - 1 ? '执行下一步 →' : '重新演练 ↺';
      };
      card.querySelectorAll('#p22-scen .iw-pill').forEach(b => {
        b.onclick = () => {
          curKey = b.dataset.k; curIdx = 0;
          card.querySelectorAll('#p22-scen .iw-pill').forEach(x => x.classList.toggle('active', x === b));
          render();
        };
      });
      card.querySelector('#p22-next').onclick = () => {
        curIdx = (curIdx + 1) % scenarios[curKey].steps.length;
        render();
      };
      render();
    }

    // --- p39: Reading Discipline & FAQ Interactive Accordion ---
    function mountP39FaqAccordion(container) {
      const faqH2s = Array.from(container.querySelectorAll('h2')).filter(h => h.textContent.trim() !== '延伸阅读');
      faqH2s.forEach((h2, i) => {
        const det = document.createElement('details');
        det.className = 'faq-card';
        if (i === 0) det.open = true;
        const title = h2.textContent.trim();
        det.innerHTML = `<summary><span>Q${i + 1}. ${escapeHtml(title)}</span><svg class="w-4 h-4 text-[var(--ink-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></summary><div class="faq-card-body"></div>`;
        const body = det.querySelector('.faq-card-body');
        h2.parentNode.insertBefore(det, h2);
        let cur = h2.nextElementSibling;
        h2.remove();
        while (cur && cur.tagName !== 'H2' && !cur.classList.contains('faq-card')) {
          const nxt = cur.nextElementSibling;
          body.appendChild(cur);
          cur = nxt;
        }
      });
    }

    
  
if (typeof window !== 'undefined') {
  Object.assign(window, {
    openDoc, switchView, selectHarnessNode, selectCategory, toggleRecFilter, toggleFavFilter,
    setKBViewMode, toggleFeaturedExpand, toggleBookmarkById, toggleCurrentDocBookmark,
    openBookmarksDrawer, closeBookmarksDrawer, openMobileMenu, closeMobileMenu,
    openMobileToc, closeMobileToc, openCmdPalette, closeCmdPalette, renderCmdResults,
    executeCmdItem, adjustFontSize, toggleFocusMode, toggleTheme, showToast,
    copyToClipboard, filterTimeline, updateReliabilitySim, toggleP5Check, scrollToHeading, wishForTopic,
    selectForumTag, insertForumTag, fillQuestionTemplate
  })
}

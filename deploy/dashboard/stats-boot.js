(function () {
  const root = document.documentElement;
  const style = document.createElement('style');
  style.textContent = `
    html[data-stats-boot="pending"] body > .wrap { display: none !important; }
    html[data-stats-boot="pending"] body::before {
      content: '正在加载访问洞察…'; display: block; box-sizing: border-box;
      max-width: 1280px; margin: 0 auto; padding: 56px 36px;
      color: #75808d; font: 14px/1.6 -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif;
    }
  `;
  document.head.append(style);
  root.dataset.statsBoot = 'pending';
  const boot = {
    state: 'pending',
    finish(state = 'ready') {
      if (boot.state !== 'pending') return;
      boot.state = state;
      clearTimeout(timeout);
      window.removeEventListener('error', onResourceError, true);
      delete root.dataset.statsBoot;
      style.remove();
    },
  };
  function onResourceError(event) {
    const target = event.target;
    if (target instanceof HTMLLinkElement && target.hasAttribute('data-stats-style')) boot.finish('fallback');
    if (target instanceof HTMLScriptElement && target.src.includes('/stats/assets/')) boot.finish('fallback');
  }
  const timeout = setTimeout(() => boot.finish('fallback'), 4000);
  window.statsDashboardBoot = boot;
  window.addEventListener('error', onResourceError, true);
})();

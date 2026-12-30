/* ===== 顶栏右侧一行显示：金币 · 特效 · 用户名 ===== */
(function () {
  if (window.__OJ_COIN_POS_LOADED__) return;
  window.__OJ_COIN_POS_LOADED__ = true;

  // 脚本一加载就生效：预隐藏特效按钮原位置、预置用户名容器为单行 flex，避免加载瞬间闪烁
  var pre = document.createElement('style');
  pre.textContent = [
    '#oj-theme-trigger:not(.oj-theme-moved){visibility:hidden!important}',
    '.drop-menu{display:flex;align-items:center;justify-content:flex-end;width:auto;height:100%;white-space:nowrap}',
    '.drop-menu .oj-coin-moved{display:inline-flex;align-items:center;height:auto;padding:0 16px 0 0;border:none!important;white-space:nowrap}',
    '.drop-menu .oj-theme-moved{display:inline-flex;align-items:center;gap:4px;width:auto;height:auto;padding:0 16px 0 0;white-space:nowrap}'
  ].join('\n');
  document.head.appendChild(pre);

  function findCoin() {
    var items = document.querySelectorAll('.ivu-menu-item');
    for (var i = 0; i < items.length; i++) {
      if ((items[i].textContent || '').indexOf('🪙') >= 0) return items[i];
    }
    return null;
  }

  function ensure() {
    var drop = document.querySelector('.drop-menu');
    if (!drop) return;
    var coin = findCoin();
    var theme = document.getElementById('oj-theme-trigger');

    // 容器改为单行 flex
    drop.style.display = 'flex';
    drop.style.alignItems = 'center';
    drop.style.justifyContent = 'flex-end';
    drop.style.width = 'auto';
    drop.style.height = '100%';
    drop.style.whiteSpace = 'nowrap';

    if (coin && coin.parentElement !== drop) {
      var old = drop.querySelector('.oj-coin-moved');
      if (old && old !== coin) old.remove();
      coin.classList.add('oj-coin-moved');
      coin.style.cssText = 'display:inline-flex;align-items:center;height:auto;padding:0 16px 0 0;'
        + 'border:none!important;font-size:14px;color:#5a6b82;cursor:default;white-space:nowrap';
      drop.insertBefore(coin, drop.firstChild);
    }

    if (theme && theme.parentElement !== drop) {
      var oldT = drop.querySelector('.oj-theme-moved');
      if (oldT && oldT !== theme) oldT.remove();
      theme.classList.add('oj-theme-moved');
      theme.style.cssText = 'position:static!important;right:auto!important;top:auto!important;'
        + 'display:inline-flex;align-items:center;gap:4px;width:auto;height:auto;'
        + 'padding:0 16px 0 0;font-size:14px;white-space:nowrap';
      var afterCoin = drop.querySelector('.oj-coin-moved');
      drop.insertBefore(theme, afterCoin ? afterCoin.nextSibling : drop.firstChild);
    }
  }

  ensure();
  setInterval(ensure, 1000);

  // 金币节点一出现（同一微任务批）立刻搬运，消除加载闪烁；轮询仅作兜底
  var pending = false;
  function quick() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; ensure(); });
  }
  try {
    var mo = new MutationObserver(quick);
    function attach() {
      var app = document.body && document.body.querySelector('div');
      if (app) mo.observe(app, { childList: true, subtree: true });
      else setTimeout(attach, 50);
    }
    attach();
  } catch (e) {}
})();

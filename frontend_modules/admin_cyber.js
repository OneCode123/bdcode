/* ===== Admin: 新增「庆祝特效」下拉, 绑定 websiteConfig.ac_celebrate_style ===== */
(function () {
  if (window.__acStyleAdmin) return; window.__acStyleAdmin = 1;
  var STYLE_KEY = 'ac_celebrate_style';
  function findVue() {
    var app = document.getElementById('app');
    if (!app || !app.__vue__) return null;
    var found = null;
    (function walk(v) {
      if (found || !v) return;
      if (v.websiteConfig && typeof v.websiteConfig === 'object') { found = v; return; }
      var ch = v.$children || []; for (var i = 0; i < ch.length; i++) walk(ch[i]);
    })(app.__vue__);
    return found;
  }
  function ensure() {
    if (document.getElementById('ac-style-wrap')) return;
    var comp = findVue(); if (!comp) return;
    if (!comp.websiteConfig) return;
    if (comp.websiteConfig[STYLE_KEY] == null) { try { comp.$set(comp.websiteConfig, STYLE_KEY, 'fireworks'); } catch (e) {} }
    var labels = [].slice.call(document.querySelectorAll('.el-form-item__label')), lab = null;
    for (var j = 0; j < labels.length; j++) { if ((labels[j].textContent || '').indexOf('显示副标题') >= 0) { lab = labels[j]; break; } }
    if (!lab) return;
    var item = lab.closest ? lab.closest('.el-form-item') : null; if (!item) return;
    var col = (item.closest ? item.closest('.el-col') : null) || item.parentNode; if (!col || !col.parentNode) return;
    var wrap = document.createElement('div');
    wrap.className = col.className || 'el-col el-col-8'; wrap.id = 'ac-style-wrap';
    wrap.innerHTML =
      '<div class="el-form-item"><label class="el-form-item__label">庆祝特效</label>' +
      '<div class="el-form-item__content"><select id="ac-style-sel" style="width:100%;height:36px;line-height:36px;border:1px solid #d1dbe5;border-radius:4px;padding:0 8px;background:#fff;color:#1f2d3d;font-size:14px;box-sizing:border-box;">' +
      '<option value="fireworks">经典烟花</option><option value="cyber">赛博判题 (V4)</option></select>' +
      '<div style="color:#8492a6;font-size:12px;line-height:1.5;">选择提交通过时播放的庆祝动画；保存后生效。</div>' +
      '</div></div>';
    col.parentNode.insertBefore(wrap, col.nextSibling);
    var sel = wrap.querySelector('#ac-style-sel');
    sel.value = comp.websiteConfig[STYLE_KEY] || 'fireworks';
    sel.addEventListener('change', function () { try { comp.$set(comp.websiteConfig, STYLE_KEY, sel.value); } catch (e) {} });
  }
  var tries = 0;
  var iv = setInterval(function () { ensure(); if (document.getElementById('ac-style-wrap') || ++tries > 150) clearInterval(iv); }, 700);
  window.addEventListener('hashchange', function () { tries = 0; setTimeout(ensure, 400); setTimeout(ensure, 1200); });
})();

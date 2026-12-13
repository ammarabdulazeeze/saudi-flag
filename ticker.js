// الشريط المتحرك: غيّر العبارة من هنا
(function () {
  var TEXT = 'يامال العز نرددها وجنودنا تجسدها';
  var css = '.tk{position:fixed;left:0;right:0;bottom:0;z-index:25;height:48px;overflow:hidden;direction:ltr;background:linear-gradient(90deg,#004d26,#006c35 50%,#004d26);border-top:2px solid #c9a54a;box-shadow:0 -4px 18px rgba(0,0,0,.3);padding-bottom:env(safe-area-inset-bottom)}' +
    '.tk-in{display:flex;width:max-content;height:48px;align-items:center;animation:tk 22s linear infinite}' +
    '.tk-in span{direction:rtl;white-space:nowrap;font:700 19px Tajawal,sans-serif;color:#fff;padding:0 28px}' +
    '.tk-in i{color:#c9a54a;font-style:normal;font-size:16px}' +
    '@keyframes tk{from{transform:translateX(-50%)}to{transform:translateX(0)}}' +
    'body.clean .tk{opacity:1}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var item = '<span>' + TEXT + '</span><i>✦</i>', half = '';
  for (var k = 0; k < 8; k++) half += item;
  var d = document.createElement('div'); d.className = 'tk'; d.setAttribute('aria-label', TEXT);
  d.innerHTML = '<div class="tk-in">' + half + half + '</div>';
  document.body.appendChild(d);
})();

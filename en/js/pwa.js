// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — cài như một ứng dụng và dùng khi không có mạng (đăng ký sw.js). */
(function () {
  'use strict';
  const AL = window.AL || {};
  const say = (t, mood) => AL.app && AL.app.say(t, mood);
  // Đợi linh vật nói xong câu đang dở (ví dụ lời chào lần đầu) rồi mới báo
  const sayLater = (t, tries = 30) => {
    const m = document.getElementById('mascot');
    if (m && m.classList.contains('talk') && tries > 0) setTimeout(() => sayLater(t, tries - 1), 1000);
    else say(t);
  };
  const btn = document.getElementById('install-btn');

  // Nút "Cài ứng dụng": chỉ hiện khi trình duyệt cho phép cài (Chrome, Edge, Android…)
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    if (btn) btn.hidden = false;
  });
  if (btn) btn.addEventListener('click', async () => {
    const menu = document.getElementById('hdr-menu'), mb = document.getElementById('menu-btn');
    if (menu) menu.classList.remove('open');
    if (mb) mb.setAttribute('aria-expanded', 'false');
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    btn.hidden = true;
    if (outcome === 'accepted') say('Aurora-LAB is installed! You can now open it like an app, even without an internet connection.', 'win');
  });
  window.addEventListener('appinstalled', () => { deferred = null; if (btn) btn.hidden = true; });

  window.addEventListener('offline', () => say('You are offline now, but the lab keeps working as usual.'));

  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  // sw.js nằm ở gốc trang; tính từ vị trí tệp này nên đúng cho cả bản tiếng Việt và tiếng Anh
  const root = new URL('../../', document.currentScript.src);
  const hadController = !!navigator.serviceWorker.controller;
  let notified = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (notified) return;
    notified = true;
    if (hadController) sayLater('Aurora-LAB has just been updated. Reload the page when you are ready to use the latest version.');
    else sayLater('Aurora-LAB is now saved on this device: next time you can open and use it even without an internet connection.');
  });
  const register = () => navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname }).catch(() => {});
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
})();

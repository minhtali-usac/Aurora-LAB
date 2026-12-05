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
    if (outcome === 'accepted') say('Đã cài Aurora-LAB! Từ giờ bạn mở nó như một ứng dụng, kể cả khi không có mạng.', 'win');
  });
  window.addEventListener('appinstalled', () => { deferred = null; if (btn) btn.hidden = true; });

  window.addEventListener('offline', () => say('Mất kết nối mạng rồi, nhưng phòng thí nghiệm vẫn chạy bình thường nhé.'));

  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  // sw.js nằm ở gốc trang; tính từ vị trí tệp này nên đúng cho cả bản tiếng Việt và tiếng Anh
  const root = new URL('../../', document.currentScript.src);
  const hadController = !!navigator.serviceWorker.controller;
  let notified = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (notified) return;
    notified = true;
    if (hadController) sayLater('Aurora-LAB vừa có bản cập nhật. Tải lại trang khi bạn sẵn sàng để dùng bản mới nhất.');
    else sayLater('Aurora-LAB đã được lưu vào máy: lần sau bạn có thể mở và dùng ngay cả khi không có mạng.');
  });
  const register = () => navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname }).catch(() => {});
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
})();

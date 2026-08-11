/* ============================================================
   TICKETSYNC — SHARED FOOTER (Mobile Bottom Nav + FAB)
   Injects the mobile navigation footer used across all app pages.
   Include via: <script src="footer.js"></script>
   The active item is highlighted automatically based on the URL.
   ============================================================ */

(function () {
  'use strict';

  // Nav items in display order. `match` lists the page filenames
  // that should highlight this item as active.
  var NAV_ITEMS = [
    { href: 'dashboard.html',    icon: 'dashboard',            label: 'Home',    match: ['dashboard.html', ''] },
    { href: 'my-tickets.html',   icon: 'confirmation_number',  label: 'Tickets', match: ['my-tickets.html', 'ticket-detail.html'] },
    { fab: true },
    { href: 'notifications.html', icon: 'notifications',       label: 'Alerts',  match: ['notifications.html'] },
    { href: 'settings.html',     icon: 'person',               label: 'Profile', match: ['settings.html'] }
  ];

  function currentPage() {
    var path = window.location.pathname.split('/').pop();
    return path || 'dashboard.html';
  }

  function buildNav() {
    var page = currentPage();

    var fab =
      '<a href="raise-complaint.html" class="mobile-fab">' +
        '<span class="material-symbols-outlined" style="font-size:28px;color:white;">add</span>' +
      '</a>';

    var items = NAV_ITEMS.map(function (item) {
      if (item.fab) {
        return '<div></div><!-- FAB gap -->';
      }
      var isActive = item.match.indexOf(page) !== -1;
      var activeClass = isActive ? ' active' : '';
      var fillStyle = isActive ? ' style="font-variation-settings:\'FILL\' 1"' : '';
      return (
        '<a href="' + item.href + '" class="mobile-nav-item' + activeClass + '">' +
          '<span class="material-symbols-outlined"' + fillStyle + '>' + item.icon + '</span>' +
          item.label +
        '</a>'
      );
    }).join('');

    var nav =
      '<nav class="mobile-nav glass-header" style="border-top:1px solid rgba(255,255,255,0.2);">' +
        items +
      '</nav>';

    return fab + nav;
  }

  function injectFooter() {
    // Avoid duplicate injection.
    if (document.querySelector('.mobile-nav[data-shared-footer]')) return;

    var wrapper = document.createElement('div');
    wrapper.innerHTML = buildNav();

    var nodes = Array.prototype.slice.call(wrapper.childNodes);
    nodes.forEach(function (node) {
      if (node.classList && node.classList.contains('mobile-nav')) {
        node.setAttribute('data-shared-footer', '');
      }
      document.body.appendChild(node);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectFooter);
  } else {
    injectFooter();
  }
})();

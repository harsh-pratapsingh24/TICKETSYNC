/* ============================================================
   TICKETSYNC — GLOBAL JAVASCRIPT
   Shared across all pages. Include via: <script src="global.js"></script>
   ============================================================ */

(function () {
  'use strict';

  /* ────────────────────────────────────────────────────────────
     SMART HEADER — hide on scroll-down, reveal on scroll-up
     Uses CSS classes defined in global.css:
       .layout-header--hidden   → transform: translateY(-100%)
       .layout-header--scrolled → elevated glass shadow
     ──────────────────────────────────────────────────────────── */
  function initSmartHeader() {
    const header = document.querySelector('.layout-header');
    if (!header) return;

    const SCROLL_THRESHOLD   = 10;   // px — minimum scroll delta to react
    const SCROLLED_THRESHOLD = 60;   // px — past this, add the "scrolled" elevated style

    let lastScrollY    = window.scrollY;
    let ticking        = false; // rAF guard

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }

    function updateHeader() {
      const currentScrollY = window.scrollY;
      const delta          = currentScrollY - lastScrollY;

      // ── Scrolled elevation ──────────────────────────────────
      if (currentScrollY > SCROLLED_THRESHOLD) {
        header.classList.add('layout-header--scrolled');
      } else {
        header.classList.remove('layout-header--scrolled');
      }

      // ── Hide / Show ─────────────────────────────────────────
      // Always show at the very top (avoids hiding on bounce/overscroll)
      if (currentScrollY <= SCROLLED_THRESHOLD) {
        header.classList.remove('layout-header--hidden');
      } else if (delta > SCROLL_THRESHOLD) {
        // Scrolling DOWN  → hide
        header.classList.add('layout-header--hidden');
      } else if (delta < -SCROLL_THRESHOLD) {
        // Scrolling UP  → show
        header.classList.remove('layout-header--hidden');
      }

      lastScrollY = currentScrollY;
      ticking     = false;
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // Run once on page load so state is always correct
    updateHeader();
  }

  /* ────────────────────────────────────────────────────────────
     LANDING PAGE — floating pill nav shrink on scroll
     The index.html uses a pill nav (#topnav), not .layout-header.
     ──────────────────────────────────────────────────────────── */
  function initLandingNav() {
    const topnav = document.getElementById('topnav');
    if (!topnav) return;

    const nav = topnav.querySelector('nav');
    if (!nav) return;

    let lastY   = window.scrollY;
    let ticking = false;

    function update() {
      const y     = window.scrollY;
      const delta = y - lastY;

      if (y > 50) {
        // Shrink pill + move closer to top
        nav.style.height = '54px';
        topnav.style.top = '10px';
      } else {
        nav.style.height = '64px';
        topnav.style.top = '24px';
      }

      // Hide pill on scroll-down past threshold, reveal on scroll-up
      if (y > 120 && delta > 8) {
        topnav.style.transform = 'translateX(-50%) translateY(-120%)';
        topnav.style.opacity   = '0';
      } else if (delta < -4) {
        topnav.style.transform = 'translateX(-50%) translateY(0)';
        topnav.style.opacity   = '1';
      }

      lastY   = y;
      ticking = false;
    }

    topnav.style.transition = 'top 0.3s ease, opacity 0.35s ease, transform 0.35s cubic-bezier(0.4,0,0.2,1)';

    window.addEventListener('scroll', () => {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  /* ────────────────────────────────────────────────────────────
     TICKET CARD — subtle press micro-interaction
     ──────────────────────────────────────────────────────────── */
  function initCardInteractions() {
    document.querySelectorAll('.glass-card-interactive').forEach(card => {
      card.addEventListener('mousedown', () => {
        card.style.transform = 'scale(0.985)';
      });
      card.addEventListener('mouseup', () => {
        card.style.transform = '';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ────────────────────────────────────────────────────────────
     SLA BARS — animate widths on load using IntersectionObserver
     ──────────────────────────────────────────────────────────── */
  function initSLAAnimations() {
    const bars = document.querySelectorAll('.sla-fill');
    if (!bars.length) return;

    // Store target widths and collapse to 0 initially
    bars.forEach(bar => {
      bar.dataset.targetWidth = bar.style.width || '0%';
      bar.style.width = '0%';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          // Small delay so the transition is visible after element enters view
          setTimeout(() => {
            bar.style.width = bar.dataset.targetWidth;
          }, 120);
          observer.unobserve(bar);
        }
      });
    }, { threshold: 0.1 });

    bars.forEach(bar => observer.observe(bar));
  }

  /* ────────────────────────────────────────────────────────────
     SCROLL REVEAL (Global Intersection Observer)
     ──────────────────────────────────────────────────────────── */
  function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
        } else {
          entry.target.classList.remove('is-revealed');
        }
      });
    }, {
      root: null,
      threshold: 0.15, // Trigger when 15% into viewport
      rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => observer.observe(el));
  }

  /* ────────────────────────────────────────────────────────────
     REAL-TIME NOTIFICATIONS — Student status updates banner
     ──────────────────────────────────────────────────────────── */
  function injectNotificationStyles() {
    if (document.getElementById('ticketsync-notification-styles')) return;
    const style = document.createElement('style');
    style.id = 'ticketsync-notification-styles';
    style.innerHTML = `
      .ts-notification-bar {
        position: fixed;
        top: 24px;
        left: 50%;
        transform: translateX(-50%) translateY(-120%);
        width: calc(100% - 48px);
        max-width: 600px;
        background: rgba(255, 255, 255, 0.85);
        backdrop-filter: blur(20px) saturate(160%);
        -webkit-backdrop-filter: blur(20px) saturate(160%);
        border: 1px solid rgba(255, 255, 255, 0.5);
        border-radius: 20px;
        padding: 16px 20px;
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.04);
        z-index: 99999;
        display: flex;
        align-items: center;
        gap: 16px;
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.15), opacity 0.3s;
        opacity: 0;
        cursor: pointer;
      }
      .ts-notification-bar.show {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
      }
      .ts-notification-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .ts-notification-content {
        flex: 1;
        font-family: 'Inter', sans-serif;
        color: #1e293b;
      }
      .ts-notification-title {
        font-size: 14px;
        font-weight: 700;
        margin: 0 0 2px 0;
      }
      .ts-notification-desc {
        font-size: 12px;
        color: #64748b;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 400px;
      }
      .ts-notification-close {
        background: none;
        border: none;
        cursor: pointer;
        color: #94a3b8;
        padding: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: color 0.2s;
      }
      .ts-notification-close:hover {
        color: #64748b;
      }
      /* Dark mode */
      html.dark .ts-notification-bar {
        background: rgba(24, 26, 34, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4), 0 4px 12px rgba(0, 0, 0, 0.2);
      }
      html.dark .ts-notification-content {
        color: #f1f5f9;
      }
      html.dark .ts-notification-desc {
        color: #94a3b8;
      }
    `;
    document.head.appendChild(style);
  }

  function showNotificationBar(ticket, type) {
    injectNotificationStyles();
    
    const existing = document.getElementById('ts-active-notification-bar');
    if (existing) existing.remove();

    const bar = document.createElement('div');
    bar.id = 'ts-active-notification-bar';
    bar.className = 'ts-notification-bar';

    let icon = 'info';
    let iconBg = 'rgba(0, 63, 177, 0.1)';
    let iconColor = 'var(--primary)';
    let title = 'Notification';
    let desc = '';

    if (type === 'raised') {
      icon = 'campaign';
      iconBg = 'rgba(245, 158, 11, 0.1)';
      iconColor = '#d97706';
      title = 'Complaint Raised Successfully';
      desc = `Complaint ${ticket.ticketId || ''} "${ticket.title || ''}" has been raised.`;
    } else if (type === 'assigned') {
      icon = 'person';
      iconBg = 'rgba(37, 99, 235, 0.1)';
      iconColor = '#2563eb';
      title = 'Complaint Assigned';
      desc = `Assigned to ${ticket.assignedToName || 'Nodal Officer'} (${ticket.assignedToRole || 'Staff'}).`;
    } else if (type === 'in_progress') {
      icon = 'sync';
      iconBg = 'rgba(37, 99, 235, 0.1)';
      iconColor = '#2563eb';
      title = 'Complaint In Progress';
      desc = `Work is now underway on your complaint ${ticket.ticketId || ''}.`;
    } else if (type === 'resolved') {
      icon = 'check_circle';
      iconBg = 'rgba(5, 150, 105, 0.1)';
      iconColor = '#059669';
      title = 'Complaint Resolved!';
      desc = `Your complaint ${ticket.ticketId || ''} is resolved. Click here to give feedback.`;
    }

    bar.innerHTML = `
      <div class="ts-notification-icon" style="background: ${iconBg}; color: ${iconColor};">
        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">${icon}</span>
      </div>
      <div class="ts-notification-content">
        <h4 class="ts-notification-title">${title}</h4>
        <p class="ts-notification-desc">${desc}</p>
      </div>
      <button class="ts-notification-close" title="Dismiss">
        <span class="material-symbols-outlined" style="font-size: 18px;">close</span>
      </button>
    `;

    bar.addEventListener('click', function(e) {
      if (e.target.closest('.ts-notification-close')) {
        e.stopPropagation();
        hide();
        return;
      }
      window.location.href = `ticket-detail.html?id=${ticket.id}`;
    });

    document.body.appendChild(bar);

    setTimeout(() => bar.classList.add('show'), 50);

    let dismissTimer = setTimeout(hide, type === 'resolved' ? 12000 : 8000);

    function hide() {
      clearTimeout(dismissTimer);
      bar.classList.remove('show');
      setTimeout(() => bar.remove(), 400);
    }
  }

  function handleStudentTicketNotifications(tickets) {
    if (!tickets || tickets.length === 0) return;

    const storageKey = 'ticketsync.notified_tickets';
    let notifiedStr = localStorage.getItem(storageKey);
    let notified = {};
    let isFirstRun = false;
    
    if (!notifiedStr) {
      notified = {};
      isFirstRun = true;
    } else {
      try {
        notified = JSON.parse(notifiedStr);
      } catch (e) {
        notified = {};
        isFirstRun = true;
      }
    }

    const now = new Date();
    const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

    tickets.forEach(ticket => {
      const ticketId = ticket.id || ticket.ticketId;
      if (!ticketId) return;

      const cached = notified[ticketId];
      const createdAt = new Date(ticket.createdAt);
      const updatedAt = new Date(ticket.updatedAt || ticket.createdAt);
      
      const isNew = !cached;
      const isRecent = createdAt > tenMinutesAgo || updatedAt > tenMinutesAgo;

      if (isNew) {
        notified[ticketId] = {
          status: ticket.status,
          assignedToEmail: ticket.assignedToEmail || ''
        };
        
        if (!isFirstRun && isRecent) {
          showNotificationBar(ticket, 'raised');
        }
      } else {
        const statusChanged = cached.status !== ticket.status;
        const assigneeChanged = cached.assignedToEmail !== (ticket.assignedToEmail || '');

        if (statusChanged || assigneeChanged) {
          notified[ticketId] = {
            status: ticket.status,
            assignedToEmail: ticket.assignedToEmail || ''
          };

          if (isRecent) {
            if (statusChanged && ticket.status === 'Resolved') {
              showNotificationBar(ticket, 'resolved');
            } else if (statusChanged && ticket.status === 'In Progress') {
              showNotificationBar(ticket, 'in_progress');
            } else if (assigneeChanged && ticket.assignedToEmail) {
              showNotificationBar(ticket, 'assigned');
            }
          }
        }
      }
    });

    localStorage.setItem(storageKey, JSON.stringify(notified));
  }

  function initRealtimeNotifications() {
    let attempts = 0;
    function check() {
      if (window.TicketSyncDB) {
        window.TicketSyncDB.onAuthStateChanged(function (user) {
          if (user && user.role === 'Student') {
            window.TicketSyncDB.subscribeToTickets(function (tickets) {
              handleStudentTicketNotifications(tickets);
            }, user.uid, 'User');
          }
        });
        return;
      }
      if (attempts++ < 50) {
        setTimeout(check, 100);
      }
    }
    check();
  }

  /* ────────────────────────────────────────────────────────────
     INIT — run everything after DOM is ready
     ──────────────────────────────────────────────────────────── */
  function init() {
    initSmartHeader();
    initLandingNav();
    initCardInteractions();
    initSLAAnimations();
    initScrollReveal();
    initRealtimeNotifications();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init(); // DOM already ready (script at bottom of body)
  }

  /* ────────────────────────────────────────────────────────────
     DARK MODE VIEW TRANSITION TOGGLE (Global)
     ──────────────────────────────────────────────────────────── */
  window.toggleTheme = function(event) {
    const html = document.documentElement;
    const isDark = html.classList.contains('dark');
    
    if (!document.startViewTransition) {
      html.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'light' : 'dark');
      return;
    }

    document.startViewTransition(() => {
      html.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'light' : 'dark');
    });
  };

})();

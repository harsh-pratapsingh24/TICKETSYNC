/* TicketSync Assistant — Comprehensive Chatbot Widget v2.0
   - Full light/dark mode aware (reads html.dark class)
   - Exhaustive FAQ data derived from actual codebase features
   - "Start Over" button to reset conversation
   - "Other" option with free-text input on every menu
   - Keyword-matching engine with email fallback
   --------------------------------------------------------- */
(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════
     1.  EXHAUSTIVE FAQ DATA
         Built from: raise-complaint.html, my-tickets.html,
         ticket-detail.html, admin-dashboard.html,
         admin-sla-analytics.html, admin-dept-performance.html,
         admin-resource-allocation.html, settings.html,
         notifications.html
     ══════════════════════════════════════════════════════════ */
  const FAQ = {
    intro: "Hi there! 👋 Welcome to the TicketSync Support Portal.\nWho are you logging in as today?",

    student: [
      /* ── Raising a Complaint ── */
      {
        id: 'raise-how',
        q: "How do I raise a complaint?",
        a: "Go to the sidebar and click 'Raise Complaint' (or hit 'New Ticket'). You'll fill out a 3-step form:\n1️⃣ Select a Category (Hostel, Mess, Wi-Fi & IT, Repair).\n2️⃣ Pick a Subcategory chip (e.g. Room Issue, Bathroom, Water Supply).\n3️⃣ Write a title (max 80 chars), describe the issue, and attach up to 3 photos/PDFs (max 10 MB each).\nThen click 'Submit Complaint'."
      },
      {
        id: 'raise-categories',
        q: "What categories can I raise a complaint in?",
        a: "TicketSync supports 4 main complaint categories:\n🏨 Hostel — Room Issue, Common Area, Bathroom, Water Supply\n🍽️ Mess — Food quality, Hygiene, Timings, Staff\n📶 Wi-Fi & IT — Internet down, Laptop/PC support, Software issues\n🔧 Repair — Electrical, Plumbing, Furniture, Civil damage\n\nThe priority and SLA deadline are auto-set based on the category you pick."
      },
      {
        id: 'raise-sla',
        q: "What is the expected resolution time after I raise a complaint?",
        a: "Resolution times (SLA) are auto-assigned by the system based on your category:\n• Hostel Room Issue → 48 Hours (High priority)\n• Mess/Food → 24 Hours (Medium priority)\n• Wi-Fi & IT → 4–8 Hours (High priority)\n• Repair/Maintenance → 48–72 Hours\n\nYou'll see the ETA on the right panel while filling the form, and on your ticket dashboard after submission."
      },
      {
        id: 'raise-attachment',
        q: "Can I attach photos or documents to my complaint?",
        a: "Yes! In Step 3 of the complaint form, you can click to upload or drag-and-drop files. You can attach up to 3 photos or PDFs, with a maximum size of 10 MB per file. Clear photos of the damage significantly speed up resolution."
      },
      {
        id: 'raise-priority',
        q: "How is the priority of my complaint set?",
        a: "Priority is automatically determined by the system based on your selected Category and Subcategory. For example, a 'Hostel Room Issue' is auto-set to High priority. You cannot manually change the priority — this ensures fair and standardised handling across all students."
      },
      {
        id: 'raise-ticket-id',
        q: "How do I find my ticket number/ID?",
        a: "After submitting, a success modal shows your ticket ID in the format BML-YYYYMM-XXXXX (e.g. BML-202506-00050). You can also find it on 'My Tickets' page. Keep this ID handy if you need to follow up."
      },

      /* ── Tracking & Status ── */
      {
        id: 'track-status',
        q: "How do I track my ticket's status?",
        a: "You have two ways:\n1. 📊 Dashboard — Shows a summary of Open (12), In Progress (5), and Resolved (84) tickets.\n2. 🎫 My Tickets — A full list of all complaints with status badges (Open, In Progress, Resolved), SLA timers, and category labels.\n\nClick any ticket to open its detailed view with a full activity timeline."
      },
      {
        id: 'track-statuses',
        q: "What do the different ticket statuses mean?",
        a: "There are 3 statuses:\n• 🟠 Open — Submitted but not yet assigned to a resolver.\n• 🔵 In Progress — Assigned and actively being worked on. The SLA timer is running.\n• 🟢 Resolved — Issue has been resolved and marked complete by the department.\n\nThe SLA bar on each ticket card shows how much time has elapsed vs. the deadline."
      },
      {
        id: 'track-sla-bar',
        q: "What does the SLA bar on my ticket card mean?",
        a: "The SLA (Service Level Agreement) bar is a visual timer showing how much of the resolution deadline has been used.\n• The bar fills from left to right as time passes.\n• If the bar turns red, the ticket has breached its SLA (overdue).\n• A green bar means the ticket is well within the deadline."
      },
      {
        id: 'track-edit',
        q: "Can I edit a ticket after submitting it?",
        a: "No — to preserve the audit trail, tickets cannot be edited after submission. This ensures accountability and prevents tampering. However, you can open the ticket detail view and add a comment with additional information to help the resolver."
      },
      {
        id: 'track-filter',
        q: "How do I filter or sort my tickets?",
        a: "On the 'My Tickets' page, you can:\n• Filter by status: All | Open | In Progress | Resolved using the tab buttons.\n• Use the 'Filter' button for more refined options.\n• Use the 'Sort' dropdown to order by date, priority, or status.\n\nThe page also shows your total ticket count (e.g. 101 Total)."
      },
      {
        id: 'track-notification',
        q: "Will I get notified when my ticket is updated?",
        a: "Yes! TicketSync sends you notifications at every key step:\n• When your ticket is assigned to a resolver.\n• When the status changes to 'In Progress' or 'Resolved'.\n• When action is required from you.\n\nYou can manage your notification preferences in Settings → Notifications."
      },

      /* ── Settings ── */
      {
        id: 'settings-dark',
        q: "How do I switch to dark mode or light mode?",
        a: "Two ways:\n1. Click the ☀️/🌙 toggle button in the top navigation bar on any page.\n2. Go to Settings → Appearance → toggle 'Dark Mode'.\n\nYour preference is saved to localStorage and applies across all pages automatically."
      },
      {
        id: 'settings-account',
        q: "How do I update my name, email, or profile photo?",
        a: "Go to Settings → Account tab. You can:\n• Update your Full Name and Email Address.\n• Click 'Change Avatar' to upload a new profile photo.\n• Click 'Save Changes' when done.\n\nYour current details show as: Name, Student ID, and Department (e.g. 2024CS0123 - Computer Science)."
      },
      {
        id: 'settings-password',
        q: "How do I change my password?",
        a: "Go to Settings → Security tab. You'll find:\n• A field for your Current Password.\n• A field for your New Password.\n• Click 'Update Password' to save.\n\nYou can also enable Two-Factor Authentication (2FA) via SMS or authenticator app from the same tab for added security."
      },
      {
        id: 'settings-notif',
        q: "How do I manage my notification preferences?",
        a: "Go to Settings → Notifications tab. You can toggle these independently:\n• Ticket Status Updates — alerts when your ticket status changes.\n• Action Required Alerts — urgent alerts when your input is needed.\n• Campus Announcements — system-wide maintenance and policy updates."
      }
    ],

    admin: [
      /* ── Executive Overview & Analytics ── */
      {
        id: 'admin-overview',
        q: "What does the Executive Overview dashboard show?",
        a: "The Admin Dashboard (Executive Overview) is your command center. It shows:\n• Overall SLA Score (e.g. 82%)\n• Total Resolved tickets (e.g. 127)\n• Total Open tickets (e.g. 14)\n• Department-wise SLA progress bars (Academics, Hostel Mgt., Finance, etc.)\n• Quick action buttons: Generate Report, Audit Report\n• Escalation flags and critical ticket alerts."
      },
      {
        id: 'admin-sla',
        q: "How do I view SLA Analytics?",
        a: "Click 'SLA Analytics' in the admin sidebar. You'll see:\n• Real-time resolution metrics and compliance rates.\n• A Priority Escalations table with tickets that have breached SLA, showing Ticket ID, Category, Resolver, and Breach Time.\n• 'Escalate' buttons for critical tickets.\n• An 'Export Report' button to download the analytics.\n\nCurrently tracked breach examples: BML-202506-00047 (Maintenance, breached 4h 12m), BML-202506-00052 (Hostel, breached 2h 05m)."
      },
      {
        id: 'admin-dept',
        q: "Where can I see department-level performance?",
        a: "Go to 'Dept. Performance' in the admin sidebar. It shows a breakdown by department including:\n• Total tickets handled per department.\n• Average resolution time.\n• SLA compliance % per department.\n• Open backlog and resolved counts.\n\nThis helps identify which departments are underperforming and need resource attention."
      },
      {
        id: 'admin-report',
        q: "How do I generate or export a compliance report?",
        a: "Two ways:\n1. In the Admin sidebar, click the blue 'Generate Report' button at the bottom.\n2. On the SLA Analytics page, click the 'Export Report' button (top-right).\n\nThis generates automated compliance documentation suitable for institutional audits and governance reviews."
      },
      {
        id: 'admin-escalate',
        q: "How do I escalate a critical/breached ticket?",
        a: "On the SLA Analytics page, scroll to 'Priority Escalations'. Tickets that have breached their SLA deadlines are listed here. Click the red 'Escalate' button next to any ticket to flag it for urgent intervention. This alerts senior staff and increases the ticket's priority in the resolver's queue."
      },

      /* ── Ticket Management ── */
      {
        id: 'admin-ticket-view',
        q: "How do I view and manage all submitted tickets?",
        a: "Click 'All Tickets' in the admin sidebar (links to ticket-detail.html). From there you can:\n• See the full ticket details, SLA countdown, and activity log.\n• View the resolver assigned, department, and current status.\n• Add internal staff notes.\n• Re-assign the ticket to a different resolver.\n• Mark the ticket as Resolved."
      },
      {
        id: 'admin-status-update',
        q: "How do I update a ticket's status?",
        a: "Open any ticket from the 'All Tickets' view. In the detail view, you'll find action buttons to:\n• Change the status (Open → In Progress → Resolved).\n• Re-assign to a different staff member.\n• Add an internal note visible only to admins/resolvers.\n• The change is logged in the activity timeline with a timestamp and your admin ID."
      },
      {
        id: 'admin-reassign',
        q: "Can I re-assign a ticket to a different staff member?",
        a: "Yes. Open the ticket detail view and look for the 'Reassign' option. You can select a different resolver from the available staff in the Resource Allocation pool. The previous resolver is notified, and the change is logged in the ticket's audit trail."
      },

      /* ── Resource Allocation ── */
      {
        id: 'admin-resource',
        q: "How do I manage staff and resource allocation?",
        a: "Go to 'Resource Allocation' in the admin sidebar. From here you can:\n• View all active staff members (resolvers) and their current workload.\n• Add new staff or sub-admins to the system.\n• View each resolver's assigned ticket count and performance.\n• Redistribute tickets for load balancing."
      },
      {
        id: 'admin-add-staff',
        q: "How do I add a new staff member or sub-admin?",
        a: "Navigate to 'Resource Allocation' in the admin sidebar. Click the option to add a new member, fill in their details (name, department, role), and submit. They'll receive an invitation to set up their account. Sub-admins can be restricted to specific departments."
      },

      /* ── System & Settings ── */
      {
        id: 'admin-system-status',
        q: "How do I check the system status?",
        a: "At the bottom of the admin sidebar, click 'System Status'. This shows the real-time health of the TicketSync platform including server uptime, database connectivity, and any scheduled maintenance windows."
      },
      {
        id: 'admin-audit',
        q: "What is the audit trail and how do I access it?",
        a: "Every action in TicketSync is logged — ticket creation, status changes, reassignments, escalations, and admin notes. The audit trail for a specific ticket is visible in the ticket's detail view (Activity Timeline). For a system-wide audit log, use the 'Audit Report' button on the Executive Overview dashboard."
      },
      {
        id: 'admin-categories',
        q: "What complaint categories and subcategories does the system support?",
        a: "The system has 4 top-level categories:\n🏨 Hostel → Room Issue, Common Area, Bathroom, Water Supply\n🍽️ Mess → Food quality, Hygiene, Timings, Staff\n📶 Wi-Fi & IT → Internet down, Device support, Software\n🔧 Repair/Maintenance → Electrical, Plumbing, Furniture, Civil\n\nSLA targets and priority levels are auto-assigned per category. The system routes tickets to the correct department automatically."
      },
      {
        id: 'admin-sla-breach',
        q: "What happens when a ticket breaches its SLA?",
        a: "When an SLA deadline is exceeded:\n1. The ticket is automatically flagged as 'SLA Breached' and appears in red on dashboards.\n2. It appears in the 'Priority Escalations' table on the SLA Analytics page.\n3. The admin receives a notification and can click 'Escalate' to trigger immediate action.\n4. All breaches are recorded in the compliance report for accountability."
      },
      {
        id: 'admin-notif',
        q: "How does the admin notification system work?",
        a: "Admins receive real-time notifications for:\n• New ticket submissions in their jurisdiction.\n• SLA breach warnings and escalation flags.\n• System status changes and maintenance alerts.\n• Staff assignment changes.\n\nNotification settings can be managed from the Settings panel accessible via the header settings icon."
      }
    ]
  };

  /* ══════════════════════════════════════════════════════════
     2.  KEYWORD MATCHING ENGINE
     ══════════════════════════════════════════════════════════ */
  const KEYWORD_MAP = [
    { keywords: ['password', 'login', 'account', 'sign in', 'signin', 'credentials', 'forgot'], id: 'settings-password', role: 'student' },
    { keywords: ['dark mode', 'light mode', 'theme', 'appearance', 'display'], id: 'settings-dark', role: 'student' },
    { keywords: ['profile', 'avatar', 'name', 'email', 'photo', 'update account'], id: 'settings-account', role: 'student' },
    { keywords: ['notification', 'alert', 'notify', 'email alert'], id: 'settings-notif', role: 'student' },
    { keywords: ['raise', 'submit', 'complaint', 'file', 'new ticket', 'report issue'], id: 'raise-how', role: 'student' },
    { keywords: ['category', 'categories', 'hostel', 'mess', 'wifi', 'repair', 'it support'], id: 'raise-categories', role: 'student' },
    { keywords: ['sla', 'resolution time', 'how long', 'deadline', 'expected time', 'eta'], id: 'raise-sla', role: 'student' },
    { keywords: ['attach', 'photo', 'upload', 'image', 'file', 'document', 'pdf'], id: 'raise-attachment', role: 'student' },
    { keywords: ['priority', 'urgent', 'critical', 'high priority'], id: 'raise-priority', role: 'student' },
    { keywords: ['ticket id', 'ticket number', 'bml', 'reference', 'ticket no'], id: 'raise-ticket-id', role: 'student' },
    { keywords: ['track', 'status', 'check status', 'where is', 'progress'], id: 'track-status', role: 'student' },
    { keywords: ['open', 'in progress', 'resolved', 'status mean'], id: 'track-statuses', role: 'student' },
    { keywords: ['sla bar', 'progress bar', 'bar mean', 'timer'], id: 'track-sla-bar', role: 'student' },
    { keywords: ['edit', 'modify', 'change ticket', 'update ticket'], id: 'track-edit', role: 'student' },
    { keywords: ['filter', 'sort', 'search tickets'], id: 'track-filter', role: 'student' },

    { keywords: ['report', 'export', 'generate', 'compliance', 'audit report'], id: 'admin-report', role: 'admin' },
    { keywords: ['escalate', 'escalation', 'breach', 'breached', 'overdue', 'sla breach'], id: 'admin-sla-breach', role: 'admin' },
    { keywords: ['sla analytics', 'analytics', 'performance metrics'], id: 'admin-sla', role: 'admin' },
    { keywords: ['department', 'dept', 'dept performance'], id: 'admin-dept', role: 'admin' },
    { keywords: ['overview', 'dashboard', 'executive'], id: 'admin-overview', role: 'admin' },
    { keywords: ['all tickets', 'manage ticket', 'ticket list', 'view ticket'], id: 'admin-ticket-view', role: 'admin' },
    { keywords: ['update status', 'change status', 'mark resolved', 'resolve ticket'], id: 'admin-status-update', role: 'admin' },
    { keywords: ['reassign', 'assign', 're-assign', 'transfer ticket'], id: 'admin-reassign', role: 'admin' },
    { keywords: ['staff', 'resource', 'allocation', 'add staff', 'sub-admin', 'new member'], id: 'admin-add-staff', role: 'admin' },
    { keywords: ['system status', 'uptime', 'server', 'health'], id: 'admin-system-status', role: 'admin' },
    { keywords: ['audit trail', 'audit log', 'activity log', 'history'], id: 'admin-audit', role: 'admin' },
    { keywords: ['category', 'categories', 'subcategory', 'hostel', 'mess', 'repair'], id: 'admin-categories', role: 'admin' },
    { keywords: ['notification', 'notify', 'alert'], id: 'admin-notif', role: 'admin' },
  ];

  const FALLBACK_MSG = "I couldn't find an exact answer for that. Please mail us at support@bmu.edu.in and our team will look into it and resolve the issue quickly. 💙";

  function findByKeyword(input, role) {
    const lower = input.toLowerCase();
    for (const entry of KEYWORD_MAP) {
      if (entry.role !== role) continue;
      if (entry.keywords.some(k => lower.includes(k))) {
        const list = FAQ[role];
        return list.find(f => f.id === entry.id) || null;
      }
    }
    return null;
  }

  /* ══════════════════════════════════════════════════════════
     3.  THEME HELPERS — reads html.dark at call time
     ══════════════════════════════════════════════════════════ */
  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  const C = {
    /* window */
    winBg()     { return isDark() ? '#111827' : '#ffffff'; },
    winBorder() { return isDark() ? 'rgba(255,255,255,0.08)' : '#e5e7eb'; },
    winShadow() { return isDark() ? '0 20px 60px rgba(0,0,0,0.6)' : '0 20px 60px rgba(0,0,0,0.12)'; },
    /* header */
    hdrBorder() { return isDark() ? 'rgba(255,255,255,0.07)' : '#f3f4f6'; },
    hdrTitle()  { return isDark() ? '#ffffff' : '#111827'; },
    hdrSub()    { return isDark() ? 'rgba(255,255,255,0.45)' : '#6b7280'; },
    hdrIconClr(){ return isDark() ? 'rgba(255,255,255,0.4)' : '#9ca3af'; },
    hdrIconHov(){ return isDark() ? 'rgba(255,255,255,0.12)' : '#f3f4f6'; },
    /* bot bubble */
    botBg()     { return isDark() ? 'rgba(255,255,255,0.07)' : '#f3f4f6'; },
    botClr()    { return isDark() ? 'rgba(255,255,255,0.92)' : '#1f2937'; },
    botBorder() { return isDark() ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'; },
    /* option button */
    optBg()     { return isDark() ? 'rgba(59,130,246,0.12)' : '#eff6ff'; },
    optClr()    { return isDark() ? '#93c5fd' : '#1d4ed8'; },
    optBorder() { return isDark() ? 'rgba(59,130,246,0.25)' : '#bfdbfe'; },
    optHovBg()  { return isDark() ? 'rgba(59,130,246,0.22)' : '#dbeafe'; },
    /* other btn */
    otherBg()   { return isDark() ? 'rgba(107,114,128,0.12)' : '#f9fafb'; },
    otherClr()  { return isDark() ? '#d1d5db' : '#374151'; },
    otherBrd()  { return isDark() ? 'rgba(255,255,255,0.1)' : '#e5e7eb'; },
    /* scrollbar */
    scrollThumb(){ return isDark() ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'; },
    /* input */
    inputBg()   { return isDark() ? 'rgba(255,255,255,0.06)' : '#f9fafb'; },
    inputClr()  { return isDark() ? '#e5e7eb' : '#111827'; },
    inputBrd()  { return isDark() ? 'rgba(255,255,255,0.1)' : '#d1d5db'; },
    inputPlc()  { return isDark() ? '#6b7280' : '#9ca3af'; },
    /* fab */
    fabShadow() { return '0 4px 14px rgba(59,130,246,0.4)'; },
  };

  /* ══════════════════════════════════════════════════════════
     4.  CHATBOT WIDGET CLASS
     ══════════════════════════════════════════════════════════ */
  class ChatbotWidget {
    constructor() {
      this.isOpen = false;
      this.role = null;
      this._buildDOM();
      this._injectStyles();
      this._listenForThemeChanges();
      this._reset(false); // initial greeting without rebuilding DOM
    }

    /* ── DOM Construction ── */
    _buildDOM() {
      /* Root container */
      this.root = document.createElement('div');
      this.root.id = 'ts-chatbot-root';
      const enabled = localStorage.getItem('chatbotEnabled') !== '0';
      Object.assign(this.root.style, {
        position: 'fixed', bottom: '24px', right: '24px',
        zIndex: '99999', display: enabled ? 'flex' : 'none', flexDirection: 'column',
        alignItems: 'flex-end', gap: '12px',
        fontFamily: "'Inter', system-ui, sans-serif"
      });

      /* Chat window */
      this.win = document.createElement('div');
      this.win.id = 'ts-chat-window';
      Object.assign(this.win.style, {
        display: 'none', flexDirection: 'column',
        width: '360px', height: '540px',
        maxHeight: 'calc(100vh - 110px)',
        borderRadius: '20px', overflow: 'hidden',
        backdropFilter: 'blur(16px)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
        opacity: '0', transform: 'translateY(12px) scale(0.97)',
      });

      /* Header */
      this.header = document.createElement('div');
      this.header.id = 'ts-chat-header';
      Object.assign(this.header.style, {
        flexShrink: '0', padding: '14px 18px',
        display: 'flex', alignItems: 'center', gap: '10px'
      });
      this.header.innerHTML = `
        <span class="material-symbols-outlined" style="color:#3b82f6;font-size:26px;flex-shrink:0;">smart_toy</span>
        <div style="flex:1;min-width:0;">
          <div id="ts-hdr-title" style="font-weight:700;font-size:14px;letter-spacing:-0.01em;">TicketSync Assistant</div>
          <div id="ts-hdr-sub" style="font-size:11px;margin-top:1px;">Role-aware Support</div>
        </div>
        <button id="ts-restart-btn" title="Start Over" style="background:none;border:none;cursor:pointer;padding:5px;border-radius:8px;display:flex;align-items:center;justify-content:center;transition:background 0.15s;">
          <span class="material-symbols-outlined" style="font-size:18px;">restart_alt</span>
        </button>
        <button id="ts-close-btn" title="Close" style="background:none;border:none;cursor:pointer;padding:5px;border-radius:8px;display:flex;align-items:center;justify-content:center;transition:background 0.15s;margin-left:2px;">
          <span class="material-symbols-outlined" style="font-size:18px;">close</span>
        </button>
      `;

      /* Messages area */
      this.body = document.createElement('div');
      this.body.id = 'ts-chat-body';
      this.body.setAttribute('data-lenis-prevent', 'true'); // Prevent Lenis from intercepting scroll (fallback)
      
      // Explicitly stop scroll events from bubbling to Window (where Lenis or other smooth scrollers listen)
      this.body.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
      this.body.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });

      Object.assign(this.body.style, {
        flex: '1', overflowY: 'auto',
        padding: '16px', display: 'flex',
        flexDirection: 'column', gap: '12px'
      });

      this.win.appendChild(this.header);
      this.win.appendChild(this.body);

      /* Spline 3D Launcher */
      this.fab = document.createElement('div');
      this.fab.id = 'ts-fab';
      this.fab.setAttribute('aria-label', 'Open Support Chat');
      Object.assign(this.fab.style, {
        width: '150px', height: '150px', 
        background: 'transparent', border: 'none',
        cursor: 'pointer', position: 'relative',
        // Ambient blue glow — drop-shadow contours to robot alpha channel
        filter: 'drop-shadow(0 0 10px rgba(0, 63, 177, 0.8)) drop-shadow(0 0 25px rgba(0, 63, 177, 0.4))',
        transition: 'filter 0.3s ease-in-out',
        // No flex/align on the container — prevents canvas distortion
      });
      
      this.fab.innerHTML = `
        <spline-viewer 
          id="ts-spline-viewer"
          url="https://prod.spline.design/I2lNQqFpD1pRfkdW/scene.splinecode"
          style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: block; pointer-events: none; background: transparent;">
        </spline-viewer>
        <!-- Unread badge -->
        <span id="ts-unread-badge" style="position: absolute; top: 8px; right: 8px; background: #2563eb; color: white; font-size: 11px; font-weight: bold; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(37,99,235,0.5); z-index: 10;">1</span>
      `;

      this.root.appendChild(this.win);
      this.root.appendChild(this.fab);
      document.body.appendChild(this.root);
      
      // Hide Spline watermark via Shadow DOM robustly
      const removeLogo = setInterval(() => {
        const viewer = document.getElementById('ts-spline-viewer');
        if (viewer && viewer.shadowRoot) {
          const logo = viewer.shadowRoot.querySelector('#logo') || viewer.shadowRoot.querySelector('a[href*="spline.design"]');
          if (logo) {
            logo.style.display = 'none';
            logo.remove();
            clearInterval(removeLogo);
          }
        }
      }, 500);
      
      // Inject Spline script if not present
      if (!document.querySelector('script[src="https://unpkg.com/@splinetool/viewer@1.9.5/build/spline-viewer.js"]')) {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = 'https://unpkg.com/@splinetool/viewer@1.9.5/build/spline-viewer.js';
        document.head.appendChild(script);
      }

      /* Events */
      this.fab.addEventListener('click', () => this._toggle());
      this.header.querySelector('#ts-close-btn').addEventListener('click', () => this._toggle());
      this.header.querySelector('#ts-restart-btn').addEventListener('click', () => this._reset(true));

      this.fab.addEventListener('mouseenter', () => {
        // Intensify glow on hover — no scale() to preserve canvas crispness
        this.fab.style.filter = 'drop-shadow(0 0 18px rgba(0, 63, 177, 1)) drop-shadow(0 0 40px rgba(0, 63, 177, 0.6)) brightness(1.1)';
      });
      this.fab.addEventListener('mouseleave', () => {
        this.fab.style.filter = 'drop-shadow(0 0 10px rgba(0, 63, 177, 0.8)) drop-shadow(0 0 25px rgba(0, 63, 177, 0.4))';
      });

      this._applyTheme();
    }

    /* ── Styles ── */
    _injectStyles() {
      const style = document.createElement('style');
      style.id = 'ts-chatbot-styles';
      style.textContent = `
        #ts-chat-body::-webkit-scrollbar { width: 5px; }
        #ts-chat-body::-webkit-scrollbar-track { background: transparent; }
        #ts-chat-body::-webkit-scrollbar-thumb { border-radius: 4px; }
        .ts-opt-btn:hover { opacity: 0.9; }
        .ts-hdr-icon-btn:hover { background: var(--ts-hdr-icon-hov) !important; }
      `;
      document.head.appendChild(style);
    }

    /* ── Theme Application ── */
    _applyTheme() {
      /* Window */
      Object.assign(this.win.style, {
        background: C.winBg(),
        border: `1px solid ${C.winBorder()}`,
        boxShadow: C.winShadow(),
      });

      /* Header */
      Object.assign(this.header.style, {
        borderBottom: `1px solid ${C.hdrBorder()}`,
        background: 'transparent',
      });
      const hdrTitle = this.header.querySelector('#ts-hdr-title');
      const hdrSub   = this.header.querySelector('#ts-hdr-sub');
      if (hdrTitle) hdrTitle.style.color = C.hdrTitle();
      if (hdrSub)   hdrSub.style.color   = C.hdrSub();

      /* Header icon buttons */
      this.header.querySelectorAll('button').forEach(btn => {
        btn.style.color = C.hdrIconClr();
      });

      /* Scrollbar thumb */
      const sbStyle = document.getElementById('ts-chatbot-styles');
      if (sbStyle) {
        sbStyle.textContent = `
          #ts-chat-body { scrollbar-width: thin; scrollbar-color: ${C.scrollThumb()} transparent; }
          #ts-chat-body::-webkit-scrollbar { width: 5px; }
          #ts-chat-body::-webkit-scrollbar-track { background: transparent; }
          #ts-chat-body::-webkit-scrollbar-thumb { background: ${C.scrollThumb()}; border-radius: 4px; }
          .ts-opt-btn:hover { opacity: 0.9; }
          .ts-hdr-icon-btn:hover { background: var(--ts-hdr-icon-hov) !important; }
        `;
      }
    }

    /* ── Listen for theme changes (MutationObserver on html.dark) ── */
    _listenForThemeChanges() {
      const observer = new MutationObserver(() => {
        this._applyTheme();
        // Re-theme all existing bubbles and buttons
        this.body.querySelectorAll('[data-ts-bubble="bot"]').forEach(el => {
          el.style.background = C.botBg();
          el.style.color = C.botClr();
          el.style.border = `1px solid ${C.botBorder()}`;
        });
        this.body.querySelectorAll('[data-ts-btn="opt"]').forEach(el => {
          el.style.background = C.optBg();
          el.style.color = C.optClr();
          el.style.border = `1px solid ${C.optBorder()}`;
        });
        this.body.querySelectorAll('[data-ts-btn="other"]').forEach(el => {
          el.style.background = C.otherBg();
          el.style.color = C.otherClr();
          el.style.border = `1px solid ${C.otherBrd()}`;
        });
        this.body.querySelectorAll('[data-ts-input]').forEach(el => {
          el.style.background = C.inputBg();
          el.style.color = C.inputClr();
          el.style.border = `1px solid ${C.inputBrd()}`;
        });
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }

    /* ── Open / Close ── */
    _toggle() {
      this.isOpen = !this.isOpen;
      
      // Badge state logic (hide on first open)
      const badge = document.getElementById('ts-unread-badge');
      if (badge && this.isOpen) {
        badge.style.display = 'none';
      }

      if (this.isOpen) {
        this.win.style.display = 'flex';
        requestAnimationFrame(() => {
          this.win.style.opacity = '1';
          this.win.style.transform = 'translateY(0) scale(1)';
        });
        this._scrollBottom();
      } else {
        this.win.style.opacity = '0';
        this.win.style.transform = 'translateY(12px) scale(0.97)';
        setTimeout(() => { this.win.style.display = 'none'; }, 250);
      }
    }

    /* ── Reset / Start Over ── */
    _reset(animate = true) {
      this.role = null;
      this.body.innerHTML = '';
      const push = () => {
        this._botMsg(FAQ.intro, [
          { label: '🎓  I am a Student', action: () => this._selectRole('student') },
          { label: '🛠️  I am an Admin',  action: () => this._selectRole('admin') }
        ]);
      };
      if (animate) {
        setTimeout(push, 100);
      } else {
        push();
      }
    }

    /* ── Role Selection ── */
    _selectRole(role) {
      this.role = role;
      const label = role === 'student' ? '🎓 I am a Student' : '🛠️ I am an Admin';
      this._userMsg(label);
      setTimeout(() => {
        this._showMainMenu();
      }, 400);
    }

    /* ── Show main FAQ menu ── */
    _showMainMenu() {
      const name = this.role === 'student' ? 'Student' : 'Admin';
      const prompt = `Great! Here are some common ${name} questions. Pick one or type your own below 👇`;
      const faqs = FAQ[this.role];
      const opts = faqs.map(f => ({
        label: f.q,
        action: () => this._handleFAQ(f)
      }));
      // "Other" always appended
      opts.push({
        label: '✏️  Other / I have a different question',
        isOther: true,
        action: () => this._showFreeTextInput()
      });
      this._botMsg(prompt, opts);
    }

    /* ── Handle FAQ click ── */
    _handleFAQ(faq) {
      this._userMsg(faq.q);
      setTimeout(() => {
        this._botMsg(faq.a);
        setTimeout(() => {
          this._botMsg("Anything else I can help you with?", [
            { label: '🔙  Back to main menu', action: () => this._showMainMenu() },
            { label: '✏️  Other / I have a different question', isOther: true, action: () => this._showFreeTextInput() }
          ]);
        }, 700);
      }, 450);
    }

    /* ── Free-text input ── */
    _showFreeTextInput() {
      const wrapper = document.createElement('div');
      wrapper.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

      const lbl = document.createElement('div');
      lbl.textContent = "Sure! Type your question below and I'll do my best to help:";
      lbl.style.cssText = `font-size:13px;line-height:1.5;color:${C.botClr()};`;

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;';

      const input = document.createElement('input');
      input.setAttribute('data-ts-input', '1');
      input.type = 'text';
      input.placeholder = 'e.g. how do I reset my password?';
      Object.assign(input.style, {
        flex: '1', padding: '9px 12px', borderRadius: '10px',
        fontSize: '13px', fontFamily: 'inherit', outline: 'none',
        background: C.inputBg(), color: C.inputClr(),
        border: `1px solid ${C.inputBrd()}`,
      });

      const sendBtn = document.createElement('button');
      sendBtn.innerHTML = `<span class="material-symbols-outlined" style="font-size:18px;">send</span>`;
      Object.assign(sendBtn.style, {
        padding: '9px 12px', borderRadius: '10px', border: 'none',
        background: '#3b82f6', color: '#fff', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'opacity 0.15s'
      });

      const submit = () => {
        const val = input.value.trim();
        if (!val) return;
        wrapper.remove();
        this._userMsg(val);
        setTimeout(() => this._handleFreeText(val), 450);
      };

      sendBtn.addEventListener('click', submit);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });

      row.appendChild(input);
      row.appendChild(sendBtn);
      wrapper.appendChild(lbl);
      wrapper.appendChild(row);
      this.body.appendChild(wrapper);
      this._scrollBottom();
      setTimeout(() => input.focus(), 50);
    }

    /* ── Free-text keyword matching ── */
    _handleFreeText(text) {
      const match = findByKeyword(text, this.role);
      if (match) {
        this._botMsg(match.a);
        setTimeout(() => {
          this._botMsg("Anything else I can help you with?", [
            { label: '🔙  Back to main menu', action: () => this._showMainMenu() },
            { label: '✏️  Ask another question', isOther: true, action: () => this._showFreeTextInput() }
          ]);
        }, 700);
      } else {
        this._botMsg(FALLBACK_MSG);
        setTimeout(() => {
          this._botMsg("Is there anything else I can help you with?", [
            { label: '🔙  Back to main menu', action: () => this._showMainMenu() },
            { label: '✏️  Try a different question', isOther: true, action: () => this._showFreeTextInput() }
          ]);
        }, 700);
      }
    }

    /* ══════════════════════════════════════════════════════
       RENDER HELPERS
       ══════════════════════════════════════════════════════ */
    _botMsg(text, options = null) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;align-items:flex-start;max-width:100%;';

      /* Bubble */
      const bubble = document.createElement('div');
      bubble.setAttribute('data-ts-bubble', 'bot');
      Object.assign(bubble.style, {
        padding: '10px 14px', borderRadius: '16px 16px 16px 4px',
        fontSize: '13px', lineHeight: '1.6',
        wordBreak: 'break-word', maxWidth: '90%',
        whiteSpace: 'pre-wrap',
        background: C.botBg(), color: C.botClr(),
        border: `1px solid ${C.botBorder()}`,
      });
      bubble.textContent = text;
      wrap.appendChild(bubble);

      /* Options */
      if (options && options.length > 0) {
        const optWrap = document.createElement('div');
        optWrap.style.cssText = 'display:flex;flex-direction:column;gap:5px;width:100%;margin-top:2px;';

        options.forEach(opt => {
          const btn = document.createElement('button');
          btn.className = 'ts-opt-btn';
          btn.textContent = opt.label;

          const isOther = !!opt.isOther;
          Object.assign(btn.style, {
            padding: '8px 12px', borderRadius: '10px',
            fontSize: '12px', fontWeight: '600',
            textAlign: 'left', cursor: 'pointer',
            fontFamily: 'inherit', transition: 'background 0.15s ease',
            background: isOther ? C.otherBg() : C.optBg(),
            color:      isOther ? C.otherClr() : C.optClr(),
            border:     `1px solid ${isOther ? C.otherBrd() : C.optBorder()}`,
          });

          if (isOther) {
            btn.setAttribute('data-ts-btn', 'other');
          } else {
            btn.setAttribute('data-ts-btn', 'opt');
            btn.addEventListener('mouseenter', () => { btn.style.background = C.optHovBg(); });
            btn.addEventListener('mouseleave', () => { btn.style.background = C.optBg(); });
          }

          btn.addEventListener('click', () => {
            // Disable all siblings after click
            Array.from(optWrap.children).forEach(c => {
              c.disabled = true;
              c.style.opacity = '0.45';
              c.style.cursor = 'default';
            });
            opt.action();
          });

          optWrap.appendChild(btn);
        });
        wrap.appendChild(optWrap);
      }

      this.body.appendChild(wrap);
      this._scrollBottom();
    }

    _userMsg(text) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;justify-content:flex-end;';

      const bubble = document.createElement('div');
      Object.assign(bubble.style, {
        padding: '10px 14px',
        borderRadius: '16px 16px 4px 16px',
        fontSize: '13px', lineHeight: '1.5',
        maxWidth: '80%', wordBreak: 'break-word',
        background: '#3b82f6', color: '#ffffff',
        fontWeight: '500',
      });
      bubble.textContent = text;
      wrap.appendChild(bubble);
      this.body.appendChild(wrap);
      this._scrollBottom();
    }

    _scrollBottom() {
      setTimeout(() => {
        if (this.body.scrollTo) {
          this.body.scrollTo({
            top: this.body.scrollHeight,
            behavior: 'smooth'
          });
        } else {
          this.body.scrollTop = this.body.scrollHeight;
        }
      }, 100);
    }
  }

  /* ══════════════════════════════════════════════════════════
     5.  INIT
     ══════════════════════════════════════════════════════════ */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new ChatbotWidget());
  } else {
    new ChatbotWidget();
  }

})();

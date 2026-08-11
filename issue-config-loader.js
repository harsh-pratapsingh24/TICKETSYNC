// issue-config-loader.js
// Powers raise-complaint.html — auth, cascading dropdowns, submit

import { ISSUE_CONFIG, getDepartments, getSubcategories, getIssues, getSeverity, severityToPriority, requiresRoom } from './issue-config.js';

/* ── State ─────────────────────────────────────────────────── */
let selectedDepartment = '';
let selectedSubcategory = '';
let selectedIssue = '';
let attachmentFile = null;

/* ── Auth ──────────────────────────────────────────────────── */
// Wait for firebase-db.js to expose window.TicketSyncDB
async function waitForDB(maxMs = 5000) {
  const start = Date.now();
  while (!window.TicketSyncDB) {
    if (Date.now() - start > maxMs) return null;
    await new Promise(r => setTimeout(r, 80));
  }
  return window.TicketSyncDB;
}

waitForDB().then(db => {
  if (!db) {
    console.warn('TicketSyncDB not available');
    return;
  }

  document.getElementById('logout-btn').addEventListener('click', async e => {
    e.preventDefault();
    await db.signOut();
    window.location.href = 'login.html';
  });

  db.onAuthStateChanged(user => {
    if (!user) { window.location.href = 'login.html'; return; }
    const initials = user.name
      ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
      : user.email ? user.email.substring(0, 2).toUpperCase() : '?';
    document.getElementById('header-avatar').textContent = initials;
    document.getElementById('sidebar-name').textContent = user.name || 'Student';
    document.getElementById('sidebar-org').textContent = user.organization || 'TicketSync';
  });
});

/* ── Progressive step reveal ───────────────────────────────── */
function revealStep(blockId) {
  const el = document.getElementById(blockId);
  if (!el) return;
  el.classList.remove('step-hidden');
  el.classList.add('step-reveal');
  setTimeout(() => el.classList.remove('step-reveal'), 400);
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function collapseStep(blockId, summaryId, inputId, label) {
  const summary = document.getElementById(summaryId);
  const input = document.getElementById(inputId);
  if (summary) {
    summary.style.display = 'block';
    summary.innerHTML = `<span class="step-summary"><span class="material-symbols-outlined" style="font-size:14px;">check_circle</span>${label}</span>`;
  }
  if (input) input.style.display = 'none';
}

function expandStep(blockId, summaryId, inputId) {
  const summary = document.getElementById(summaryId);
  const input = document.getElementById(inputId);
  if (summary) summary.style.display = 'none';
  if (input) input.style.display = '';
}

/* ── Dropdown helpers ──────────────────────────────────────── */
function renderList(listId, items, onSelect) {
  const el = document.getElementById(listId);
  if (!items.length) {
    el.innerHTML = '<div class="ss-empty">No matches</div>';
    return;
  }
  el.innerHTML = items.map(item => `
    <div class="ss-option" data-value="${item}">${item}</div>
  `).join('');
  el.querySelectorAll('.ss-option').forEach(opt => {
    opt.addEventListener('click', () => onSelect(opt.dataset.value));
  });
}

window.toggleSelect = function(name) {
  const el = document.getElementById(`ss-${name}`);
  if (el.classList.contains('disabled')) return;
  const isOpen = el.classList.contains('open');
  // Close all
  document.querySelectorAll('.searchable-select.open').forEach(s => s.classList.remove('open'));
  if (!isOpen) el.classList.add('open');
};

window.filterSelect = function(name, query) {
  const allItems = name === 'department'
    ? getDepartments()
    : name === 'subcategory'
    ? getSubcategories(selectedDepartment)
    : getIssues(selectedDepartment, selectedSubcategory);
  const filtered = allItems.filter(i => i.toLowerCase().includes(query.toLowerCase()));
  const handler = name === 'department' ? selectDepartment
    : name === 'subcategory' ? selectSubcategory
    : selectIssue;
  renderList(`ss-${name}-list`, filtered, handler);
};

// Close dropdowns on outside click
document.addEventListener('click', e => {
  if (!e.target.closest('.searchable-select')) {
    document.querySelectorAll('.searchable-select.open').forEach(s => s.classList.remove('open'));
  }
});

/* ── Selection handlers ────────────────────────────────────── */
function selectDepartment(value) {
  selectedDepartment = value;
  selectedSubcategory = '';
  selectedIssue = '';

  document.getElementById('ss-department-value').textContent = value;
  document.getElementById('ss-department-value').classList.remove('ss-placeholder');
  document.getElementById('ss-department').classList.remove('open');

  // Collapse step 1, reveal step 2
  collapseStep('step-block-1', 'step-1-summary', 'step-1-input', value);
  document.getElementById('step-1-summary').querySelector('.step-summary').onclick = () => {
    expandStep('step-block-1', 'step-1-summary', 'step-1-input');
  };

  // Reset & reveal step 2
  document.getElementById('ss-subcategory-value').textContent = 'Choose a subcategory';
  document.getElementById('ss-subcategory-value').classList.add('ss-placeholder');
  document.getElementById('ss-subcategory').classList.remove('disabled');
  document.getElementById('step-num-2').className = 'step-number-active';
  expandStep('step-block-2', 'step-2-summary', 'step-2-input');
  renderList('ss-subcategory-list', getSubcategories(value), selectSubcategory);
  revealStep('step-block-2');

  // Hide steps 3+
  document.getElementById('ss-issue-value').textContent = 'Choose a specific issue';
  document.getElementById('ss-issue-value').classList.add('ss-placeholder');
  document.getElementById('ss-issue').classList.add('disabled');
  document.getElementById('step-num-3').className = 'step-number-inactive';
  document.getElementById('ss-issue-list').innerHTML = '';
  document.getElementById('step-block-3').classList.add('step-hidden');
  document.getElementById('step-block-5').classList.add('step-hidden');

  hideRoom();
  hidePriority();
  updateSubmitBtn();
}

function selectSubcategory(value) {
  selectedSubcategory = value;
  selectedIssue = '';

  document.getElementById('ss-subcategory-value').textContent = value;
  document.getElementById('ss-subcategory-value').classList.remove('ss-placeholder');
  document.getElementById('ss-subcategory').classList.remove('open');

  // Collapse step 2, reveal step 3
  collapseStep('step-block-2', 'step-2-summary', 'step-2-input', value);
  document.getElementById('step-2-summary').querySelector('.step-summary').onclick = () => {
    expandStep('step-block-2', 'step-2-summary', 'step-2-input');
  };

  // Reset & reveal step 3
  document.getElementById('ss-issue-value').textContent = 'Choose a specific issue';
  document.getElementById('ss-issue-value').classList.add('ss-placeholder');
  document.getElementById('ss-issue').classList.remove('disabled');
  document.getElementById('step-num-3').className = 'step-number-active';
  expandStep('step-block-3', 'step-3-summary', 'step-3-input');
  renderList('ss-issue-list', getIssues(selectedDepartment, value), selectIssue);
  revealStep('step-block-3');

  // Hide step 5
  document.getElementById('step-block-5').classList.add('step-hidden');

  // Show/hide room
  if (requiresRoom(selectedDepartment, value)) {
    showRoom();
  } else {
    hideRoom();
  }

  hidePriority();
  updateSubmitBtn();
}

function selectIssue(value) {
  selectedIssue = value;

  document.getElementById('ss-issue-value').textContent = value;
  document.getElementById('ss-issue-value').classList.remove('ss-placeholder');
  document.getElementById('ss-issue').classList.remove('open');

  // Collapse step 3
  collapseStep('step-block-3', 'step-3-summary', 'step-3-input', value);
  document.getElementById('step-3-summary').querySelector('.step-summary').onclick = () => {
    expandStep('step-block-3', 'step-3-summary', 'step-3-input');
  };

  // Show priority
  const severity = getSeverity(selectedDepartment, selectedSubcategory, value);
  const priority = severityToPriority(severity);
  const colors = { High: '#ba1a1a', Medium: '#ea580c', Low: '#10b981' };
  const color = colors[priority] || 'var(--primary)';
  document.getElementById('priority-card').style.display = 'block';
  document.getElementById('priority-dot').style.background = color;
  document.getElementById('priority-value').textContent = priority;
  document.getElementById('priority-value').style.color = color;

  // Reveal photo step (skip room step — it's handled separately)
  revealStep('step-block-5');

  updateSubmitBtn();
}

function showRoom() {
  const roomStep = document.getElementById('room-step');
  roomStep.classList.remove('step-hidden');
  roomStep.classList.add('step-reveal');
  setTimeout(() => roomStep.classList.remove('step-reveal'), 400);
  document.getElementById('step-num-4').className = 'step-number-active';
  document.getElementById('step-num-5').textContent = '5';
}

function hideRoom() {
  document.getElementById('room-step').classList.add('step-hidden');
  document.getElementById('room-no').value = '';
  document.getElementById('step-num-5').textContent = '4';
}

function hidePriority() {
  document.getElementById('priority-card').style.display = 'none';
}

/* ── Submit button state ───────────────────────────────────── */
window.updateSubmitBtn = function() {
  const btn = document.getElementById('submit-btn');
  const needsRoom = selectedSubcategory && requiresRoom(selectedDepartment, selectedSubcategory);
  const roomOk = !needsRoom || document.getElementById('room-no').value.trim().length > 0;
  const valid = selectedDepartment && selectedSubcategory && selectedIssue && roomOk;
  btn.style.opacity = valid ? '1' : '0.5';
  btn.style.pointerEvents = valid ? 'auto' : 'none';
  btn.disabled = !valid;
};

/* ── Attachment ────────────────────────────────────────────── */
window.handleAttachment = function(input) {
  const file = input.files && input.files[0];
  if (!file) { attachmentFile = null; document.getElementById('upload-text').textContent = 'Click to upload or drag and drop'; return; }
  if (file.size > 10 * 1024 * 1024) {
    alert('Image is too large. Maximum size is 10 MB.');
    input.value = '';
    attachmentFile = null;
    return;
  }
  attachmentFile = file;
  document.getElementById('upload-text').textContent = file.name;
};

/* ── Submit ────────────────────────────────────────────────── */
window.submitComplaint = async function() {
  const db = window.TicketSyncDB;
  if (!db) { alert('Service not ready. Please wait a moment and try again.'); return; }

  const btn = document.getElementById('submit-btn');
  btn.innerHTML = '<span class="material-symbols-outlined" style="font-size:18px;animation:spin 0.8s linear infinite">progress_activity</span> Submitting…';
  btn.disabled = true;

  try {
    const needsRoom = requiresRoom(selectedDepartment, selectedSubcategory);
    const roomNo = needsRoom ? document.getElementById('room-no').value.trim() : '';
    const severity = getSeverity(selectedDepartment, selectedSubcategory, selectedIssue);
    const priority = severityToPriority(severity);
    const description = `${selectedSubcategory} - ${selectedIssue}` + (roomNo ? ` (Room: ${roomNo})` : '');
    const options = { specificIssue: selectedIssue, roomNo, priority, severity };

    if (attachmentFile) {
      try {
        const res = await db.uploadAttachment(attachmentFile, selectedIssue);
        options.attachmentName = res.name;
        options.attachmentUrl = res.url;
      } catch (uploadErr) {
        console.warn('Upload failed, using base64:', uploadErr);
        const base64 = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.onerror = rej;
          r.readAsDataURL(attachmentFile);
        });
        options.attachmentName = attachmentFile.name;
        options.attachmentUrl = base64;
      }
    }

    const ticket = await db.createTicket(selectedIssue, selectedDepartment, selectedSubcategory, description, options);
    window.location.href = `complaint-success.html?ticketId=${encodeURIComponent(ticket.ticketId)}&docId=${encodeURIComponent(ticket.id)}&category=${encodeURIComponent(ticket.category)}&eta=${encodeURIComponent(ticket.etaHours)}`;
  } catch (err) {
    console.error('Submit failed:', err);
    alert('Failed to submit: ' + err.message);
    btn.innerHTML = 'Submit Complaint <span class="material-symbols-outlined" style="font-size:18px">send</span>';
    btn.disabled = false;
  }
};

/* ── Init dropdowns ────────────────────────────────────────── */
renderList('ss-department-list', getDepartments(), selectDepartment);

/* ── Spin animation ────────────────────────────────────────── */
const style = document.createElement('style');
style.textContent = '@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }';
document.head.appendChild(style);
